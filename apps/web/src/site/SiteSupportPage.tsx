import suporteUrl from "./assets/suporte.webp";
import { whatsappHref, whatsappMessages } from "./content";
import { DashStroke } from "./icons";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton, WhatsappGlyph } from "./ui";

export function SiteSupportPage() {
  return (
    <>
      <SiteSeo
        title="Suporte | EletroRent Praia Grande"
        description="Fale com a equipe da EletroRent em Praia Grande pelo WhatsApp para tirar dúvidas sobre locação para lazer, planos profissionais, pagamentos, manutenção e contratação."
        path="/suporte"
      />
      <section className="relative flex min-h-[calc(100vh-12rem)] items-center overflow-hidden bg-[#03111A]">
        <img
          src={suporteUrl}
          alt="Atendente da EletroRent sorrindo, de headset e uniforme da EletroRent, pronta para ajudar pelo WhatsApp."
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 hidden h-full w-full object-cover object-[78%_20%] lg:block"
        />
        <div
          className="pointer-events-none absolute inset-0 hidden lg:block lg:bg-[linear-gradient(90deg,rgba(2,8,14,0.97)_0%,rgba(3,17,26,0.92)_38%,rgba(3,17,26,0.68)_56%,rgba(3,17,26,0.16)_78%,rgba(3,17,26,0.06)_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-24 lg:block lg:bg-[linear-gradient(180deg,transparent_0%,#03111A_100%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-20">
          <div className="max-w-xl">
            <DashStroke className="h-1.5 w-14" />
            <h1 className="site-title mt-3 text-4xl leading-[1.04] text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.04]">
              Precisa
              <span className="site-title-lime block">de Ajuda?</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg lg:text-xl">
              Nossa equipe está pronta para esclarecer suas dúvidas sobre locação para lazer, planos profissionais, pagamentos, manutenção e contratação.
            </p>
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap lg:max-w-sm lg:flex-col">
              <WhatsappButton
                href={whatsappHref(whatsappMessages.supportLeisure)}
                chevron={false}
                className="justify-center whitespace-nowrap px-6 py-3.5 text-base"
                glyphClassName="h-6 w-6"
              >
                Atendimento para lazer
              </WhatsappButton>
              <a
                href={whatsappHref(whatsappMessages.supportWork)}
                target="_blank"
                rel="noopener noreferrer"
                className="site-cta-secondary justify-center whitespace-nowrap px-6 py-3.5 text-base"
              >
                <WhatsappGlyph className="h-6 w-6 shrink-0 text-[#B2F25C]" />
                <span>Atendimento para trabalho</span>
              </a>
            </div>
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-[#04141F] shadow-[0_18px_40px_rgba(0,0,0,0.4)] lg:hidden">
            <img
              src={suporteUrl}
              alt="Atendente da EletroRent sorrindo, de headset e uniforme da EletroRent, pronta para ajudar pelo WhatsApp."
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover object-[76%_20%]"
            />
          </div>
        </div>
      </section>
    </>
  );
}
