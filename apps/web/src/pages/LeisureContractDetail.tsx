import { formatBRL, formatDateAtTime, rentalPackageLabel } from "@eletrorent/shared";
import { ContractDetailBase, sheetData, type ContractDetailData, type ContractDetailViewProps } from "../components/contracts/ContractDetailBase";
import { ContractInfo as Info } from "../components/contracts/ContractInfo";
import { ContractStatusPill, PageHeader } from "../components/ui";
import { ContractSheet } from "../components/ContractSheet";

function clock(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const pad = (value: number) => String(value).padStart(2, "0");
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return formatDateAtTime(day, `${pad(date.getHours())}:${pad(date.getMinutes())}`);
}

function LeisureView({ contract, previsto, additionalCents, discountCents, dialog, notices, operations }: ContractDetailViewProps) {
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
      <ContractSheet data={sheetData(contract)} signedAt={contract.signature?.signedAt ?? contract.signedAt} />
      {!contract.termsSnapshot ? <p className="text-center text-xs text-ink/60">Prévia. O texto é congelado quando o link é gerado.</p> : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Info label="Retirada" value={formatDateAtTime(contract.startDate, contract.startTime)} />
        <Info label="Devolução prevista" value={formatDateAtTime(contract.expectedEndDate, contract.endTime)} />
        <Info label="Devolução real" value={contract.completedAt ? clock(contract.completedAt) : "Ainda não devolvida"} />
        <Info label="Pacote" value={rentalPackageLabel(contract.packageName, contract.billingMode)} />
      </section>
      <section className="grid gap-4 md:grid-cols-5">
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

export function LeisureContractDetail({ initialContract }: { initialContract: ContractDetailData }) {
  return <ContractDetailBase initialContract={initialContract} View={LeisureView} />;
}
