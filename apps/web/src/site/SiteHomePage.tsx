import { ArrowRight, Briefcase, ChevronRight, Headset, MapPin, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import heroUrl from "./assets/hero.webp";
import trabalhoUrl from "./assets/trabalho.webp";
import { BrushStroke, DashStroke, ScooterIcon } from "./icons";
import { SiteSeo } from "./SiteSeo";

export function SiteHomePage() {
  return (
    <>
      <SiteSeo
        title="EletroRent | Aluguel de scooters elétricas para lazer e trabalho em Praia Grande"
        description="Aluguel de scooter elétrica em Praia Grande para passeios na orla e planos semanais para entregadores. Conheça as modalidades de lazer e trabalho da EletroRent."
        path="/"
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#02080E]">
        <div className="relative min-h-[29rem] w-full sm:min-h-[34rem] lg:min-h-[38rem]">
          <img
            src={heroUrl}
            alt="Scooter elétrica X13 Bolin no calçadão da orla de Praia Grande com palmeiras e mar ao fundo."
            width={1280}
            height={720}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[76%_42%] lg:object-[78%_46%]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(2,8,14,0.82)_0%,rgba(3,17,26,0.72)_45%,rgba(3,17,26,0.96)_100%)] lg:bg-[linear-gradient(90deg,rgba(2,8,14,0.96)_0%,rgba(3,17,26,0.90)_38%,rgba(3,17,26,0.62)_58%,rgba(3,17,26,0.18)_82%,rgba(3,17,26,0.08)_100%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent_0%,#03111A_100%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-center px-5 pb-14 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:min-h-[38rem] lg:px-10 lg:py-20">
            <div className="max-w-2xl">
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#B2F25C]/75 bg-[#02080E]/60 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white sm:text-sm">
                <MapPin className="h-4 w-4 text-[#B2F25C]" strokeWidth={2.2} aria-hidden="true" />
                Praia Grande - SP
              </p>

              <h1 className="site-title mt-5 text-[2.2rem] leading-[1.06] text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.04]">
                Mobilidade elétrica para{" "}
                <span className="site-title-lime site-home-title-line inline-block">
                  todos os momentos.
                </span>
              </h1>
              <BrushStroke className="mt-2 h-3 w-48 sm:w-56" />

              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg lg:text-xl">
                Alugue sua scooter elétrica em Praia Grande, seja para aproveitar a cidade ou trabalhar com entregas.
              </p>

              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to="/pacotes"
                  className="site-cta justify-center px-6 py-3.5 text-base sm:min-w-[12.5rem]"
                >
                  <span>Quero passear</span>
                  <ChevronRight className="site-cta__chevron shrink-0" strokeWidth={2.6} aria-hidden="true" />
                </Link>
                <Link
                  to="/trabalho"
                  className="site-cta-secondary justify-center px-6 py-3.5 text-base sm:min-w-[12.5rem]"
                >
                  <span>Quero trabalhar</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#B2F25C]" strokeWidth={2.6} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de modalidades */}
      <section className="bg-[#03111A] px-5 py-12 sm:px-8 lg:px-10 lg:py-16" aria-labelledby="modalidades-titulo">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <DashStroke className="h-1.5 w-14" />
            <h2 id="modalidades-titulo" className="site-title mt-3 text-3xl leading-tight text-white sm:text-4xl">
              Escolha sua <span className="site-title-lime">modalidade</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
              Duas formas práticas de rodar de scooter elétrica em Praia Grande, com planos pensados para o seu objetivo.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {/* Card 1: Lazer */}
            <article className="site-card group flex flex-col overflow-hidden rounded-3xl bg-[#04141F] transition hover:border-[#B2F25C]/55">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#020B12]">
                <img
                  src={heroUrl}
                  alt="Scooter elétrica da EletroRent na orla de Praia Grande em dia ensolarado."
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[72%_45%] transition duration-500 group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_42%,rgba(4,20,31,0.92)_100%)]"
                  aria-hidden="true"
                />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#02080E]/75 px-3 py-1 text-xs font-semibold text-[#B2F25C] backdrop-blur-sm">
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  Lazer e turismo
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <h3 className="site-title text-2xl text-white sm:text-[1.75rem]">
                  Locação para <span className="site-lime">lazer</span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                  Explore a cidade com liberdade, conforto e diversão.
                </p>
                <div className="mt-auto pt-6">
                  <Link
                    to="/pacotes"
                    className="site-cta w-full justify-center px-5 py-3 text-sm sm:w-auto sm:text-base"
                  >
                    <span>Ver pacotes de lazer</span>
                    <ChevronRight className="site-cta__chevron shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {/* Card 2: Trabalho */}
            <article className="site-card group flex flex-col overflow-hidden rounded-3xl bg-[#04141F] transition hover:border-[#B2F25C]/55">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#020B12]">
                <img
                  src={trabalhoUrl}
                  alt="Entregador profissional com capacete ao lado de uma scooter elétrica compatível com a frota da EletroRent em Praia Grande."
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[68%_22%] transition duration-500 group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_42%,rgba(4,20,31,0.92)_100%)]"
                  aria-hidden="true"
                />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-[#B2F25C]/40 bg-[#02080E]/80 px-3 py-1 text-xs font-semibold text-[#B2F25C] backdrop-blur-sm">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  Planos semanais
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <h3 className="site-title text-2xl text-white sm:text-[1.75rem]">
                  Locação para <span className="site-lime">trabalho</span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                  Trabalhe com entregas utilizando uma scooter elétrica e tenha previsibilidade com planos semanais.
                </p>
                <div className="mt-auto pt-6">
                  <Link
                    to="/trabalho"
                    className="site-cta w-full justify-center px-5 py-3 text-sm sm:w-auto sm:text-base"
                  >
                    <span>Ver planos de trabalho</span>
                    <ChevronRight className="site-cta__chevron shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          </div>

          {/* Acesso direto a Modelos e Suporte */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:gap-6">
            <Link
              to="/modelos"
              className="site-card group flex items-center justify-between gap-4 rounded-2xl bg-[#04141F]/90 p-5 transition hover:border-[#B2F25C]/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2F25C]"
            >
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#B2F25C]/30 bg-[#B2F25C]/10 text-[#B2F25C]">
                  <ScooterIcon className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-white sm:text-lg">
                    Conheça a <span className="site-lime">X13 Bolin 1000W</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-white/75 sm:text-sm">
                    Veja especificações técnicas, capacidade e autonomia estimada.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#B2F25C] transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>

            <Link
              to="/suporte"
              className="site-card group flex items-center justify-between gap-4 rounded-2xl bg-[#04141F]/90 p-5 transition hover:border-[#B2F25C]/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2F25C]"
            >
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#B2F25C]/30 bg-[#B2F25C]/10 text-[#B2F25C]">
                  <Headset className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-white sm:text-lg">
                    Dúvidas? Fale com nosso <span className="site-lime">Suporte</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-white/75 sm:text-sm">
                    Atendimento dedicado pelo WhatsApp para lazer e planos semanais.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#B2F25C] transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
