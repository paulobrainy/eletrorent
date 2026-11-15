import { ChevronRight, Headset, Leaf, MapPin, Tag, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import bikeUrl from "./assets/bike-card.webp";
import heroUrl from "./assets/hero.webp";
import { whatsappHref, whatsappMessages } from "./content";
import { AgentArt, BatteryBoltIcon, BrushStroke, CalendarClockArt, NoCnhIcon, ScooterIcon } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton, WhatsappGlyph } from "./ui";

const highlights = [
  { title: "100%", text: "Elétrica", icon: <Leaf className="h-full w-full" strokeWidth={1.7} aria-hidden="true" />, desk: "lg:w-[calc(77*var(--u))]" },
  { title: "Sem", text: "CNH", icon: <NoCnhIcon className="h-full w-full" strokeWidth={1.7} />, desk: "lg:w-[calc(85*var(--u))] lg:pl-[calc(11*var(--u))]" },
  { title: "Alta", text: "Autonomia", icon: <BatteryBoltIcon className="h-full w-full" strokeWidth={1.7} />, desk: "lg:w-[calc(103*var(--u))] lg:pl-[calc(16*var(--u))]" },
  { title: "Ideal para", text: "toda a família", icon: <UsersRound className="h-full w-full" strokeWidth={1.7} aria-hidden="true" />, desk: "lg:pl-[calc(10*var(--u))]" },
];

const cardBase =
  "site-card group relative block overflow-hidden rounded-2xl border border-white/[0.13] bg-[linear-gradient(160deg,#0f1d26_0%,#08131a_70%)] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition hover:border-[#AEF24F]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AEF24F] lg:h-[calc(122*var(--u))] lg:min-h-0 lg:min-w-0 lg:rounded-[calc(10*var(--u))] lg:p-0";

export function SiteHomePage() {
  return (
    <>
      <SiteSeo
        title="EletroRent | Locação de motos elétricas em Praia Grande"
        description="Alugue uma moto elétrica para passear pela orla de Praia Grande. Conheça a X13 Bolin e fale com a equipe da EletroRent pelo WhatsApp."
      />
      <section className="relative overflow-hidden bg-[#020f17] lg:h-[calc(530*var(--u))] lg:bg-[linear-gradient(180deg,#0e2128_70%,#0a1a21_100%)]">
        <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/8] lg:absolute lg:inset-x-0 lg:top-0 lg:aspect-auto lg:h-[calc(392*var(--u))] lg:bg-[#04161d]">
          <svg className="absolute h-0 w-0" aria-hidden="true" focusable="false">
            <filter id="site-hero-sharpen" colorInterpolationFilters="sRGB">
              <feConvolveMatrix order="3" kernelMatrix="0 -0.25 0 -0.25 2 -0.25 0 -0.25 0" preserveAlpha="true" />
            </filter>
          </svg>
          <div className="site-hero-photo absolute inset-0">
            <img
              src={heroUrl}
              alt=""
              aria-hidden="true"
              width={1280}
              height={720}
              decoding="async"
              className="absolute hidden -scale-x-100 lg:right-[calc(851.8*var(--u)-2px)] lg:top-[calc(-55*var(--u))] lg:block lg:h-[calc(498.2*var(--u))] lg:w-[calc(885.8*var(--u))] lg:max-w-none"
            />
            <img
              src={heroUrl}
              alt="Moto elétrica X13 Bolin inteira no calçadão de Praia Grande, com palmeiras e o mar ao fundo."
              width={1280}
              height={720}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[78%_40%] lg:inset-auto lg:right-[calc(-34*var(--u))] lg:top-[calc(-55*var(--u))] lg:h-[calc(498.2*var(--u))] lg:w-[calc(885.8*var(--u))] lg:max-w-none"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,#020f17_100%)] lg:bg-[linear-gradient(90deg,#04161d_0,rgba(4,22,29,0.88)_calc(172*var(--u)),rgba(4,22,29,0.84)_calc(290*var(--u)),rgba(4,22,29,0.79)_calc(340*var(--u)),rgba(4,22,29,0.68)_calc(380*var(--u)),rgba(4,22,29,0.56)_calc(415*var(--u)),rgba(4,22,29,0.47)_calc(445*var(--u)),rgba(4,22,29,0.34)_calc(470*var(--u)),rgba(4,22,29,0.22)_calc(492*var(--u)),rgba(4,22,29,0.1)_calc(512*var(--u)),transparent_calc(540*var(--u)))]" />
          <div className="pointer-events-none absolute inset-0 hidden lg:block lg:bg-[linear-gradient(180deg,transparent_calc(374*var(--u)),#0a1c25_calc(390*var(--u)))]" />
        </div>

        <div className="relative z-10 px-5 pb-8 pt-2 sm:px-8 lg:absolute lg:left-[calc(38*var(--u))] lg:top-[calc(80*var(--u))] lg:p-0">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border-[1.5px] border-[#AEF24F] bg-black/35 px-3 py-1.5 text-sm font-medium lg:h-[calc(20*var(--u))] lg:gap-[calc(6*var(--u))] lg:border-[length:calc(1.2*var(--u))] lg:px-[calc(8*var(--u))] lg:py-0 lg:text-[length:calc(8.8*var(--u))]">
            <MapPin className="h-4 w-4 text-[#AEF24F] lg:h-[calc(11*var(--u))] lg:w-[calc(11*var(--u))]" strokeWidth={2.2} aria-hidden="true" />
            Praia Grande - SP
          </p>
          <h1 className="site-title mt-4 text-[2.1rem] leading-[1.02] sm:text-5xl lg:mt-[calc(9.3*var(--u))] lg:whitespace-nowrap lg:text-[length:calc(37.2*var(--u))] lg:font-bold lg:leading-[calc(37*var(--u))]">
            Curta a Praia Grande
            <span className="site-title-lime site-home-title-line relative block lg:text-[length:calc(40*var(--u))] lg:leading-[calc(37*var(--u))]">de um jeito diferente!</span>
          </h1>
          <BrushStroke className="mt-1 h-3 w-48 lg:absolute lg:left-[calc(227*var(--u))] lg:top-[calc(114*var(--u))] lg:mt-0 lg:h-[calc(16*var(--u))] lg:w-[calc(221*var(--u))]" />
          <p className="mt-4 text-base font-medium leading-snug text-white/95 sm:text-lg lg:mt-[calc(33.6*var(--u))] lg:text-[length:calc(13.1*var(--u))] lg:leading-[calc(19.5*var(--u))]">
            Alugue sua moto elétrica e aproveite a cidade{" "}
            <br className="hidden sm:inline" />
            com liberdade, conforto e <strong className="font-bold text-[#B2F25C]">sem precisar de CNH!</strong>
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 sm:flex sm:flex-wrap lg:mt-[calc(17*var(--u))] lg:flex lg:flex-nowrap lg:gap-0">
            {highlights.map((item, index) => (
              <li key={item.title} className={`relative flex items-center gap-2.5 lg:h-[calc(25*var(--u))] lg:gap-[calc(7*var(--u))] ${item.desk}`}>
                {index > 0 ? <span className="absolute left-0 top-1/2 hidden w-px -translate-y-1/2 bg-white/30 lg:block lg:h-[calc(18*var(--u))]" aria-hidden="true" /> : null}
                <span className="h-8 w-8 shrink-0 text-[#AEF24F] lg:-ml-[calc(1*var(--u))] lg:h-[calc(26.7*var(--u))] lg:w-[calc(26.7*var(--u))]">{item.icon}</span>
                <span className="whitespace-nowrap text-sm font-medium leading-tight text-white/90 lg:text-[length:calc(8.5*var(--u))] lg:leading-[calc(13*var(--u))]">
                  {item.title}
                  <br />
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
          <WhatsappButton
            href={whatsappHref(whatsappMessages.home)}
            className="mt-6 whitespace-nowrap px-5 py-3 text-base lg:mt-[calc(20*var(--u))] lg:h-[calc(38*var(--u))] lg:w-[calc(243*var(--u))] lg:gap-[calc(10*var(--u))] lg:px-[calc(17*var(--u))] lg:py-0 lg:text-[length:calc(9.8*var(--u))]"
            glyphClassName="h-6 w-6 lg:h-[calc(23*var(--u))] lg:w-[calc(23*var(--u))]"
          >
            Fale Conosco pelo WhatsApp
          </WhatsappButton>
        </div>

        <div className="relative grid gap-4 px-5 pb-8 sm:px-8 lg:absolute lg:left-[calc(20*var(--u))] lg:right-[calc(15*var(--u))] lg:top-[calc(396*var(--u))] lg:flex lg:h-[calc(122*var(--u))] lg:gap-[calc(15*var(--u))] lg:p-0" aria-label="Conheça a EletroRent" role="region">
          <Link to="/modelos" className={`${cardBase} min-h-[9.375rem] pr-[44%] lg:flex-[341_1_0%] lg:pr-0`}>
            <span className="flex items-center gap-2.5 whitespace-nowrap text-lg font-bold lg:absolute lg:left-[calc(19*var(--u))] lg:top-[calc(9.5*var(--u))] lg:gap-[calc(13*var(--u))] lg:text-[length:calc(14.4*var(--u))] lg:leading-[calc(22*var(--u))]">
              <ScooterIcon className="h-6 w-6 text-[#AEF24F] lg:-ml-[calc(1*var(--u))] lg:h-[calc(25.8*var(--u))] lg:w-[calc(25.8*var(--u))]" strokeWidth={1.6} />
              <span>
                Nossos <span className="site-lime">Modelos</span>
              </span>
            </span>
            <span className="mt-2 block text-sm leading-snug text-white/85 lg:absolute lg:left-[calc(18*var(--u))] lg:top-[calc(41.7*var(--u))] lg:mt-0 lg:whitespace-nowrap lg:text-[length:calc(9*var(--u))] lg:leading-[calc(12.3*var(--u))]">
              Motos modernas, seguras e<br className="hidden lg:inline" /> super confortáveis para você<br className="hidden lg:inline" /> e sua família.
            </span>
            <span className="site-chip-link mt-4 whitespace-nowrap text-xs lg:absolute lg:left-[calc(18*var(--u))] lg:top-[calc(85*var(--u))] lg:mt-0 lg:h-[calc(24*var(--u))] lg:w-[calc(149*var(--u))] lg:gap-0 lg:px-[calc(12*var(--u))] lg:py-0 lg:text-[length:calc(7.7*var(--u))] lg:font-medium">
              Conheça nossos modelos <ChevronRight className="ml-auto h-3.5 w-3.5 lg:h-[calc(11*var(--u))] lg:w-[calc(11*var(--u))]" strokeWidth={2.6} aria-hidden="true" />
            </span>
            <span className="absolute inset-y-0 right-0 w-[44%] overflow-hidden lg:left-[calc(164*var(--u))] lg:w-auto">
              <img
                src={bikeUrl}
                alt=""
                width={864}
                height={648}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-[45%_50%] [mask-image:linear-gradient(90deg,transparent_0,#000_18%)] lg:absolute lg:right-0 lg:top-[calc(-7.4*var(--u))] lg:h-[calc(128*var(--u))] lg:w-[calc(170.7*var(--u))] lg:max-w-none lg:object-fill lg:[mask-image:linear-gradient(90deg,transparent_0,#000_calc(24*var(--u)),#000_calc(100%-22*var(--u)),transparent_calc(100%-4*var(--u)))]"
              />
            </span>
          </Link>

          <Link to="/pacotes" className={`${cardBase} min-h-[9.375rem] pr-[38%] lg:flex-[301_1_0%] lg:pr-0`}>
            <span className="flex items-center gap-2.5 whitespace-nowrap text-lg font-bold lg:absolute lg:left-[calc(19*var(--u))] lg:top-[calc(11*var(--u))] lg:gap-[calc(13*var(--u))] lg:text-[length:calc(14.4*var(--u))] lg:leading-[calc(22*var(--u))]">
              <Tag className="h-6 w-6 text-[#AEF24F] lg:h-[calc(22.1*var(--u))] lg:w-[calc(22.1*var(--u))]" strokeWidth={1.7} aria-hidden="true" />
              <span>
                Nossos <span className="site-lime">Pacotes</span>
              </span>
            </span>
            <span className="mt-2 block text-sm leading-snug text-white/85 lg:absolute lg:left-[calc(18*var(--u))] lg:top-[calc(40.1*var(--u))] lg:mt-0 lg:whitespace-nowrap lg:text-[length:calc(9.7*var(--u))] lg:leading-[calc(15.5*var(--u))]">
              Planos flexíveis para aproveitar{" "}
              <br className="hidden sm:inline" />
              a cidade do seu jeito.
            </span>
            <span className="site-chip-link mt-4 whitespace-nowrap text-xs lg:absolute lg:left-[calc(18*var(--u))] lg:top-[calc(85*var(--u))] lg:mt-0 lg:h-[calc(24*var(--u))] lg:w-[calc(137*var(--u))] lg:gap-0 lg:px-[calc(12*var(--u))] lg:py-0 lg:text-[length:calc(7.7*var(--u))] lg:font-medium">
              Ver tabela de pacotes <ChevronRight className="ml-auto h-3.5 w-3.5 lg:h-[calc(11*var(--u))] lg:w-[calc(11*var(--u))]" strokeWidth={2.6} aria-hidden="true" />
            </span>
            <CalendarClockArt className="absolute right-5 top-1/2 h-24 w-24 -translate-y-1/2 lg:right-[calc(13.6*var(--u))] lg:top-[calc(11.85*var(--u))] lg:h-[calc(87.3*var(--u))] lg:w-[calc(85.2*var(--u))] lg:translate-y-0" />
          </Link>

          <Link to="/suporte" className={`${cardBase} min-h-[9.375rem] pr-[38%] lg:flex-[317_1_0%] lg:pr-0`}>
            <span className="flex items-center gap-2.5 whitespace-nowrap text-lg font-bold lg:absolute lg:left-[calc(20*var(--u))] lg:top-[calc(10.5*var(--u))] lg:gap-[calc(13*var(--u))] lg:text-[length:calc(14.4*var(--u))] lg:leading-[calc(22*var(--u))]">
              <Headset className="h-6 w-6 text-[#AEF24F] lg:h-[calc(23.9*var(--u))] lg:w-[calc(23.9*var(--u))]" strokeWidth={1.7} aria-hidden="true" />
              Suporte
            </span>
            <span className="mt-2 block text-sm leading-snug text-white/85 lg:absolute lg:left-[calc(18*var(--u))] lg:top-[calc(42*var(--u))] lg:mt-0 lg:whitespace-nowrap lg:text-[length:calc(9.7*var(--u))] lg:leading-[calc(12.1*var(--u))]">
              Estamos prontos para
              <br />
              atender você!
            </span>
            <span className="site-cta mt-4 gap-2 whitespace-nowrap px-4 py-2 text-sm lg:absolute lg:left-[calc(14*var(--u))] lg:top-[calc(75*var(--u))] lg:mt-0 lg:h-[calc(32*var(--u))] lg:w-[calc(180*var(--u))] lg:gap-[calc(13*var(--u))] lg:px-[calc(14*var(--u))] lg:py-0 lg:text-[length:calc(8.8*var(--u))]">
              <WhatsappGlyph className="h-5 w-5 shrink-0 lg:h-[calc(16*var(--u))] lg:w-[calc(16*var(--u))]" />
              <span>Chamar no WhatsApp</span>
              <ChevronRight className="site-cta__chevron shrink-0 lg:h-[calc(16*var(--u))] lg:w-[calc(16*var(--u))]" strokeWidth={2.6} aria-hidden="true" />
            </span>
            <AgentArt className="absolute right-5 top-1/2 h-24 w-24 -translate-y-1/2 text-[#AEF24F] lg:right-[calc(13.3*var(--u))] lg:top-[calc(13.8*var(--u))] lg:h-[calc(87.7*var(--u))] lg:w-[calc(73.1*var(--u))] lg:translate-y-0" />
          </Link>
        </div>
      </section>
    </>
  );
}
