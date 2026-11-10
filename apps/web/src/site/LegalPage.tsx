import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { WHATSAPP_DISPLAY, WHATSAPP_PHONE } from "./content";
import { SiteSeo } from "./SiteSeo";

const updated = "9 de novembro de 2026";
const whatsapp = `https://wa.me/${WHATSAPP_PHONE}`;

function LegalDocument({
  title,
  heading,
  description,
  children,
}: {
  title: string;
  heading: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteSeo title={title} description={description} />
      <header className="border-b border-mist/70 bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-4">
          <Link to="/" className="inline-flex items-center gap-3" aria-label="EletroRent, página inicial">
            <img src="/icon.svg" alt="" width="36" height="36" />
            <span className="font-extrabold tracking-tight">EletroRent</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">{heading}</h1>
        <p className="mt-2 text-sm text-ink/60">Atualizado em {updated}.</p>
        <div className="mt-8 space-y-4 text-sm leading-7 text-ink/90">{children}</div>
        <p className="mt-10 text-sm">
          <Link className="font-semibold underline" to="/privacidade">Política de privacidade</Link>
          <span className="px-2 text-ink/40">·</span>
          <Link className="font-semibold underline" to="/termos">Termos de serviço</Link>
        </p>
      </main>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <LegalDocument
      title="Política de privacidade | EletroRent"
      heading="Política de privacidade"
      description="Como a EletroRent trata os dados usados na locação de motos elétricas e no envio do contrato pelo WhatsApp."
    >
      <p>
        A EletroRent Locações, em Praia Grande - SP, aluga motos elétricas. Esta política descreve os dados tratados no site, no contrato e no envio do link de assinatura pelo WhatsApp.
      </p>
      <p>
        A equipe da loja cadastra nome, CPF, telefone, e-mail, CNH, endereço e os dados da locação. Na assinatura eletrônica, o sistema grava a imagem da assinatura, a data, o endereço IP e o identificador do navegador. O telefone do cliente é usado para enviar o link do contrato pelo WhatsApp.
      </p>
      <p>
        Esses dados servem para identificar o locatário, reservar a moto, emitir e assinar o contrato e falar com o cliente sobre essa locação. A EletroRent não vende esses dados.
      </p>
      <p>
        O envio pelo WhatsApp usa a API da Meta. A mensagem leva o primeiro nome, o número do contrato e o link de assinatura. A Meta trata a entrega dessa mensagem conforme as regras dela. O site e o banco ficam em prestadores de hospedagem contratados pela EletroRent.
      </p>
      <p>
        Os registros do contrato permanecem pelo tempo necessário para a locação e para as obrigações legais ligadas a ela. O cliente pode pedir acesso, correção ou exclusão pelo WhatsApp {WHATSAPP_DISPLAY}. A exclusão não apaga o que a lei obrigar a guardar.
      </p>
      <p>
        O serviço é destinado a quem pode assinar um contrato de locação. O contato para privacidade é o WhatsApp <a className="font-semibold underline" href={whatsapp}>{WHATSAPP_DISPLAY}</a>.
      </p>
    </LegalDocument>
  );
}

export function TermsPage() {
  return (
    <LegalDocument
      title="Termos de serviço | EletroRent"
      heading="Termos de serviço"
      description="Condições de uso do site da EletroRent e do link de assinatura eletrônica do contrato de locação."
    >
      <p>
        Estes termos valem para o site da EletroRent Locações e para o link em que o cliente lê e assina o contrato de locação de moto elétrica. A locação em si segue o contrato apresentado nessa página.
      </p>
      <p>
        Quem usa o site ou abre o link informa dados verdadeiros. O link mostra o texto já gravado do contrato e pede nome, CPF e assinatura desenhada. A assinatura é eletrônica simples, com registro de data, IP e imagem. Ela não é um certificado ICP-Brasil.
      </p>
      <p>
        O prazo para assinar aparece na página do contrato. Sem assinatura nesse prazo, a locação é cancelada e a moto pode voltar a ficar disponível. Um link novo substitui o anterior.
      </p>
      <p>
        A EletroRent pode enviar o link pelo WhatsApp para o telefone informado no cadastro. O cliente é responsável pelo acesso a esse telefone. Mensagens do site para a loja também usam o WhatsApp {WHATSAPP_DISPLAY}.
      </p>
      <p>
        O site mostra modelos, pacotes e um canal de contato. Ele não reserva moto nem recebe pagamento. Valores e condições da locação são os confirmados pela equipe e os do contrato assinado.
      </p>
      <p>
        Fica eleito o foro da comarca de Praia Grande - SP. Dúvidas sobre estes termos: WhatsApp <a className="font-semibold underline" href={whatsapp}>{WHATSAPP_DISPLAY}</a>.
      </p>
    </LegalDocument>
  );
}
