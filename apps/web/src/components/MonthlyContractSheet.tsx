import {
  buildMonthlyContractSheet,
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
    <article className="mx-auto w-full max-w-[780px] overflow-hidden rounded-2xl border border-[#D9E2DE] bg-white text-[#1C2A27] shadow-card">
      <div className="contract-sheet-header bg-[#083B33] px-6 py-5 text-white sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#C8F135]/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#C8F135]">
            Locação Mensal · Plano {built.summary.planName}
          </span>
          <span className="text-xs font-semibold text-[#C9DED8]">
            Contrato nº {built.contractCode} · Prazo mín.: {data.plan.minMonths} meses
          </span>
        </div>
        <h2 className="mt-2 text-[22px] font-extrabold leading-7 tracking-tight sm:text-[24px] sm:leading-8">
          {built.title}
        </h2>
        <p className="mt-1 text-sm text-[#C9DED8]">{built.subtitle}</p>
      </div>

      <div className="space-y-5 px-6 py-6 sm:px-8">
        <section className="rounded-xl border border-[#D9E2DE] bg-[#F7FAF9] p-4 text-sm">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#117A65]">Quadro Resumo</h3>
          <dl className="mt-3 space-y-2.5">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Locadora</dt>
              <dd className="mt-0.5 leading-relaxed">{built.summary.lessorLine}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Locatário(a)</dt>
              <dd className="mt-0.5 leading-relaxed">{built.summary.lesseeLine}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Scooter</dt>
              <dd className="mt-0.5 leading-relaxed">{built.summary.scooterLine}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Período</dt>
              <dd className="mt-0.5 leading-relaxed">{built.summary.periodLine}</dd>
            </div>
          </dl>

          <div className="mt-4 overflow-hidden rounded-lg border border-[#D9E2DE] bg-white">
            <div className="flex items-center justify-between border-b border-[#D9E2DE] bg-[#EEF4F2] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#1C2A27]">
              <span>Condição do Plano</span>
              <span>{built.summary.planName}</span>
            </div>
            <div className="divide-y divide-[#E6EEEC]">
              {built.summary.planRows.map((row, idx) => (
                <div
                  key={row.label}
                  className={
                    idx === built.summary.planRows.length - 1
                      ? "flex items-center justify-between bg-[#F7FAF9] px-3.5 py-2 text-sm font-bold"
                      : "flex items-center justify-between px-3.5 py-2 text-sm"
                  }
                >
                  <span>{row.label}</span>
                  <span>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-2 text-xs italic leading-relaxed text-[#5B726D]">{built.summary.planFootnote}</p>

          <dl className="mt-4 space-y-2 border-t border-[#D9E2DE] pt-3">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Pagamento</dt>
              <dd className="mt-0.5 leading-relaxed">{built.summary.paymentLine}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Seguro / proteção</dt>
              <dd className="mt-0.5 leading-relaxed">{built.summary.insuranceLine}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Área de uso</dt>
              <dd className="mt-0.5 leading-relaxed">{built.summary.areaLine}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#5B726D]">Contato da EletroRent</dt>
              <dd className="mt-0.5 leading-relaxed">{built.summary.contactLine}</dd>
            </div>
          </dl>
        </section>

        <p className="text-sm leading-6 text-[#1C2A27]">{built.introParagraph}</p>

        <div className="space-y-4">
          {built.sections.map((section) => (
            <section key={section.number} className="space-y-2">
              <h3 className="text-sm font-extrabold text-[#083B33]">
                {section.number}. {section.title}
              </h3>
              <div className="space-y-2 text-[13.5px] leading-6 text-[#273834]">
                {section.clauses.map((clause, index) => (
                  <p key={index}>
                    {clause.map((run, runIndex) =>
                      run.strong ? (
                        <strong key={runIndex} className="font-bold text-[#10221E]">
                          {run.text}
                        </strong>
                      ) : (
                        <span key={runIndex}>{run.text}</span>
                      ),
                    )}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="pt-2 text-sm font-medium text-[#1C2A27]">{built.placeAndDate}</p>

        <section className="rounded-xl border border-[#D9E2DE] bg-[#F7FAF9] p-4 text-xs">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#117A65]">{built.annexI.title}</h3>
          <p className="mt-1 text-[#5B726D]">
            Contrato nº {built.annexI.contractRef} · Scooter nº de série: {built.annexI.scooterSerial} · Retirada: {built.annexI.pickupDate}
          </p>
          <p className="mt-2 text-[#273834]">{built.annexI.referenceValuesLine}</p>
          <p className="mt-1 text-[#5B726D]">
            O termo de vistoria completo com tabela de retirada e devolução está incluído na página final do PDF formal do contrato.
          </p>
        </section>

        {stamp ? (
          <p className="border-t border-[#D9E2DE] pt-3 text-center text-xs font-semibold text-[#117A65]">{stamp}</p>
        ) : null}
      </div>
    </article>
  );
}
