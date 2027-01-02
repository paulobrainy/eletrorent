import { useMemo } from "react";
import { ContractPdfPreview } from "../components/contracts/ContractPdfPreview";
import { dateIsoInTimeZone, formatBRL, formatDateBR, workContractStatusLabel } from "@eletrorent/shared";
import { ContractDetailBase, type ContractDetailData, type ContractDetailViewProps } from "../components/contracts/ContractDetailBase";
import { ContractInfo as Info } from "../components/contracts/ContractInfo";
import { ContractStatusPill, PageHeader } from "../components/ui";

function WorkView({
  contract,
  previsto,
  additionalCents,
  discountCents,
  downloadingPdf,
  downloadingInspection,
  proofCleared,
  pdfBlockedReason,
  onDownloadPdf,
  onDownloadInspection,
  dialog,
  notices,
  operations,
}: ContractDetailViewProps) {
  const signedAt = contract.signature?.signedAt ?? contract.signedAt;
  // Anexos opcionais de CPF e RG não alteram os PDFs do contrato.
  const revision = useMemo(() => {
    if (!contract.documents) return JSON.stringify(contract);
    const identityFree = { ...contract, documents: contract.documents.filter((d) => d.kind !== "CPF" && d.kind !== "RG") };
    return JSON.stringify(identityFree);
  }, [contract]);
  return (
    <div className="space-y-5">
      {dialog}
      <PageHeader
        eyebrow={contract.code}
        title={contract.customer.name}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ContractStatusPill status={contract.status} />
          </div>
        }
      />
      {notices}
      <section className="card flex flex-wrap gap-3 p-5" aria-label="Documentos do contrato">
        <button
          type="button"
          className="btn-primary"
          disabled={downloadingPdf || !proofCleared}
          title={proofCleared ? undefined : pdfBlockedReason}
          onClick={onDownloadPdf}
        >
          {downloadingPdf ? "Gerando PDF..." : "Baixar contrato de locação"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={downloadingInspection || !proofCleared}
          title={proofCleared ? undefined : pdfBlockedReason}
          onClick={onDownloadInspection}
        >
          {downloadingInspection ? "Gerando PDF..." : "Baixar termo de vistoria"}
        </button>
      </section>
      <ContractPdfPreview contractId={contract.id} revision={revision} blockedReason={proofCleared ? null : pdfBlockedReason} />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-label="Dados do contrato">
        <Info label="Data Assinatura" value={signedAt ? formatDateBR(dateIsoInTimeZone(signedAt)) : "—"} />
        <Info label="Data Início do Contrato" value={formatDateBR(contract.startDate)} />
        <Info label="Data Término Contrato" value={formatDateBR(contract.expectedEndDate)} />
        <Info label="Status" value={workContractStatusLabel[contract.status]} />
        <Info label="Plano" value={contract.planNameSnapshot || contract.packageName || "Mensal"} />
        <Info label="Valor previsto" value={previsto} />
        <Info label="Adicional" value={formatBRL(additionalCents)} />
        <Info label="Desconto" value={formatBRL(discountCents)} />
        <Info label="Valor total" value={formatBRL(Math.max(0, contract.totalCents + additionalCents - discountCents))} />
        <Info label="Caução" value={formatBRL(contract.depositCents)} />
      </section>
      {operations}
    </div>
  );
}

export function WorkContractDetail({ initialContract }: { initialContract: ContractDetailData }) {
  return <ContractDetailBase initialContract={initialContract} View={WorkView} />;
}
