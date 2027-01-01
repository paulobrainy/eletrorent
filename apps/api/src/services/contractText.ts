import type { ContractType, Motorcycle, PlanBillingCycle, StoreProfile } from "@prisma/client";
import {
  computeContractRentalCents,
  contractSheetPlainText,
  dateIsoInTimeZone,
  equipmentSheet,
  formatDateAtTime,
  monthlyContractSheetPlainText,
  rentalDays,
  rentalPackageLabel,
  type MonthlyContractSheetData,
} from "@eletrorent/shared";
import { dateToIso } from "../lib/http";

export type RenderContractTextInput = {
  number: number;
  contractType?: ContractType;
  profile: StoreProfile;
  customerName: string;
  customerCpf: string;
  customerRg?: string | null;
  customerBirthDate?: Date | null;
  customerEmail?: string | null;
  customerPhone: string;
  customerAddress: string | null;
  cnh: string | null;
  cnhExpiry: Date | null;
  motorcycles: Pick<
    Motorcycle,
    "code" | "brand" | "model" | "year" | "color" | "plate" | "chassis" | "assetValueCents" | "maxWeightKg"
  >[];
  startDate: string;
  expectedEndDate: string;
  billingMode: "DAILY" | "HOURS";
  packageName: string;
  startTime: string;
  endTime: string;
  dailyRateCents: number;
  depositCents: number;
  planNameSnapshot?: string | null;
  planBillingCycle?: PlanBillingCycle | null;
  planPriceCents?: number | null;
  planIncludedKm?: number | null;
  planExtraKmCents?: number | null;
  planBatteriesCount?: number | null;
  planIncludedItems?: string | null;
  planMinMonths?: number | null;
  planDueDay?: number | null;
  planTerminationFeePct?: number | null;
  createdAt: Date;
  issuedAt: Date;
};

export function buildMonthlySheetDataFromInput(input: RenderContractTextInput): MonthlyContractSheetData {
  const billingCycle: PlanBillingCycle = input.planBillingCycle ?? "WEEKLY";
  const priceCents = input.planPriceCents ?? input.dailyRateCents;
  const totalCents = computeContractRentalCents({
    contractType: "MONTHLY",
    billingMode: input.billingMode,
    startDate: input.startDate,
    expectedEndDate: input.expectedEndDate,
    dailyRateCents: input.dailyRateCents,
    planBillingCycle: billingCycle,
    planPriceCents: priceCents,
    itemCount: input.motorcycles.length,
  });

  return {
    number: input.number,
    lessor: {
      legalName: input.profile.legalName,
      tradeName: input.profile.tradeName,
      cnpj: input.profile.cnpj,
      address: input.profile.address,
      city: input.profile.city,
      phone: input.profile.phone,
      email: input.profile.email || null,
      representativeName: input.profile.representativeName || null,
      representativeCpf: input.profile.representativeCpf || null,
      authorizedMunicipalities: input.profile.authorizedMunicipalities || null,
      insuranceProvider: input.profile.insuranceProvider || null,
      insurancePolicy: input.profile.insurancePolicy || null,
      insuranceValidity: input.profile.insuranceValidity || null,
      insuranceCoverage: input.profile.insuranceCoverage || null,
      insuranceExclusions: input.profile.insuranceExclusions || null,
      insuranceDeductible: input.profile.insuranceDeductible || null,
      insuranceClaimInstructions: input.profile.insuranceClaimInstructions || null,
    },
    lesseeName: input.customerName,
    lesseeCpf: input.customerCpf,
    lesseeRg: input.customerRg ?? null,
    lesseeBirthDate: input.customerBirthDate ? dateToIso(input.customerBirthDate) : null,
    lesseePhone: input.customerPhone,
    lesseeEmail: input.customerEmail ?? null,
    lesseeAddress: input.customerAddress,
    startDate: input.startDate,
    expectedEndDate: input.expectedEndDate,
    startTime: input.startTime,
    vehicles: input.motorcycles.map((bike) => ({
      code: bike.code,
      brand: bike.brand,
      model: bike.model,
      year: bike.year,
      color: bike.color,
      plate: bike.plate,
      chassis: bike.chassis,
      assetValueCents: bike.assetValueCents,
      maxWeightKg: bike.maxWeightKg,
    })),
    plan: {
      name: input.planNameSnapshot || input.packageName || "Plano Mensal",
      billingCycle,
      priceCents,
      includedKm: input.planIncludedKm ?? 0,
      extraKmCents: input.planExtraKmCents ?? 0,
      depositCents: input.depositCents,
      batteriesCount: input.planBatteriesCount ?? 1,
      minMonths: input.planMinMonths ?? 3,
      earlyTerminationFeePct: input.planTerminationFeePct ?? 20,
      includedItems: input.planIncludedItems ?? "",
      dueDay: input.planDueDay ?? null,
    },
    totalCents,
    generatedDate: dateIsoInTimeZone(input.createdAt),
    signatureDate: dateToIso(input.issuedAt),
  };
}

export function renderContractText(input: RenderContractTextInput): string {
  if (input.contractType === "MONTHLY") {
    return monthlyContractSheetPlainText(buildMonthlySheetDataFromInput(input));
  }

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
