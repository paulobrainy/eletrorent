import {
  BatteryCharging,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  FileSignature,
  Fuel,
  Headset,
  Info,
  ListChecks,
  MapPin,
  MessageCircle,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import trabalhoUrl from "./assets/trabalho.webp";
import {
  calculateWorkPlanCost,
  findCheapestWorkPlans,
  minWorkPlanWeeklyPrice,
  formatBRL,
  formatBRLWhole,
  whatsappHref,
  whatsappMessages,
  workBenefits,
  workFaq,
  workHighlights,
  workPlans,
  workPlanKmPresets,
  workPlanWhatsappHref,
  workSteps,
} from "./content";
import { DashStroke, ScooterIcon } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton, WhatsappGlyph } from "./ui";

const stepIcons = [ListChecks, MessageCircle, FileSignature, ScooterIcon] as const;

const benefitIcons = {
  fuel: Fuel,
  predictable: CalendarClock,
  maintenance: Wrench,
  gps: MapPin,
  local: Headset,
  flexibility: SlidersHorizontal,
} as const;

export function SiteWorkPage() {
  const [weeklyKmInput, setWeeklyKmInput] = useState("400");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const parsedKm = Number.parseInt(weeklyKmInput, 10);
  const weeklyKm = Number.isFinite(parsedKm) && parsedKm >= 0 ? Math.min(parsedKm, 2000) : 0;
  const cheapestPlanIds = findCheapestWorkPlans(weeklyKm);
  const isCheapestTie = cheapestPlanIds.length > 1;

  const handleScrollToPlans = () => {
    const target = document.getElementById("planos-trabalho");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleKmChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^0-9]/g, "").slice(0, 4);
    setWeeklyKmInput(digitsOnly);
  };

  return (
    <>
      <SiteSeo
        title="Aluguel de scooter elétrica para entregadores em Praia Grande | EletroRent"
        description={`Locação de moto elétrica para entregadores em Praia Grande com planos semanais a partir de ${formatBRLWhole(minWorkPlanWeeklyPrice)}. Scooter elétrica para delivery com manutenção preventiva e rastreamento GPS.`}
        path="/trabalho"
      />

      {/* 7.1 Banner principal */}
      <section className="relative overflow-hidden bg-[#02080E]">
        <div className="relative min-h-[30rem] w-full sm:min-h-[35rem] lg:min-h-[39rem]">
          <img
            src={trabalhoUrl}
            alt="Entregador profissional com capacete e mochila ao lado de uma scooter elétrica da EletroRent em Praia Grande ao entardecer."
            width={1280}
            height={720}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[74%_24%] lg:object-[78%_28%]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(2,8,14,0.82)_0%,rgba(3,17,26,0.78)_48%,rgba(3,17,26,0.97)_100%)] lg:bg-[linear-gradient(90deg,rgba(2,8,14,0.97)_0%,rgba(3,17,26,0.92)_40%,rgba(3,17,26,0.68)_58%,rgba(3,17,26,0.18)_80%,rgba(3,17,26,0.06)_100%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent_0%,#03111A_100%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-center px-5 pb-14 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:min-h-[39rem] lg:px-10 lg:py-20">
            <div className="max-w-2xl">
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#B2F25C]/70 bg-[#02080E]/65 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#B2F25C] sm:text-sm">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                Locação profissional · Praia Grande - SP
              </p>

              <h1 className="site-title mt-5 text-[2.2rem] leading-[1.06] text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.04]">
                Sua scooter elétrica{" "}
                <span className="site-title-lime inline-block">para trabalhar.</span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg lg:text-xl">
                Planos semanais para quem trabalha com entregas em Praia Grande.
              </p>

              <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {workHighlights.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm font-medium text-white/95 sm:text-base">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#B2F25C]/15 text-[#B2F25C]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.8} aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleScrollToPlans}
                  className="site-cta w-full justify-center px-6 py-3.5 text-base sm:w-auto"
                >
                  <span>Conhecer os planos</span>
                  <ChevronRight className="site-cta__chevron shrink-0" strokeWidth={2.6} aria-hidden="true" />
                </button>
                <p className="text-sm font-semibold text-white/85 sm:text-base">
                  A partir de{" "}
                  <strong className="text-lg font-extrabold text-[#B2F25C]">{formatBRLWhole(minWorkPlanWeeklyPrice)}</strong>{" "}
                  por semana.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7.2 & 7.3 Planos profissionais */}
      <section
        id="planos-trabalho"
        className="scroll-mt-20 bg-[#03111A] px-5 py-14 sm:px-8 lg:px-10 lg:py-20"
        aria-labelledby="planos-titulo"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <DashStroke className="h-1.5 w-14" />
            <h2 id="planos-titulo" className="site-title mt-3 text-3xl leading-tight text-white sm:text-4xl">
              Planos <span className="site-title-lime">semanais</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
              Escolha a franquia semanal que melhor acompanha o volume das suas entregas, com valores transparentes.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {workPlans.map((plan) => {
              const items = [
                { label: "Carregador", included: plan.chargerIncluded },
                { label: "Manutenção preventiva", included: plan.preventiveMaintenanceIncluded },
                { label: "Rastreamento GPS", included: plan.gpsTrackingIncluded },
                { label: "Suporte de celular", included: plan.phoneHolderIncluded },
                { label: "Baú para entregas", included: plan.deliveryBoxIncluded },
              ];

              return (
                <article
                  key={plan.id}
                  className={`relative flex flex-col rounded-2xl p-6 transition sm:p-7 ${
                    plan.recommended
                      ? "border-2 border-[#B2F25C] bg-[#061A27] shadow-[0_18px_42px_rgba(0,0,0,0.45)]"
                      : "border border-white/12 bg-[#04141F] shadow-[0_12px_30px_rgba(0,0,0,0.35)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="site-title text-2xl text-white">{plan.name}</h3>
                      <p className="mt-1 text-xs font-medium text-white/65">
                        Período inicial de {plan.initialPeriodDays} dias
                      </p>
                    </div>
                    {plan.recommended ? (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#B2F25C] px-3 py-1 text-xs font-bold text-[#02080E]">
                        Recomendado
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-6 flex items-baseline gap-1.5 border-b border-white/10 pb-6">
                    <span className="text-4xl font-extrabold tracking-tight text-white sm:text-[2.65rem]">
                      {formatBRLWhole(plan.weeklyPrice)}
                    </span>
                    <span className="text-sm font-medium text-white/70">/semana</span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#B2F25C]/25 bg-[#B2F25C]/[0.06] px-3.5 py-3">
                      <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-white/65">
                        Franquia semanal
                      </span>
                      <span className="mt-0.5 block text-lg font-extrabold text-[#B2F25C]">
                        {plan.includedKm} km
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
                      <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-white/65">
                        Baterias
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1.5 text-lg font-extrabold text-white">
                        <BatteryCharging className="h-4 w-4 text-[#B2F25C]" aria-hidden="true" />
                        {plan.batteries} {plan.batteries === 1 ? "bateria" : "baterias"}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm">
                    {items.map((benefit) => (
                      <li
                        key={benefit.label}
                        className={`flex items-center gap-2.5 ${
                          benefit.included ? "text-white/90" : "text-white/45"
                        }`}
                      >
                        {benefit.included ? (
                          <Check className="h-4 w-4 shrink-0 text-[#B2F25C]" strokeWidth={2.6} aria-hidden="true" />
                        ) : (
                          <X className="h-4 w-4 shrink-0 text-white/35" strokeWidth={2.4} aria-hidden="true" />
                        )}
                        <span>
                          {benefit.label}{" "}
                          <span className="text-xs text-white/60">
                            ({benefit.included ? "incluso" : "não incluso"})
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#02080E]/50 p-3.5 text-xs">
                    <div>
                      <dt className="text-white/60">KM excedente</dt>
                      <dd className="mt-0.5 text-sm font-bold text-white">
                        {formatBRL(plan.extraKmPrice)}/km
                      </dd>
                    </div>
                    <div>
                      <dt className="text-white/60">Caução</dt>
                      <dd className="mt-0.5 text-sm font-bold text-white">
                        {formatBRLWhole(plan.deposit)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-auto pt-6">
                    <a
                      href={workPlanWhatsappHref(plan)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full justify-center px-5 py-3.5 text-sm sm:text-base ${
                        plan.recommended ? "site-cta" : "site-cta-secondary"
                      }`}
                    >
                      <WhatsappGlyph
                        className={`h-5 w-5 shrink-0 ${plan.recommended ? "" : "text-[#B2F25C]"}`}
                      />
                      <span>Escolher {plan.name}</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-white/70 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B2F25C]" aria-hidden="true" />
            <span>
              A recarga elétrica é de responsabilidade do cliente. Os planos operam por franquia semanal de quilometragem e não incluem quilometragem ilimitada.
            </span>
          </p>
        </div>
      </section>

      {/* 7.4 Simulador de custo semanal */}
      <section
        className="border-y border-white/10 bg-[#020B12] px-5 py-14 sm:px-8 lg:px-10 lg:py-20"
        aria-labelledby="simulador-titulo"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <DashStroke className="h-1.5 w-14" />
            <h2 id="simulador-titulo" className="site-title mt-3 text-3xl leading-tight text-white sm:text-4xl">
              Simulador de <span className="site-title-lime">custo semanal</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
              Informe quantos quilômetros você pretende rodar na semana e compare o valor final de cada plano.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-[#04141F] p-5 sm:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="w-full lg:max-w-md">
                <label htmlFor="weekly-km-input" className="block text-sm font-semibold text-white">
                  Quilometragem semanal prevista (km)
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    id="weekly-km-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={2000}
                    step={10}
                    value={weeklyKmInput}
                    onChange={(event) => handleKmChange(event.target.value)}
                    className="h-12 w-32 rounded-xl border border-white/20 bg-[#02080E] px-4 text-lg font-bold text-white outline-none transition focus:border-[#B2F25C] focus:ring-2 focus:ring-[#B2F25C]/40"
                    aria-describedby="simulador-aviso-autonomia"
                  />
                  <span className="text-sm font-medium text-white/75">km / semana</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={800}
                  step={10}
                  value={Math.min(Math.max(weeklyKm, 100), 800)}
                  onChange={(event) => setWeeklyKmInput(event.target.value)}
                  aria-label="Ajustar quilometragem semanal prevista"
                  className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[#B2F25C]"
                />
                <div className="mt-1.5 flex justify-between text-[0.7rem] text-white/55">
                  <span>100 km</span>
                  <span>450 km</span>
                  <span>800 km</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-medium text-white/65">Atalhos:</span>
                {workPlanKmPresets.map((preset) => {
                  const active = weeklyKm === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setWeeklyKmInput(String(preset))}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2F25C] ${
                        active
                          ? "border-[#B2F25C] bg-[#B2F25C] text-[#02080E]"
                          : "border-white/15 bg-[#02080E]/60 text-white/85 hover:border-[#B2F25C]/60"
                      }`}
                    >
                      {preset} km
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {workPlans.map((plan) => {
                const cost = calculateWorkPlanCost(plan, weeklyKm);
                const isCheapest = cheapestPlanIds.includes(plan.id);

                return (
                  <div
                    key={plan.id}
                    className={`flex flex-col rounded-xl border p-5 transition ${
                      isCheapest
                        ? "border-[#B2F25C] bg-[#071D2B]"
                        : "border-white/10 bg-[#020B12]/80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                      {isCheapest ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B2F25C]/15 px-2.5 py-1 text-xs font-bold text-[#B2F25C]">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          {isCheapestTie ? "Menor custo (empate)" : "Menor custo"}
                        </span>
                      ) : null}
                    </div>

                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex items-center justify-between text-white/75">
                        <dt>Valor fixo ({plan.includedKm} km)</dt>
                        <dd className="font-semibold text-white">{formatBRL(cost.fixedPrice)}</dd>
                      </div>
                      <div className="flex items-center justify-between text-white/75">
                        <dt>KM excedente</dt>
                        <dd className="font-semibold text-white">{cost.extraKm} km</dd>
                      </div>
                      <div className="flex items-center justify-between text-white/75">
                        <dt>Valor do excedente ({formatBRL(plan.extraKmPrice)}/km)</dt>
                        <dd className="font-semibold text-white">{formatBRL(cost.extraCost)}</dd>
                      </div>
                    </dl>

                    <div className="mt-4 border-t border-white/10 pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-white/65">
                          Total semanal
                        </span>
                        <span className="text-2xl font-extrabold text-[#B2F25C]">
                          {formatBRL(cost.totalWeekly)}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-white/65">
                        Caução (valor separado, não somado):{" "}
                        <strong className="text-white/90">{formatBRLWhole(cost.deposit)}</strong>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <p id="simulador-aviso-autonomia" className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-white/70 sm:text-sm">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B2F25C]" aria-hidden="true" />
              <span>
                A franquia semanal de KM representa o limite incluído no plano para toda a semana e não representa a autonomia disponível em uma única carga da bateria.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 7.5 Como funciona */}
      <section className="bg-[#03111A] px-5 py-14 sm:px-8 lg:px-10 lg:py-20" aria-labelledby="como-funciona-titulo">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <DashStroke className="h-1.5 w-14" />
            <h2 id="como-funciona-titulo" className="site-title mt-3 text-3xl leading-tight text-white sm:text-4xl">
              Como <span className="site-title-lime">funciona</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
              Quatro etapas simples para retirar sua scooter elétrica e começar a trabalhar.
            </p>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {workSteps.map((item, index) => {
              const Icon = stepIcons[index];
              return (
                <li
                  key={item.step}
                  className="flex flex-col rounded-2xl border border-white/10 bg-[#04141F] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-[#B2F25C]/35 bg-[#B2F25C]/10 text-[#B2F25C]">
                      <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="site-title text-2xl text-white/25">{item.step}</span>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-white sm:text-lg">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">{item.description}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 7.6 Benefícios da locação profissional */}
      <section
        className="border-t border-white/10 bg-[#020B12] px-5 py-14 sm:px-8 lg:px-10 lg:py-20"
        aria-labelledby="beneficios-titulo"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <DashStroke className="h-1.5 w-14" />
            <h2 id="beneficios-titulo" className="site-title mt-3 text-3xl leading-tight text-white sm:text-4xl">
              Benefícios da <span className="site-title-lime">locação profissional</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
              Mais previsibilidade no seu dia a dia de entregas em Praia Grande.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {workBenefits.map((benefit) => {
              const Icon = benefitIcons[benefit.key];
              return (
                <div
                  key={benefit.key}
                  className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#04141F] p-5 sm:p-6"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#B2F25C]/30 bg-[#B2F25C]/10 text-[#B2F25C]">
                    <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-white">{benefit.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/75">{benefit.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7.7 Perguntas frequentes */}
      <section className="bg-[#03111A] px-5 py-14 sm:px-8 lg:px-10 lg:py-20" aria-labelledby="faq-titulo">
        <div className="mx-auto max-w-7xl">
          <DashStroke className="h-1.5 w-14" />
          <h2 id="faq-titulo" className="site-title mt-3 text-3xl leading-tight text-white sm:text-4xl">
            Perguntas <span className="site-title-lime">frequentes</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
            Tire as principais dúvidas sobre os planos semanais para entregadores.
          </p>

          <div className="mt-8 space-y-3">
            {workFaq.map((item, index) => {
              const isOpen = openFaq === index;
              const buttonId = `faq-btn-${index}`;
              const panelId = `faq-panel-${index}`;

              return (
                <div
                  key={item.question}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#04141F]"
                >
                  <h3 className="m-0">
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition hover:bg-white/[0.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B2F25C] sm:text-base"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#B2F25C] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen ? (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-white/80"
                    >
                      {item.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7.8 CTA final */}
      <section className="bg-[#03111A] px-5 pb-16 pt-2 sm:px-8 lg:px-10 lg:pb-20" aria-labelledby="cta-final-titulo">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-[#B2F25C]/35 bg-[linear-gradient(135deg,#061B29_0%,#03111A_65%,#092228_100%)] p-7 shadow-[0_18px_45px_rgba(0,0,0,0.4)] sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="max-w-xl">
            <h2 id="cta-final-titulo" className="site-title text-2xl leading-tight text-white sm:text-3xl lg:text-4xl">
              Pronto para começar a <span className="site-title-lime">trabalhar?</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
              Fale com nossa equipe e consulte a disponibilidade das scooters elétricas.
            </p>
          </div>
          <div className="mt-6 shrink-0 lg:mt-0">
            <WhatsappButton
              href={whatsappHref(whatsappMessages.work)}
              className="w-full justify-center px-6 py-3.5 text-base sm:w-auto"
              glyphClassName="h-6 w-6"
            >
              Falar pelo WhatsApp
            </WhatsappButton>
          </div>
        </div>
      </section>
    </>
  );
}
