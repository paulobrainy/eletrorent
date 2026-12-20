import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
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
        title="Locação para lazer e pacotes | EletroRent Praia Grande"
        description="Aluguel de scooter elétrica para lazer em Praia Grande com pacotes a partir de 30 minutos até diárias. Consulte valores e fale com a EletroRent pelo WhatsApp."
        path="/pacotes"
      />
      <section className="relative flex min-h-[calc(100vh-12rem)] items-center overflow-hidden bg-[#03111A]">
        <img
          src={pacotesUrl}
          alt="Orla de Praia Grande em um dia de sol, com praia, mar e prédios ao fundo."
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[20%_60%] lg:object-[center_46%]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(3,17,26,0.92)_0%,rgba(3,17,26,0.72)_45%,rgba(3,17,26,0.94)_100%)] lg:bg-[linear-gradient(90deg,rgba(2,8,14,0.92)_0%,rgba(3,17,26,0.78)_42%,rgba(3,17,26,0.45)_68%,rgba(3,17,26,0.35)_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent_0%,#03111A_100%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-16">
          <div className="lg:col-span-5">
            <DashStroke className="h-1.5 w-14" />
            <h1 className="site-title mt-3 text-[2.2rem] leading-[1.06] text-white sm:text-5xl lg:text-[3.1rem] lg:leading-[1.06]">
              Escolha o Pacote
              <span className="site-title-lime block">Ideal para seu Passeio</span>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
              Mais tempo para aproveitar Praia Grande. Escolha a opção que combina com você.
            </p>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-white/85">
              Vai utilizar a scooter para trabalhar?{" "}
              <Link
                to="/trabalho"
                className="inline-flex items-center gap-1 font-semibold text-[#B2F25C] underline decoration-[#B2F25C]/60 underline-offset-4 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2F25C]"
              >
                Conheça nossos planos semanais.
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#06111a]/95 shadow-[0_20px_48px_rgba(0,0,0,0.48)] backdrop-blur-sm">
              <table className="site-packages w-full border-collapse text-left">
                <thead>
                  <tr className="text-sm text-white sm:text-base">
                    <th className="w-1/2 px-6 py-4 font-bold">Pacote</th>
                    <th className="relative px-6 py-4 text-center font-bold">
                      <span
                        className="absolute left-0 top-1/2 hidden h-5 w-px -translate-y-1/2 bg-white/25 sm:block"
                        aria-hidden="true"
                      />
                      Valor Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rentalPackages.map((item, index) => (
                    <tr key={item.name} className="border-t border-white/[0.08] text-[0.9375rem] sm:text-base">
                      <td className="px-6 py-3.5 font-medium" data-label="Pacote">
                        <span className="inline-flex items-center gap-3">
                          <PackageClockIcon variant={rowIcons[index]} className="h-5 w-5 shrink-0" />
                          {item.name}
                        </span>
                      </td>
                      <td
                        className="px-6 py-3.5 text-center text-base font-bold text-[#B2F25C] sm:bg-[#AEF24F]/[0.04] sm:text-lg"
                        data-label="Valor Total"
                      >
                        {item.price}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex justify-center">
              <WhatsappButton
                href={whatsappHref(whatsappMessages.packages)}
                chevron={false}
                className="justify-center whitespace-nowrap px-7 py-3.5 text-base"
                glyphClassName="h-6 w-6"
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
