import { BatteryCharging, Bluetooth, Gauge, Weight } from "lucide-react";
import modeloUrl from "./assets/modelo.webp";
import { whatsappHref, whatsappMessages } from "./content";
import { ScooterIcon } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton } from "./ui";

const specs = [
  { label: "Peso máximo", value: "150kg", icon: Weight },
  { label: "Velocidade máxima", value: "32km h", icon: Gauge },
  { label: "Autonomia", value: "45-50km por carga", icon: BatteryCharging },
  { label: "Conectividade", value: "Bluetooth", icon: Bluetooth },
];

const photoShape = "lg:rounded-[0_calc(35*var(--u))_calc(35*var(--u))_0/0_calc(115*var(--u))_calc(192*var(--u))_0]";

export function SiteModelsPage() {
  return (
    <>
      <SiteSeo
        title="X13 Bolin 1000W | EletroRent em Praia Grande"
        description="Conheça a X13 Bolin 1000W, moto elétrica com Bluetooth da EletroRent para passeios em Praia Grande. Autonomia estimada de 45 a 50 km por carga."
      />
      <section className="relative overflow-hidden bg-[#061826] lg:h-[calc(362*var(--u))] lg:bg-[radial-gradient(120%_90%_at_80%_20%,#082033_0%,#061826_55%,#04131e_100%)]">
        <div className="site-models__photo relative lg:absolute lg:left-0 lg:top-[calc(55*var(--u))] lg:h-[calc(307*var(--u))]">
          <div className={`absolute inset-0 hidden lg:translate-x-[calc(8*var(--u))] bg-[linear-gradient(180deg,#c9f98a_0%,#aef24f_45%,#86d13a_100%)] shadow-[0_0_14px_rgba(174,242,79,0.45)] lg:block ${photoShape}`} aria-hidden="true" />
          <div className={`relative aspect-[4/3] overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto ${photoShape}`}>
            <img
              src={modeloUrl}
              alt="X13 Bolin 1000W inteira, moto elétrica preta com banco marrom, no calçadão de Praia Grande."
              width={1152}
              height={864}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover lg:object-[45%_50%]"
            />
          </div>
        </div>

        <div className="site-models__text relative z-10 px-5 py-8 sm:px-8 lg:absolute lg:top-[calc(82*var(--u))] lg:w-[calc(260*var(--u))] lg:p-0">
          <h1>
            <span className="inline-flex items-center gap-2.5 rounded-full border-[1.5px] border-[#AEF24F] bg-[linear-gradient(90deg,rgba(174,242,79,0.4),rgba(174,242,79,0.14))] py-1 pl-1 pr-4 text-base font-bold lg:h-[calc(26*var(--u))] lg:gap-[calc(8*var(--u))] lg:border-[length:calc(1.3*var(--u))] lg:py-0 lg:pl-[calc(1*var(--u))] lg:pr-[calc(10*var(--u))] lg:text-[length:calc(10.1*var(--u))] lg:font-semibold">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#AEF24F] text-[#0b1a10] lg:h-[calc(22*var(--u))] lg:w-[calc(22*var(--u))]">
                <ScooterIcon className="h-5 w-5 lg:h-[calc(12.9*var(--u))] lg:w-[calc(12.9*var(--u))]" strokeWidth={2.2} />
              </span>
              Nossos Modelos
            </span>
            <span className="site-title mt-4 block whitespace-nowrap text-[2.4rem] leading-none sm:text-5xl lg:mt-[calc(12.8*var(--u))] lg:text-[length:calc(27.1*var(--u))] lg:font-bold lg:leading-[calc(28.5*var(--u))]">X13 Bolin 1000W</span>
          </h1>
          <p className="mt-3 text-base leading-snug text-white/90 lg:mt-[calc(10*var(--u))] lg:whitespace-nowrap lg:text-[length:calc(9.4*var(--u))] lg:leading-[calc(16*var(--u))]">
            Conforto, segurança e alto desempenho
            <br />
            para você aproveitar ainda mais Praia Grande.
          </p>
          <ul className="mt-6 space-y-4 lg:mt-[calc(8*var(--u))] lg:space-y-[calc(4*var(--u))]">
            {specs.map((spec) => (
              <li key={spec.label} className="flex items-center gap-3 lg:h-[calc(26*var(--u))] lg:gap-0 lg:pl-[calc(7*var(--u))]">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-[#AEF24F]/80 bg-[radial-gradient(circle,#2f4a14_0%,#1b2f12_100%)] text-[#AEF24F] lg:h-[calc(26*var(--u))] lg:w-[calc(26*var(--u))] lg:border-[length:calc(1.4*var(--u))]">
                  <spec.icon className="h-6 w-6 lg:h-[calc(13.8*var(--u))] lg:w-[calc(13.8*var(--u))]" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <span className="hidden h-px bg-white/40 lg:w-[calc(7*var(--u))] lg:ml-[calc(6*var(--u))] lg:mr-[calc(8*var(--u))] lg:block" aria-hidden="true" />
                <span>
                  <span className="block text-sm text-white/85 lg:text-[length:calc(8.1*var(--u))] lg:leading-[calc(12*var(--u))]">{spec.label}</span>
                  <span className="block text-lg font-bold lg:text-[length:calc(9.1*var(--u))] lg:font-semibold lg:leading-[calc(14*var(--u))]">{spec.value}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="sr-only">A autonomia é uma estimativa e pode variar conforme o peso, o terreno, a velocidade e as condições de uso.</p>
          <WhatsappButton
            href={whatsappHref(whatsappMessages.models)}
            className="mt-7 whitespace-nowrap px-5 py-3 text-base lg:mt-[calc(6*var(--u))] lg:ml-[calc(8*var(--u))] lg:h-[calc(35*var(--u))] lg:w-[calc(188*var(--u))] lg:gap-[calc(11*var(--u))] lg:pl-[calc(17*var(--u))] lg:pr-[calc(15*var(--u))] lg:py-0 lg:text-[length:calc(9.2*var(--u))]"
            glyphClassName="h-6 w-6 lg:h-[calc(18*var(--u))] lg:w-[calc(18*var(--u))]"
          >
            Alugar pelo WhatsApp
          </WhatsappButton>
        </div>

        <svg className="pointer-events-none absolute bottom-0 right-0 hidden lg:block lg:h-[calc(92*var(--u))] lg:w-[calc(96*var(--u))]" viewBox="0 0 96 92" fill="none" aria-hidden="true">
          <path d="M44 92 96 34v58z" fill="#0d2a2f" opacity="0.85" />
          <path d="M14 92C42 70 70 44 96 6" stroke="#AEF24F" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </section>
    </>
  );
}
