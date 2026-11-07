import type { Motorcycle, StoreProfile } from "@prisma/client";
import { contractEquipmentName, contractSheetPlainText, rentalDays } from "@veltroni/shared";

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
  return contractSheetPlainText({
    number: input.number,
    lesseeName: input.customerName,
    lesseeCpf: input.customerCpf,
    address: input.customerAddress,
    equipmentName: contractEquipmentName(input.motorcycle.brand, input.motorcycle.model),
    totalCents: days * input.dailyRateCents,
  });
}
