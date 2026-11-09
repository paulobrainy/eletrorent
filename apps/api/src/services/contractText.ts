import type { Motorcycle, StoreProfile } from "@prisma/client";
import { contractEquipmentName, contractSheetPlainText, contractTotalCents, formatDateAtTime, rentalDays, rentalPackageLabel } from "@eletrorent/shared";

export function renderContractText(input: {
  number: number;
  profile: StoreProfile;
  customerName: string;
  customerCpf: string;
  customerPhone: string;
  customerAddress: string | null;
  cnh: string | null;
  cnhExpiry: Date | null;
  motorcycle: Pick<Motorcycle, "brand" | "model" | "year" | "color" | "code" | "plate" | "assetValueCents">;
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
    equipmentName: contractEquipmentName(input.motorcycle.brand, input.motorcycle.model),
    totalCents: contractTotalCents(input.billingMode, days, input.dailyRateCents),
    packageName: rentalPackageLabel(input.packageName, input.billingMode),
    startsAt: formatDateAtTime(input.startDate, input.startTime),
    endsAt: formatDateAtTime(input.expectedEndDate, input.endTime),
    assetValueCents: input.motorcycle.assetValueCents,
  });
}
