export const WHATSAPP_PHONE = "5511942053188";
export const WHATSAPP_DISPLAY = "11 94205-3188";

export const whatsappMessages = {
  home: "Olá! Gostaria de saber como funciona a locação das motos elétricas da Veltroni.",
  models: "Olá! Gostaria de saber mais sobre a locação da X13 Bolin 1000W.",
  packages: "Olá! Gostaria de consultar os pacotes de locação da Veltroni em Praia Grande.",
  support: "Olá! Preciso de ajuda com uma dúvida sobre a Veltroni.",
} as const;

export function whatsappHref(message: string) {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

export const siteNav = [
  { to: "/", label: "Início", end: true },
  { to: "/modelos", label: "Modelos", end: false },
  { to: "/pacotes", label: "Pacotes", end: false },
  { to: "/suporte", label: "Suporte", end: false },
] as const;

export type SitePath = (typeof siteNav)[number]["to"];

export function messageForPath(pathname: string) {
  if (pathname.startsWith("/modelos")) return whatsappMessages.models;
  if (pathname.startsWith("/pacotes")) return whatsappMessages.packages;
  if (pathname.startsWith("/suporte")) return whatsappMessages.support;
  return whatsappMessages.home;
}

/**
 * Valores e períodos informados no briefing.
 * Conferir antes de publicar: 2 diárias (R$ 900,00) e 3 diárias+ (R$ 800,00)
 * estão abaixo de 1 diária (R$ 1.000,00).
 */
export const rentalPackages = [
  { name: "Pacote 3 horas", time: "03:00:00", price: "R$ 240,00" },
  { name: "Pacote 5 horas", time: "05:00:00", price: "R$ 375,00" },
  { name: "Pacote 10 horas", time: "10:00:00", price: "R$ 700,00" },
  { name: "Pacote 1 Diária", time: "24:00:00", price: "R$ 1.000,00" },
  { name: "Pacote 2 Diárias", time: "48:00:00", price: "R$ 900,00" },
  { name: "Pacote 3 Diárias +", time: ">48h", price: "R$ 800,00" },
] as const;

export const modelSpecs = [
  { label: "Modelo", value: "X13 Bolin" },
  { label: "Potência", value: "1000 W" },
  { label: "Peso máximo suportado", value: "150 kg" },
  { label: "Velocidade máxima", value: "32 km/h" },
  { label: "Autonomia estimada", value: "45 a 50 km por carga" },
  { label: "Motorização", value: "100% elétrica" },
] as const;
