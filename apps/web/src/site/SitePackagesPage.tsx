import pacotesUrl from "./assets/pacotes.webp";
import { rentalPackages, whatsappHref, whatsappMessages } from "./content";
import { RowClock } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton } from "./ui";

export function SitePackagesPage() {
  return (
    <>
      <SiteSeo
        title="Pacotes de locação | Veltroni Praia Grande"
        description="Veja os pacotes de locação da Veltroni em Praia Grande, de 3 horas a diárias, e consulte a equipe pelo WhatsApp."
      />
      <section className="relative overflow-hidden">
        <img
          src={pacotesUrl}
          alt="Orla de Praia Grande em um dia de sol, com praia, mar e prédios ao fundo."
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071018]/75 via-[#071018]/35 to-[#071018]/20" />
        <div className="relative grid items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-14">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.25rem]">
              Escolha o Pacote
              <span className="mt-1 block text-[#B1F267]">Ideal para seu Passeio</span>
            </h1>
            <p className="mt-5 text-base leading-snug text-white/90 sm:text-lg">
              Mais tempo para aproveitar Praia Grande.
              <br />
              Escolha a opção que combina com você.
            </p>
          </div>
          <div>
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0c1a24] shadow-2xl">
              <table className="site-packages w-full border-collapse text-left">
                <thead>
                  <tr className="text-sm text-[#B1F267]">
                    <th className="px-5 py-4 font-bold">Tipo</th>
                    <th className="px-4 py-4 font-bold">Tempo</th>
                    <th className="px-5 py-4 text-right font-bold">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {rentalPackages.map((item) => (
                    <tr key={item.name} className="border-t border-white/10 text-sm sm:text-[15px]">
                      <td className="px-5 py-3 font-semibold" data-label="Tipo">
                        <span className="inline-flex items-center gap-2">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#B1F267]/15 text-[#B1F267]">
                            <RowClock className="h-3.5 w-3.5" />
                          </span>
                          {item.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white/85" data-label="Tempo">{item.time}</td>
                      <td className="px-5 py-3 text-right text-base font-extrabold text-[#B1F267]" data-label="Valor">{item.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex justify-center">
              <WhatsappButton href={whatsappHref(whatsappMessages.packages)}>Consultar pelo WhatsApp</WhatsappButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
