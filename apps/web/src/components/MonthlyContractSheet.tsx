import {
  buildMonthlyContractSheet,
  formatBRL,
  formatCnpj,
  formatCpf,
  formatDateBR,
  formatPhone,
  type MonthlyContractSheetData,
} from "@eletrorent/shared";
import { signedLine } from "./ContractSheet";

export function MonthlyContractSheet({
  data,
  signedAt,
}: {
  data: MonthlyContractSheetData;
  signedAt?: string | null;
}) {
  const built = buildMonthlyContractSheet(data);
  const stamp = signedAt ? signedLine(signedAt) : null;

  return (
    <article className="mx-auto w-full max-w-[720px] overflow-hidden rounded-2xl border border-[#D9E2DE] bg-white text-[#1C2A27] shadow-card">
      <div className="contract-sheet-header bg-[#083B33] px-6 py-5 text-white sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#C8F135]/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#C8F135]">
            Locação Mensal · Plano {data.plan.name}
          </span>
          <span className="text-xs font-semibold text-[#C9DED8]">
            Fidelidade mínima: {data.plan.minMonths} meses
          </span>
        </div>
        <h2 className="mt-2 text-[22px] font-extrabold leading-7 tracking-tight sm:text-[25px] sm:leading-8">
          {built.title}
        </h2>
        <p className="mt-1 text-sm text-[#C9DED8]">{built.subtitle}</p>
      </div>

      <div className="space-y-5 px-6 py-6 sm:px-8">
        <section className="rounded-xl border border-[#D9E2DE] bg-[#F7FAF9] p-4">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#117A65]">Quadro-Resumo</h3>
          <div className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Locadora</p>
              <p className="font-bold">{built.lessorLabel}</p>
              {data.lessor.cnpj ? <p>CNPJ: {formatCnpj(data.lessor.cnpj)}</p> : null}
              {data.lessor.address || data.lessor.city ? (
                <p>{[data.lessor.address, data.lessor.city].filter(Boolean).join(" - ")}</p>
              ) : null}
              {data.lessor.phone ? <p>Telefone: {formatPhone(data.lessor.phone)}</p> : null}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Locatário(a)</p>
              <p className="font-bold">{data.lesseeName}</p>
              <p>CPF: {formatCpf(data.lesseeCpf)}</p>
              {data.lesseePhone ? <p>Telefone: {formatPhone(data.lesseePhone)}</p> : null}
              {data.lesseeAddress ? <p>Endereço: {data.lesseeAddress}</p> : null}
              {data.lesseeCnh ? (
                <p>
                  CNH: {data.lesseeCnh}
                  {data.lesseeCnhExpiry ? ` (Validade: ${formatDateBR(data.lesseeCnhExpiry)})` : ""}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-4 border-t border-[#D9E2DE] pt-3 text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Veículo(s) Locado(s)</p>
            <div className="mt-1.5 space-y-1.5">
              {data.vehicles.map((v, idx) => (
                <div key={`${v.code}-${idx}`} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <strong>
                      {v.brand} {v.model}
                    </strong>{" "}
                    {v.year ? v.year : ""} {v.color ? `· ${v.color}` : ""} · Cód. {v.code}
                    {v.plate ? ` · Placa ${v.plate}` : " · Sem placa"}
                    {v.chassis ? ` · Chassi ${v.chassis}` : ""}
                    {v.maxWeightKg > 0 ? ` · Peso máx. ${v.maxWeightKg} kg` : ""}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-[#5B726D]">
                    Valor do bem: {formatBRL(v.assetValueCents)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-[#D9E2DE] pt-3 text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Condições Comerciais do Plano</p>
            <div className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
              <p>
                <strong>Plano:</strong> {data.plan.name} ({data.plan.billingCycle === "WEEKLY" ? "Semanal" : "Mensal"})
              </p>
              <p>
                <strong>Valor:</strong> {formatBRL(data.plan.priceCents)} / {built.cycleUnit}
              </p>
              <p>
                <strong>Franquia:</strong> {data.plan.includedKm} km / {built.cycleUnit}
              </p>
              <p>
                <strong>KM excedente:</strong> {formatBRL(data.plan.extraKmCents)} / km
              </p>
              <p>
                <strong>Caução:</strong> {formatBRL(data.plan.depositCents)}
              </p>
              <p>
                <strong>Baterias:</strong> {data.plan.batteriesCount}
              </p>
              <p>
                <strong>Período mínimo:</strong> {formatDateBR(data.startDate)} a {formatDateBR(data.expectedEndDate)}
              </p>
              <p>
                <strong>Multa rescisória:</strong> {data.plan.earlyTerminationFeePct}% parcelas restantes (teto caução)
              </p>
              {data.plan.dueDay ? (
                <p>
                  <strong>Vencimento:</strong> Dia {data.plan.dueDay}
                </p>
              ) : null}
              {data.plan.includedItems.trim() ? (
                <p className="sm:col-span-2">
                  <strong>Itens inclusos:</strong> {data.plan.includedItems}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <div className="contract-sheet-total flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#E6F6F1] px-4 py-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#117A65]">
              Valor previsto no período mínimo ({built.periodsCount}{" "}
              {built.periodsCount === 1 ? built.cycleUnit : built.cyclePlural})
            </p>
            <p className="text-xs text-[#385750]">
              Parcela: {formatBRL(data.plan.priceCents)}/{built.cycleUnit} · Caução: {formatBRL(data.plan.depositCents)}
            </p>
          </div>
          <span className="text-[26px] font-extrabold leading-none text-[#117A65] tabular-nums">
            {formatBRL(data.totalCents)}
          </span>
        </div>

        <div className="space-y-5">
          {built.sections.map((section) => (
            <section
              key={section.number}
              className={
                section.highlight
                  ? "contract-sheet-highlight rounded-xl border-2 border-[#B45309] bg-[#FFFBEB] p-4 sm:p-5"
                  : "pt-1"
              }
            >
              <h3
                className={
                  section.highlight
                    ? "border-b border-[#F59E0B]/50 pb-2 text-[16px] font-extrabold uppercase leading-6 text-[#92400E]"
                    : "border-b border-[#D9E2DE] pb-1.5 text-[16px] font-extrabold leading-6 text-[#117A65]"
                }
              >
                {section.title}
              </h3>
              <ol className="mt-2.5 space-y-2.5">
                {section.clauses.map((clause, idx) => (
                  <li key={`${section.number}-${idx}`} className="text-[14.5px] leading-6">
                    <span className="font-extrabold">
                      {section.number}.{idx + 1}.{" "}
                    </span>
                    {clause.map((run, runIdx) =>
                      run.strong ? (
                        <strong key={runIdx} className="font-extrabold">
                          {run.text}
                        </strong>
                      ) : (
                        <span key={runIdx}>{run.text}</span>
                      ),
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        {stamp ? <p className="pt-4 text-center text-[15px] font-extrabold leading-6 text-[#117A65]">{stamp}</p> : null}
      </div>
    </article>
  );
}
