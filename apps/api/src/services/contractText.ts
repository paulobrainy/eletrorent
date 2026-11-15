import type { Motorcycle, StoreProfile } from "@prisma/client";
import { contractSheetPlainText, equipmentSheet, formatDateAtTime, rentalDays, rentalPackageLabel } from "@eletrorent/shared";

export function renderContractText(input: {
  number: number;
  profile: StoreProfile;
  customerName: string;
  customerCpf: string;
  customerPhone: string;
  customerAddress: string | null;
  cnh: string | null;
  cnhExpiry: Date | null;
  motorcycles: Pick<Motorcycle, "brand" | "model" | "assetValueCents" | "maxWeightKg">[];
  startDate: string;
  expectedEndDate: string;
  billingMode: "DAILY" | "HOURS";
  packageName: string;
  startTime: string;
  endTime: string;
  dailyRateCents: number;
  depositCents: number;
  issuedAt: Date;
}): string {
  const days = rentalDays(input.startDate, input.expectedEndDate);
  return contractSheetPlainText({
    number: input.number,
    lesseeName: input.customerName,
    lesseeCpf: input.customerCpf,
    address: input.customerAddress,
    ...equipmentSheet({
      bikes: input.motorcycles,
      billingMode: input.billingMode,
      days,
      rateCents: input.dailyRateCents,
    }),
    packageName: rentalPackageLabel(input.packageName, input.billingMode),
    startsAt: formatDateAtTime(input.startDate, input.startTime),
    endsAt: formatDateAtTime(input.expectedEndDate, input.endTime),
  });
}
