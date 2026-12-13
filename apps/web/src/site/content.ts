export const WHATSAPP_PHONE = "551148635501";
export const WHATSAPP_DISPLAY = "11 4863-5501";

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
  { name: "30 minutos", price: "R$ 90,00", hourPrice: "R$ 180,00", dayPrice: "-" },
  { name: "1 hora", price: "R$ 150,00", hourPrice: "R$ 150,00", dayPrice: "-" },
  { name: "2 horas", price: "R$ 250,00", hourPrice: "R$ 125,00", dayPrice: "-" },
  { name: "3 horas", price: "R$ 300,00", hourPrice: "R$ 100,00", dayPrice: "-" },
  { name: "5 horas", price: "R$ 375,00", hourPrice: "R$ 75,00", dayPrice: "-" },
  { name: "1 Diária", price: "R$ 700,00", hourPrice: "R$ 29,17", dayPrice: "R$ 700,00" },
  { name: "2 Diárias", price: "R$ 1.000,00", hourPrice: "R$ 20,83", dayPrice: "R$ 500,00" },
  { name: "3 Diárias +", price: "R$ 1.300,00", hourPrice: "R$ 18,06", dayPrice: "R$ 433,33" },
] as const;

export const modelSpecs = [
  { label: "Modelo", value: "X13 Bolin" },
  { label: "Potência", value: "1000 W" },
  { label: "Peso máximo suportado", value: "150 kg" },
  { label: "Velocidade máxima", value: "32 km/h" },
  { label: "Autonomia estimada", value: "45 a 50 km por carga" },
  { label: "Motorização", value: "100% elétrica" },
] as const;
