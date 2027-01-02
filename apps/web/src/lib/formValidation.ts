export type FieldErrors = Record<string, string>;
export type FieldLabel = { name: string; label: string };

const fallbackLabels: Record<string, string> = {
  name: "Nome",
  cpf: "CPF",
  rg: "RG",
  phone: "Telefone / WhatsApp",
  email: "E-mail",
  birthDate: "Data de nascimento",
  cnh: "CNH",
  cnhExpiry: "Validade da CNH",
  zipCode: "CEP",
  address: "Endereço",
  streetNumber: "Número",
  complement: "Complemento",
  district: "Bairro",
  city: "Cidade",
  customerId: "Cliente",
  motorcycleIds: "Motocicleta disponível",
  rentalPlanId: "Plano de locação mensal",
  billingMode: "Período",
  packageId: "Pacote",
  startDate: "Data de início",
  expectedEndDate: "Data de término",
  startTime: "Hora inicial",
  endTime: "Hora final",
  dailyRateCents: "Valor",
  depositCents: "Caução",
  planDueDay: "Dia de vencimento preferencial",
  notes: "Observações",
  addressProof: "Comprovante de endereço",
  addressProofOverrideReason: "Motivo da liberação do comprovante",
  contractType: "Tipo de contrato",
  signaturePng: "Assinatura",
  signerName: "Nome completo",
  signerCpf: "CPF",
  lines: "Despesas adicionais",
  description: "Descrição",
  discountCents: "Desconto (R$)",
  planMinMonths: "Prazo mínimo (meses)",
  to: "Destinatário",
  cc: "C/c",
  subject: "Assunto",
  message: "Mensagem",
};

export function matchesField(errorKey: string, fieldName: string): boolean {
  return errorKey === fieldName || errorKey.startsWith(fieldName + ".");
}

export function validationMessage(errors: FieldErrors, available: FieldLabel[] = []): string {
  const keys = Object.keys(errors).filter((key) => Boolean(errors[key]));
  if (keys.length === 0) return "Verifique os campos.";

  const labels: string[] = [];
  const matched = new Set<string>();

  for (const field of available) {
    const found = keys.filter((key) => matchesField(key, field.name));
    if (found.length) {
      found.forEach((key) => matched.add(key));
      if (!labels.includes(field.label)) labels.push(field.label);
    }
  }

  for (const key of keys) {
    if (matched.has(key)) continue;
    let label = fallbackLabels[key] ?? fallbackLabels[key.split(".")[0] ?? ""];
    if (key === "form") label = errors[key]!.replace(/\.+$/, "");
    if (!label) label = key;
    if (!labels.includes(label)) labels.push(label);
  }

  if (labels.length === 1 && keys.length === 1 && keys[0] === "form") {
    return "Verifique os campos: " + labels[0] + ".";
  }
  return (labels.length === 1 ? "Verifique o campo: " : "Verifique os campos: ") + labels.join(", ") + ".";
}

export function isValidationApiError(error: { code?: string; message: string; fields?: FieldErrors }): boolean {
  return Boolean(error.fields && Object.keys(error.fields).length > 0) &&
    (error.code === "VALIDATION" || /^Verifique os campos\b/.test(error.message));
}
