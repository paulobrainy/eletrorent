import { ChevronRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import bikeUrl from "./assets/bike-card.webp";
import heroUrl from "./assets/hero.webp";
import { whatsappHref, whatsappMessages } from "./content";
import { AgentArt, AutonomyIcon, BikeOutline, CalendarArt, CnhIcon, FamilyIcon, HeadsetIcon, LeafIcon, TagIcon } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton } from "./ui";

const highlights = [
  { title: "100%", text: "Elétrica", icon: LeafIcon },
  { title: "Sem", text: "CNH", icon: CnhIcon },
  { title: "Alta", text: "Autonomia", icon: AutonomyIcon },
  { title: "Ideal para", text: "toda a família", icon: FamilyIcon },
];

export function SiteHomePage() {
  return (
    <>
      <SiteSeo
        title="Veltroni | Locação de motos elétricas em Praia Grande"
        description="Alugue uma moto elétrica para passear pela orla de Praia Grande. Conheça a X13 Bolin e fale com a equipe da Veltroni pelo WhatsApp."
      />
      <section className="relative bg-[#071018]">
        <img
          src={heroUrl}
          alt="Moto elétrica X13 Bolin inteira no calçadão de Praia Grande, com palmeiras e o mar ao fundo."
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="block h-auto w-full"
        />
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#071018] via-[#071018]/78 via-42% to-transparent lg:block" />
        <div className="relative z-10 flex flex-col justify-center bg-[#071018] px-4 py-8 sm:px-6 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[48%] lg:bg-transparent lg:px-8 lg:py-8 xl:px-12">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-sm font-semibold">
            <MapPin className="text-[#B1F267]" size={16} aria-hidden="true" />
            Praia Grande - SP
          </p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl lg:text-[3.35rem]">
            Curta a Praia Grande
            <span className="mt-1 block text-[#B1F267]">
              de um jeito diferente!
              <svg className="mt-1 h-3 w-56" viewBox="0 0 240 16" fill="none" aria-hidden="true">
                <path d="M2 11c48-10 96-8 150-2s70 4 86-6" stroke="#B1F267" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-3 max-w-xl text-base leading-snug text-white/90 sm:text-lg">
            Alugue sua moto elétrica e aproveite a cidade
            <br />
            com liberdade, conforto e <strong className="font-extrabold text-white">sem precisar de CNH!</strong>
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
            {highlights.map((item) => (
              <li key={item.title} className="flex items-center gap-2">
                <item.icon className="h-9 w-9 shrink-0 text-[#B1F267]" />
                <span className="text-sm font-semibold leading-tight">
                  {item.title}
                  <br />
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <WhatsappButton href={whatsappHref(whatsappMessages.home)}>Fale Conosco pelo WhatsApp</WhatsappButton>
          </div>
        </div>
      </section>

      <section className="grid gap-4 bg-[#071018] px-4 py-5 sm:px-6 lg:grid-cols-3 lg:px-8 xl:px-10" aria-label="Conheça a Veltroni">
        <Link to="/modelos" className="site-card group grid min-h-[168px] grid-cols-[1fr_140px] items-center overflow-hidden rounded-2xl border border-white/10 bg-[#121c27] pl-4 transition hover:-translate-y-0.5 hover:border-[#B1F267]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B1F267]">
          <span className="flex min-w-0 flex-col py-4 pr-2">
            <span className="inline-flex items-center gap-2 text-[15px] font-extrabold">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-[#B1F267] text-[#B1F267]">
                <BikeOutline className="h-4 w-4" />
              </span>
              Nossos Modelos
            </span>
            <span className="mt-2 text-[13px] leading-snug text-white/80">
              Motos modernas, seguras e super
              <br />
              confortáveis para você e sua família.
            </span>
            <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs font-bold">
              Conheça nossos modelos <ChevronRight size={14} aria-hidden="true" />
            </span>
          </span>
          <img src={bikeUrl} alt="" width={820} height={720} className="h-[168px] w-full object-contain object-center" />
        </Link>

        <Link to="/pacotes" className="site-card group grid min-h-[168px] grid-cols-[1fr_108px] items-center overflow-hidden rounded-2xl border border-white/10 bg-[#121c27] px-4 transition hover:-translate-y-0.5 hover:border-[#B1F267]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B1F267]">
          <span className="flex min-w-0 flex-col py-4">
            <span className="inline-flex items-center gap-2 text-[15px] font-extrabold">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-[#B1F267] text-[#B1F267]">
                <TagIcon className="h-4 w-4" />
              </span>
              Nossos Pacotes
            </span>
            <span className="mt-2 text-[13px] leading-snug text-white/80">
              Planos flexíveis para aproveitar
              <br />
              a cidade do seu jeito.
            </span>
            <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs font-bold">
              Ver tabela de pacotes <ChevronRight size={14} aria-hidden="true" />
            </span>
          </span>
          <CalendarArt className="h-[92px] w-[92px] justify-self-end text-[#B1F267]" />
        </Link>

        <Link to="/suporte" className="site-card group grid min-h-[168px] grid-cols-[1fr_108px] items-center overflow-hidden rounded-2xl border border-[#B1F267]/30 bg-[#121c27] px-4 transition hover:-translate-y-0.5 hover:border-[#B1F267]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B1F267]">
          <span className="flex min-w-0 flex-col py-4">
            <span className="inline-flex items-center gap-2 text-[15px] font-extrabold">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-[#B1F267] text-[#B1F267]">
                <HeadsetIcon className="h-4 w-4" />
              </span>
              Suporte
            </span>
            <span className="mt-2 text-[13px] leading-snug text-white/80">
              Estamos prontos para
              <br />
              atender você!
            </span>
            <span className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-[#B1F267] px-3 py-1.5 text-xs font-extrabold text-[#101D27]">
              <HeadsetIcon className="h-3.5 w-3.5" />
              Chamar no WhatsApp
              <ChevronRight size={14} aria-hidden="true" />
            </span>
          </span>
          <AgentArt className="h-[96px] w-[96px] justify-self-end text-[#B1F267]" />
        </Link>
      </section>
    </>
  );
}
