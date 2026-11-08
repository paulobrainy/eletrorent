export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

export function maskBRLInput(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return formatBRL(Number(digits));
}

export function extraHourChargeCents(hourCents: number, lateMinutes: number): number {
  if (!Number.isFinite(hourCents) || !Number.isFinite(lateMinutes) || hourCents <= 0 || lateMinutes <= 0) return 0;
  return Math.round((hourCents * lateMinutes) / 60);
}

export function reaisToCents(value: string): number | null {
  const raw = value.trim().replace(/R\$/gi, "").replace(/\s/g, "");
  if (!raw) return null;
  const normalized = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100);
}
