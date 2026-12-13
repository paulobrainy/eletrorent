import pacotesUrl from "./assets/pacotes.webp";
import { rentalPackages, whatsappHref, whatsappMessages } from "./content";
import { DashStroke, PackageClockIcon } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton } from "./ui";

const rowIcons = ["hour", "hour", "hour", "hour", "hourLime", "day", "day", "days"] as const;

export function SitePackagesPage() {
  return (
    <>
      <SiteSeo
        title="Pacotes de locação | EletroRent Praia Grande"
        description="Veja os pacotes de locação da EletroRent em Praia Grande, de 3 horas a diárias, e consulte a equipe pelo WhatsApp."
      />
      <section className="relative overflow-hidden lg:h-[calc(308*var(--ftr)+42*var(--u))]">
        <img
          src={pacotesUrl}
          alt="Orla de Praia Grande em um dia de sol, com praia, mar e prédios ao fundo."
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[20%_60%] lg:object-[center_46%]"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(4,18,27,0.92)_0%,rgba(4,18,27,0.7)_45%,rgba(4,18,27,0.85)_100%)] lg:bg-[linear-gradient(180deg,rgba(4,18,27,1)_0%,rgba(4,18,27,0.78)_14%,rgba(4,18,27,0.22)_30%,rgba(4,18,27,0)_44%,rgba(4,18,27,0)_62%,rgba(4,18,27,0.08)_74%,rgba(4,18,27,0.2)_84%,rgba(4,18,27,0.4)_93%,rgba(4,18,27,0.72)_100%)]" />
        <div className="pointer-events-none absolute inset-0 hidden lg:block lg:bg-[radial-gradient(70%_60%_at_12%_30%,rgba(4,18,27,0.75)_0%,rgba(4,18,27,0)_100%)]" />

        <div className="relative z-10 grid gap-8 px-5 pb-10 pt-10 sm:px-8 lg:block lg:p-0">
          <div className="relative z-10 lg:absolute lg:left-[calc(26*var(--u))] lg:top-[calc(75*var(--u))]">
            <DashStroke className="h-1.5 w-14 lg:h-[calc(3.6*var(--u))] lg:w-[calc(47*var(--u))]" />
            <h1 className="site-title mt-3 text-[2.1rem] leading-[1.06] sm:text-5xl lg:mt-[calc(7*var(--u))] lg:whitespace-nowrap lg:text-[length:calc(18.4*var(--u))] lg:leading-[calc(21*var(--u))]">
              Escolha o Pacote
              <span className="site-title-lime block lg:text-[length:calc(17.8*var(--u))]">Ideal para seu Passeio</span>
            </h1>
            <p className="mt-4 text-base leading-snug text-white/90 sm:text-lg lg:mt-[calc(8*var(--u))] lg:whitespace-nowrap lg:text-[length:calc(9.2*var(--u))] lg:leading-[calc(15*var(--u))]">
              Mais tempo para aproveitar Praia Grande.
              <br />
              Escolha a opção que combina com você.
            </p>
          </div>

          <div className="relative z-10 lg:absolute lg:right-[calc(23*var(--u))] lg:top-[calc(61*var(--u))] lg:w-[calc(346*var(--u))]">
            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#06111a]/95 shadow-[0_18px_40px_rgba(0,0,0,0.45)] lg:rounded-[calc(9*var(--u))]">
              <table className="site-packages w-full border-collapse text-left">
                <thead>
                  <tr className="text-sm text-white lg:h-[calc(32*var(--u))] lg:text-[length:calc(8.4*var(--u))]">
                    <th className="px-5 py-3 font-bold lg:w-[calc(108*var(--u))] lg:py-0 lg:pl-[calc(12*var(--u))] lg:pr-0">Pacote</th>
                    <th className="relative px-3 py-3 text-center font-bold lg:w-[calc(76*var(--u))] lg:p-0">
                      <span className="absolute left-0 top-1/2 hidden w-px -translate-y-1/2 bg-white/25 lg:block lg:h-[calc(14*var(--u))]" aria-hidden="true" />
                      Valor Hora
                    </th>
                    <th className="relative px-3 py-3 text-center font-bold lg:w-[calc(86*var(--u))] lg:p-0">
                      <span className="absolute left-0 top-1/2 hidden w-px -translate-y-1/2 bg-white/25 lg:block lg:h-[calc(14*var(--u))]" aria-hidden="true" />
                      Valor Diária
                    </th>
                    <th className="relative px-3 py-3 text-center font-bold lg:p-0 lg:pr-[calc(6*var(--u))]">
                      <span className="absolute left-0 top-1/2 hidden w-px -translate-y-1/2 bg-white/25 lg:block lg:h-[calc(14*var(--u))]" aria-hidden="true" />
                      Valor Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rentalPackages.map((item, index) => (
                    <tr key={item.name} className="border-t border-white/[0.07] text-[0.9375rem] lg:h-[calc(26.1*var(--u))] lg:text-[length:calc(8*var(--u))]">
                      <td className="font-medium sm:px-5 sm:py-3 lg:py-0 lg:pl-[calc(13*var(--u))] lg:pr-0" data-label="Pacote">
                        <span className="inline-flex items-center gap-2.5 lg:gap-[calc(7*var(--u))]">
                          <PackageClockIcon variant={rowIcons[index]} className="h-5 w-5 shrink-0 lg:h-[calc(11*var(--u))] lg:w-[calc(11*var(--u))]" />
                          {item.name}
                        </span>
                      </td>
                      <td className="text-center text-base sm:px-3 sm:py-3 font-bold text-[#B2F25C] lg:bg-[#AEF24F]/[0.04] lg:p-0 lg:text-[length:calc(8.6*var(--u))]" data-label="Valor Hora">{item.hourPrice}</td>
                      <td className="text-center text-base sm:px-3 sm:py-3 font-bold text-[#B2F25C] lg:bg-[#AEF24F]/[0.04] lg:p-0 lg:text-[length:calc(8.6*var(--u))]" data-label="Valor Diária">{item.dayPrice}</td>
                      <td className="text-center text-base sm:px-3 sm:py-3 font-bold text-[#B2F25C] lg:bg-[#AEF24F]/[0.04] lg:p-0 lg:text-[length:calc(8.6*var(--u))]" data-label="Valor Total">{item.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex justify-center lg:mt-[calc(7*var(--u))]">
              <WhatsappButton
                href={whatsappHref(whatsappMessages.packages)}
                chevron={false}
                className="whitespace-nowrap px-6 py-3 text-base lg:h-[calc(36*var(--u))] lg:w-[calc(187*var(--u))] lg:gap-[calc(8*var(--u))] lg:pl-[calc(16*var(--u))] lg:pr-0 lg:py-0 lg:text-[length:calc(9.4*var(--u))]"
                glyphClassName="h-6 w-6 lg:h-[calc(22*var(--u))] lg:w-[calc(22*var(--u))]"
              >
                Consultar pelo WhatsApp
              </WhatsappButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
