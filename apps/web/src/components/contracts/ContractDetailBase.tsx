import { reportApiErrors, reportFormErrors } from "../../lib/formValidationDom";
import {
  canUseAddressProof,
  isAddressProofRecent,
  customerAddressLine,
  equipmentSheet,
  contractSheetMatchesSnapshot,
  extraHourChargeCents,
  monthlyContractBillingPeriods,
  rentalPackageLabel,
  monthlyContractSheetMatchesSnapshot,
  formatBRL,
  formatDateAtTime,
  formatDateBR,
  formatDateTimeBR,
  maskBRLInput,
  reaisToCents,
  SIGNATURE_WINDOW_MINUTES,
  formatPhone,
  toWhatsappNumber,
  messageStatusLabel,
  type ContractSheetData,
  type ContractStatus,
  type MessageStatus,
  dateIsoInTimeZone,
  type MonthlyContractSheetData,
  type PlanBillingCycle,
  type AddressProofValidationStatus,
} from "@eletrorent/shared";
import { FormEvent, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "../../lib/api";
import { downloadContractPdf, downloadInspectionPdf, formatFileSize, readAddressProofFile } from "../../lib/files";
import { useAddressProofValidation } from "../../lib/addressProofValidation";
import { FilePicker } from "../FilePicker";
import { ContractEmailCard } from "./ContractEmailCard";
import { IdentityDocumentCard } from "./IdentityDocumentCard";
import {
  AddressProofValidationCard,
  type AddressProofAnalysisView,
  type AddressProofExtractedView,
} from "../AddressProofValidationCard";
import { useAuth } from "../../lib/auth";
import { useNotice } from "../NoticeDialog";
import { Banner, Field, StatusPill } from "../ui";

type Delivery = { status: MessageStatus; error: string | null } | null;
type ChargeReason = "LATE_RETURN" | "PICKUP";
type ChargeLine = { key: string; reason: "" | ChargeReason; amount: string };

export type ContractDetailData = {
  id: string;
  number: number;
  code: string;
  contractType?: "STANDARD" | "MONTHLY";
  rentalPlanId?: string | null;
  planNameSnapshot?: string | null;
  planBillingCycle?: PlanBillingCycle | null;
  planPriceCents?: number | null;
  planIncludedKm?: number | null;
  planExtraKmCents?: number | null;
  planBatteriesCount?: number | null;
  planIncludedItems?: string | null;
  planMinMonths?: number | null;
  planDueDay?: number | null;
  planTerminationFeePct?: number | null;
  storeProfile?: {
    legalName: string;
    tradeName: string;
    cnpj: string;
    address: string;
    city: string;
    phone: string;
    email?: string;
    representativeName?: string;
    representativeCpf?: string;
    authorizedMunicipalities?: string;
    insuranceProvider?: string;
    insurancePolicy?: string;
    insuranceValidity?: string;
    insuranceCoverage?: string;
    insuranceExclusions?: string;
    insuranceDeductible?: string;
    insuranceClaimInstructions?: string;
  } | null;
  status: ContractStatus;
  startDate: string;
  expectedEndDate: string;
  billingMode: "DAILY" | "HOURS";
  packageName: string;
  extraHourCents: number | null;
  chargeDescription: string;
  discountCents: number;
  charges: { id: string; reason: ChargeReason; amountCents: number }[];
  startTime: string;
  endTime: string;
  days: number;
  dailyRateCents: number;
  depositCents: number;
  totalCents: number;
  notes: string | null;
  lesseeName: string | null;
  lesseeCpf: string | null;
  termsSnapshot: string | null;
  previewTerms: string | null;
  profileReady: boolean | null;
  contentHash: string | null;
  signingUrl: string | null;
  tokenExpiresAt: string | null;
  signatureDueAt: string | null;
  signedAt: string | null;
  completedAt: string | null;
  cancelReason: string | null;
  customer: {
    id?: string;
    name: string;
    phone: string;
    cpf: string;
    rg?: string | null;
    birthDate?: string | null;
    age?: number | null;
    email?: string | null;
    cnh?: string | null;
    cnhExpiry?: string | null;
    address: string | null;
    streetNumber: string | null;
    complement: string | null;
    district: string | null;
    zipCode: string | null;
  };
  motorcycle: {
    code: string;
    brand: string;
    model: string;
    year?: number;
    color?: string;
    plate?: string | null;
    chassis?: string | null;
    assetValueCents: number;
    maxWeightKg: number;
  };
  items: {
    code: string;
    brand: string;
    model: string;
    year?: number;
    color?: string;
    plate?: string | null;
    chassis?: string | null;
    assetValueCents: number;
    maxWeightKg: number;
  }[];
  createdAt: string;
  createdBy: { name: string };
  signature: { signerName: string; signedAt: string; signaturePng: string; contentHash: string } | null;
  messages: { id: string; channel?: string; to?: string; status: MessageStatus; error: string | null; createdAt: string }[];
  documents?: {
    id: string;
    kind: "ADDRESS_PROOF" | "CPF" | "RG";
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    issuedAt: string | null;
    uploadedBy: string | null;
    createdAt: string;
    validationStatus?: AddressProofValidationStatus;
    validationReasons?: string[];
    aiProvider?: string | null;
    aiModel?: string | null;
    extracted?: AddressProofExtractedView | null;
    validatedAt?: string | null;
    overrideReason?: string | null;
    overrideBy?: string | null;
    overrideByName?: string | null;
    overrideAt?: string | null;
  }[];
};

type Contract = ContractDetailData;
type ContractDocumentView = NonNullable<Contract["documents"]>[number];

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function deliveryNotice(delivery: Delivery) {
  if (!delivery) return { message: "Link gerado. Nenhuma mensagem foi enviada." };
  if (delivery.status === "SENT") return { message: "A API do WhatsApp aceitou a mensagem." };
  if (delivery.status === "NOT_CONFIGURED") {
    return { title: "Atenção", message: "O link existe, mas o WhatsApp não está configurado. Nenhuma mensagem foi enviada." };
  }
  return { title: "Atenção", message: `O WhatsApp recusou o envio. ${delivery.error ?? ""}`.trim() };
}

export type ContractDetailViewProps = {
  contract: ContractDetailData;
  previsto: string;
  additionalCents: number;
  discountCents: number;
  downloadingPdf: boolean;
  downloadingInspection: boolean;
  proofCleared: boolean;
  pdfBlockedReason: string;
  onDownloadPdf: () => void;
  onDownloadInspection: () => void;
  dialog: ReactNode;
  notices: ReactNode;
  operations: ReactNode;
};

export function ContractDetailBase({ initialContract, View }: { initialContract: Contract; View: ComponentType<ContractDetailViewProps> }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState<Contract | null>(initialContract);
  const [error, setError] = useState("");
  const notice = useNotice();
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingInspection, setDownloadingInspection] = useState(false);
  const [proofBusy, setProofBusy] = useState(false);
  const [proofError, setProofError] = useState("");
  const [proofIssuedAt, setProofIssuedAt] = useState("");
  const [proofFile, setProofFile] = useState<{ fileName: string; mimeType: "application/pdf" | "image/jpeg" | "image/png"; dataBase64: string; sizeBytes: number } | null>(null);
  const [showReplaceProof, setShowReplaceProof] = useState(false);
  const [proofAnalysis, setProofAnalysis] = useState<(AddressProofAnalysisView & { canOverride?: boolean }) | null>(null);
  const [proofAnalyzing, setProofAnalyzing] = useState(false);
  const [proofOverrideReason, setProofOverrideReason] = useState("");
  const [releaseReason, setReleaseReason] = useState("");
  const [validationBusy, setValidationBusy] = useState(false);
  const proofSeq = useRef(0);
  const { proofValidation, loadProofValidation } = useAddressProofValidation();
  const { employee: sessionEmployee } = useAuth();
  const isAdmin = sessionEmployee?.role === "ADMIN";
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setContract(initialContract);
  }, [initialContract]);

  async function run(action: () => Promise<{ title?: string; message: string; after?: () => void } | void>) {
    if (notice.active) return;
    setBusy(true);
    setError("");
    try {
      const result = await action();
      if (result) notice.open(result.message, { title: result.title, then: result.after });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível concluir a operação.");
    } finally {
      setBusy(false);
    }
  }

  async function issue(event: FormEvent) {
    event.preventDefault();
    await run(async () => {
      const result = await api<{ contract: Contract; delivery: Delivery }>(`/api/contracts/${id}/issue`, {
        method: "POST",
      });
      setContract(result.contract);
      return deliveryNotice(result.delivery);
    });
  }

  async function startMonthly() {
    await run(async () => {
      const next = await api<Contract>(`/api/contracts/${id}/start`, { method: "POST" });
      setContract(next);
      return { message: "Contrato iniciado. A locação está em andamento." };
    });
  }

  async function cancel(event: FormEvent) {
    event.preventDefault();
    await run(async () => {
      const next = await api<Contract>(`/api/contracts/${id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      setContract(next);
      setConfirmCancel(false);
      return { message: "Contrato cancelado e motocicleta liberada." };
    });
  }

  async function finishReturn() {
    if (!contract || busy || notice.active) return;
    setBusy(true);
    setError("");
    try {
      const next = await api<Contract>(`/api/contracts/${contract.id}/complete`, { method: "POST" });
      setContract(next);
      notice.open("A moto foi devolvida com sucesso.", { then: () => navigate("/contratos") });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível registrar a devolução.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    if (!contract?.signingUrl) return;
    try {
      await navigator.clipboard.writeText(contract.signingUrl);
      setCopied(true);
    } catch {
      setCopied(false);
      setError("Não foi possível copiar automaticamente. Selecione o link e copie.");
    }
  }

  async function handleDownloadPdf() {
    if (!contract || downloadingPdf) return;
    setDownloadingPdf(true);
    setError("");
    try {
      await downloadContractPdf(contract.id, `contrato-locacao-mensal-${contract.number}.pdf`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível baixar o PDF.");
    } finally {
      setDownloadingPdf(false);
    }
  }

  async function handleDownloadInspectionPdf() {
    if (!contract || downloadingInspection) return;
    setDownloadingInspection(true);
    setError("");
    try {
      await downloadInspectionPdf(contract.id, "termo-vistoria-" + contract.number + ".pdf");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível baixar o termo de vistoria.");
    } finally {
      setDownloadingInspection(false);
    }
  }

  async function onPickProofFile(file: File | null) {
    setProofError("");
    if (!file) {
      setProofFile(null);
      return;
    }
    try {
      const loaded = await readAddressProofFile(file);
      setProofFile(loaded);
      setProofOverrideReason("");
      if (contract) await analyzeProofFile(loaded, contract);
    } catch (err) {
      setProofFile(null);
      setProofAnalysis(null);
      setProofError(err instanceof Error ? err.message : "Arquivo inválido.");
    }
  }

  async function analyzeProofFile(
    file: { fileName: string; mimeType: string; dataBase64: string },
    target: Contract,
  ) {
    const seq = ++proofSeq.current;
    try {
      if (!(await loadProofValidation())) return;
    } catch {
      return;
    }
    if (seq !== proofSeq.current) return;
    setProofAnalyzing(true);
    setProofAnalysis(null);
    try {
      const result = await api<AddressProofAnalysisView & { canOverride?: boolean }>("/api/address-proof/analyze", {
        method: "POST",
        body: JSON.stringify({
          customerId: target.customer.id ?? "",
          startDate: target.startDate,
          fileName: file.fileName,
          mimeType: file.mimeType,
          dataBase64: file.dataBase64,
        }),
      });
      if (seq !== proofSeq.current) return;
      setProofAnalysis(result);
      if (result.suggestedIssuedAt) setProofIssuedAt(result.suggestedIssuedAt);
    } catch (err) {
      if (seq !== proofSeq.current) return;
      setProofAnalysis({
        status: "UNAVAILABLE",
        reasons: [err instanceof ApiError ? err.message : "Não foi possível validar o comprovante automaticamente."],
        extracted: null,
      });
    } finally {
      if (seq === proofSeq.current) setProofAnalyzing(false);
    }
  }

  function replaceProofDocument(updated: ContractDocumentView) {
    setContract((current) =>
      current
        ? { ...current, documents: [updated, ...(current.documents ?? []).filter((d) => d.kind !== "ADDRESS_PROOF")] }
        : current,
    );
  }

  async function handleRevalidate(docId: string) {
    if (!contract || validationBusy || proofValidation !== true) return;
    setValidationBusy(true);
    setProofError("");
    try {
      const updated = await api<ContractDocumentView>(`/api/contracts/${contract.id}/documents/${docId}/revalidate`, {
        method: "POST",
      });
      replaceProofDocument(updated);
      notice.open("Comprovante revalidado.");
    } catch (err) {
      setProofError(err instanceof ApiError ? err.message : "Não foi possível revalidar o comprovante.");
    } finally {
      setValidationBusy(false);
    }
  }

  async function handleOverride(docId: string) {
    if (!contract || validationBusy || proofValidation !== true) return;
    setValidationBusy(true);
    setProofError("");
    try {
      const updated = await api<ContractDocumentView>(`/api/contracts/${contract.id}/documents/${docId}/override`, {
        method: "POST",
        body: JSON.stringify({ reason: releaseReason.trim() }),
      });
      replaceProofDocument(updated);
      setReleaseReason("");
      notice.open("Comprovante liberado manualmente.");
    } catch (err) {
      setProofError(err instanceof ApiError ? err.message : "Não foi possível liberar o comprovante.");
    } finally {
      setValidationBusy(false);
    }
  }

  async function handleUploadProof(event: FormEvent) {
    event.preventDefault();
    if (!contract || proofBusy) return;
    if (!proofFile) {
      setProofError("Selecione um arquivo PDF, JPG ou PNG de até 5 MB.");
      return;
    }
    if (!proofIssuedAt) {
      setProofError("Informe a data de emissão do comprovante.");
      return;
    }
    let validationActive = proofValidation;
    if (validationActive === null) {
      try {
        validationActive = await loadProofValidation();
      } catch {
        validationActive = null;
      }
    }
    if (validationActive === false && !isAddressProofRecent(proofIssuedAt, contract.startDate, 3)) {
      setProofError("O comprovante precisa ter sido emitido nos últimos 3 meses em relação à data de início do contrato.");
      return;
    }
    if (validationActive === true && proofAnalyzing) {
      setProofError("Aguarde a validação do comprovante de endereço.");
      return;
    }
    const uploadApproved = proofAnalysis?.status === "APPROVED";
    const uploadOverrideOk = validationActive === true && isAdmin && proofOverrideReason.trim().length >= 10;
    setProofBusy(true);
    setProofError("");
    try {
      const uploaded = await api<NonNullable<Contract["documents"]>[number]>(`/api/contracts/${contract.id}/documents`, {
        method: "POST",
        body: JSON.stringify({
          kind: "ADDRESS_PROOF",
          fileName: proofFile.fileName,
          mimeType: proofFile.mimeType,
          issuedAt: proofIssuedAt,
          dataBase64: proofFile.dataBase64,
          ...(!uploadApproved && uploadOverrideOk ? { overrideReason: proofOverrideReason.trim() } : {}),
        }),
      });
      replaceProofDocument(uploaded);
      setProofFile(null);
      setProofIssuedAt("");
      setProofAnalysis(null);
      setProofOverrideReason("");
      setShowReplaceProof(false);
      notice.open(
        canUseAddressProof(uploaded.validationStatus, validationActive === true)
          ? "Comprovante de endereço salvo."
          : "Comprovante salvo, mas não aprovado na validação. O PDF fica bloqueado até a aprovação ou liberação por um administrador.",
      );
    } catch (err) {
      setProofError(err instanceof ApiError ? err.message : "Não foi possível enviar o comprovante.");
    } finally {
      setProofBusy(false);
    }
  }

  async function handleDeleteProof(docId: string) {
    if (!contract || proofBusy) return;
    setProofBusy(true);
    setProofError("");
    try {
      await api(`/api/contracts/${contract.id}/documents/${docId}`, { method: "DELETE" });
      setContract((current) =>
        current ? { ...current, documents: (current.documents ?? []).filter((d) => d.id !== docId) } : current,
      );
      notice.open("Comprovante removido.");
    } catch (err) {
      setProofError(err instanceof ApiError ? err.message : "Não foi possível remover o comprovante.");
    } finally {
      setProofBusy(false);
    }
  }

  if (!contract) return <Banner tone="error">{error || "Contrato não encontrado."}</Banner>;

  const isMonthly = contract.contractType === "MONTHLY";
  const currentProof = contract.documents?.find((d) => d.kind === "ADDRESS_PROOF");
  const proofCleared = Boolean(
    currentProof && canUseAddressProof(currentProof.validationStatus, proofValidation === true),
  );
  const pdfBlockedReason = !currentProof
    ? "Anexe o comprovante de endereço do titular para liberar o PDF."
    : (currentProof.validationStatus ?? "PENDING") === "PENDING"
      ? "O comprovante de endereço ainda não foi validado. Valide ou peça a liberação de um administrador para gerar o PDF."
      : "O comprovante de endereço não foi aprovado. Troque o comprovante ou peça a liberação de um administrador para gerar o PDF.";
  const sheet = sheetData(contract);
  const monthlySheet = isMonthly ? monthlySheetData(contract) : null;
  const staleSnapshot = Boolean(
    contract.termsSnapshot &&
      (isMonthly && monthlySheet
        ? !monthlyContractSheetMatchesSnapshot(contract.termsSnapshot, monthlySheet)
        : !contractSheetMatchesSnapshot(contract.termsSnapshot, sheet)),
  );
  const late = contract.status === "ACTIVE" && todayIso() > contract.expectedEndDate;
  const canIssue = contract.status === "DRAFT" || contract.status === "AWAITING_SIGNATURE";
  const canOperate = contract.status === "DRAFT" || contract.status === "AWAITING_SIGNATURE" || contract.status === "ACTIVE";
  const additionalCents = contract.charges.reduce((sum, charge) => sum + charge.amountCents, 0);
  const discountCents = contract.discountCents ?? 0;
  const monthlyPeriods = isMonthly
    ? monthlyContractBillingPeriods(contract.startDate, contract.expectedEndDate, contract.planBillingCycle ?? "WEEKLY")
    : 0;
  const previsto = isMonthly
    ? `${monthlyPeriods} ${(contract.planBillingCycle ?? "WEEKLY") === "WEEKLY" ? (monthlyPeriods === 1 ? "semana" : "semanas") : (monthlyPeriods === 1 ? "mês" : "meses")} · ${formatBRL(contract.totalCents)}`
    : contract.billingMode === "HOURS"
      ? formatBRL(contract.totalCents)
      : `${contract.days} diária(s) · ${formatBRL(contract.totalCents)}`;

  return (
    <View
      contract={contract}
      previsto={previsto}
      additionalCents={additionalCents}
      discountCents={discountCents}
      downloadingPdf={downloadingPdf}
      downloadingInspection={downloadingInspection}
      proofCleared={proofCleared}
      pdfBlockedReason={pdfBlockedReason}
      onDownloadPdf={() => void handleDownloadPdf()}
      onDownloadInspection={() => void handleDownloadInspectionPdf()}
      dialog={notice.dialog}
      notices={
        <>
      {error ? <Banner tone="error">{error}</Banner> : null}
      {isMonthly && !proofCleared ? <Banner>{pdfBlockedReason}</Banner> : null}
      {late ? <Banner>A devolução prevista era {formatDateBR(contract.expectedEndDate)}. Nenhuma diária extra foi lançada automaticamente.</Banner> : null}
      {!isMonthly && contract.status === "AWAITING_SIGNATURE" && staleSnapshot ? (
        <Banner tone="error">Este link ainda congela o texto anterior. Gere um novo link para que a assinatura use este contrato.</Banner>
      ) : null}
        </>
      }
      operations={
        <>
      <section className="card space-y-3 p-5">
        <h2 className="font-bold">Contrato</h2>
        <p className="text-sm text-ink/70">Aberto por {contract.createdBy.name}. WhatsApp do cliente: {formatPhone(contract.customer.phone)}.</p>
        {contract.notes ? <p className="text-sm">Observação interna: {contract.notes}</p> : null}
        {contract.cancelReason ? <p className="text-sm">Motivo do cancelamento: {contract.cancelReason}</p> : null}
        {!contract.profileReady && !contract.termsSnapshot ? (
          <Banner>
            {isMonthly ? "Cadastre os dados da loja antes de enviar ou iniciar o contrato." : "Cadastre os dados da loja antes de emitir o link."} <Link className="font-semibold underline" to="/configuracoes">Abrir configurações</Link>
          </Banner>
        ) : null}
        {contract.contentHash ? <p className="break-all text-xs text-ink/50">SHA-256 {contract.contentHash}</p> : null}
      </section>

      {isMonthly ? (
        <>
        <h2 className="pt-2 text-lg font-bold">Documentos do cliente</h2>
        <section className="card space-y-3 p-5" aria-label="Comprovante de endereço">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold">Comprovante de endereço</h3>
              <p className="text-xs text-ink/70">Anexado a este contrato mensal (emitido nos últimos 3 meses, PDF/JPG/PNG até 5 MB).</p>
            </div>
            {contract.documents?.some((d) => d.kind === "ADDRESS_PROOF") && !showReplaceProof ? (
              <button type="button" className="btn-secondary" onClick={() => setShowReplaceProof(true)}>
                Substituir
              </button>
            ) : null}
          </div>
          {proofError ? <Banner tone="error">{proofError}</Banner> : null}
          {(() => {
            const proof = contract.documents?.find((d) => d.kind === "ADDRESS_PROOF");
            if (!proof) {
              return (
                <Banner>
                  Nenhum comprovante anexado a este contrato. Anexe o comprovante de endereço do titular para liberar o download do PDF formal.
                </Banner>
              );
            }
            const proofStatus = proof.validationStatus ?? "PENDING";
            return (
              <>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-canvas/60 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{proof.fileName}</p>
                  <p className="text-xs text-ink/70">
                    Emissão: {proof.issuedAt ? formatDateBR(proof.issuedAt) : "—"} · {formatFileSize(proof.sizeBytes)} · Enviado em {formatDateTimeBR(proof.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    className="btn-secondary"
                    href={`/api/contracts/${contract.id}/documents/${proof.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver
                  </a>
                  <a
                    className="btn-secondary"
                    href={`/api/contracts/${contract.id}/documents/${proof.id}?download=1`}
                  >
                    Baixar
                  </a>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={proofBusy}
                    onClick={() => void handleDeleteProof(proof.id)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
              {proofValidation === true && !showReplaceProof ? (
                <AddressProofValidationCard
                  analysis={{
                    status: proofStatus,
                    reasons: proof.validationReasons ?? [],
                    extracted: proof.extracted ?? null,
                    aiProvider: proof.aiProvider,
                    aiModel: proof.aiModel,
                    validatedAt: proof.validatedAt,
                  }}
                  isAdmin={isAdmin}
                  customerName={contract.customer.name}
                  override={{
                    enabled: true,
                    reason: releaseReason,
                    onReasonChange: setReleaseReason,
                    onConfirm: () => void handleOverride(proof.id),
                    busy: validationBusy,
                    done: { byName: proof.overrideByName ?? proof.overrideBy ?? null, at: proof.overrideAt ?? null, reason: proof.overrideReason ?? null },
                  }}
                  extra={
                    isAdmin ? (
                      <div>
                        <button type="button" className="btn-secondary" disabled={validationBusy} onClick={() => void handleRevalidate(proof.id)}>
                          {validationBusy ? "Aguarde..." : "Revalidar"}
                        </button>
                      </div>
                    ) : null
                  }
                />
              ) : null}
              </>
            );
          })()}

          {showReplaceProof || !contract.documents?.some((d) => d.kind === "ADDRESS_PROOF") ? (
            <form onSubmit={handleUploadProof} className="space-y-3 rounded-xl border border-ink/10 bg-canvas/40 p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Arquivo (PDF, JPG ou PNG até 5 MB)">
                  <FilePicker accept="application/pdf,image/jpeg,image/png" fileName={proofFile?.fileName} sizeBytes={proofFile?.sizeBytes} onSelect={(file) => void onPickProofFile(file)} />
                </Field>
                <Field label="Data de emissão do comprovante">
                  <input
                    className="field"
                    type="date"
                    value={proofIssuedAt}
                    onChange={(event) => {
                      setProofIssuedAt(event.target.value);
                      setProofError("");
                    }}
                  />
                </Field>
              </div>
              {proofValidation === true && proofFile ? (
                <AddressProofValidationCard
                  analysis={proofAnalysis}
                  loading={proofAnalyzing}
                  isAdmin={isAdmin}
                  customerName={contract.customer.name}
                  override={{ enabled: true, reason: proofOverrideReason, onReasonChange: setProofOverrideReason }}
                />
              ) : null}
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary" disabled={proofBusy || proofAnalyzing}>
                  {proofBusy ? "Enviando..." : "Salvar comprovante"}
                </button>
                {showReplaceProof ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={proofBusy}
                    onClick={() => {
                      setShowReplaceProof(false);
                      setProofFile(null);
                      setProofError("");
                    }}
                  >
                    Cancelar
                  </button>
                ) : null}
              </div>
            </form>
          ) : null}
        </section>
        <div className="grid gap-5 md:grid-cols-2">
          {(["CPF", "RG"] as const).map((kind) => (
            <IdentityDocumentCard
              key={contract.id + "-" + kind}
              contractId={contract.id}
              kind={kind}
              document={contract.documents?.find((d) => d.kind === kind)}
              onUploaded={(uploaded) =>
                setContract((current) =>
                  current
                    ? { ...current, documents: [uploaded, ...(current.documents ?? []).filter((d) => d.kind !== uploaded.kind)] }
                    : current,
                )
              }
              onDeleted={(documentId) =>
                setContract((current) =>
                  current ? { ...current, documents: (current.documents ?? []).filter((d) => d.id !== documentId) } : current,
                )
              }
              onNotice={(message) => notice.open(message)}
            />
          ))}
        </div>
        </>
      ) : null}

      {isMonthly && canOperate ? (
        <ContractEmailCard
          key={contract.id}
          contract={contract}
          blockedReason={proofCleared ? null : pdfBlockedReason}
          locked={busy || notice.active}
          onSent={setContract}
          onNotice={(message, title) => notice.open(message, { title })}
        />
      ) : null}

      {!isMonthly && contract.status === "AWAITING_SIGNATURE" && contract.signingUrl ? (
        <section className="card space-y-3 p-5">
          <h2 className="font-bold">Link de assinatura</h2>
          <input className="field" readOnly value={contract.signingUrl} onFocus={(event) => event.currentTarget.select()} />
          <p className="text-sm text-ink/70">
            {contract.signatureDueAt
              ? `O cliente tem ${SIGNATURE_WINDOW_MINUTES} minutos para assinar, até ${formatDateTimeBR(contract.signatureDueAt)}. Se esse tempo acabar sem assinatura, o contrato é cancelado e a moto volta a ficar disponível.`
              : contract.tokenExpiresAt
                ? `Disponível até ${formatDateTimeBR(contract.tokenExpiresAt)}.`
                : null}{" "}
            Gerar outro link invalida o anterior.
          </p>
          <button type="button" className="btn-secondary" onClick={() => void copyLink()}>{copied ? "Link copiado" : "Copiar link"}</button>
        </section>
      ) : null}

      {contract.signature ? (
        <section className="card p-5">
          <h2 className="font-bold">Assinatura</h2>
          <p className="mt-2 text-sm">{contract.signature.signerName} · {formatDateTimeBR(contract.signature.signedAt)}</p>
          <img src={contract.signature.signaturePng} alt="Assinatura do locatário" className="mt-3 max-h-32" />
        </section>
      ) : null}

      {canIssue && !isMonthly ? (
        <form onSubmit={issue} className="card space-y-3 p-5">
          <h2 className="font-bold">{contract.status === "DRAFT" ? "Emitir para assinatura" : "Gerar novo link"}</h2>
          <p className="text-sm text-ink/70">
            {contract.status === "DRAFT"
              ? "O link é gerado e enviado automaticamente pelo WhatsApp do cliente. O status só fica como enviado se a API da Meta aceitar a mensagem."
              : "O link anterior deixa de valer. O novo link é enviado automaticamente pelo WhatsApp. O status só fica como enviado se a API da Meta aceitar a mensagem."}
          </p>
          <button className="btn-primary" disabled={busy || notice.active}>{busy ? "Processando" : contract.status === "DRAFT" ? "Gerar link" : "Substituir link"}</button>
        </form>
      ) : null}

      {!isMonthly && contract.status === "AWAITING_SIGNATURE" ? (
        <div className="card p-5">
          <h2 className="font-bold">Reenviar o link atual</h2>
          <p className="mt-2 text-sm text-ink/70">Usa o mesmo link. Se a integração não estiver configurada, o histórico registra que nada foi enviado.</p>
          {contract.signingUrl ? (
            <a
              className="btn-secondary mt-3"
              href={`https://wa.me/${toWhatsappNumber(contract.customer.phone)}?text=${encodeURIComponent(contract.signingUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Enviar pelo WhatsApp
            </a>
          ) : (
            <button type="button" className="btn-secondary mt-3" disabled>Enviar pelo WhatsApp</button>
          )}
        </div>
      ) : null}

      {contract.messages.length > 0 ? (
        <section className="card p-5">
          <h2 className="font-bold">Envios</h2>
          <ul className="mt-3 space-y-3">
            {contract.messages.map((message) => (
              <li key={message.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>
                  {formatDateTimeBR(message.createdAt)}
                  {message.channel === "email" ? ` · E-mail para ${message.to}` : ""}
                </span>
                <StatusPill value={message.status} label={messageStatusLabel[message.status]} />
                {message.error ? <span className="w-full text-ink/70">{message.error}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {contract.status === "ACTIVE" ? (
        <section className="card p-5">
          <h2 className="font-bold">Devolução</h2>
          <p className="mt-2 text-sm text-ink/70">A despesa adicional entra no total. A devolução encerra a locação e libera a motocicleta.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" disabled={busy || notice.active} onClick={() => setReturnOpen(true)}>Registrar devolução</button>
            <button type="button" className="btn-secondary" disabled={busy || notice.active} onClick={() => setExpenseOpen(true)}>Despesa Adicional</button>
          </div>
        </section>
      ) : null}
      {returnOpen ? (
        <ReturnDialog
          locked={busy || notice.active}
          onClose={() => setReturnOpen(false)}
          onConfirm={() => {
            setReturnOpen(false);
            void finishReturn();
          }}
        />
      ) : null}
      {expenseOpen ? (
        <ExpenseDialog
          contract={contract}
          locked={busy || notice.active}
          onClose={() => setExpenseOpen(false)}
          onDone={(next) => {
            setContract(next);
            setExpenseOpen(false);
          }}
        />
      ) : null}

      {canOperate ? (
        <form onSubmit={cancel} className="card space-y-3 p-5">
          <h2 className="font-bold">Cancelar</h2>
          {confirmCancel ? (
            <>
              <textarea className="area min-h-24" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Motivo" />
              <button className="btn-secondary" disabled={busy || notice.active}>Confirmar cancelamento</button>
            </>
          ) : (
            <button type="button" className="btn-secondary" onClick={() => setConfirmCancel(true)}>Cancelar contrato</button>
          )}
        </form>
      ) : null}

      {isMonthly && canIssue ? (
        <section className="card space-y-3 p-5">
          <h2 className="font-bold">Iniciar contrato</h2>
          <p className="text-sm text-ink/70">A locação passa para "Em Locação" e a motocicleta fica locada.</p>
          <button type="button" className="btn-primary" disabled={busy || notice.active} onClick={() => void startMonthly()}>
            {busy ? "Processando" : "Iniciar Contrato"}
          </button>
        </section>
      ) : null}

      {contract.signedAt ? <p className="text-sm text-ink/60">Assinado em {formatDateTimeBR(contract.signedAt)}.</p> : null}
        </>
      }
    />
  );
}

function monthlySheetData(contract: Contract): MonthlyContractSheetData {
  const bikes = contract.items.length > 0 ? contract.items : [contract.motorcycle];
  return {
    number: contract.number,
    lessor: {
      legalName: contract.storeProfile?.legalName ?? "",
      tradeName: contract.storeProfile?.tradeName ?? "EletroRent",
      cnpj: contract.storeProfile?.cnpj ?? "",
      address: contract.storeProfile?.address ?? "",
      city: contract.storeProfile?.city ?? "",
      phone: contract.storeProfile?.phone ?? "",
      email: contract.storeProfile?.email ?? null,
      representativeName: contract.storeProfile?.representativeName ?? null,
      representativeCpf: contract.storeProfile?.representativeCpf ?? null,
      authorizedMunicipalities: contract.storeProfile?.authorizedMunicipalities ?? null,
      insuranceProvider: contract.storeProfile?.insuranceProvider ?? null,
      insurancePolicy: contract.storeProfile?.insurancePolicy ?? null,
      insuranceValidity: contract.storeProfile?.insuranceValidity ?? null,
      insuranceCoverage: contract.storeProfile?.insuranceCoverage ?? null,
      insuranceExclusions: contract.storeProfile?.insuranceExclusions ?? null,
      insuranceDeductible: contract.storeProfile?.insuranceDeductible ?? null,
      insuranceClaimInstructions: contract.storeProfile?.insuranceClaimInstructions ?? null,
    },
    lesseeName: contract.lesseeName || contract.customer.name,
    lesseeCpf: contract.lesseeCpf || contract.customer.cpf,
    lesseeRg: contract.customer.rg ?? null,
    lesseeBirthDate: contract.customer.birthDate ?? null,
    lesseeEmail: contract.customer.email ?? null,
    lesseePhone: contract.customer.phone,
    lesseeAddress: customerAddressLine(contract.customer),
    startDate: contract.startDate,
    expectedEndDate: contract.expectedEndDate,
    startTime: contract.startTime,
    vehicles: bikes.map((bike) => ({
      code: bike.code,
      brand: bike.brand,
      model: bike.model,
      year: bike.year ?? 0,
      color: bike.color ?? "",
      plate: bike.plate ?? null,
      chassis: bike.chassis ?? null,
      assetValueCents: bike.assetValueCents,
      maxWeightKg: bike.maxWeightKg,
    })),
    plan: {
      name: contract.planNameSnapshot || contract.packageName || "Plano Mensal",
      billingCycle: contract.planBillingCycle ?? "WEEKLY",
      priceCents: contract.planPriceCents ?? contract.dailyRateCents,
      includedKm: contract.planIncludedKm ?? 0,
      extraKmCents: contract.planExtraKmCents ?? 0,
      depositCents: contract.depositCents,
      batteriesCount: contract.planBatteriesCount ?? 1,
      minMonths: contract.planMinMonths ?? 3,
      earlyTerminationFeePct: contract.planTerminationFeePct ?? 20,
      includedItems: contract.planIncludedItems ?? "",
      dueDay: contract.planDueDay ?? null,
    },
    totalCents: contract.totalCents,
    generatedDate: dateIsoInTimeZone(contract.createdAt),
  };
}

export function sheetData(contract: Contract): ContractSheetData {
  return {
    number: contract.number,
    lesseeName: contract.lesseeName || contract.customer.name,
    lesseeCpf: contract.lesseeCpf || contract.customer.cpf,
    address: customerAddressLine(contract.customer),
    ...equipmentSheet({
      bikes: contract.items.length > 0 ? contract.items : [contract.motorcycle],
      billingMode: contract.billingMode,
      days: contract.days,
      rateCents: contract.dailyRateCents,
    }),
    packageName: rentalPackageLabel(contract.packageName, contract.billingMode),
    startsAt: formatDateAtTime(contract.startDate, contract.startTime),
    endsAt: formatDateAtTime(contract.expectedEndDate, contract.endTime),
  };
}

function ReturnDialog({
  locked,
  onClose,
  onConfirm,
}: {
  locked: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="return-dialog-title" className="card w-full max-w-md p-6">
        <h2 id="return-dialog-title" className="text-lg font-bold">Confirmar devolução?</h2>
        <p className="mt-2 text-sm text-ink/70">A locação será encerrada e a motocicleta voltará a ficar disponível.</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" disabled={locked} onClick={onClose}>Cancelar</button>
          <button type="button" className="btn-primary" disabled={locked} onClick={onConfirm}>Sim</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ExpenseDialog({
  contract,
  locked,
  onClose,
  onDone,
}: {
  contract: Contract;
  locked: boolean;
  onClose: () => void;
  onDone: (next: Contract) => void;
}) {
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="return-dialog-title" className="card max-h-[calc(100vh-2rem)] w-full max-w-3xl overflow-y-auto p-6">
        <ReturnForm contract={contract} locked={locked} onClose={onClose} onDone={onDone} />
      </div>
    </div>,
    document.body,
  );
}

function ReturnForm({
  contract,
  locked,
  onClose,
  onDone,
}: {
  contract: Contract;
  locked: boolean;
  onClose: () => void;
  onDone: (next: Contract) => void;
}) {
  const [lines, setLines] = useState<ChargeLine[]>(() => initialLines(contract));
  const [description, setDescription] = useState(contract.chargeDescription);
  const [discount, setDiscount] = useState(contract.discountCents ? formatBRL(contract.discountCents) : "");
  const [lineErrors, setLineErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const delay = delayOf(contract, now);
  const lateCents = contract.extraHourCents == null ? null : extraHourChargeCents(contract.extraHourCents, delay.minutes);
  const totalCents = lines.reduce((sum, line) => sum + lineAmount(line, lateCents), 0);
  const discountCents = reaisToCents(discount) ?? 0;

  useEffect(() => {
    if (contract.completedAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [contract.completedAt]);

  function update(key: string, patch: Partial<ChargeLine>) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (locked || saving) return;
    const chosen = lines.filter((line) => line.reason);
    const errors: Record<string, string> = {};
    for (const line of chosen) {
      if (line.reason === "PICKUP" && (reaisToCents(line.amount) ?? 0) < 1) errors[line.key] = "Informe o valor";
      if (line.reason === "LATE_RETURN" && lateCents == null) errors[line.key] = "Hora adicional não informada no pacote";
    }
    setLineErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(reportFormErrors(errors));
      return;
    }
    if (discountCents > contract.totalCents + totalCents) {
      setError("O desconto não pode passar do valor previsto mais o adicional.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      let next = contract;
      if (chosen.length > 0 || description.trim() || discountCents > 0 || contract.charges.length > 0 || contract.discountCents > 0) {
        next = await api<Contract>(`/api/contracts/${contract.id}/charges`, {
          method: "POST",
          body: JSON.stringify({
            description,
            discountCents,
            lines: chosen.map((line) => ({
              reason: line.reason,
              amountCents: line.reason === "LATE_RETURN" ? lateCents ?? 0 : reaisToCents(line.amount) ?? 0,
            })),
          }),
        });
      }
      onDone(next);
    } catch (err) {
      setError(err instanceof ApiError ? reportApiErrors(err) : "Não foi possível registrar a devolução.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div>
        <h2 id="return-dialog-title" className="text-lg font-bold">Despesa Adicional</h2>
        <p className="mt-1 text-sm text-ink/70">Inclua os motivos e, se houver, o desconto. O total desconta esse valor.</p>
      </div>
      {error ? <Banner tone="error">{error}</Banner> : null}
      {lines.map((line, index) => (
        <div key={line.key} className="space-y-3 rounded-2xl border border-ink/10 p-4">
          <div className="flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <Field label={index === 0 ? "Motivo" : `Motivo ${index + 1}`}>
                <select
                  className="field"
                  value={line.reason}
                  onChange={(event) => update(line.key, { reason: event.target.value as ChargeLine["reason"], amount: "" })}
                >
                  <option value="">Selecione</option>
                  <option value="LATE_RETURN">Atraso na devolução</option>
                  <option value="PICKUP">Retirada da Motocicleta</option>
                </select>
              </Field>
            </div>
            <button type="button" className="btn-secondary" onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))}>
              Remover
            </button>
          </div>
          {line.reason === "LATE_RETURN" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Data e hora inicial">
                <input className="field" readOnly value={formatDateAtTime(contract.expectedEndDate, contract.endTime)} />
              </Field>
              <Field label="Data e hora final">
                <input className="field" readOnly value={stamp(delay.endMs)} />
              </Field>
              <Field label="Tempo de atraso">
                <input className="field" readOnly value={delayText(delay)} />
              </Field>
              <Field fieldName={line.key} label="Valor (R$)" error={lineErrors[line.key]}>
                <input className="field" readOnly value={lateCents == null ? "" : formatBRL(lateCents)} placeholder="Hora adicional não informada" />
              </Field>
            </div>
          ) : null}
          {line.reason === "PICKUP" ? (
            <Field fieldName={line.key} label="Valor (R$)" error={lineErrors[line.key]}>
              <input className="field" inputMode="numeric" value={line.amount} onChange={(event) => update(line.key, { amount: maskBRLInput(event.target.value) })} placeholder="R$ 0,00" />
            </Field>
          ) : null}
        </div>
      ))}
      <button type="button" className="btn-secondary" onClick={() => setLines((current) => [...current, blankLine()])}>
        Adicionar motivo
      </button>
      <Field fieldName="description" label="Descrição">
        <GrowingTextarea value={description} onChange={setDescription} />
      </Field>
      <Field fieldName="discountCents" label="Desconto (R$)">
        <input className="field" inputMode="numeric" value={discount} onChange={(event) => setDiscount(maskBRLInput(event.target.value))} placeholder="R$ 0,00" />
      </Field>
      <p className="text-lg font-bold">Total {formatBRL(Math.max(0, totalCents - discountCents))}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="btn-secondary" disabled={locked || saving} onClick={onClose}>Cancelar</button>
        <button className="btn-primary" disabled={locked || saving}>{saving ? "Salvando" : "Confirmar"}</button>
      </div>
    </form>
  );
}

function blankLine(): ChargeLine {
  return { key: crypto.randomUUID(), reason: "", amount: "" };
}

function initialLines(contract: Contract): ChargeLine[] {
  if (contract.charges.length === 0) return [blankLine()];
  return contract.charges.map((charge) => ({
    key: charge.id,
    reason: charge.reason,
    amount: charge.reason === "PICKUP" ? formatBRL(charge.amountCents) : "",
  }));
}

function lineAmount(line: ChargeLine, lateCents: number | null) {
  if (line.reason === "LATE_RETURN") return lateCents ?? 0;
  if (line.reason === "PICKUP") return reaisToCents(line.amount) ?? 0;
  return 0;
}

function dueAt(contract: Contract) {
  const [year, month, day] = contract.expectedEndDate.split("-").map(Number);
  const [hour, minute] = (contract.endTime || "00:00").split(":").map(Number);
  return new Date(year || 0, (month || 1) - 1, day || 1, hour || 0, minute || 0);
}

function delayOf(contract: Contract, now: number) {
  const due = dueAt(contract).getTime();
  const endMs = contract.completedAt ? new Date(contract.completedAt).getTime() : now;
  const minutes = Math.max(0, Math.floor((endMs - due) / 60_000));
  return { endMs, minutes, overdue: endMs > due };
}

function delayText(delay: { minutes: number; overdue: boolean }) {
  if (!delay.overdue) return "0 min";
  if (delay.minutes <= 0) return "menos de 1 min";
  const hours = Math.floor(delay.minutes / 60);
  const rest = delay.minutes % 60;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${rest} min`;
}

function stamp(ms: number) {
  const date = new Date(ms);
  const pad = (value: number) => String(value).padStart(2, "0");
  return formatDateAtTime(
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  );
}

function GrowingTextarea({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function grow(element: HTMLTextAreaElement) {
    const current = element.offsetHeight;
    element.style.height = "auto";
    element.style.height = `${Math.max(element.scrollHeight, current)}px`;
  }

  useEffect(() => {
    if (ref.current) grow(ref.current);
  }, [value]);

  return (
    <textarea
      ref={ref}
      className="area min-h-24 w-full resize-y overflow-hidden"
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
        grow(event.currentTarget);
      }}
    />
  );
}
