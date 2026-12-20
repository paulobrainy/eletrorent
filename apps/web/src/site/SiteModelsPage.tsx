import { BatteryCharging, Bluetooth, ChevronRight, Gauge, Weight } from "lucide-react";
import { Link } from "react-router-dom";
import modeloUrl from "./assets/modelo.webp";
import { rentalModels, type ModelSpecKey, type RentalModel } from "./content";
import { ScooterIcon } from "./icons";
import { SiteSeo } from "./SiteSeo";

const specIcons: Record<ModelSpecKey, typeof Weight> = {
  capacity: Weight,
  speed: Gauge,
  autonomy: BatteryCharging,
  connectivity: Bluetooth,
};

const modelImages: Record<string, string> = {
  "x13-bolin-1000w": modeloUrl,
};

function ModelShowcase({ model, isFirst }: { model: RentalModel; isFirst: boolean }) {
  const imageSrc = modelImages[model.id] ?? modeloUrl;

  return (
    <article className="relative overflow-hidden bg-[#03111A] px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_75%_at_75%_20%,rgba(14,45,68,0.55)_0%,rgba(3,17,26,0)_70%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl">
        <div className="site-card grid grid-cols-1 overflow-hidden rounded-3xl bg-[#04141F]/95 lg:grid-cols-12">
          <div className="relative min-h-[17rem] overflow-hidden bg-[#020B12] sm:min-h-[24rem] lg:col-span-7 lg:min-h-[34rem]">
            <img
              src={imageSrc}
              alt={model.imageAlt}
              width={1152}
              height={864}
              fetchPriority={isFirst ? "high" : undefined}
              decoding="async"
              className="h-full w-full object-cover object-[48%_52%]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_62%,rgba(4,20,31,0.92)_100%)] lg:bg-[linear-gradient(90deg,transparent_66%,rgba(4,20,31,0.45)_86%,#04141F_100%)]"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 flex flex-col justify-center p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-[#B2F25C]/80 bg-[linear-gradient(90deg,rgba(174,242,79,0.24),rgba(174,242,79,0.06))] py-1 pl-1 pr-4 text-sm font-semibold text-white">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#B2F25C] text-[#02080E]">
                <ScooterIcon className="h-4 w-4" strokeWidth={2.2} />
              </span>
              Nossos Modelos
            </div>

            {isFirst ? (
              <h1 className="site-title mt-4 text-4xl leading-none text-white sm:text-5xl">
                {model.name}
              </h1>
            ) : (
              <h2 className="site-title mt-4 text-3xl leading-none text-white sm:text-4xl">
                {model.name}
              </h2>
            )}

            <p className="mt-3.5 text-base leading-relaxed text-white/85">
              {model.description}
            </p>

            <ul className="mt-6 space-y-3.5">
              {model.specs.map((spec) => {
                const Icon = specIcons[spec.key];
                return (
                  <li key={spec.key} className="flex items-center gap-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#B2F25C]/75 bg-[radial-gradient(circle,#263f12_0%,#122210_100%)] text-[#B2F25C]">
                      <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <div>
                      <span className="block text-xs font-medium text-white/75 sm:text-sm">
                        {spec.label}
                      </span>
                      <span className="block text-base font-bold text-white sm:text-lg">
                        {spec.value}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-white/70">
              {model.autonomyNotice}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                to="/pacotes"
                className="site-cta justify-center whitespace-nowrap px-4 py-3 text-sm sm:text-[0.9375rem]"
              >
                <span>Alugar para lazer</span>
                <ChevronRight className="site-cta__chevron shrink-0" strokeWidth={2.5} aria-hidden="true" />
              </Link>
              <Link
                to="/trabalho"
                className="site-cta-secondary justify-center whitespace-nowrap px-4 py-3 text-sm sm:text-[0.9375rem]"
              >
                <span>Alugar para trabalho</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#B2F25C]" strokeWidth={2.5} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function SiteModelsPage() {
  return (
    <>
      <SiteSeo
        title="Modelos | X13 Bolin 1000W | EletroRent Praia Grande"
        description="Conheça a scooter elétrica X13 Bolin 1000W da EletroRent em Praia Grande, ideal para lazer na orla e trabalho com entregas. Autonomia estimada de 45 a 50 km por carga e Bluetooth."
        path="/modelos"
      />
      <section className="divide-y divide-white/10 bg-[#03111A]">
        {rentalModels.map((model, index) => (
          <ModelShowcase key={model.id} model={model} isFirst={index === 0} />
        ))}
      </section>
    </>
  );
}
