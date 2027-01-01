import { ELETRORENT_WHATSAPP_DISPLAY, ELETRORENT_WHATSAPP_PHONE } from "@eletrorent/shared";

export const SITE_ORIGIN = "https://www.eletrorent.com.br";

export const WHATSAPP_PHONE = ELETRORENT_WHATSAPP_PHONE;
// O site mantém a exibição anterior, sem os parênteses no DDD.
export const WHATSAPP_DISPLAY = ELETRORENT_WHATSAPP_DISPLAY.replace(/[()]/g, "");

export const whatsappMessages = {
  home: "Olá! Gostaria de saber como funciona a locação de scooters elétricas da EletroRent em Praia Grande.",
  models: "Olá! Gostaria de saber mais sobre a locação da X13 Bolin 1000W.",
  packages: "Olá! Gostaria de consultar os pacotes de locação para lazer da EletroRent em Praia Grande.",
  work: "Olá! Gostaria de consultar a disponibilidade e as condições dos planos semanais para trabalho da EletroRent em Praia Grande.",
  support: "Olá! Preciso de ajuda com uma dúvida sobre a EletroRent.",
  supportLeisure: "Olá! Preciso de atendimento sobre locação para lazer na EletroRent em Praia Grande.",
  supportWork: "Olá! Preciso de atendimento sobre os planos semanais para trabalho e entregas na EletroRent em Praia Grande.",
} as const;

export function whatsappHref(message: string) {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

export const siteNav = [
  { to: "/", label: "Início", end: true },
  { to: "/modelos", label: "Modelos", end: false },
  { to: "/pacotes", label: "Lazer", end: false },
  { to: "/trabalho", label: "Trabalho", end: false },
  { to: "/suporte", label: "Suporte", end: false },
] as const;

export type SitePath = (typeof siteNav)[number]["to"];

export function messageForPath(pathname: string) {
  if (pathname.startsWith("/modelos")) return whatsappMessages.models;
  if (pathname.startsWith("/pacotes")) return whatsappMessages.packages;
  if (pathname.startsWith("/trabalho")) return whatsappMessages.work;
  if (pathname.startsWith("/suporte")) return whatsappMessages.support;
  return whatsappMessages.home;
}

export const rentalPackages = [
  { name: "30 minutos", price: "R$ 90,00" },
  { name: "1 hora", price: "R$ 150,00" },
  { name: "2 horas", price: "R$ 250,00" },
  { name: "3 horas", price: "R$ 300,00" },
  { name: "5 horas", price: "R$ 375,00" },
  { name: "1 Diária", price: "R$ 700,00" },
  { name: "2 Diárias", price: "R$ 1.000,00" },
  { name: "3 Diárias +", price: "R$ 1.300,00" },
] as const;

export type ModelSpecKey = "capacity" | "speed" | "autonomy" | "connectivity";

export interface RentalModelSpec {
  key: ModelSpecKey;
  label: string;
  value: string;
}

export interface RentalModel {
  id: string;
  name: string;
  description: string;
  imageAlt: string;
  autonomyNotice: string;
  specs: readonly RentalModelSpec[];
}

export const rentalModels: readonly RentalModel[] = [
  {
    id: "x13-bolin-1000w",
    name: "X13 Bolin 1000W",
    description:
      "Conforto, segurança e economia para passear pela orla ou trabalhar com entregas em Praia Grande.",
    imageAlt:
      "X13 Bolin 1000W inteira, scooter elétrica preta com banco marrom, no calçadão de Praia Grande.",
    autonomyNotice:
      "A autonomia estimada pode variar conforme peso, terreno, velocidade e condições de utilização.",
    specs: [
      { key: "capacity", label: "Capacidade máxima", value: "150 kg" },
      { key: "speed", label: "Velocidade máxima", value: "32 km/h" },
      { key: "autonomy", label: "Autonomia estimada", value: "45 a 50 km por carga" },
      { key: "connectivity", label: "Conectividade", value: "Bluetooth" },
    ],
  },
] as const;

export interface WorkPlan {
  id: "delivery" | "delivery-plus" | "delivery-pro";
  name: string;
  weeklyPrice: number;
  includedKm: number;
  extraKmPrice: number;
  batteries: number;
  deposit: number;
  chargerIncluded: boolean;
  preventiveMaintenanceIncluded: boolean;
  gpsTrackingIncluded: boolean;
  phoneHolderIncluded: boolean;
  deliveryBoxIncluded: boolean;
  initialPeriodDays: number;
  recommended: boolean;
}

export const workPlans: readonly WorkPlan[] = [
  {
    id: "delivery",
    name: "Delivery",
    weeklyPrice: 295,
    includedKm: 270,
    extraKmPrice: 0.4,
    batteries: 1,
    deposit: 400,
    chargerIncluded: true,
    preventiveMaintenanceIncluded: true,
    gpsTrackingIncluded: true,
    phoneHolderIncluded: true,
    deliveryBoxIncluded: false,
    initialPeriodDays: 7,
    recommended: false,
  },
  {
    id: "delivery-plus",
    name: "Delivery Plus",
    weeklyPrice: 329,
    includedKm: 400,
    extraKmPrice: 0.35,
    batteries: 2,
    deposit: 600,
    chargerIncluded: true,
    preventiveMaintenanceIncluded: true,
    gpsTrackingIncluded: true,
    phoneHolderIncluded: true,
    deliveryBoxIncluded: false,
    initialPeriodDays: 7,
    recommended: true,
  },
  {
    id: "delivery-pro",
    name: "Delivery Pro",
    weeklyPrice: 359,
    includedKm: 550,
    extraKmPrice: 0.3,
    batteries: 2,
    deposit: 600,
    chargerIncluded: true,
    preventiveMaintenanceIncluded: true,
    gpsTrackingIncluded: true,
    phoneHolderIncluded: true,
    deliveryBoxIncluded: true,
    initialPeriodDays: 7,
    recommended: false,
  },
] as const;

export const minWorkPlanWeeklyPrice = Math.min(...workPlans.map((plan) => plan.weeklyPrice));
export const workPlanKmPresets: readonly number[] = [
  ...workPlans.map((plan) => plan.includedKm),
  600,
  800,
];

export function formatBRLWhole(value: number) {
  return `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatBRL(value: number) {
  return `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function workPlanWhatsappMessage(plan: WorkPlan) {
  const extras: string[] = [];
  if (plan.batteries === 2) extras.push("duas baterias");
  else if (plan.batteries > 2) extras.push(`${plan.batteries} baterias`);
  if (plan.deliveryBoxIncluded) extras.push("baú para entregas");

  let details = `${plan.includedKm} km inclusos`;
  if (extras.length === 1) {
    details = `${details} e ${extras[0]}`;
  } else if (extras.length > 1) {
    details = `${details}, ${extras.slice(0, -1).join(", ")} e ${extras[extras.length - 1]}`;
  }

  return `Olá! Tenho interesse no plano ${plan.name} da EletroRent, de ${formatBRLWhole(plan.weeklyPrice)} por semana, com ${details}. Gostaria de consultar a disponibilidade e as condições para contratação.`;
}

export function workPlanWhatsappHref(plan: WorkPlan) {
  return whatsappHref(workPlanWhatsappMessage(plan));
}

export interface WorkPlanCost {
  planId: WorkPlan["id"];
  fixedPrice: number;
  extraKm: number;
  extraCost: number;
  totalWeekly: number;
  deposit: number;
}

export function calculateWorkPlanCost(plan: WorkPlan, weeklyKm: number): WorkPlanCost {
  const km = Number.isFinite(weeklyKm) ? Math.max(0, weeklyKm) : 0;
  const extraKm = Math.max(0, km - plan.includedKm);
  const fixedCents = Math.round(plan.weeklyPrice * 100);
  const extraRateCents = Math.round(plan.extraKmPrice * 100);
  const extraCostCents = Math.round(extraKm * extraRateCents);
  const totalWeeklyCents = fixedCents + extraCostCents;

  return {
    planId: plan.id,
    fixedPrice: fixedCents / 100,
    extraKm,
    extraCost: extraCostCents / 100,
    totalWeekly: totalWeeklyCents / 100,
    deposit: plan.deposit,
  };
}

export function findCheapestWorkPlans(weeklyKm: number): WorkPlan["id"][] {
  const costs = workPlans.map((plan) => ({
    id: plan.id,
    totalWeeklyCents: Math.round(calculateWorkPlanCost(plan, weeklyKm).totalWeekly * 100),
  }));
  const minCostCents = Math.min(...costs.map((item) => item.totalWeeklyCents));
  return costs.filter((item) => item.totalWeeklyCents === minCostCents).map((item) => item.id);
}

export const workHighlights = [
  "100% elétrica",
  "Pagamento semanal",
  "Manutenção preventiva",
  "Sem fidelidade de longo prazo",
] as const;

export const workSteps = [
  {
    step: "01",
    title: "Escolha seu plano semanal",
    description: "Compare a franquia de quilometragem, as baterias e os itens inclusos para a sua rotina.",
  },
  {
    step: "02",
    title: "Solicite a contratação pelo WhatsApp",
    description: "Envie sua escolha para nossa equipe e confirme a disponibilidade da frota em Praia Grande.",
  },
  {
    step: "03",
    title: "Realize o cadastro e a assinatura do contrato",
    description: "Envie os dados solicitados pelo atendimento e assine o contrato de locação de forma digital.",
  },
  {
    step: "04",
    title: "Retire sua scooter e comece a trabalhar",
    description: "Receba a scooter revisada com os acessórios do plano e saia pronto para rodar.",
  },
] as const;

export const workBenefits = [
  {
    key: "fuel",
    title: "Sem gastos com gasolina",
    description: "Troque abastecimentos diários por recarga elétrica e reduza seu custo operacional.",
  },
  {
    key: "predictable",
    title: "Pagamento semanal previsível",
    description: "Organize seu orçamento semana a semana acompanhando o retorno das suas entregas.",
  },
  {
    key: "maintenance",
    title: "Manutenção preventiva inclusa",
    description: "Conte com revisões programadas para manter o veículo em boas condições de uso.",
  },
  {
    key: "gps",
    title: "Rastreamento GPS",
    description: "Mais controle e segurança operacional durante toda a jornada de trabalho.",
  },
  {
    key: "local",
    title: "Atendimento local",
    description: "Suporte direto com a equipe da EletroRent em Praia Grande pelo WhatsApp.",
  },
  {
    key: "flexibility",
    title: "Flexibilidade na contratação",
    description: "Sem contratos engessados de longo prazo.",
  },
] as const;

export const workFaq = [
  {
    question: "Como funciona o pagamento semanal?",
    answer:
      "Os planos têm cobrança semanal conforme o plano escolhido (Delivery, Delivery Plus ou Delivery Pro). A primeira cobrança é feita na contratação. As demais parcelas vencem a cada 7 dias, contando a partir do dia seguinte à contratação, sempre no mesmo dia da semana. As formas de pagamento aceitas são confirmadas pela equipe no momento da contratação.",
  },
  {
    question: "O que é a caução?",
    answer: `A caução é um valor de garantia separado do valor semanal do plano (${formatBRLWhole(workPlans[0].deposit)} no plano ${workPlans[0].name} e ${formatBRLWhole(workPlans[1].deposit)} nos planos ${workPlans[1].name} e ${workPlans[2].name}). As condições completas de retenção e devolução constam no contrato e são confirmadas pelo atendimento antes da assinatura.`,
  },
  {
    question: "Como funciona a franquia de quilometragem?",
    answer: `Cada plano inclui uma franquia semanal de quilômetros: ${workPlans[0].includedKm} km no ${workPlans[0].name}, ${workPlans[1].includedKm} km no ${workPlans[1].name} e ${workPlans[2].includedKm} km no ${workPlans[2].name}. Não trabalhamos com quilometragem ilimitada. A franquia corresponde ao total da semana e não à autonomia de uma única carga.`,
  },
  {
    question: "Quanto custa o KM excedente?",
    answer: `Caso você rode acima da franquia semanal do seu plano, cada quilômetro adicional custa ${formatBRL(workPlans[0].extraKmPrice)} no plano ${workPlans[0].name}, ${formatBRL(workPlans[1].extraKmPrice)} no ${workPlans[1].name} e ${formatBRL(workPlans[2].extraKmPrice)} no ${workPlans[2].name}.`,
  },
  {
    question: "Qual é a autonomia da scooter?",
    answer:
      "A X13 Bolin 1000W tem autonomia estimada de 45 a 50 km por carga. Esse valor é uma estimativa e pode variar conforme peso transportado, terreno, velocidade e condições de utilização. Nos planos Delivery Plus e Delivery Pro há previsão de duas baterias.",
  },
  {
    question: "A manutenção está inclusa?",
    answer:
      "Sim, a manutenção preventiva está inclusa nos três planos profissionais. Os detalhes de cobertura, agendamento de revisões e eventuais situações de mau uso são confirmados pelo atendimento e descritos no contrato.",
  },
  {
    question: "Quem é responsável pela recarga?",
    answer:
      "A recarga elétrica da bateria é de responsabilidade do cliente. O carregador está incluso em todos os planos semanais.",
  },
  {
    question: "Posso trocar de plano?",
    answer:
      "A possibilidade de migração entre planos, prazos e eventuais ajustes de caução são confirmados diretamente com nossa equipe pelo WhatsApp conforme a disponibilidade da frota.",
  },
  {
    question: "Como faço para contratar?",
    answer:
      "Escolha o plano desejado nesta página e clique no botão para falar com a EletroRent pelo WhatsApp. Nossa equipe verifica a disponibilidade, orienta sobre o cadastro, envia o contrato para assinatura e agenda a retirada em Praia Grande.",
  },
  {
    question: "Quais documentos são necessários?",
    answer:
      "Para contratar é preciso ter no mínimo 18 anos e apresentar RG, CPF e comprovante de endereço em nome do titular emitido nos últimos 3 meses. Para scooter elétrica enquadrada como EMAP (Resolução CONTRAN nº 996/2023), não se exige CNH.",
  },
] as const;

export const workPlanRentalLabels = {
  button: "Como alugar este plano",
  close: "Fechar",
  responsibilitiesTitle: "Durante a locação, você é responsável por:",
} as const;

export function getWorkPlanRentalInfo(plan: WorkPlan) {
  const batteries = `${plan.batteries} ${plan.batteries === 1 ? "bateria" : "baterias"}`;
  const equipment = plan.deliveryBoxIncluded ? `${batteries} e baú para entregas` : batteries;
  const deposit = formatBRLWhole(plan.deposit);
  const steps: { title: string; description?: string; highlighted?: boolean }[] = [
    { title: "Ter no mínimo 18 anos." },
    {
      title: `Plano escolhido: ${plan.name}`,
      description: `${formatBRLWhole(plan.weeklyPrice)} por semana, franquia de ${plan.includedKm} km por semana, km excedente a ${formatBRL(plan.extraKmPrice)}, caução de ${deposit}${plan.deliveryBoxIncluded ? ", " : " e "}${equipment}.`,
      highlighted: true,
    },
    {
      title: "Enviar seus dados para o cadastro",
      description:
        "Nome completo, CPF, RG, telefone (WhatsApp) e endereço. Comprovante de endereço em nome do titular da locação, emitido nos últimos 3 meses.",
    },
    {
      title: "Aceitar o prazo mínimo de 3 meses",
      description: `O contrato tem fidelidade mínima de 3 meses. Se você encerrar antes desse prazo, paga uma multa de 20% sobre o valor do aluguel proporcional aos dias que faltarem, limitada ao valor da caução (${deposit}). Depois dos 3 meses, o contrato é renovado automaticamente a cada 30 dias, e você pode devolver a scooter sem multa avisando com 24 horas de antecedência.`,
    },
    {
      title: "Pagar a caução e a primeira parcela",
      description:
        "A caução é uma garantia separada do valor do plano e é devolvida no fim do contrato, depois da vistoria e do desconto de eventuais pendências. O pagamento do plano é antecipado.",
    },
    {
      title: "Assinar o contrato pelo gov.br",
      description: "Você recebe o contrato e assina digitalmente com a sua conta gov.br.",
    },
    {
      title: "Retirar a scooter em Praia Grande",
      description:
        "Na retirada, a scooter e os acessórios passam por vistoria com checklist e fotos.",
    },
  ];

  return {
    title: `Como alugar o plano ${plan.name}`,
    steps,
    responsibilities: [
      "Recarregar a bateria. O carregador está incluso.",
      "Usar capacete e respeitar as regras de trânsito.",
      "Pagar multas de trânsito cometidas durante a locação.",
      "Cobrir avarias causadas por quedas, colisões, mau uso ou negligência.",
      "Responder perante terceiros segundo sua responsabilidade legal em caso de acidentes.",
      "Pagar em dia: em caso de atraso, há notificação para regularização em até 72 horas; persistindo, o contrato pode ser rescindido com devolução da scooter.",
    ],
  };
}
