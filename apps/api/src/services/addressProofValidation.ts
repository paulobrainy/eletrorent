import crypto from "node:crypto";
import {
  ADDRESS_PROOF_OVERRIDE_MIN_REASON,
  decideAddressProof,
  formatDateBR,
  suggestedAddressProofIssuedAt,
  type AddressProofExtraction,
  type AddressProofValidationStatus,
} from "@eletrorent/shared";
import { addressProofAiConfig } from "../env";
import { AppError } from "../lib/http";
import { extractAddressProof, type AddressProofAiOptions } from "./addressProofAi";

export const ADDRESS_PROOF_CACHE_TTL_MS = 30 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;

type CachedRead = {
  ok: boolean;
  provider: string;
  model: string;
  extracted: AddressProofExtraction | null;
  error: string | null;
  expiresAt: number;
};

/** Cache em memória da leitura da IA, por sha256 do arquivo + provedor + modelo, por até 30 minutos. */
const readCache = new Map<string, CachedRead>();

export function clearAddressProofCache() {
  readCache.clear();
}

export function sha256OfBase64(dataBase64: string): { sha256: string; cleanBase64: string; sizeBytes: number } {
  const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  const buffer = Buffer.from(cleanBase64, "base64");
  return { sha256: crypto.createHash("sha256").update(buffer).digest("hex"), cleanBase64, sizeBytes: buffer.length };
}

async function readWithCache(
  sha256: string,
  file: { mimeType: string; dataBase64: string },
  options: AddressProofAiOptions & { skipCache?: boolean },
): Promise<CachedRead & { cached: boolean }> {
  const config = options.config ?? addressProofAiConfig();
  const key = sha256 + ":" + config.provider + ":" + config.model;
  const now = Date.now();
  if (!options.skipCache) {
    const hit = readCache.get(key);
    if (hit && hit.expiresAt > now) return { ...hit, cached: true };
    if (hit) readCache.delete(key);
  }
  const result = await extractAddressProof({ mimeType: file.mimeType, dataBase64: file.dataBase64 }, options);
  const entry: CachedRead = result.ok
    ? { ok: true, provider: result.provider, model: result.model, extracted: result.extracted, error: null, expiresAt: now + ADDRESS_PROOF_CACHE_TTL_MS }
    : { ok: false, provider: result.provider, model: result.model, extracted: null, error: result.error, expiresAt: 0 };
  // Falhas não entram no cache, para uma nova tentativa poder consultar a IA de novo.
  if (result.ok) {
    if (readCache.size >= CACHE_MAX_ENTRIES) {
      const oldest = readCache.keys().next().value;
      if (oldest) readCache.delete(oldest);
    }
    readCache.set(key, entry);
  }
  return { ...entry, cached: false };
}

export type AddressProofAnalysis = {
  sha256: string;
  status: Extract<AddressProofValidationStatus, "APPROVED" | "REJECTED" | "UNAVAILABLE">;
  reasons: string[];
  extracted: AddressProofExtraction | null;
  suggestedIssuedAt: string | null;
  informedIssuedAt: string | null;
  dateMismatch: boolean;
  aiProvider: string;
  aiModel: string;
  validatedAt: string;
  cached: boolean;
};

/** As ações de análise, revalidação e liberação só existem quando a validação por IA está ligada. */
export function assertAddressProofValidationEnabled(provider: string = addressProofAiConfig().provider) {
  if (provider === "off") {
    throw new AppError(409, "ADDRESS_PROOF_VALIDATION_OFF", "A validação automática do comprovante de endereço está desligada.");
  }
}

export type AnalyzeInput = {
  mimeType: string;
  dataBase64: string;
  customerName: string;
  startDate: string;
  informedIssuedAt?: string | null;
};

/**
 * Lê o comprovante (IA, com cache) e aplica as regras determinísticas do servidor.
 * Se a data informada pelo usuário divergir da lida pela IA, vale a data lida e a divergência fica registrada.
 */
export async function analyzeAddressProof(
  input: AnalyzeInput,
  options: AddressProofAiOptions & { skipCache?: boolean } = {},
): Promise<AddressProofAnalysis> {
  assertAddressProofValidationEnabled((options.config ?? addressProofAiConfig()).provider);
  const { sha256, cleanBase64 } = sha256OfBase64(input.dataBase64);
  const read = await readWithCache(sha256, { mimeType: input.mimeType, dataBase64: cleanBase64 }, options);
  const informedIssuedAt = input.informedIssuedAt && /^\d{4}-\d{2}-\d{2}$/.test(input.informedIssuedAt) ? input.informedIssuedAt : null;
  const base = {
    sha256,
    informedIssuedAt,
    aiProvider: read.provider,
    aiModel: read.model,
    validatedAt: new Date().toISOString(),
    cached: read.cached,
  };
  if (!read.ok || !read.extracted) {
    return {
      ...base,
      status: "UNAVAILABLE",
      reasons: [
        (read.error ?? "Não foi possível validar o comprovante automaticamente.") +
          " O comprovante precisa ser validado novamente ou liberado por um administrador.",
      ],
      extracted: null,
      suggestedIssuedAt: null,
      dateMismatch: false,
    };
  }
  const extracted = read.extracted;
  const decision = decideAddressProof(extracted, input.customerName, input.startDate);
  const reasons = [...decision.reasons];
  const suggestedIssuedAt = suggestedAddressProofIssuedAt(extracted);
  const dateMismatch = Boolean(informedIssuedAt && suggestedIssuedAt && informedIssuedAt !== suggestedIssuedAt);
  if (dateMismatch && informedIssuedAt && suggestedIssuedAt) {
    reasons.push(
      "A data informada (" +
        formatDateBR(informedIssuedAt) +
        ") difere da data lida no comprovante (" +
        formatDateBR(suggestedIssuedAt) +
        "). A regra dos 3 meses usou a data lida no comprovante.",
    );
  }
  return {
    ...base,
    status: decision.status,
    reasons,
    extracted,
    suggestedIssuedAt,
    dateMismatch,
  };
}

export type AddressProofOverride = {
  reason: string;
  byId: string;
  byName: string;
};

/**
 * Decide se o comprovante pode seguir: aprovado pela IA, ou liberado manualmente por administrador com motivo.
 */
export function resolveAddressProofValidation(
  analysis: AddressProofAnalysis,
  overrideReason: string | null | undefined,
  actor: { id: string; name: string; role: string },
): { status: "APPROVED" | "OVERRIDDEN"; override: AddressProofOverride | null } {
  if (analysis.status === "APPROVED") return { status: "APPROVED", override: null };
  const reason = overrideReason?.trim() ?? "";
  if (!reason) {
    throw new AppError(
      422,
      "ADDRESS_PROOF_NOT_APPROVED",
      (analysis.status === "UNAVAILABLE"
        ? "Não foi possível validar o comprovante de endereço automaticamente. "
        : "O comprovante de endereço foi reprovado na validação automática. ") +
        analysis.reasons.join(" ") +
        (actor.role === "ADMIN"
          ? " Você pode liberar manualmente informando o motivo."
          : " Peça a um administrador para liberar o comprovante."),
    );
  }
  if (actor.role !== "ADMIN") {
    throw new AppError(403, "FORBIDDEN", "Apenas um administrador pode liberar manualmente o comprovante de endereço.");
  }
  if (reason.length < ADDRESS_PROOF_OVERRIDE_MIN_REASON) {
    throw new AppError(
      422,
      "VALIDATION",
      "Informe o motivo da liberação manual (mínimo " + ADDRESS_PROOF_OVERRIDE_MIN_REASON + " caracteres).",
    );
  }
  return { status: "OVERRIDDEN", override: { reason, byId: actor.id, byName: actor.name } };
}

/** Campos de validação gravados em ContractDocument. */
export function validationColumns(analysis: AddressProofAnalysis, status: "APPROVED" | "OVERRIDDEN", override: AddressProofOverride | null) {
  return {
    sha256: analysis.sha256,
    validationStatus: status,
    validationReasons: analysis.reasons,
    aiProvider: analysis.aiProvider,
    aiModel: analysis.aiModel,
    extracted: analysis.extracted
      ? {
          ...analysis.extracted,
          informedIssuedAt: analysis.informedIssuedAt,
          dateMismatch: analysis.dateMismatch,
          suggestedIssuedAt: analysis.suggestedIssuedAt,
        }
      : { informedIssuedAt: analysis.informedIssuedAt, dateMismatch: false },
    validatedAt: new Date(analysis.validatedAt),
    overrideReason: override?.reason ?? null,
    overrideBy: override ? override.byName : null,
    overrideAt: override ? new Date() : null,
  };
}
