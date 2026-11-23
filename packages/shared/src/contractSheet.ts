import { onlyDigits } from "./documents";
import { formatBRL } from "./money";
import { contractTotalCents } from "./text";

export const CONTRACT_COMPANY_NAME = "EletroRent Locações";

export type TextRun = { text: string; strong?: boolean };

export type ContractRuleSection = {
  title: string;
  clauses: TextRun[][];
};

export type ContractEquipmentLine = { name: string; totalCents: number; maxWeightKg: number };

export type ContractSheetData = {
  number: number;
  lesseeName: string;
  lesseeCpf: string;
  address: string | null;
  equipmentName: string;
  totalCents: number;
  packageName: string;
  startsAt: string;
  endsAt: string;
  assetValueCents: number;
  maxWeightKg: number;
  items?: ContractEquipmentLine[];
};

export function equipmentSheet(input: {
  bikes: { brand: string; model: string; assetValueCents: number; maxWeightKg: number }[];
  billingMode: "DAILY" | "HOURS";
  days: number;
  rateCents: number;
}): Pick<ContractSheetData, "equipmentName" | "totalCents" | "assetValueCents" | "maxWeightKg" | "items"> {
  const bikes = input.bikes.length > 0 ? input.bikes : [{ brand: "", model: "", assetValueCents: 0, maxWeightKg: 0 }];
  const line = contractTotalCents(input.billingMode, input.days, input.rateCents);
  const items = bikes.map((bike) => ({
    name: contractEquipmentName(bike.brand, bike.model),
    totalCents: line,
    maxWeightKg: bike.maxWeightKg,
  }));
  return {
    equipmentName: items[0]?.name ?? "",
    totalCents: line * bikes.length,
    assetValueCents: bikes.reduce((sum, bike) => sum + bike.assetValueCents, 0),
    maxWeightKg: items[0]?.maxWeightKg ?? 0,
    items: bikes.length > 1 ? items : undefined,
  };
}

export function contractEquipmentLines(input: Pick<ContractSheetData, "equipmentName" | "totalCents" | "maxWeightKg" | "items">): ContractEquipmentLine[] {
  if (input.items && input.items.length > 1) return input.items;
  return [{ name: input.equipmentName, totalCents: input.totalCents, maxWeightKg: input.maxWeightKg }];
}

export function maxWeightLine(kg: number): string | null {
  if (kg <= 0) return null;
  return `Peso máximo permitido: ${kg} kg`;
}

export function contractRuleSections(assetValueCents: number): ContractRuleSection[] {
  return [
  {
    title: "1. REGRAS DE USO E SEGURANÇA",
    clauses: [
      [
        { text: "TRICICLOS E ENGATES:", strong: true },
        { text: " Permitido andar " },
        { text: "SOMENTE PELA CICLOVIA.", strong: true },
        { text: " É proibido transitar na rua com estes equipamentos." },
      ],
      [
        { text: "É EXPRESSAMENTE PROIBIDO TRANSITAR NA AREIA DA PRAIA.", strong: true },
        { text: " O descumprimento acarretará multa de limpeza e manutenção." },
      ],
      [{ text: "Proibido transitar por ruas, calçadas, praças ou locais exclusivos de pedestres." }],
      [{ text: "Proibido realizar manobras perigosas, empinar ou transportar passageiros fora dos assentos designados." }],
      [{ text: "É recomendável o uso de capacete para a condução de scooter elétrica." }],
      [{ text: "É obrigatório respeitar o peso da moto conforme a descrição do equipamento." }],
    ],
  },
  {
    title: "2. RESPONSABILIDADES E DANOS",
    clauses: [
      [
        { text: "Em caso de " },
        { text: "ROUBO, FURTO ou PERDA TOTAL", strong: true },
        { text: ", o " },
        { text: "LOCATÁRIO", strong: true },
        { text: " compromete-se a ressarcir o valor estipulado em " },
        { text: formatBRL(assetValueCents), strong: true },
        { text: "." },
      ],
      [
        {
          text: "Em caso de danos parciais (pneu furado, corrente quebrada, peças danificadas por mau uso), será cobrado o valor da peça e da mão de obra.",
        },
      ],
      [
        {
          text: "A não devolução no horário estipulado acarretará cobrança de hora/fração adicional conforme tabela vigente.",
        },
      ],
    ],
  },
  {
    title: "3. DECLARAÇÕES E FORO",
    clauses: [
      [
        { text: "O " },
        { text: "LOCATÁRIO", strong: true },
        {
          text: " declara ser maior de idade ou estar devidamente assistido, e estar em plenas condições físicas para conduzir o equipamento.",
        },
      ],
      [{ text: "Declara ter recebido o(s) item(ns) em perfeitas condições de uso e funcionamento." }],
      [{ text: "Fica eleito o foro da comarca de Praia Grande - SP." }],
    ],
  },
  ];
}

export function contractEquipmentName(brand: string, model: string): string {
  return [brand, model].join(" ").replace(/\s+/g, " ").trim();
}

function clausePlain(clause: TextRun[]): string {
  return clause.map((run) => run.text).join("");
}

export function contractSheetPlainText(input: ContractSheetData): string {
  const cpf = onlyDigits(input.lesseeCpf);
  const lines = [
    `CONTRATO DE LOCAÇÃO #${input.number}`,
    CONTRACT_COMPANY_NAME,
    "",
    `LOCATÁRIO(A): ${input.lesseeName}`,
    `CPF: ${cpf}`,
    `ENDEREÇO: ${input.address?.trim() ?? ""}`,
    "",
    "PERÍODO:",
    `Pacote: ${input.packageName}`,
    `Início: ${input.startsAt}`,
    `Fim: ${input.endsAt}`,
    "",
    "EQUIPAMENTOS:",
    ...contractEquipmentLines(input).flatMap((item) => {
      const weight = maxWeightLine(item.maxWeightKg);
      return weight ? [`1x ${item.name}  ${formatBRL(item.totalCents)}`, weight] : [`1x ${item.name}  ${formatBRL(item.totalCents)}`];
    }),
    "",
    `TOTAL A PAGAR: ${formatBRL(input.items && input.items.length > 1 ? input.items.reduce((sum, item) => sum + item.totalCents, 0) : input.totalCents)}`,
    "",
  ];

  for (const section of contractRuleSections(input.assetValueCents)) {
    lines.push(section.title);
    section.clauses.forEach((clause, index) => {
      lines.push(`${index + 1}. ${clausePlain(clause)}`);
    });
    lines.push("");
  }

  return lines.join("\n").trimEnd();
}

function normalizeSheet(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function contractSheetMatchesSnapshot(snapshot: string, input: ContractSheetData): boolean {
  return normalizeSheet(snapshot) === normalizeSheet(contractSheetPlainText(input));
}
