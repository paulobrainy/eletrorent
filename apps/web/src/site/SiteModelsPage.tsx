import modeloUrl from "./assets/modelo.webp";
import { whatsappHref, whatsappMessages } from "./content";
import { BatterySpecIcon, BikeOutline, SpeedIcon, WeightIcon } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton } from "./ui";

const specs = [
  { label: "Peso máximo", value: "150kg", icon: WeightIcon },
  { label: "Velocidade máxima", value: "32km h", icon: SpeedIcon },
  { label: "Autonomia", value: "45-50km por carga", icon: BatterySpecIcon },
];

export function SiteModelsPage() {
  return (
    <>
      <SiteSeo
        title="X13 Bolin 1000W | Veltroni em Praia Grande"
        description="Conheça a X13 Bolin 1000W, moto elétrica da Veltroni para passeios em Praia Grande. Autonomia estimada de 45 a 50 km por carga."
      />
      <section className="relative overflow-hidden bg-[#101D27]">
        <img
          src={modeloUrl}
          alt="X13 Bolin 1000W inteira, moto elétrica preta com banco marrom, no calçadão de Praia Grande."
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="block h-auto w-full"
        />
        <div className="relative z-10 px-4 py-8 sm:px-6 lg:absolute lg:inset-y-0 lg:right-0 lg:flex lg:w-[44%] lg:items-center lg:px-0">
          <div className="w-full rounded-[28px] border border-[#B1F267] bg-[#0d1822]/92 px-6 py-7 lg:h-full lg:rounded-l-[88px] lg:rounded-r-none lg:border-r-0 lg:px-8 lg:py-8">
            <h1 className="font-extrabold leading-none tracking-tight">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#B1F267]/60 px-3 py-1 text-sm font-bold text-[#B1F267]">
                <BikeOutline className="h-4 w-4" />
                Nossos Modelos
              </span>
              <span className="mt-4 block text-4xl sm:text-5xl">X13 Bolin 1000W</span>
            </h1>
            <p className="mt-4 text-sm leading-snug text-white/85 sm:text-base">
              Conforto, segurança e alto desempenho
              <br />
              para você aproveitar ainda mais Praia Grande.
            </p>
            <ul className="mt-6 space-y-4">
              {specs.map((spec) => (
                <li key={spec.label} className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#B1F267]/15 text-[#B1F267]">
                    <spec.icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm text-white/65">{spec.label}</span>
                    <span className="block text-lg font-bold">{spec.value}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="sr-only">A autonomia é uma estimativa e pode variar conforme o peso, o terreno, a velocidade e as condições de uso.</p>
            <div className="mt-7">
              <WhatsappButton href={whatsappHref(whatsappMessages.models)}>Alugar pelo WhatsApp</WhatsappButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
