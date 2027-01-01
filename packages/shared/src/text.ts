export function contractTotalCents(billingMode: "DAILY" | "HOURS", days: number, rateCents: number): number {
  return billingMode === "HOURS" ? rateCents : days * rateCents;
}

export function contractRentalCents(
  billingMode: "DAILY" | "HOURS",
  days: number,
  rateCents: number,
  itemCount = 1,
): number {
  const count = itemCount > 0 ? itemCount : 1;
  return contractTotalCents(billingMode, days, rateCents) * count;
}

export function rentalPackageLabel(name: string, billingMode: "DAILY" | "HOURS"): string {
  const trimmed = name.trim();
  if (trimmed) return trimmed;
  return billingMode === "HOURS" ? "Horas" : "Diária";
}

export function formatDateAtTime(date: string, time: string): string {
  return `${formatDateBR(date)} às ${time}`;
}

const STORE_TIME_ZONE = "America/Sao_Paulo";

export function zonedDateTimeMs(date: string, time: string, timeZone = STORE_TIME_ZONE): number {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = (time || "00:00").split(":").map(Number);
  const utc = Date.UTC(year || 0, (month || 1) - 1, day || 1, hour || 0, minute || 0);
  const offset = zoneOffsetMs(utc, timeZone);
  const adjusted = utc - offset;
  return adjusted - (zoneOffsetMs(adjusted, timeZone) - offset);
}

function zoneOffsetMs(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  const hour = value("hour") === 24 ? 0 : value("hour");
  const zoned = Date.UTC(value("year"), value("month") - 1, value("day"), hour, value("minute"), value("second"));
  return zoned - utcMs;
}

export function addHours(date: string, time: string, hours: number): { date: string; time: string } {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day, hour, minute + hours * 60));
  const pad = (value: number) => String(value).padStart(2, "0");
  return {
    date: `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`,
    time: `${pad(next.getUTCHours())}:${pad(next.getUTCMinutes())}`,
  };
}

export function dailyBracket(days: number): 1 | 2 | 3 {
  if (days <= 1) return 1;
  if (days === 2) return 2;
  return 3;
}

export function rentalDays(start: string, end: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
    throw new Error("Data inválida");
  }
  const startMs = Date.parse(`${start}T00:00:00Z`);
  const endMs = Date.parse(`${end}T00:00:00Z`);
  const diff = Math.round((endMs - startMs) / 86_400_000);
  if (!Number.isFinite(diff) || diff < 0) {
    throw new Error("A devolução não pode ser anterior à retirada");
  }
  return Math.max(diff, 1);
}

export function formatDateBR(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function formatWeeklyRecurrenceBR(isoDate: string): string {
  const date = isoDate.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const parsed = new Date(date + "T00:00:00Z");
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return "";
  const weekdays = [
    "todo domingo",
    "toda segunda-feira",
    "toda terça-feira",
    "toda quarta-feira",
    "toda quinta-feira",
    "toda sexta-feira",
    "todo sábado",
  ];
  return weekdays[parsed.getUTCDay()] ?? "";
}

export function addDaysIso(isoDate: string, days: number): string {
  const date = isoDate.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return isoDate;
  const parsed = new Date(date + "T00:00:00Z");
  if (Number.isNaN(parsed.getTime())) return isoDate;
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

export function weeklyPaymentText(generatedDate: string): string {
  const recurrence = formatWeeklyRecurrenceBR(generatedDate);
  const nextDue = addDaysIso(generatedDate, 7);
  return `primeira cobrança na geração do contrato (${formatDateBR(generatedDate)}); demais parcelas com vencimento semanal, ${recurrence ? recurrence + ", " : ""}a cada 7 dias a partir de ${formatDateBR(nextDue)}`;
}

export function formatDateTimeBR(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export function normalizeName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function contractNumber(value: number): string {
  return `VL-${String(value).padStart(5, "0")}`;
}

export function addMonthsIso(isoDate: string, months: number): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const totalMonths = year * 12 + (month - 1) + months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (((totalMonths % 12) + 12) % 12) + 1;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  const targetDay = Math.min(day, lastDay);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${targetYear}-${pad(targetMonth)}-${pad(targetDay)}`;
}

export function meetsMinimumMonths(start: string, end: string, minMonths = 3): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) return false;
  const minEnd = addMonthsIso(start, Math.max(1, minMonths));
  return end >= minEnd;
}

export function monthlyContractBillingPeriods(
  start: string,
  end: string,
  billingCycle: "WEEKLY" | "MONTHLY",
): number {
  const days = rentalDays(start, end);
  if (billingCycle === "WEEKLY") {
    return Math.max(1, Math.round(days / 7));
  }
  return Math.max(1, Math.round(days / 30));
}

export function monthlyContractTotalCents(input: {
  startDate: string;
  expectedEndDate: string;
  billingCycle: "WEEKLY" | "MONTHLY";
  planPriceCents: number;
  itemCount?: number;
}): number {
  const count = input.itemCount && input.itemCount > 0 ? input.itemCount : 1;
  const periods = monthlyContractBillingPeriods(input.startDate, input.expectedEndDate, input.billingCycle);
  return periods * input.planPriceCents * count;
}

export function computeContractRentalCents(input: {
  contractType?: "STANDARD" | "MONTHLY";
  billingMode: "DAILY" | "HOURS";
  startDate: string;
  expectedEndDate: string;
  dailyRateCents: number;
  planBillingCycle?: "WEEKLY" | "MONTHLY" | null;
  planPriceCents?: number | null;
  itemCount?: number;
}): number {
  if (
    input.contractType === "MONTHLY" &&
    input.planBillingCycle &&
    input.planPriceCents != null
  ) {
    return monthlyContractTotalCents({
      startDate: input.startDate,
      expectedEndDate: input.expectedEndDate,
      billingCycle: input.planBillingCycle,
      planPriceCents: input.planPriceCents,
      itemCount: input.itemCount,
    });
  }
  const days = rentalDays(input.startDate, input.expectedEndDate);
  return contractRentalCents(input.billingMode, days, input.dailyRateCents, input.itemCount);
}

export function dateIsoInTimeZone(value: Date | string, timeZone = STORE_TIME_ZONE): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(typeof value === "string" ? new Date(value) : value);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function todayIsoInTimeZone(timeZone = STORE_TIME_ZONE): string {
  return dateIsoInTimeZone(new Date(), timeZone);
}

export function calculateAge(birthDateIso: string | null | undefined, referenceDateIso?: string): number | null {
  if (!birthDateIso || !/^\d{4}-\d{2}-\d{2}$/.test(birthDateIso.slice(0, 10))) return null;
  const refIso = referenceDateIso && /^\d{4}-\d{2}-\d{2}$/.test(referenceDateIso.slice(0, 10))
    ? referenceDateIso.slice(0, 10)
    : todayIsoInTimeZone();
  const [by, bm, bd] = birthDateIso.slice(0, 10).split("-").map(Number);
  const [ry, rm, rd] = refIso.split("-").map(Number);
  if (!by || !bm || !bd || !ry || !rm || !rd) return null;
  const check = new Date(Date.UTC(by, bm - 1, bd));
  if (check.getUTCFullYear() !== by || check.getUTCMonth() !== bm - 1 || check.getUTCDate() !== bd) return null;
  let age = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) age -= 1;
  if (age < 0 || age > 130) return null;
  return age;
}

export function isAddressProofRecent(issuedAtIso: string, referenceDateIso: string, maxMonths = 3): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issuedAtIso) || !/^\d{4}-\d{2}-\d{2}$/.test(referenceDateIso)) return false;
  const [iy, im, id] = issuedAtIso.split("-").map(Number);
  const check = new Date(Date.UTC(iy, im - 1, id));
  if (check.getUTCFullYear() !== iy || check.getUTCMonth() !== im - 1 || check.getUTCDate() !== id) return false;
  const minDate = addMonthsIso(referenceDateIso, -Math.max(1, maxMonths));
  const today = todayIsoInTimeZone();
  const maxDate = referenceDateIso > today ? referenceDateIso : today;
  return issuedAtIso >= minDate && issuedAtIso <= maxDate;
}

export function slugifyFilenamePart(value: string): string {
  const slug = value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "cliente";
}
