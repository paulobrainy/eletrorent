import type { Motorcycle, StoreProfile } from "@prisma/client";
import {
  contractNumber,
  formatBRL,
  formatCnpj,
  formatCpf,
  formatDateBR,
  formatDateTimeBR,
  formatPhone,
  rentalDays,
} from "@veltroni/shared";

export function renderContractText(input: {
  number: number;
  profile: StoreProfile;
  customerName: string;
  customerCpf: string;
  customerPhone: string;
  customerAddress: string | null;
  cnh: string | null;
  cnhExpiry: Date | null;
  motorcycle: Pick<Motorcycle, "brand" | "model" | "year" | "color" | "code" | "plate">;
  startDate: string;
  expectedEndDate: string;
  dailyRateCents: number;
  depositCents: number;
  issuedAt: Date;
}): string {
  const days = rentalDays(input.startDate, input.expectedEndDate);
  const total = days * input.dailyRateCents;
  const cnh = input.cnh
    ? `${input.cnh}${input.cnhExpiry ? `, validade ${formatDateBR(input.cnhExpiry.toISOString())}` : ""}`
    : "não informada";

  return [
    `CONTRATO DE LOCAÇÃO DE MOTOCICLETA ELÉTRICA Nº ${contractNumber(input.number)}`,
    "",
    `LOCADORA: ${input.profile.legalName}, nome fantasia ${input.profile.tradeName}, CNPJ ${formatCnpj(input.profile.cnpj)}, situada em ${input.profile.address}, ${input.profile.city}, telefone ${formatPhone(input.profile.phone)}.`,
    `LOCATÁRIO: ${input.customerName}, CPF ${formatCpf(input.customerCpf)}, telefone ${formatPhone(input.customerPhone)}, ${input.customerAddress || "endereço não informado"}.`,
    `CNH: ${cnh}.`,
    "",
    `OBJETO: locação da motocicleta elétrica ${input.motorcycle.brand} ${input.motorcycle.model}, ano ${input.motorcycle.year}, cor ${input.motorcycle.color}, código interno ${input.motorcycle.code}, placa ${input.motorcycle.plate || "não emplacada"}.`,
    `RETIRADA: ${formatDateBR(input.startDate)}.`,
    `DEVOLUÇÃO PREVISTA: ${formatDateBR(input.expectedEndDate)}.`,
    `DIÁRIAS: ${days}. A data de devolução não gera diária extra. Se retirada e devolução caem no mesmo dia, cobra-se 1 diária.`,
    `VALOR DA DIÁRIA: ${formatBRL(input.dailyRateCents)}.`,
    `VALOR PREVISTO DA LOCAÇÃO: ${formatBRL(total)}.`,
    `CAUÇÃO: ${formatBRL(input.depositCents)}.`,
    "",
    "CLÁUSULAS",
    "1. O locatário declara possuir habilitação válida para conduzir a motocicleta e condições de utilizá-la com segurança.",
    "2. O veículo permanece sob responsabilidade do locatário da retirada até a devolução registrada pela locadora.",
    "3. O locatário responde por danos, extravio, multas e uso indevido ocorridos durante a locação.",
    "4. A devolução deve ocorrer na locadora, na data prevista, salvo acordo registrado pela equipe.",
    "5. A caução, quando houver, será tratada após a vistoria de devolução. Este contrato não lança cobrança automática de diárias excedentes.",
    "6. A locação passa a vigorar com a assinatura eletrônica do locatário e se encerra quando a locadora registra a devolução.",
    "7. As partes aceitam a assinatura eletrônica deste instrumento, com registro de data, hora e identificação do signatário, nos termos do art. 10, §2º, da Medida Provisória nº 2.200-2/2001.",
    "",
    `Texto congelado em ${formatDateTimeBR(input.issuedAt.toISOString())} para esta emissão do link de assinatura.`,
  ].join("\n");
}
