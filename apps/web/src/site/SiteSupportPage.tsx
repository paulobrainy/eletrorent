import suporteUrl from "./assets/suporte.webp";
import { whatsappHref, whatsappMessages } from "./content";
import { SiteSeo } from "./SiteSeo";
import { WhatsappButton } from "./ui";

export function SiteSupportPage() {
  return (
    <>
      <SiteSeo
        title="Suporte | Veltroni Praia Grande"
        description="Fale com a equipe da Veltroni em Praia Grande pelo WhatsApp para tirar dúvidas e escolher o pacote de locação."
      />
      <section className="grid lg:min-h-[calc(100vh-72px)] lg:grid-cols-2">
        <div className="flex items-center px-4 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="max-w-[36rem]">
            <h1 className="text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-6xl">
              Precisa
              <span className="mt-1 block text-[#B1F267]">de Ajuda?</span>
            </h1>
            <p className="mt-5 text-base leading-snug text-white/90 sm:text-lg">
              Nossa equipe está pronta para atender você, esclarecer suas dúvidas
              <br />
              e ajudar a escolher o melhor pacote
              <br />
              para aproveitar Praia Grande.
            </p>
            <div className="mt-7">
              <WhatsappButton href={whatsappHref(whatsappMessages.support)}>Chamar no WhatsApp</WhatsappButton>
            </div>
          </div>
        </div>
        <img
          src={suporteUrl}
          alt="Atendente da Veltroni sorrindo, de headset, da cabeça ao tronco, pronta para ajudar pelo WhatsApp."
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
          className="h-[420px] w-full object-cover object-[80%_30%] sm:h-[520px] lg:h-full lg:object-cover lg:object-right"
        />
      </section>
    </>
  );
}
