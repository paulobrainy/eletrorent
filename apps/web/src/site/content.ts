export const WHATSAPP_PHONE = "5511942053188";
export const WHATSAPP_DISPLAY = "11 94205-3188";

export const whatsappMessages = {
  home: "Olá! Gostaria de saber como funciona a locação das motos elétricas da EletroRent.",
  models: "Olá! Gostaria de saber mais sobre a locação da X13 Bolin 1000W.",
  packages: "Olá! Gostaria de consultar os pacotes de locação da EletroRent em Praia Grande.",
  support: "Olá! Preciso de ajuda com uma dúvida sobre a EletroRent.",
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

export const rentalPackages = [
  { name: "1 hora", time: "01:00:00", price: "R$ 90,00", hourPrice: "R$ 90,00" },
  { name: "3 horas", time: "03:00:00", price: "R$ 240,00", hourPrice: "R$ 80,00" },
  { name: "5 horas", time: "05:00:00", price: "R$ 375,00", hourPrice: "R$ 75,00" },
  { name: "10 horas", time: "10:00:00", price: "R$ 700,00", hourPrice: "R$ 70,00" },
  { name: "1 Diária", time: "24:00:00", price: "R$ 1.000,00", hourPrice: "R$ 41,67" },
  { name: "2 Diárias", time: "48:00:00", price: "R$ 1.800,00", hourPrice: "R$ 37,50" },
  { name: "3 Diárias +", time: ">48h", price: "R$ 2.400,00", hourPrice: "R$ 33,33" },
] as const;

export const modelSpecs = [
  { label: "Modelo", value: "X13 Bolin" },
  { label: "Potência", value: "1000 W" },
  { label: "Peso máximo suportado", value: "150 kg" },
  { label: "Velocidade máxima", value: "32 km/h" },
  { label: "Autonomia estimada", value: "45 a 50 km por carga" },
  { label: "Motorização", value: "100% elétrica" },
] as const;
