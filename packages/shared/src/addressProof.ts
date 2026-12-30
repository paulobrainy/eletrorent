export const ADDRESS_PROOF_VALIDATION_STATUSES = ["PENDING", "APPROVED", "REJECTED", "UNAVAILABLE", "OVERRIDDEN"] as const;
export type AddressProofValidationStatus = (typeof ADDRESS_PROOF_VALIDATION_STATUSES)[number];

export const addressProofValidationLabel: Record<AddressProofValidationStatus, string> = {
  PENDING: "Não validado",
  APPROVED: "Aprovado",
  REJECTED: "Reprovado",
  UNAVAILABLE: "Validação indisponível",
  OVERRIDDEN: "Liberado manualmente",
};

export const ADDRESS_PROOF_DOCUMENT_TYPES = [
  "ELECTRICITY",
  "WATER",
  "GAS",
  "INTERNET",
  "PHONE",
  "CREDIT_CARD",
  "BANK_STATEMENT",
  "IPTU",
  "RENT_CONTRACT",
  "OTHER",
] as const;
export type AddressProofDocumentType = (typeof ADDRESS_PROOF_DOCUMENT_TYPES)[number];

export const addressProofDocumentTypeLabel: Record<AddressProofDocumentType, string> = {
  ELECTRICITY: "Conta de luz",
  WATER: "Conta de água",
  GAS: "Conta de gás",
  INTERNET: "Conta de internet",
  PHONE: "Conta de telefone",
  CREDIT_CARD: "Fatura de cartão de crédito",
  BANK_STATEMENT: "Extrato bancário",
  IPTU: "IPTU",
  RENT_CONTRACT: "Contrato de aluguel",
  OTHER: "Outro documento",
};

/** Tipos aceitos como comprovante de endereço na locação mensal. */
export const ACCEPTED_ADDRESS_PROOF_TYPES: readonly AddressProofDocumentType[] = [
  "ELECTRICITY",
  "WATER",
  "GAS",
  "INTERNET",
  "PHONE",
  "CREDIT_CARD",
  "BANK_STATEMENT",
  "IPTU",
  "RENT_CONTRACT",
];

export const ADDRESS_PROOF_MAX_MONTHS = 3;
export const ADDRESS_PROOF_DUE_DATE_FUTURE_TOLERANCE_DAYS = 31;
export const ADDRESS_PROOF_OVERRIDE_MIN_REASON = 10;
export const ADDRESS_PROOF_NAME_MIN_RATIO = 0.6;

/** Dados lidos pela IA no comprovante. A IA só extrai; quem decide é o servidor. */
export type AddressProofExtraction = {
  isAddressProof: boolean;
  documentType: AddressProofDocumentType;
  documentTypeText: string | null;
  holderName: string | null;
  addressText: string | null;
  zipCode: string | null;
  issueDate: string | null;
  dueDate: string | null;
  referenceMonth: string | null;
  confidence: number;
  notes: string | null;
};

export type AddressProofDateSource = "issueDate" | "dueDate" | "referenceMonth";

export type AddressProofDateCheck = {
  ok: boolean;
  dateUsed: string | null;
  source: AddressProofDateSource | null;
  reason: string | null;
};

export type AddressProofDecision = {
  status: "APPROVED" | "REJECTED";
  reasons: string[];
  dateUsed: string | null;
  dateSource: AddressProofDateSource | null;
  nameMatched: boolean;
};

export const ADDRESS_PROOF_AI_PROVIDERS = ["off", "openai", "gemini"] as const;
export type AddressProofAiProviderSetting = (typeof ADDRESS_PROOF_AI_PROVIDERS)[number];

/** A validação por IA só fica ativa quando o provedor é openai ou gemini. O padrão é off. */
export function isAddressProofValidationEnabled(provider: string | null | undefined): boolean {
  return provider === "openai" || provider === "gemini";
}

/** Com a validação desligada, basta o comprovante estar anexado. Ligada, exige aprovação ou liberação manual. */
export function canUseAddressProof(
  status: AddressProofValidationStatus | null | undefined,
  validationEnabled: boolean,
): boolean {
  return !validationEnabled || isAddressProofCleared(status);
}

export function isAddressProofCleared(status: AddressProofValidationStatus | null | undefined): boolean {
  return status === "APPROVED" || status === "OVERRIDDEN";
}

const NAME_PARTICLES = new Set(["de", "da", "do", "dos", "das", "e"]);

function nameTokens(value: string): string[] {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0 && !NAME_PARTICLES.has(token));
}

function tokenMatches(customerToken: string, holderToken: string, allowInitial: boolean): boolean {
  if (customerToken === holderToken) return true;
  if (!allowInitial) return false;
  if (holderToken.length === 1 && customerToken.startsWith(holderToken)) return true;
  if (customerToken.length === 1 && holderToken.startsWith(customerToken)) return true;
  return false;
}

export type HolderNameMatch = {
  matched: boolean;
  ratio: number;
  customerTokens: string[];
  holderTokens: string[];
};

/**
 * Compara o nome do titular lido no comprovante com o nome do cliente cadastrado.
 * Aprovado quando o primeiro nome e o último sobrenome do cliente aparecem no titular
 * e pelo menos 60% dos nomes do cliente aparecem (nomes do meio podem estar abreviados).
 */
export function matchHolderName(customerName: string, holderName: string | null | undefined): HolderNameMatch {
  const customerTokens = nameTokens(customerName ?? "");
  const holderTokens = nameTokens(holderName ?? "");
  if (customerTokens.length === 0 || holderTokens.length === 0) {
    return { matched: false, ratio: 0, customerTokens, holderTokens };
  }
  const first = customerTokens[0];
  const last = customerTokens[customerTokens.length - 1];
  const firstOk = holderTokens.some((token) => token === first);
  const lastOk = holderTokens.some((token) => token === last);
  let found = 0;
  customerTokens.forEach((token, index) => {
    const isEdge = index === 0 || index === customerTokens.length - 1;
    if (holderTokens.some((holder) => tokenMatches(token, holder, !isEdge))) found += 1;
  });
  const ratio = found / customerTokens.length;
  const matched = firstOk && lastOk && ratio + 1e-9 >= ADDRESS_PROOF_NAME_MIN_RATIO;
  return { matched, ratio, customerTokens, holderTokens };
}

function isValidIsoDate(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  return check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d;
}

function addMonthsIsoLocal(isoDate: string, months: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const totalMonths = year * 12 + (month - 1) + months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (((totalMonths % 12) + 12) % 12) + 1;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${targetYear}-${pad(targetMonth)}-${pad(Math.min(day, lastDay))}`;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + days));
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

const MONTH_NAMES: Record<string, number> = {
  jan: 1, janeiro: 1, january: 1,
  fev: 2, fevereiro: 2, feb: 2, february: 2,
  mar: 3, marco: 3, march: 3,
  abr: 4, abril: 4, apr: 4, april: 4,
  mai: 5, maio: 5, may: 5,
  jun: 6, junho: 6, june: 6,
  jul: 7, julho: 7, july: 7,
  ago: 8, agosto: 8, aug: 8, august: 8,
  setembro: 9, set: 9, sep: 9, sept: 9, september: 9,
  out: 10, outubro: 10, oct: 10, october: 10,
  nov: 11, novembro: 11, november: 11,
  dez: 12, dezembro: 12, dec: 12, december: 12,
};

function lastDayOfMonth(year: number, month: number): string {
  const day = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Converte o mês de referência (YYYY-MM, MM/YYYY, "dezembro/2026"...) no último dia do mês. */
export function referenceMonthEndIso(value: string | null | undefined): string | null {
  if (!value) return null;
  const text = value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
  let year = 0;
  let month = 0;
  let match = text.match(/^(\d{4})[-/.](\d{1,2})(?:[-/.]\d{1,2})?$/);
  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
  } else if ((match = text.match(/^(\d{1,2})[-/.](\d{4})$/))) {
    month = Number(match[1]);
    year = Number(match[2]);
  } else if ((match = text.match(/^([a-z]+)\.?\s*(?:\/|de|-)\s*(\d{2,4})$/))) {
    month = MONTH_NAMES[match[1]] ?? 0;
    year = Number(match[2]);
    if (year < 100) year += 2000;
  }
  if (!year || month < 1 || month > 12 || year < 1900 || year > 2200) return null;
  return lastDayOfMonth(year, month);
}

/**
 * Regra de data do comprovante: usa a emissão; se não houver, o vencimento; se não houver,
 * o último dia do mês de referência. A data precisa estar entre (início − 3 meses) e o início,
 * com tolerância de até 31 dias depois do início quando a data usada é o vencimento.
 */
export function checkAddressProofDate(
  extracted: Pick<AddressProofExtraction, "issueDate" | "dueDate" | "referenceMonth">,
  contractStartIso: string,
  maxMonths = ADDRESS_PROOF_MAX_MONTHS,
): AddressProofDateCheck {
  let dateUsed: string | null = null;
  let source: AddressProofDateSource | null = null;
  if (isValidIsoDate(extracted.issueDate)) {
    dateUsed = extracted.issueDate;
    source = "issueDate";
  } else if (isValidIsoDate(extracted.dueDate)) {
    dateUsed = extracted.dueDate;
    source = "dueDate";
  } else {
    const end = referenceMonthEndIso(extracted.referenceMonth);
    if (end) {
      dateUsed = end;
      source = "referenceMonth";
    }
  }
  if (!dateUsed || !source) {
    return { ok: false, dateUsed: null, source: null, reason: "Não foi possível ler a data do comprovante." };
  }
  if (!isValidIsoDate(contractStartIso)) {
    return { ok: false, dateUsed, source, reason: "Data de início do contrato inválida." };
  }
  const minDate = addMonthsIsoLocal(contractStartIso, -Math.max(1, maxMonths));
  const maxDate =
    source === "dueDate"
      ? addDaysIso(contractStartIso, ADDRESS_PROOF_DUE_DATE_FUTURE_TOLERANCE_DAYS)
      : contractStartIso;
  // Mês de referência igual ao mês do início: o último dia pode cair depois do início, e isso é aceito.
  const tooLate =
    source === "referenceMonth" ? dateUsed.slice(0, 7) > contractStartIso.slice(0, 7) : dateUsed > maxDate;
  if (dateUsed < minDate || tooLate) {
    return {
      ok: false,
      dateUsed,
      source,
      reason: `Data de emissão fora dos últimos ${maxMonths} meses em relação ao início do contrato.`,
    };
  }
  return { ok: true, dateUsed, source, reason: null };
}

/** Data sugerida para o campo "Data de emissão": emissão, senão vencimento, senão fim do mês de referência. */
export function suggestedAddressProofIssuedAt(
  extracted: Pick<AddressProofExtraction, "issueDate" | "dueDate" | "referenceMonth">,
): string | null {
  if (isValidIsoDate(extracted.issueDate)) return extracted.issueDate;
  if (isValidIsoDate(extracted.dueDate)) return extracted.dueDate;
  return referenceMonthEndIso(extracted.referenceMonth);
}

/** Decisão determinística do servidor a partir do que a IA leu. */
export function decideAddressProof(
  extracted: AddressProofExtraction,
  customerName: string,
  contractStartIso: string,
): AddressProofDecision {
  const reasons: string[] = [];
  const typeAccepted = ACCEPTED_ADDRESS_PROOF_TYPES.includes(extracted.documentType);
  if (!extracted.isAddressProof || !typeAccepted) {
    reasons.push("Documento não parece um comprovante de endereço.");
  }

  const nameCheck = matchHolderName(customerName, extracted.holderName);
  if (!extracted.holderName || !extracted.holderName.trim()) {
    reasons.push(`Não foi possível ler o nome do titular no comprovante (cliente cadastrado: ${customerName}).`);
  } else if (!nameCheck.matched) {
    reasons.push(
      `O nome do titular (${extracted.holderName.trim()}) não corresponde ao cliente cadastrado (${customerName}).`,
    );
  }

  const dateCheck = checkAddressProofDate(extracted, contractStartIso);
  if (!dateCheck.ok && dateCheck.reason) reasons.push(dateCheck.reason);

  return {
    status: reasons.length === 0 ? "APPROVED" : "REJECTED",
    reasons,
    dateUsed: dateCheck.dateUsed,
    dateSource: dateCheck.source,
    nameMatched: nameCheck.matched,
  };
}
