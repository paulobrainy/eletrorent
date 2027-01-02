import crypto from "node:crypto";
import type { Prisma, StoreProfile } from "@prisma/client";
import {
  calculateAge,
  canUseAddressProof,
  isAddressProofRecent,
  CONTRACT_DOCUMENT_ALLOWED_MIMES,
  CONTRACT_DOCUMENT_MAX_BYTES,
  contractNumber,
  customerAddressLine,
  extraHourChargeCents,
  formatDateTimeBR,
  meetsMinimumMonths,
  normalizeName,
  onlyDigits,
  rentalDays,
  zonedDateTimeMs,
  SIGNATURE_WINDOW_MINUTES,
  signatureTimeoutReason,
  type ContractDocumentUploadInput,
  type IdentityDocumentUploadInput,
  slugifyFilenamePart,
  type ContractEmailInput,
  type ContractInput,
  type SignatureInput,
} from "@eletrorent/shared";
import {
  analyzeAddressProof,
  assertAddressProofValidationEnabled,
  resolveAddressProofValidation,
  validationColumns,
  type AddressProofAnalysis,
} from "./addressProofValidation";
import { addressProofValidationEnabled, env, signingUrl } from "../env";
import { AppError, dateToIso, emptyToNull, parseDate } from "../lib/http";
import { prisma } from "../lib/prisma";
import { generateMonthlyContractPdf } from "./contractPdf";
import { buildMonthlySheetDataFromInput, renderContractText } from "./contractText";
import { sendEmail } from "./email";
import { ensureDefaultRentalPlans } from "./plans";
import { getStoreProfile, profileIsComplete } from "./store";
import { sendWhatsappText } from "./whatsapp";

export const documentValidationSelect = {
  sha256: true,
  validationStatus: true,
  validationReasons: true,
  aiProvider: true,
  aiModel: true,
  extracted: true,
  validatedAt: true,
  overrideReason: true,
  overrideBy: true,
  overrideAt: true,
} as const;

const documentSummarySelect = {
  id: true,
  kind: true,
  fileName: true,
  mimeType: true,
  sizeBytes: true,
  issuedAt: true,
  uploadedBy: true,
  createdAt: true,
  ...documentValidationSelect,
} as const;

export type DocumentActor = { id: string; name: string; role: string };

function reasonsOf(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

type DocumentSummaryRow = {
  id: string;
  kind: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  issuedAt: Date | null;
  uploadedBy: string | null;
  createdAt: Date;
  sha256: string | null;
  validationStatus: "PENDING" | "APPROVED" | "REJECTED" | "UNAVAILABLE" | "OVERRIDDEN";
  validationReasons: unknown;
  aiProvider: string | null;
  aiModel: string | null;
  extracted: unknown;
  validatedAt: Date | null;
  overrideReason: string | null;
  overrideBy: string | null;
  overrideAt: Date | null;
};

export function presentContractDocument(doc: DocumentSummaryRow) {
  return {
    id: doc.id,
    kind: doc.kind,
    fileName: doc.fileName,
    mimeType: doc.mimeType,
    sizeBytes: doc.sizeBytes,
    issuedAt: doc.issuedAt ? dateToIso(doc.issuedAt) : null,
    uploadedBy: doc.uploadedBy,
    createdAt: doc.createdAt.toISOString(),
    sha256: doc.sha256,
    validationStatus: doc.validationStatus,
    validationReasons: reasonsOf(doc.validationReasons),
    aiProvider: doc.aiProvider,
    aiModel: doc.aiModel,
    extracted: doc.extracted ?? null,
    validatedAt: doc.validatedAt ? doc.validatedAt.toISOString() : null,
    overrideReason: doc.overrideReason,
    overrideBy: doc.overrideBy,
    overrideByName: doc.overrideBy,
    overrideAt: doc.overrideAt ? doc.overrideAt.toISOString() : null,
  };
}

export const contractInclude = {
  customer: true,
  motorcycle: true,
  createdBy: { select: { id: true, name: true } },
  signature: true,
  messages: { orderBy: { createdAt: "desc" as const } },
  package: { select: { extraHourCents: true } },
  rentalPlan: { select: { id: true, name: true, slug: true } },
  charges: { orderBy: { sortOrder: "asc" as const } },
  items: { orderBy: { sortOrder: "asc" as const }, include: { motorcycle: true } },
  documents: {
    orderBy: { createdAt: "desc" as const },
    select: {
      id: true,
      kind: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      issuedAt: true,
      uploadedBy: true,
      createdAt: true,
      ...documentValidationSelect,
    },
  },
} satisfies Prisma.ContractInclude;

function contractBikes<T extends { id: string }>(contract: {
  motorcycle: T;
  items?: { motorcycleId: string; motorcycle: T }[];
}) {
  const bikes = (contract.items ?? []).map((item) => item.motorcycle);
  if (!bikes.some((bike) => bike.id === contract.motorcycle.id)) bikes.unshift(contract.motorcycle);
  return bikes;
}

function heldMotorcycleIds(contract: { motorcycleId: string; items?: { motorcycleId: string }[] }) {
  const ids = (contract.items ?? []).map((item) => item.motorcycleId);
  if (!ids.includes(contract.motorcycleId)) ids.unshift(contract.motorcycleId);
  return [...new Set(ids)];
}

async function releaseMotorcycles(
  tx: Prisma.TransactionClient,
  contractId: string,
  ids: string[],
  statuses: Array<"RESERVED" | "RENTED">,
) {
  for (const motorcycleId of ids) {
    const stillHolding = await tx.contract.count({
      where: {
        id: { not: contractId },
        status: { in: ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE"] },
        OR: [{ motorcycleId }, { items: { some: { motorcycleId } } }],
      },
    });
    if (stillHolding > 0) continue;
    await tx.motorcycle.updateMany({
      where: { id: motorcycleId, status: { in: statuses } },
      data: { status: "AVAILABLE" },
    });
  }
}

export type ContractRecord = Prisma.ContractGetPayload<{ include: typeof contractInclude }>;

function findContractRecord(id: string): Promise<ContractRecord> {
  return prisma.contract.findUniqueOrThrow({ where: { id }, include: contractInclude });
}

function hashText(text: string): string {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

function messageBody(
  name: string,
  tradeName: string,
  number: number,
  url: string,
  expiresAt: Date,
  signatureDueAt: Date | null,
): string {
  const first = name.trim().split(/\s+/)[0] || name;
  const deadline = signatureDueAt
    ? `Você tem ${SIGNATURE_WINDOW_MINUTES} minutos para assinar, até ${formatDateTimeBR(signatureDueAt.toISOString())}. Sem assinatura nesse prazo, a locação é cancelada.`
    : `O link fica disponível até ${formatDateTimeBR(expiresAt.toISOString())}.`;
  return [
    `Olá, ${first}. A ${tradeName} enviou o contrato ${contractNumber(number)} para assinatura eletrônica: ${url}`,
    deadline,
  ].join("\n");
}

type ContractDb = Prisma.TransactionClient | typeof prisma;

async function expireUnsignedOn(db: ContractDb, now: Date) {
  const due = await db.contract.findMany({
    where: { status: "AWAITING_SIGNATURE", signatureDueAt: { lte: now } },
    select: { id: true, motorcycleId: true, items: { select: { motorcycleId: true } } },
  });
  for (const item of due) {
    const cancelled = await db.contract.updateMany({
      where: { id: item.id, status: "AWAITING_SIGNATURE", signatureDueAt: { lte: now } },
      data: {
        status: "CANCELLED",
        cancelledAt: now,
        cancelReason: signatureTimeoutReason,
      },
    });
    if (cancelled.count !== 1) continue;
    await releaseMotorcycles(db as Prisma.TransactionClient, item.id, heldMotorcycleIds(item), ["RESERVED"]);
    await db.auditLog.create({
      data: { action: "contract.signature_expired", entity: "Contract", entityId: item.id },
    });
  }
}

export async function expireUnsignedContracts(db?: Prisma.TransactionClient) {
  const now = new Date();
  if (db) {
    await expireUnsignedOn(db, now);
    return;
  }
  await prisma.$transaction((tx) => expireUnsignedOn(tx, now));
}

async function recordSend(contractId: string, to: string, body: string) {
  const result = await sendWhatsappText(to, body);
  if (!result.ok && result.code === "NOT_CONFIGURED") {
    return prisma.outboundMessage.create({
      data: {
        contractId,
        to,
        body,
        status: "NOT_CONFIGURED",
        error: "Credenciais da WhatsApp Cloud API não configuradas. Nenhuma mensagem foi enviada.",
      },
    });
  }
  if (!result.ok) {
    return prisma.outboundMessage.create({
      data: {
        contractId,
        to,
        body,
        status: "FAILED",
        error: result.message.slice(0, 500),
      },
    });
  }
  return prisma.outboundMessage.create({
    data: {
      contractId,
      to,
      body,
      status: "SENT",
      providerId: result.id || null,
    },
  });
}

function decodeContractFile(
  input: Pick<ContractDocumentUploadInput, "fileName" | "mimeType" | "dataBase64">,
  label: string,
  fallbackName: string,
  checkDate?: () => void,
) {
  const allowed = CONTRACT_DOCUMENT_ALLOWED_MIMES as readonly string[];
  if (!allowed.includes(input.mimeType)) {
    throw new AppError(422, "VALIDATION", "O " + label + " deve ser PDF, JPG ou PNG.");
  }
  checkDate?.();
  const cleanBase64 = input.dataBase64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  const buffer = Buffer.from(cleanBase64, "base64");
  if (buffer.length === 0) {
    throw new AppError(422, "VALIDATION", "O arquivo do " + label + " está vazio.");
  }
  if (buffer.length > CONTRACT_DOCUMENT_MAX_BYTES) {
    throw new AppError(422, "FILE_TOO_LARGE", "O " + label + " deve ter no máximo 5 MB.");
  }
  const safeName = input.fileName.replace(/[\\/\r\n]+/g, "_").trim().slice(0, 200) || fallbackName;
  return {
    fileName: safeName,
    mimeType: input.mimeType,
    data: new Uint8Array(buffer),
    sizeBytes: buffer.length,
  };
}

export function decodeAddressProofUpload(
  input: ContractDocumentUploadInput,
  contractStartDate?: string,
): { fileName: string; mimeType: string; data: Uint8Array<ArrayBuffer>; sizeBytes: number; issuedAt: Date } {
  const decoded = decodeContractFile(input, "comprovante de endereço", "comprovante-endereco", () => {
    // Sem IA, vale a data de emissão informada manualmente, como antes da validação automática.
    if (!addressProofValidationEnabled() && contractStartDate !== undefined && !isAddressProofRecent(input.issuedAt, contractStartDate, 3)) {
      throw new AppError(
        422,
        "ADDRESS_PROOF_EXPIRED",
        "O comprovante de endereço precisa ter sido emitido nos últimos 3 meses em relação à data de início do contrato.",
      );
    }
  });
  return { ...decoded, issuedAt: parseDate(input.issuedAt) };
}

export async function createContract(employeeId: string, input: ContractInput, actorRole = "ATTENDANT") {
  await expireUnsignedContracts();
  // A validação por IA roda fora da transação para não segurar a transação durante a chamada externa.
  let proofValidation: {
    analysis: AddressProofAnalysis;
    status: "APPROVED" | "OVERRIDDEN";
    override: { reason: string; byId: string; byName: string } | null;
  } | null = null;
  if (addressProofValidationEnabled() && input.contractType === "MONTHLY" && input.addressProof) {
    const proofCustomer = await prisma.customer.findUnique({
      where: { id: input.customerId },
      select: { name: true },
    });
    if (!proofCustomer) throw new AppError(404, "NOT_FOUND", "Cliente não encontrado.");
    decodeAddressProofUpload(input.addressProof);
    const analysis = await analyzeAddressProof({
      mimeType: input.addressProof.mimeType,
      dataBase64: input.addressProof.dataBase64,
      customerName: proofCustomer.name,
      startDate: input.startDate,
      informedIssuedAt: input.addressProof.issuedAt,
    });
    const actor = await prisma.employee.findUnique({ where: { id: employeeId }, select: { name: true } });
    const resolved = resolveAddressProofValidation(
      analysis,
      input.addressProofOverrideReason || input.addressProof.overrideReason,
      { id: employeeId, name: actor?.name ?? "", role: actorRole },
    );
    proofValidation = { analysis, status: resolved.status, override: resolved.override };
  }
  const contractId = await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({ where: { id: input.customerId } });
    const motorcycleIds = input.motorcycleIds;
    if (new Set(motorcycleIds).size !== motorcycleIds.length) {
      throw new AppError(422, "VALIDATION", "Esta motocicleta já foi incluída.");
    }
    const motorcycles = await tx.motorcycle.findMany({ where: { id: { in: motorcycleIds } } });
    if (!customer) throw new AppError(404, "NOT_FOUND", "Cliente não encontrado.");
    if (motorcycles.length !== motorcycleIds.length) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
    if (motorcycles.some((motorcycle) => motorcycle.status !== "AVAILABLE")) {
      throw new AppError(409, "UNAVAILABLE", "Esta motocicleta não está disponível.");
    }

    rentalDays(input.startDate, input.expectedEndDate);
    const isMonthly = input.contractType === "MONTHLY";
    let selectedPackage: { id: string; name: string; kind: "HOURS" | "DAILY" } | null = null;
    let selectedPlan: {
      id: string;
      name: string;
      billingCycle: "WEEKLY" | "MONTHLY";
      priceCents: number;
      includedKm: number;
      extraKmCents: number;
      depositCents: number;
      batteriesCount: number;
      minMonths: number;
      earlyTerminationFeePct: number;
      includedItems: string;
      active: boolean;
    } | null = null;

    let addressProofRecord: { fileName: string; mimeType: string; data: Uint8Array<ArrayBuffer>; sizeBytes: number; issuedAt: Date } | null = null;
    if (isMonthly) {
      if (!customer.rg || !customer.rg.trim()) {
        throw new AppError(422, "CUSTOMER_RG_REQUIRED", "Para locação mensal, cadastre o RG do cliente antes de gerar o contrato.");
      }
      if (!customer.birthDate) {
        throw new AppError(422, "CUSTOMER_BIRTHDATE_REQUIRED", "Para locação mensal, cadastre a data de nascimento do cliente antes de gerar o contrato.");
      }
      const age = calculateAge(dateToIso(customer.birthDate), input.startDate);
      if (age == null || age < 18) {
        throw new AppError(422, "CUSTOMER_UNDERAGE", "Para locação mensal, o locatário precisa ter no mínimo 18 anos.");
      }
      if (!input.addressProof) {
        throw new AppError(422, "ADDRESS_PROOF_REQUIRED", "Anexe o comprovante de endereço em nome do titular (emitido nos últimos 3 meses).");
      }
      addressProofRecord = decodeAddressProofUpload(input.addressProof, input.startDate);

      await ensureDefaultRentalPlans(tx);
      const planId = input.rentalPlanId?.trim() || "";
      if (!planId) throw new AppError(422, "VALIDATION", "Selecione o plano mensal.");
      selectedPlan = await tx.rentalPlan.findUnique({ where: { id: planId } });
      if (!selectedPlan) throw new AppError(404, "NOT_FOUND", "Plano não encontrado.");
      if (!selectedPlan.active) throw new AppError(409, "INACTIVE_PLAN", "Este plano está inativo.");
      if (!meetsMinimumMonths(input.startDate, input.expectedEndDate, selectedPlan.minMonths)) {
        throw new AppError(
          422,
          "MIN_MONTHS",
          `O prazo mínimo para o plano ${selectedPlan.name} é de ${selectedPlan.minMonths} meses.`,
        );
      }
    } else {
      const packageId = input.packageId?.trim() || null;
      selectedPackage = packageId ? await tx.rentalPackage.findUnique({ where: { id: packageId } }) : null;
      if (input.billingMode === "HOURS" && !selectedPackage) {
        throw new AppError(404, "NOT_FOUND", "Pacote não encontrado.");
      }
      if (packageId && !selectedPackage) {
        throw new AppError(404, "NOT_FOUND", "Pacote não encontrado.");
      }
      if (selectedPackage && selectedPackage.kind !== input.billingMode) {
        throw new AppError(409, "INVALID_PACKAGE", "Este pacote não corresponde ao período escolhido.");
      }
    }

    const reserved = await tx.motorcycle.updateMany({
      where: { id: { in: motorcycleIds }, status: "AVAILABLE" },
      data: { status: "RESERVED" },
    });
    if (reserved.count !== motorcycleIds.length) throw new AppError(409, "UNAVAILABLE", "Esta motocicleta não está disponível.");

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const contract = await tx.contract.create({
      data: {
        contractType: isMonthly ? "MONTHLY" : "STANDARD",
        rentalPlanId: selectedPlan?.id ?? null,
        planNameSnapshot: selectedPlan?.name ?? null,
        planBillingCycle: selectedPlan?.billingCycle ?? null,
        planPriceCents: selectedPlan?.priceCents ?? null,
        planIncludedKm: selectedPlan?.includedKm ?? null,
        planExtraKmCents: selectedPlan?.extraKmCents ?? null,
        planBatteriesCount: selectedPlan?.batteriesCount ?? null,
        planIncludedItems: selectedPlan?.includedItems ?? null,
        planMinMonths: selectedPlan?.minMonths ?? null,
        planDueDay: isMonthly && selectedPlan?.billingCycle !== "WEEKLY" ? (input.planDueDay ?? null) : null,
        planTerminationFeePct: selectedPlan?.earlyTerminationFeePct ?? null,
        customerId: customer.id,
        motorcycleId: motorcycleIds[0],
        items: { create: motorcycleIds.map((motorcycleId, sortOrder) => ({ motorcycleId, sortOrder })) },
        ...(addressProofRecord
          ? {
              documents: {
                create: {
                  kind: "ADDRESS_PROOF",
                  fileName: addressProofRecord.fileName,
                  mimeType: addressProofRecord.mimeType,
                  sizeBytes: addressProofRecord.sizeBytes,
                  data: addressProofRecord.data,
                  issuedAt: addressProofRecord.issuedAt,
                  uploadedBy: employeeId,
                  ...(proofValidation
                    ? validationColumns(proofValidation.analysis, proofValidation.status, proofValidation.override)
                    : {}),
                },
              },
            }
          : {}),
        createdById: employeeId,
        startDate: parseDate(input.startDate),
        expectedEndDate: parseDate(input.expectedEndDate),
        billingMode: isMonthly ? "DAILY" : input.billingMode,
        packageId: isMonthly ? null : (selectedPackage?.id ?? null),
        packageName: isMonthly ? (selectedPlan?.name ?? "") : (selectedPackage?.name ?? ""),
        startTime: !isMonthly && input.billingMode === "HOURS" ? input.startTime || "" : currentTime,
        endTime: !isMonthly && input.billingMode === "HOURS" ? input.endTime || "" : currentTime,
        dailyRateCents: isMonthly ? (selectedPlan?.priceCents ?? input.dailyRateCents) : input.dailyRateCents,
        depositCents: isMonthly ? (input.depositCents ?? selectedPlan?.depositCents ?? 0) : input.depositCents,
        notes: emptyToNull(input.notes),
        status: "DRAFT",
      },
      select: { id: true, documents: { select: { id: true, kind: true } } },
    });

    await tx.auditLog.create({
      data: { employeeId, action: "contract.created", entity: "Contract", entityId: contract.id },
    });
    if (proofValidation) {
      const proofDoc = contract.documents.find((doc) => doc.kind === "ADDRESS_PROOF");
      await tx.auditLog.create({
        data: {
          employeeId,
          action:
            proofValidation.status === "OVERRIDDEN"
              ? "contract.address_proof_overridden"
              : "contract.address_proof_validated",
          entity: "ContractDocument",
          entityId: proofDoc?.id ?? contract.id,
          metadata: {
            contractId: contract.id,
            status: proofValidation.status,
            aiStatus: proofValidation.analysis.status,
            reasons: proofValidation.analysis.reasons,
            sha256: proofValidation.analysis.sha256,
            aiProvider: proofValidation.analysis.aiProvider,
            aiModel: proofValidation.analysis.aiModel,
            overrideReason: proofValidation.override?.reason ?? null,
          },
        },
      });
    }
    return contract.id;
  });
  // A leitura completa faz uma consulta por relação; fica fora para não gastar o tempo da transação.
  return findContractRecord(contractId);
}

function contractTerms(
  contract: Prisma.ContractGetPayload<{
    include: { customer: true; motorcycle: true; items: { include: { motorcycle: true } } };
  }>,
  profile: StoreProfile,
  issuedAt: Date,
): string {
  return renderContractText({
    number: contract.number,
    contractType: contract.contractType,
    profile,
    customerName: contract.customer.name,
    customerCpf: contract.customer.cpf,
    customerRg: contract.customer.rg,
    customerBirthDate: contract.customer.birthDate,
    customerEmail: contract.customer.email,
    customerPhone: contract.customer.phone,
    customerAddress: customerAddressLine(contract.customer),
    cnh: contract.customer.cnh,
    cnhExpiry: contract.customer.cnhExpiry,
    motorcycles: contractBikes(contract),
    startDate: dateToIso(contract.startDate),
    expectedEndDate: dateToIso(contract.expectedEndDate),
    billingMode: contract.billingMode,
    packageName: contract.packageName,
    startTime: contract.startTime,
    endTime: contract.endTime,
    dailyRateCents: contract.dailyRateCents,
    depositCents: contract.depositCents,
    planNameSnapshot: contract.planNameSnapshot,
    planBillingCycle: contract.planBillingCycle,
    planPriceCents: contract.planPriceCents,
    planIncludedKm: contract.planIncludedKm,
    planExtraKmCents: contract.planExtraKmCents,
    planBatteriesCount: contract.planBatteriesCount,
    planIncludedItems: contract.planIncludedItems,
    planMinMonths: contract.planMinMonths,
    planDueDay: contract.planDueDay,
    planTerminationFeePct: contract.planTerminationFeePct,
    createdAt: contract.createdAt,
    issuedAt,
  });
}

export async function issueContract(id: string, employeeId: string) {
  await expireUnsignedContracts();
  const profile = await getStoreProfile();
  if (!profileIsComplete(profile)) {
    throw new AppError(
      409,
      "PROFILE_INCOMPLETE",
      "Cadastre os dados da loja em Configurações antes de emitir o contrato.",
    );
  }

  const issued = await prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({
      where: { id },
      include: { customer: true, motorcycle: true, items: { orderBy: { sortOrder: "asc" }, include: { motorcycle: true } } },
    });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.contractType === "MONTHLY") {
      throw new AppError(409, "INVALID_CONTRACT_TYPE", "A locação mensal não usa link de assinatura. Envie o contrato por e-mail.");
    }
    if (contract.status === "CANCELLED" && contract.cancelReason === signatureTimeoutReason) {
      throw new AppError(409, "SIGNATURE_WINDOW_EXPIRED", signatureTimeoutReason);
    }
    if (contract.status !== "DRAFT" && contract.status !== "AWAITING_SIGNATURE") {
      throw new AppError(409, "INVALID_STATE", "Este contrato não pode receber um novo link.");
    }

    const token = crypto.randomBytes(32).toString("base64url");
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + env.TOKEN_TTL_HOURS * 60 * 60 * 1000);
    const signatureDueAt = new Date(issuedAt.getTime() + SIGNATURE_WINDOW_MINUTES * 60 * 1000);
    const terms = contractTerms(contract, profile, issuedAt);

    await tx.contract.update({
      where: { id },
      data: {
        status: "AWAITING_SIGNATURE",
        lesseeName: contract.customer.name,
        lesseeCpf: contract.customer.cpf,
        termsSnapshot: terms,
        contentHash: hashText(terms),
        publicToken: token,
        tokenExpiresAt: expiresAt,
        signatureDueAt,
      },
      select: { id: true },
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.issued", entity: "Contract", entityId: id },
    });
    return { token, expiresAt, signatureDueAt };
  });
  const contract = await findContractRecord(id);

  const body = messageBody(
    contract.lesseeName,
    profile.tradeName,
    contract.number,
    signingUrl(issued.token),
    issued.expiresAt,
    issued.signatureDueAt,
  );
  const delivery = await recordSend(contract.id, contract.customer.phone, body);
  await prisma.auditLog.create({
    data: {
      employeeId,
      action: "contract.whatsapp",
      entity: "Contract",
      entityId: id,
      metadata: { status: delivery.status },
    },
  });

  return { contract, delivery };
}

export async function sendContractWhatsapp(id: string, employeeId: string) {
  await expireUnsignedContracts();
  const [contract, profile] = await Promise.all([
    prisma.contract.findUnique({ where: { id }, include: { customer: true } }),
    getStoreProfile(),
  ]);
  if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  if (contract.status === "CANCELLED" && contract.cancelReason === signatureTimeoutReason) {
    throw new AppError(409, "SIGNATURE_WINDOW_EXPIRED", signatureTimeoutReason);
  }
  if (contract.status !== "AWAITING_SIGNATURE" || !contract.publicToken || !contract.tokenExpiresAt) {
    throw new AppError(409, "INVALID_STATE", "Gere o link de assinatura antes de enviar.");
  }
  if (contract.tokenExpiresAt.getTime() < Date.now()) {
    throw new AppError(409, "TOKEN_EXPIRED", "O link expirou. Gere um novo link.");
  }

  const body = messageBody(
    contract.lesseeName,
    profile.tradeName || "EletroRent",
    contract.number,
    signingUrl(contract.publicToken),
    contract.tokenExpiresAt,
    contract.signatureDueAt,
  );
  const delivery = await recordSend(contract.id, contract.customer.phone, body);
  await prisma.auditLog.create({
    data: {
      employeeId,
      action: "contract.whatsapp",
      entity: "Contract",
      entityId: id,
      metadata: { status: delivery.status },
    },
  });
  return delivery;
}

export async function sendContractEmail(id: string, employeeId: string, input: ContractEmailInput) {
  const profile = await getStoreProfile();
  if (!profileIsComplete(profile)) {
    throw new AppError(
      409,
      "PROFILE_INCOMPLETE",
      "Cadastre os dados da loja em Configurações antes de enviar o contrato.",
    );
  }
  const { contract, sheetData } = await getMonthlyContractSheetDataForPdf(id);
  if (contract.status === "CANCELLED" || contract.status === "COMPLETED") {
    throw new AppError(409, "INVALID_STATE", "Este contrato já foi encerrado e não pode ser enviado.");
  }
  const pdf = await generateMonthlyContractPdf(sheetData);
  const cc = input.cc.filter((address) => address.toLowerCase() !== input.to.toLowerCase());
  const result = await sendEmail({
    to: input.to,
    cc,
    replyTo: profile.email || undefined,
    subject: input.subject,
    text: input.message,
    attachments: [{ filename: monthlyContractFileName(contract), content: pdf }],
  });
  const delivery = await prisma.outboundMessage.create({
    data: {
      contractId: id,
      channel: "email",
      to: input.to,
      body: input.message,
      ...(result.ok
        ? { status: "SENT" as const, providerId: result.id || null }
        : result.code === "NOT_CONFIGURED"
          ? { status: "NOT_CONFIGURED" as const, error: "O envio de e-mail não está configurado. Nenhuma mensagem foi enviada." }
          : { status: "FAILED" as const, error: result.message.slice(0, 500) }),
    },
  });
  await prisma.auditLog.create({
    data: {
      employeeId,
      action: "contract.email",
      entity: "Contract",
      entityId: id,
      metadata: { status: delivery.status, to: input.to, cc, subject: input.subject },
    },
  });
  return { contract: await findContractRecord(id), delivery };
}

export function monthlyContractFileName(contract: { number: number; lesseeName: string; customer: { name: string } }): string {
  return `contrato-locacao-mensal-${contract.number}-${slugifyFilenamePart(contract.lesseeName || contract.customer.name)}.pdf`;
}

/** A locação mensal não tem assinatura pelo link: a equipe inicia o contrato e o texto é congelado nesse momento. */
export async function startContract(id: string, employeeId: string) {
  const profile = await getStoreProfile();
  if (!profileIsComplete(profile)) {
    throw new AppError(
      409,
      "PROFILE_INCOMPLETE",
      "Cadastre os dados da loja em Configurações antes de iniciar o contrato.",
    );
  }
  await prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({
      where: { id },
      include: { customer: true, motorcycle: true, items: { orderBy: { sortOrder: "asc" }, include: { motorcycle: true } } },
    });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.contractType !== "MONTHLY") {
      throw new AppError(409, "INVALID_CONTRACT_TYPE", "Só a locação mensal é iniciada sem a assinatura pelo link.");
    }
    const startedAt = new Date();
    const terms = contractTerms(contract, profile, startedAt);
    const claimed = await tx.contract.updateMany({
      where: { id, status: { in: ["DRAFT", "AWAITING_SIGNATURE"] } },
      data: {
        status: "ACTIVE",
        activatedAt: startedAt,
        lesseeName: contract.customer.name,
        lesseeCpf: contract.customer.cpf,
        termsSnapshot: terms,
        contentHash: hashText(terms),
        publicToken: null,
        tokenExpiresAt: null,
        signatureDueAt: null,
      },
    });
    if (claimed.count !== 1) throw new AppError(409, "INVALID_STATE", "Este contrato não pode ser iniciado.");
    await tx.motorcycle.updateMany({
      where: { id: { in: heldMotorcycleIds(contract) } },
      data: { status: "RENTED" },
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.started", entity: "Contract", entityId: id },
    });
  });
  return findContractRecord(id);
}

export async function cancelContract(id: string, employeeId: string, reason: string) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({ where: { id }, include: { items: { select: { motorcycleId: true } } } });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status !== "DRAFT" && contract.status !== "AWAITING_SIGNATURE" && contract.status !== "ACTIVE") {
      throw new AppError(409, "INVALID_STATE", "Este contrato não pode ser cancelado.");
    }
    const updated = await tx.contract.update({
      where: { id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelReason: reason,
        publicToken: null,
      },
      include: contractInclude,
    });
    await releaseMotorcycles(tx, id, heldMotorcycleIds(contract), ["RESERVED", "RENTED"]);
    await tx.auditLog.create({
      data: { employeeId, action: "contract.cancelled", entity: "Contract", entityId: id },
    });
    return updated;
  });
}

export async function completeContract(id: string, employeeId: string) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({ where: { id }, include: { items: { select: { motorcycleId: true } } } });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status !== "ACTIVE") {
      throw new AppError(409, "INVALID_STATE", "Só uma locação em andamento pode ser devolvida.");
    }
    const updated = await tx.contract.update({
      where: { id },
      data: { status: "COMPLETED", completedAt: new Date() },
      include: contractInclude,
    });
    await tx.motorcycle.updateMany({
      where: { id: { in: heldMotorcycleIds(contract) }, status: "RENTED" },
      data: { status: "AVAILABLE" },
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.completed", entity: "Contract", entityId: id },
    });
    return updated;
  });
}

function delayMinutes(contract: { expectedEndDate: Date; endTime: string; completedAt: Date | null }, now = Date.now()) {
  const due = zonedDateTimeMs(dateToIso(contract.expectedEndDate), contract.endTime || "00:00");
  const end = contract.completedAt ? contract.completedAt.getTime() : now;
  return Math.max(0, Math.floor((end - due) / 60_000));
}

export async function saveContractCharges(
  id: string,
  employeeId: string,
  input: { description: string; discountCents?: number; lines: { reason: "LATE_RETURN" | "PICKUP"; amountCents: number }[] },
) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({
      where: { id },
      include: { package: { select: { extraHourCents: true } } },
    });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status !== "ACTIVE" && contract.status !== "COMPLETED") {
      throw new AppError(409, "INVALID_STATE", "A cobrança fica disponível na locação em andamento ou já devolvida.");
    }
    const minutes = delayMinutes(contract);
    const lines = input.lines.map((line, index) => {
      if (line.reason !== "LATE_RETURN") {
        return { contractId: id, reason: line.reason, amountCents: line.amountCents, sortOrder: index };
      }
      if (contract.package?.extraHourCents == null) {
        throw new AppError(409, "MISSING_EXTRA_HOUR", "Informe a hora adicional do pacote antes de cobrar o atraso.");
      }
      return {
        contractId: id,
        reason: line.reason,
        amountCents: extraHourChargeCents(contract.package.extraHourCents, minutes),
        sortOrder: index,
      };
    });
    await tx.contractCharge.deleteMany({ where: { contractId: id } });
    if (lines.length > 0) await tx.contractCharge.createMany({ data: lines });
    const updated = await tx.contract.update({
      where: { id },
      data: { chargeDescription: input.description, discountCents: input.discountCents ?? 0 },
      include: contractInclude,
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.charges", entity: "Contract", entityId: id, metadata: { lines: lines.length } },
    });
    return updated;
  });
}

export async function signContract(token: string, input: SignatureInput, meta: { ip: string; userAgent: string }) {
  const outcome = await prisma.$transaction(async (tx) => {
    await expireUnsignedContracts(tx);
    const contract = await tx.contract.findUnique({ where: { publicToken: token } });
    if (!contract || !contract.termsSnapshot || !contract.contentHash) {
      return { ok: false as const, error: new AppError(404, "NOT_FOUND", "Contrato não encontrado.") };
    }
    if (contract.status === "ACTIVE" || contract.status === "COMPLETED") {
      return { ok: false as const, error: new AppError(409, "ALREADY_SIGNED", "Este contrato já foi assinado.") };
    }
    if (contract.status !== "AWAITING_SIGNATURE") {
      if (contract.cancelReason === signatureTimeoutReason) {
        return { ok: false as const, error: new AppError(409, "SIGNATURE_WINDOW_EXPIRED", signatureTimeoutReason) };
      }
      return { ok: false as const, error: new AppError(409, "INVALID_STATE", "Este contrato não está disponível para assinatura.") };
    }
    if (!contract.tokenExpiresAt || contract.tokenExpiresAt.getTime() < Date.now()) {
      return { ok: false as const, error: new AppError(409, "TOKEN_EXPIRED", "O link de assinatura expirou. Peça um novo link à loja.") };
    }
    if (
      onlyDigits(input.signerCpf) !== contract.lesseeCpf ||
      normalizeName(input.signerName) !== normalizeName(contract.lesseeName)
    ) {
      return { ok: false as const, error: new AppError(422, "SIGNER_MISMATCH", "Nome ou CPF não conferem com o contrato.") };
    }
    const hash = hashText(contract.termsSnapshot);
    if (hash !== contract.contentHash) {
      return { ok: false as const, error: new AppError(409, "HASH_MISMATCH", "O texto do contrato não confere. Peça um novo link à loja.") };
    }

    const signedAt = new Date();
    const claimed = await tx.contract.updateMany({
      where: {
        id: contract.id,
        status: "AWAITING_SIGNATURE",
        OR: [{ signatureDueAt: null }, { signatureDueAt: { gt: signedAt } }],
      },
      data: { status: "ACTIVE", signedAt, activatedAt: signedAt },
    });
    if (claimed.count !== 1) {
      const current = await tx.contract.findUnique({ where: { id: contract.id } });
      if (current?.status === "ACTIVE" || current?.status === "COMPLETED") {
        return { ok: false as const, error: new AppError(409, "ALREADY_SIGNED", "Este contrato já foi assinado.") };
      }
      return { ok: false as const, error: new AppError(409, "SIGNATURE_WINDOW_EXPIRED", signatureTimeoutReason) };
    }

    await tx.signature.create({
      data: {
        contractId: contract.id,
        signerName: input.signerName.trim(),
        signerCpf: onlyDigits(input.signerCpf),
        signaturePng: input.signaturePng,
        ip: meta.ip || null,
        userAgent: meta.userAgent.slice(0, 300) || null,
        contentHash: hash,
      },
    });
    const signed = await tx.contract.findUniqueOrThrow({
      where: { id: contract.id },
      include: { items: { select: { motorcycleId: true } } },
    });
    await tx.motorcycle.updateMany({
      where: { id: { in: heldMotorcycleIds(signed) } },
      data: { status: "RENTED" },
    });
    await tx.auditLog.create({
      data: { action: "contract.signed", entity: "Contract", entityId: contract.id },
    });
    return { ok: true as const, contract: await tx.contract.findUniqueOrThrow({ where: { id: contract.id }, include: contractInclude }) };
  });
  if (!outcome.ok) {
    if (outcome.error.code === "SIGNATURE_WINDOW_EXPIRED") await expireUnsignedContracts();
    throw outcome.error;
  }
  return outcome.contract;
}

export async function contractPreview(contract: ContractRecord): Promise<string | null> {
  if (contract.termsSnapshot) return null;
  const profile = await getStoreProfile();
  if (!profileIsComplete(profile)) return null;
  return contractTerms(contract, profile, new Date());
}

export async function listContractDocuments(contractId: string) {
  const exists = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true } });
  if (!exists) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  const docs = await prisma.contractDocument.findMany({
    where: { contractId },
    orderBy: { createdAt: "desc" },
    select: documentSummarySelect,
  });
  return docs.map((doc) => presentContractDocument(doc));
}

async function presentDocumentById(docId: string) {
  const doc = await prisma.contractDocument.findUniqueOrThrow({ where: { id: docId }, select: documentSummarySelect });
  return presentContractDocument(doc);
}

function customerNameForProof(contract: { lesseeName: string; customer: { name: string } }) {
  return contract.customer.name || contract.lesseeName;
}

export async function uploadContractDocument(
  contractId: string,
  actor: DocumentActor,
  input: ContractDocumentUploadInput | IdentityDocumentUploadInput,
) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      id: true,
      startDate: true,
      contractType: true,
      lesseeName: true,
      customer: { select: { name: true } },
    },
  });
  if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  if (input.kind === "CPF" || input.kind === "RG") {
    if (contract.contractType !== "MONTHLY") {
      throw new AppError(400, "INVALID_CONTRACT_TYPE", "Os anexos de CPF e RG estão disponíveis apenas para contratos de locação mensal.");
    }
    const identity = decodeContractFile(input, input.kind, input.kind.toLowerCase());
    return saveContractDocument(contractId, actor, input.kind, { ...identity, issuedAt: null }, "PENDING", {}, null, null);
  }

  if (input.kind !== "ADDRESS_PROOF") {
    throw new AppError(422, "VALIDATION", "Tipo de documento inválido.");
  }
  const decoded = decodeAddressProofUpload(input, dateToIso(contract.startDate));

  let columns: ReturnType<typeof validationColumns> | Record<string, never> = {};
  let status: "PENDING" | "APPROVED" | "REJECTED" | "UNAVAILABLE" | "OVERRIDDEN" = "PENDING";
  let analysis: AddressProofAnalysis | null = null;
  let override: { reason: string; byId: string; byName: string } | null = null;
  if (addressProofValidationEnabled()) {
    // Substituição: roda a validação de novo. Reprovado ou indisponível é salvo com esse status
    // (o PDF fica bloqueado) e pode ser liberado depois por um administrador.
    analysis = await analyzeAddressProof({
      mimeType: decoded.mimeType,
      dataBase64: Buffer.from(decoded.data).toString("base64"),
      customerName: customerNameForProof(contract),
      startDate: dateToIso(contract.startDate),
      informedIssuedAt: input.issuedAt,
    });
    status = analysis.status;
    if (analysis.status !== "APPROVED" && input.overrideReason?.trim()) {
      const resolved = resolveAddressProofValidation(analysis, input.overrideReason, actor);
      status = resolved.status;
      override = resolved.override;
    }
    columns = validationColumns(analysis, status === "OVERRIDDEN" ? "OVERRIDDEN" : "APPROVED", override);
  }

  return saveContractDocument(contractId, actor, input.kind, decoded, status, columns, analysis, override);
}

async function saveContractDocument(
  contractId: string,
  actor: DocumentActor,
  kind: "ADDRESS_PROOF" | "CPF" | "RG",
  decoded: { fileName: string; mimeType: string; data: Uint8Array<ArrayBuffer>; sizeBytes: number; issuedAt: Date | null },
  status: DocumentSummaryRow["validationStatus"],
  columns: ReturnType<typeof validationColumns> | Record<string, never>,
  analysis: AddressProofAnalysis | null,
  override: { reason: string; byId: string; byName: string } | null,
) {
  const created = await prisma.$transaction(async (tx) => {
    await tx.contractDocument.deleteMany({
      where: { contractId, kind },
    });
    const doc = await tx.contractDocument.create({
      data: {
        contractId,
        kind,
        fileName: decoded.fileName,
        mimeType: decoded.mimeType,
        sizeBytes: decoded.sizeBytes,
        data: decoded.data,
        issuedAt: decoded.issuedAt,
        uploadedBy: actor.id,
        ...columns,
        validationStatus: status,
      },
      select: documentSummarySelect,
    });
    await tx.auditLog.create({
      data: {
        employeeId: actor.id,
        action: "contract.document_uploaded",
        entity: "ContractDocument",
        entityId: doc.id,
        metadata: {
          contractId,
          kind: doc.kind,
          fileName: doc.fileName,
          validationStatus: status,
          ...(analysis
            ? {
                reasons: analysis.reasons,
                sha256: analysis.sha256,
                overrideReason: override?.reason ?? null,
              }
            : {}),
        },
      },
    });
    return doc;
  });

  return presentContractDocument(created);
}

/** Revalida o comprovante salvo (somente administrador). Ignora o cache para consultar a IA de novo. */
export async function revalidateContractDocument(contractId: string, docId: string, actor: DocumentActor) {
  if (actor.role !== "ADMIN") {
    throw new AppError(403, "FORBIDDEN", "Apenas um administrador pode revalidar o comprovante de endereço.");
  }
  assertAddressProofValidationEnabled();
  const doc = await prisma.contractDocument.findFirst({
    where: { id: docId, contractId },
    include: {
      contract: {
        select: { startDate: true, contractType: true, lesseeName: true, customer: { select: { name: true } } },
      },
    },
  });
  if (!doc) throw new AppError(404, "NOT_FOUND", "Documento não encontrado.");
  if (doc.kind !== "ADDRESS_PROOF" || !doc.issuedAt) {
    throw new AppError(409, "DOCUMENT_VALIDATION_NOT_APPLICABLE", "Somente o comprovante de endereço passa por validação.");
  }
  const analysis = await analyzeAddressProof(
    {
      mimeType: doc.mimeType,
      dataBase64: Buffer.from(doc.data).toString("base64"),
      customerName: customerNameForProof(doc.contract),
      startDate: dateToIso(doc.contract.startDate),
      informedIssuedAt: dateToIso(doc.issuedAt),
    },
    { skipCache: true },
  );
  // Uma liberação manual anterior continua valendo se a nova leitura não aprovar.
  const keepOverride = doc.validationStatus === "OVERRIDDEN" && analysis.status !== "APPROVED";
  const columns = validationColumns(analysis, "APPROVED", null);
  await prisma.$transaction(async (tx) => {
    await tx.contractDocument.update({
      where: { id: doc.id },
      data: {
        ...columns,
        validationStatus: keepOverride ? "OVERRIDDEN" : analysis.status,
        ...(keepOverride
          ? { overrideReason: doc.overrideReason, overrideBy: doc.overrideBy, overrideAt: doc.overrideAt }
          : {}),
      },
    });
    await tx.auditLog.create({
      data: {
        employeeId: actor.id,
        action: "contract.address_proof_revalidated",
        entity: "ContractDocument",
        entityId: doc.id,
        metadata: {
          contractId,
          previousStatus: doc.validationStatus,
          status: keepOverride ? "OVERRIDDEN" : analysis.status,
          reasons: analysis.reasons,
          sha256: analysis.sha256,
        },
      },
    });
  });
  return presentDocumentById(doc.id);
}

/** Liberação manual do comprovante por administrador, com motivo registrado. */
export async function overrideContractDocument(
  contractId: string,
  docId: string,
  actor: DocumentActor,
  reason: string,
) {
  if (actor.role !== "ADMIN") {
    throw new AppError(403, "FORBIDDEN", "Apenas um administrador pode liberar manualmente o comprovante de endereço.");
  }
  assertAddressProofValidationEnabled();
  const doc = await prisma.contractDocument.findFirst({
    where: { id: docId, contractId },
    select: { id: true, kind: true, validationStatus: true },
  });
  if (!doc) throw new AppError(404, "NOT_FOUND", "Documento não encontrado.");
  if (doc.kind !== "ADDRESS_PROOF") {
    throw new AppError(409, "DOCUMENT_VALIDATION_NOT_APPLICABLE", "Somente o comprovante de endereço passa por validação.");
  }
  if (doc.validationStatus === "APPROVED") {
    throw new AppError(409, "ALREADY_APPROVED", "Este comprovante já foi aprovado na validação automática.");
  }
  const trimmed = reason.trim();
  await prisma.$transaction(async (tx) => {
    await tx.contractDocument.update({
      where: { id: doc.id },
      data: {
        validationStatus: "OVERRIDDEN",
        overrideReason: trimmed,
        overrideBy: actor.name,
        overrideAt: new Date(),
      },
    });
    await tx.auditLog.create({
      data: {
        employeeId: actor.id,
        action: "contract.address_proof_overridden",
        entity: "ContractDocument",
        entityId: doc.id,
        metadata: { contractId, previousStatus: doc.validationStatus, overrideReason: trimmed },
      },
    });
  });
  return presentDocumentById(doc.id);
}

export async function getContractDocumentWithData(contractId: string, docId: string) {
  const doc = await prisma.contractDocument.findFirst({
    where: { id: docId, contractId },
  });
  if (!doc) throw new AppError(404, "NOT_FOUND", "Documento não encontrado.");
  return doc;
}

export async function deleteContractDocument(contractId: string, docId: string, employeeId: string) {
  const doc = await prisma.contractDocument.findFirst({
    where: { id: docId, contractId },
    select: { id: true, fileName: true, kind: true },
  });
  if (!doc) throw new AppError(404, "NOT_FOUND", "Documento não encontrado.");
  await prisma.$transaction(async (tx) => {
    await tx.contractDocument.delete({ where: { id: doc.id } });
    await tx.auditLog.create({
      data: {
        employeeId,
        action: "contract.document_deleted",
        entity: "ContractDocument",
        entityId: doc.id,
        metadata: { contractId, kind: doc.kind, fileName: doc.fileName },
      },
    });
  });
}

export async function getMonthlyContractSheetDataForPdf(contractId: string) {
  const [contract, profile] = await Promise.all([
    prisma.contract.findUnique({
      where: { id: contractId },
      include: contractInclude,
    }),
    getStoreProfile(),
  ]);
  if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  if (contract.contractType !== "MONTHLY") {
    throw new AppError(400, "INVALID_CONTRACT_TYPE", "O PDF formal está disponível apenas para contratos de locação mensal.");
  }
  const addressProof = contract.documents.find((doc) => doc.kind === "ADDRESS_PROOF");
  if (!addressProof) {
    throw new AppError(
      422,
      "ADDRESS_PROOF_REQUIRED",
      "Anexe o comprovante de endereço do titular antes de gerar o PDF do contrato mensal.",
    );
  }
  if (!canUseAddressProof(addressProof.validationStatus, addressProofValidationEnabled())) {
    const label =
      addressProof.validationStatus === "PENDING"
        ? "ainda não foi validado"
        : addressProof.validationStatus === "UNAVAILABLE"
          ? "não pôde ser validado automaticamente"
          : "foi reprovado na validação automática";
    throw new AppError(
      422,
      "ADDRESS_PROOF_NOT_APPROVED",
      "O comprovante de endereço " +
        label +
        ". Valide o comprovante ou peça a um administrador para liberá-lo antes de gerar o PDF.",
    );
  }
  const sheetData = buildMonthlySheetDataFromInput({
    number: contract.number,
    contractType: contract.contractType,
    profile,
    customerName: contract.lesseeName || contract.customer.name,
    customerCpf: contract.lesseeCpf || contract.customer.cpf,
    customerRg: contract.customer.rg,
    customerBirthDate: contract.customer.birthDate,
    customerEmail: contract.customer.email,
    customerPhone: contract.customer.phone,
    customerAddress: customerAddressLine(contract.customer),
    cnh: contract.customer.cnh,
    cnhExpiry: contract.customer.cnhExpiry,
    motorcycles: contractBikes(contract),
    startDate: dateToIso(contract.startDate),
    expectedEndDate: dateToIso(contract.expectedEndDate),
    billingMode: contract.billingMode,
    packageName: contract.packageName,
    startTime: contract.startTime,
    endTime: contract.endTime,
    dailyRateCents: contract.dailyRateCents,
    depositCents: contract.depositCents,
    planNameSnapshot: contract.planNameSnapshot,
    planBillingCycle: contract.planBillingCycle,
    planPriceCents: contract.planPriceCents,
    planIncludedKm: contract.planIncludedKm,
    planExtraKmCents: contract.planExtraKmCents,
    planBatteriesCount: contract.planBatteriesCount,
    planIncludedItems: contract.planIncludedItems,
    planMinMonths: contract.planMinMonths,
    planDueDay: contract.planDueDay,
    planTerminationFeePct: contract.planTerminationFeePct,
    createdAt: contract.createdAt,
    issuedAt: contract.signedAt ?? contract.createdAt,
  });
  return { contract, sheetData };
}
