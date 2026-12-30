import {
  ADDRESS_PROOF_OVERRIDE_MIN_REASON,
  addressProofDocumentTypeLabel,
  addressProofValidationLabel,
  formatDateBR,
  formatDateTimeBR,
  type AddressProofDocumentType,
  type AddressProofExtraction,
  type AddressProofValidationStatus,
} from "@eletrorent/shared";
import { useState, type ReactNode } from "react";

export type AddressProofExtractedView = Partial<AddressProofExtraction> & {
  informedIssuedAt?: string | null;
  dateMismatch?: boolean;
  suggestedIssuedAt?: string | null;
};

export type AddressProofAnalysisView = {
  status: AddressProofValidationStatus;
  reasons: string[];
  extracted: AddressProofExtractedView | null;
  suggestedIssuedAt?: string | null;
  aiProvider?: string | null;
  aiModel?: string | null;
  validatedAt?: string | null;
  cached?: boolean;
};

const STATUS_STYLE: Record<AddressProofValidationStatus, { box: string; pill: string }> = {
  APPROVED: { box: "border-green-600 bg-green-50", pill: "bg-green-600 text-white" },
  OVERRIDDEN: { box: "border-green-600 bg-green-50", pill: "bg-green-700 text-white" },
  REJECTED: { box: "border-red-600 bg-red-50", pill: "bg-red-600 text-white" },
  UNAVAILABLE: { box: "border-amber-500 bg-amber-50", pill: "bg-amber-500 text-ink" },
  PENDING: { box: "border-ink/20 bg-canvas", pill: "bg-ink/70 text-white" },
};

function typeLabel(extracted: AddressProofExtractedView | null): string {
  if (!extracted?.documentType) return "—";
  const key = extracted.documentType as AddressProofDocumentType;
  return addressProofDocumentTypeLabel[key] ?? extracted.documentTypeText ?? "Outro documento";
}

function readDate(extracted: AddressProofExtractedView | null, suggested?: string | null): string {
  const value = suggested ?? extracted?.suggestedIssuedAt ?? extracted?.issueDate ?? extracted?.dueDate ?? null;
  if (!value) return extracted?.referenceMonth ? "Mês de referência " + extracted.referenceMonth : "Não lida";
  const source = extracted?.issueDate ? "emissão" : extracted?.dueDate ? "vencimento" : "mês de referência";
  return formatDateBR(value) + " (" + source + ")";
}

export function AddressProofStatusPill({ status }: { status: AddressProofValidationStatus }) {
  return (
    <span className={"inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold " + STATUS_STYLE[status].pill}>
      {addressProofValidationLabel[status]}
    </span>
  );
}

export function AddressProofValidationCard({
  analysis,
  loading,
  isAdmin,
  customerName,
  override,
  extra,
}: {
  analysis: AddressProofAnalysisView | null;
  loading?: boolean;
  isAdmin: boolean;
  customerName?: string | null;
  override?: {
    enabled: boolean;
    reason: string;
    onReasonChange: (value: string) => void;
    done?: { byName: string | null; at: string | null; reason: string | null } | null;
    onConfirm?: () => void;
    confirmLabel?: string;
    busy?: boolean;
  };
  extra?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (loading) {
    return (
      <div className="rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm" role="status">
        Analisando o comprovante de endereço com IA...
      </div>
    );
  }
  if (!analysis) return null;
  const status = analysis.status;
  const style = STATUS_STYLE[status];
  const extracted = analysis.extracted;
  const needsRelease = status === "REJECTED" || status === "UNAVAILABLE" || status === "PENDING";
  const showOverrideForm = needsRelease && isAdmin && override?.enabled;
  const reasonLength = override?.reason.trim().length ?? 0;

  return (
    <div className={"space-y-3 rounded-xl border px-4 py-3 text-sm " + style.box} data-testid="address-proof-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">Validação do comprovante de endereço</p>
        <AddressProofStatusPill status={status} />
      </div>

      {status === "PENDING" ? (
        <p>Este comprovante ainda não passou pela validação automática. Use "Revalidar" (administrador) ou libere manualmente.</p>
      ) : null}

      {extracted ? (
        <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-ink/60">Tipo de documento</dt>
            <dd className="font-semibold">{typeLabel(extracted)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/60">Titular lido</dt>
            <dd className="font-semibold">{extracted.holderName || "Não lido"}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/60">Data lida</dt>
            <dd className="font-semibold">{readDate(extracted, analysis.suggestedIssuedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/60">Cliente cadastrado</dt>
            <dd className="font-semibold">{customerName || "—"}</dd>
          </div>
          {extracted.addressText ? (
            <div className="sm:col-span-2">
              <dt className="text-xs text-ink/60">Endereço lido</dt>
              <dd>
                {extracted.addressText}
                {extracted.zipCode ? " · CEP " + extracted.zipCode : ""}
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      {analysis.reasons.length > 0 && status !== "APPROVED" ? (
        <ul className="list-disc space-y-1 pl-5">
          {analysis.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      ) : null}
      {status === "APPROVED" && analysis.reasons.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-xs">
          {analysis.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      ) : null}

      {status === "OVERRIDDEN" && override?.done ? (
        <p>
          Liberado manualmente por <strong>{override.done.byName || "administrador"}</strong>
          {override.done.at ? " em " + formatDateTimeBR(override.done.at) : ""}. Motivo: {override.done.reason || "—"}
        </p>
      ) : null}

      {needsRelease && !isAdmin ? (
        <p className="font-semibold">
          O contrato mensal só pode seguir com o comprovante aprovado. Peça a um administrador para liberar manualmente.
        </p>
      ) : null}

      {showOverrideForm && override ? (
        <div className="space-y-2 rounded-lg border border-ink/10 bg-white p-3">
          {open || !override.onConfirm ? (
            <>
              <label className="block">
                <span className="label">Motivo da liberação manual (mínimo {ADDRESS_PROOF_OVERRIDE_MIN_REASON} caracteres)</span>
                <textarea
                  className="area min-h-16"
                  value={override.reason}
                  onChange={(event) => override.onReasonChange(event.target.value)}
                  placeholder="Ex.: comprovante em nome do titular, conferido pessoalmente com o documento original."
                />
              </label>
              {override.onConfirm ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={override.busy || reasonLength < ADDRESS_PROOF_OVERRIDE_MIN_REASON}
                    onClick={override.onConfirm}
                  >
                    {override.busy ? "Liberando..." : (override.confirmLabel ?? "Confirmar liberação")}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
                    Cancelar
                  </button>
                </div>
              ) : (
                <p className="text-xs text-ink/70">
                  {reasonLength >= ADDRESS_PROOF_OVERRIDE_MIN_REASON
                    ? "A liberação será registrada com seu nome, a data e o motivo ao salvar."
                    : "Escreva o motivo para liberar manualmente."}
                </p>
              )}
            </>
          ) : (
            <button type="button" className="btn-secondary" onClick={() => setOpen(true)}>
              Liberar manualmente
            </button>
          )}
        </div>
      ) : null}

      {extra}

      {analysis.aiProvider ? (
        <p className="text-[11px] text-ink/50">
          Leitura por IA: {analysis.aiProvider}
          {analysis.aiModel ? " · " + analysis.aiModel : ""}
          {analysis.validatedAt ? " · " + formatDateTimeBR(analysis.validatedAt) : ""}
        </p>
      ) : null}
    </div>
  );
}
