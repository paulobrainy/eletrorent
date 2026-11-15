import { CONTRACT_COMPANY_NAME, contractEquipmentLines, contractRuleSections, formatBRL, formatCpf, maxWeightLine, type ContractSheetData } from "@eletrorent/shared";

export function signedLine(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const day = date.toLocaleDateString("pt-BR");
  const time = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `Assinado digitalmente em ${day} às ${time}`;
}

export function ContractSheet({ data, signedAt }: { data: ContractSheetData; signedAt: string | null }) {
  const stamp = signedAt ? signedLine(signedAt) : null;
  const address = data.address?.trim() ?? "";

  return (
    <article className="contract-sheet mx-auto w-full max-w-[600px] overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_rgba(16,27,36,0.08)]">
      <header className="contract-sheet-header bg-[#117A65] px-6 py-7 text-center text-white">
        <h2 className="text-[24px] font-extrabold uppercase leading-none tracking-[0.02em]">Contrato de locação #{data.number}</h2>
        <p className="mt-2 text-[15px] font-medium leading-none">{CONTRACT_COMPANY_NAME}</p>
      </header>
      <div className="px-5 py-5 text-[15px] leading-6 text-[#1A2E28]">
        <div className="flex gap-3 rounded-lg bg-[#F3F5F4] px-3 py-3">
          <span className="w-1 shrink-0 self-stretch rounded-full bg-[#117A65]" aria-hidden="true" />
          <div className="min-w-0">
            <p>
              <span className="font-extrabold">LOCATÁRIO(A): </span>
              <span className="font-medium">{data.lesseeName}</span>
            </p>
            <p>
              <span className="font-extrabold">CPF: </span>
              <span className="font-medium">{formatCpf(data.lesseeCpf)}</span>
            </p>
            <p>
              <span className="font-extrabold">ENDEREÇO: </span>
              <span className="font-medium">{address}</span>
            </p>
          </div>
        </div>

        <h3 className="pb-1 pt-5 text-[18px] font-extrabold leading-7 text-[#117A65]">PERÍODO:</h3>
        <div className="border-b border-[#D9E2DE] py-2.5 pl-5">
          <p><span className="font-extrabold">Pacote: </span>{data.packageName}</p>
          <p><span className="font-extrabold">Início: </span>{data.startsAt}</p>
          <p><span className="font-extrabold">Fim: </span>{data.endsAt}</p>
        </div>

        <h3 className="pb-1 pt-5 text-[18px] font-extrabold leading-7 text-[#117A65]">EQUIPAMENTOS:</h3>
        <div className="border-b border-[#D9E2DE] py-2.5 pl-5">
          {contractEquipmentLines(data).map((item, index) => (
            <div key={`${item.name}-${index}`}>
              <div className="flex items-center justify-between gap-4">
                <span>1x {item.name}</span>
                <span className="shrink-0 tabular-nums">{formatBRL(item.totalCents)}</span>
              </div>
              {maxWeightLine(item.maxWeightKg) ? <p>{maxWeightLine(item.maxWeightKg)}</p> : null}
            </div>
          ))}
        </div>

        <div className="contract-sheet-total mt-4 flex items-center justify-between gap-4 rounded-lg bg-[#E6F6F1] px-4 py-3">
          <span className="text-[16px] font-extrabold leading-6">TOTAL A PAGAR:</span>
          <span className="text-[28px] font-extrabold leading-none text-[#117A65] tabular-nums">
            {formatBRL(data.items && data.items.length > 1 ? data.items.reduce((sum, item) => sum + item.totalCents, 0) : data.totalCents)}
          </span>
        </div>

        {contractRuleSections(data.assetValueCents).map((section) => (
          <section key={section.title} className="pt-5">
            <h3 className="border-b border-[#D9E2DE] pb-2 text-[18px] font-extrabold leading-7 text-[#117A65]">{section.title}</h3>
            <ol className="mt-2 space-y-2.5 pl-5">
              {section.clauses.map((clause, index) => (
                <li key={`${section.title}-${index}`} className="text-[15px] leading-6">
                  <span className="font-extrabold">{index + 1}. </span>
                  {clause.map((run, runIndex) =>
                    run.strong ? (
                      <strong key={runIndex} className={`font-extrabold ${run.text.includes("CICLOVIA") ? "underline" : ""}`}>
                        {run.text}
                      </strong>
                    ) : (
                      <span key={runIndex}>{run.text}</span>
                    ),
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}

        {stamp ? <p className="pt-8 text-center text-[15px] font-extrabold leading-6 text-[#117A65]">{stamp}</p> : null}
      </div>
    </article>
  );
}
