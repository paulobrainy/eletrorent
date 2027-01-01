import { onlyDigits } from "./documents";

export function isValidPhone(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length !== 10 && digits.length !== 11) return false;
  const ddd = Number(digits.slice(0, 2));
  if (ddd < 11 || ddd > 99) return false;
  if (digits.length === 11 && digits[2] !== "9") return false;
  return true;
}

function withoutCountryCode(digits: string): string {
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) return digits.slice(2);
  return digits;
}

export function formatPhone(value: string): string {
  const digits = onlyDigits(value);
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return value;
}

// Máscara progressiva: (DD) XXXX-XXXX ou (DD) 9XXXX-XXXX.
export function maskPhone(value: string): string {
  let digits = onlyDigits(value);
  if (value.trim().startsWith("+55")) digits = withoutCountryCode(digits);
  digits = digits.slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return "(" + digits;
  const ddd = "(" + digits.slice(0, 2) + ") ";
  const local = digits.slice(2);
  const split = digits.length === 11 ? 5 : 4;
  if (local.length <= split) return ddd + local;
  return ddd + local.slice(0, split) + "-" + local.slice(split);
}

// Aceita números colados com o código do país, com ou sem o sinal +.
export function normalizePastedPhone(value: string): string {
  return withoutCountryCode(onlyDigits(value));
}

export function toWhatsappNumber(value: string): string {
  const digits = onlyDigits(value);
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) return digits;
  return `55${digits}`;
}

export const ELETRORENT_WHATSAPP_DISPLAY = "(11) 4863-5501";
export const ELETRORENT_WHATSAPP_PHONE = toWhatsappNumber(ELETRORENT_WHATSAPP_DISPLAY);
