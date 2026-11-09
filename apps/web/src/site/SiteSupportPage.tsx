import suporteUrl from "./assets/suporte.webp";
import { whatsappHref, whatsappMessages } from "./content";
import { DashStroke } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton } from "./ui";

export function SiteSupportPage() {
  return (
    <>
      <SiteSeo
        title="Suporte | EletroRent Praia Grande"
        description="Fale com a equipe da EletroRent em Praia Grande pelo WhatsApp para tirar dúvidas e escolher o pacote de locação."
      />
      <section className="relative flex flex-col overflow-hidden bg-[#04121b] lg:block lg:h-[calc(308*var(--ftr)+45*var(--u))]">
        <div className="relative order-2 aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-x-0 lg:top-[calc(45*var(--u))] lg:aspect-auto lg:h-[calc(259*var(--u))]">
          <img
            src={suporteUrl}
            alt="Atendente da EletroRent sorrindo, de headset, da cabeça ao tronco, pronta para ajudar pelo WhatsApp."
            width={1280}
            height={720}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[78%_20%] lg:inset-auto lg:right-0 lg:top-[calc(-14.5*var(--u))] lg:h-[calc(311.9*var(--u))] lg:w-[calc(553.8*var(--u))] lg:max-w-none lg:[mask-image:linear-gradient(90deg,transparent_0,#000_calc(83*var(--u)))]"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#04121b_0%,transparent_30%)] lg:bg-[linear-gradient(90deg,rgba(4,18,27,0.96)_calc(0*var(--u)),rgba(4,18,27,0.86)_calc(178*var(--u)),rgba(4,18,27,0.45)_calc(293*var(--u)),rgba(4,18,27,0.05)_calc(395*var(--u)),transparent_calc(446*var(--u)))]" />
          <div className="pointer-events-none absolute inset-0 hidden lg:block lg:bg-[linear-gradient(180deg,rgba(4,18,27,0.6)_0%,transparent_16%,transparent_88%,rgba(3,17,26,0.85)_100%)]" />
        </div>

        <div className="relative z-10 order-1 px-5 pb-8 pt-10 sm:px-8 lg:absolute lg:left-[calc(25*var(--u))] lg:top-[calc(76*var(--u))] lg:p-0">
          <DashStroke className="h-1.5 w-14 lg:h-[calc(3.4*var(--u))] lg:w-[calc(45*var(--u))]" />
          <h1 className="site-title mt-3 text-5xl leading-[1.02] sm:text-6xl lg:mt-[calc(6.5*var(--u))] lg:text-[length:calc(24.8*var(--u))] lg:leading-[calc(28*var(--u))]">
            Precisa
            <span className="site-title-lime block">de Ajuda?</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-snug text-white/90 sm:text-lg lg:mt-[calc(11.7*var(--u))] lg:max-w-none lg:whitespace-nowrap lg:text-[length:calc(10*var(--u))] lg:leading-[calc(16*var(--u))]">
            Nossa equipe está pronta para{" "}
            <br className="hidden sm:inline" />
            atender você, esclarecer suas dúvidas{" "}
            <br className="hidden sm:inline" />
            e ajudar a escolher o melhor pacote{" "}
            <br className="hidden sm:inline" />
            para aproveitar Praia Grande.
          </p>
          <WhatsappButton
            href={whatsappHref(whatsappMessages.support)}
            chevron={false}
            className="mt-7 whitespace-nowrap px-6 py-3.5 text-lg lg:mt-[calc(15*var(--u))] lg:ml-[calc(-2*var(--u))] lg:h-[calc(44*var(--u))] lg:w-[calc(199*var(--u))] lg:gap-[calc(8*var(--u))] lg:pl-[calc(18*var(--u))] lg:pr-0 lg:py-0 lg:text-[length:calc(10.7*var(--u))]"
            glyphClassName="h-7 w-7 lg:h-[calc(27*var(--u))] lg:w-[calc(27*var(--u))]"
          >
            Chamar no WhatsApp
          </WhatsappButton>
        </div>
      </section>
    </>
  );
}
