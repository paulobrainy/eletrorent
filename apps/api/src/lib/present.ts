import type { Customer, OutboundMessage, StoreProfile } from "@prisma/client";
import { calculateAge, computeContractRentalCents, contractNumber, customerAddressLine, rentalDays } from "@eletrorent/shared";
import { signingUrl } from "../env";
import { dateToIso } from "../lib/http";
import type { ContractRecord } from "../services/contracts";

export function presentCustomer(customer: Customer) {
  const birthDate = customer.birthDate ? dateToIso(customer.birthDate) : null;
  return {
    id: customer.id,
    name: customer.name,
    cpf: customer.cpf,
    rg: customer.rg,
    birthDate,
    age: calculateAge(birthDate),
    phone: customer.phone,
    email: customer.email,
    cnh: customer.cnh,
    cnhExpiry: customer.cnhExpiry ? dateToIso(customer.cnhExpiry) : null,
    address: customer.address,
    streetNumber: customer.streetNumber,
    complement: customer.complement,
    district: customer.district,
    zipCode: customer.zipCode,
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString(),
  };
}

function listedBikes(contract: ContractRecord) {
  const bikes = contract.items.map((item) => item.motorcycle);
  if (!bikes.some((bike) => bike.id === contract.motorcycle.id)) bikes.unshift(contract.motorcycle);
  return bikes;
}

function presentItems(contract: ContractRecord) {
  return listedBikes(contract).map((bike) => ({
    code: bike.code,
    brand: bike.brand,
    model: bike.model,
    year: bike.year,
    color: bike.color,
    plate: bike.plate,
    chassis: bike.chassis,
    assetValueCents: bike.assetValueCents,
    maxWeightKg: bike.maxWeightKg,
  }));
}

function presentStoreProfile(profile?: StoreProfile | null) {
  if (!profile) return null;
  return {
    legalName: profile.legalName,
    tradeName: profile.tradeName,
    cnpj: profile.cnpj,
    address: profile.address,
    city: profile.city,
    phone: profile.phone,
    email: profile.email,
    representativeName: profile.representativeName,
    representativeCpf: profile.representativeCpf,
    authorizedMunicipalities: profile.authorizedMunicipalities,
    insuranceProvider: profile.insuranceProvider,
    insurancePolicy: profile.insurancePolicy,
    insuranceValidity: profile.insuranceValidity,
    insuranceCoverage: profile.insuranceCoverage,
    insuranceExclusions: profile.insuranceExclusions,
    insuranceDeductible: profile.insuranceDeductible,
    insuranceClaimInstructions: profile.insuranceClaimInstructions,
  };
}

function presentMessage(message: OutboundMessage) {
  return {
    id: message.id,
    channel: message.channel,
    to: message.to,
    body: message.body,
    status: message.status,
    providerId: message.providerId,
    error: message.error,
    createdAt: message.createdAt.toISOString(),
  };
}

export function presentContract(
  contract: ContractRecord,
  extras?: {
    previewTerms?: string | null;
    profileReady?: boolean;
    storeProfile?: StoreProfile | null;
  },
) {
  const startDate = dateToIso(contract.startDate);
  const expectedEndDate = dateToIso(contract.expectedEndDate);
  const days = rentalDays(startDate, expectedEndDate);
  const totalCents = computeContractRentalCents({
    contractType: contract.contractType,
    billingMode: contract.billingMode,
    startDate,
    expectedEndDate,
    dailyRateCents: contract.dailyRateCents,
    planBillingCycle: contract.planBillingCycle,
    planPriceCents: contract.planPriceCents,
    itemCount: listedBikes(contract).length,
  });
  return {
    id: contract.id,
    number: contract.number,
    code: contractNumber(contract.number),
    contractType: contract.contractType,
    rentalPlanId: contract.rentalPlanId,
    planNameSnapshot: contract.planNameSnapshot,
    planBillingCycle: contract.planBillingCycle,
    planPriceCents: contract.planPriceCents,
    planIncludedKm: contract.planIncludedKm,
    planExtraKmCents: contract.planExtraKmCents,
    planBatteriesCount: contract.planBatteriesCount,
    planIncludedItems: contract.planIncludedItems,
    planMinMonths: contract.planMinMonths,
    planDueDay: contract.planDueDay,
    planTerminationFeePct: contract.planTerminationFeePct,
    storeProfile: presentStoreProfile(extras?.storeProfile),
    status: contract.status,
    startDate,
    expectedEndDate,
    billingMode: contract.billingMode,
    packageName: contract.packageName,
    extraHourCents: contract.package?.extraHourCents ?? null,
    chargeDescription: contract.chargeDescription,
    discountCents: contract.discountCents,
    charges: contract.charges.map((charge) => ({
      id: charge.id,
      reason: charge.reason,
      amountCents: charge.amountCents,
    })),
    startTime: contract.startTime,
    endTime: contract.endTime,
    days,
    dailyRateCents: contract.dailyRateCents,
    depositCents: contract.depositCents,
    totalCents,
    items: presentItems(contract),
    notes: contract.notes,
    lesseeName: contract.lesseeName,
    lesseeCpf: contract.lesseeCpf,
    termsSnapshot: contract.termsSnapshot,
    previewTerms: extras?.previewTerms ?? null,
    profileReady: extras?.profileReady ?? null,
    contentHash: contract.contentHash,
    signingUrl: contract.publicToken ? signingUrl(contract.publicToken) : null,
    tokenExpiresAt: contract.tokenExpiresAt?.toISOString() ?? null,
    signatureDueAt: contract.signatureDueAt?.toISOString() ?? null,
    signedAt: contract.signedAt?.toISOString() ?? null,
    completedAt: contract.completedAt?.toISOString() ?? null,
    cancelledAt: contract.cancelledAt?.toISOString() ?? null,
    cancelReason: contract.cancelReason,
    createdAt: contract.createdAt.toISOString(),
    customer: presentCustomer(contract.customer),
    motorcycle: contract.motorcycle,
    createdBy: contract.createdBy,
    signature: contract.signature
      ? {
          signerName: contract.signature.signerName,
          signerCpf: contract.signature.signerCpf,
          signaturePng: contract.signature.signaturePng,
          signedAt: contract.signature.signedAt.toISOString(),
          contentHash: contract.signature.contentHash,
          ip: contract.signature.ip,
        }
      : null,
    messages: contract.messages.map(presentMessage),
    documents: (contract.documents ?? []).map((doc) => ({
      id: doc.id,
      kind: doc.kind,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      sizeBytes: doc.sizeBytes,
      issuedAt: doc.issuedAt ? dateToIso(doc.issuedAt) : null,
      uploadedBy: doc.uploadedBy,
      createdAt: doc.createdAt.toISOString(),
      sha256: doc.sha256,
      validationStatus: doc.validationStatus,
      validationReasons: Array.isArray(doc.validationReasons)
        ? doc.validationReasons.filter((item): item is string => typeof item === "string")
        : [],
      aiProvider: doc.aiProvider,
      aiModel: doc.aiModel,
      extracted: doc.extracted ?? null,
      validatedAt: doc.validatedAt ? doc.validatedAt.toISOString() : null,
      overrideReason: doc.overrideReason,
      overrideBy: doc.overrideBy,
      overrideByName: doc.overrideBy,
      overrideAt: doc.overrideAt ? doc.overrideAt.toISOString() : null,
    })),
  };
}

export function presentPublicContract(contract: ContractRecord, storeProfile?: StoreProfile | null) {
  const startDate = dateToIso(contract.startDate);
  const expectedEndDate = dateToIso(contract.expectedEndDate);
  const days = rentalDays(startDate, expectedEndDate);
  const expired =
    contract.status === "AWAITING_SIGNATURE" &&
    !!contract.tokenExpiresAt &&
    contract.tokenExpiresAt.getTime() < Date.now();
  const totalCents = computeContractRentalCents({
    contractType: contract.contractType,
    billingMode: contract.billingMode,
    startDate,
    expectedEndDate,
    dailyRateCents: contract.dailyRateCents,
    planBillingCycle: contract.planBillingCycle,
    planPriceCents: contract.planPriceCents,
    itemCount: listedBikes(contract).length,
  });

  return {
    number: contract.number,
    code: contractNumber(contract.number),
    contractType: contract.contractType,
    planNameSnapshot: contract.planNameSnapshot,
    planBillingCycle: contract.planBillingCycle,
    planPriceCents: contract.planPriceCents,
    planIncludedKm: contract.planIncludedKm,
    planExtraKmCents: contract.planExtraKmCents,
    planBatteriesCount: contract.planBatteriesCount,
    planIncludedItems: contract.planIncludedItems,
    planMinMonths: contract.planMinMonths,
    planDueDay: contract.planDueDay,
    planTerminationFeePct: contract.planTerminationFeePct,
    storeProfile: presentStoreProfile(storeProfile),
    status: contract.status,
    expired,
    startDate,
    expectedEndDate,
    billingMode: contract.billingMode,
    packageName: contract.packageName,
    startTime: contract.startTime,
    endTime: contract.endTime,
    days,
    dailyRateCents: contract.dailyRateCents,
    depositCents: contract.depositCents,
    totalCents,
    items: presentItems(contract),
    lesseeName: contract.lesseeName,
    lesseeCpf: contract.lesseeCpf,
    lesseeRg: contract.customer.rg,
    lesseeBirthDate: contract.customer.birthDate ? dateToIso(contract.customer.birthDate) : null,
    lesseeEmail: contract.customer.email,
    lesseePhone: contract.customer.phone,
    lesseeCnh: contract.customer.cnh,
    lesseeCnhExpiry: contract.customer.cnhExpiry ? dateToIso(contract.customer.cnhExpiry) : null,
    address: customerAddressLine(contract.customer),
    createdAt: contract.createdAt.toISOString(),
    terms: contract.termsSnapshot,
    tokenExpiresAt: contract.tokenExpiresAt?.toISOString() ?? null,
    signatureDueAt: contract.signatureDueAt?.toISOString() ?? null,
    signatureSecondsLeft:
      contract.status === "AWAITING_SIGNATURE" && contract.signatureDueAt
        ? Math.max(0, Math.ceil((contract.signatureDueAt.getTime() - Date.now()) / 1000))
        : null,
    cancelReason: contract.status === "CANCELLED" ? contract.cancelReason : null,
    signedAt: contract.signedAt?.toISOString() ?? null,
    motorcycle: {
      brand: contract.motorcycle.brand,
      model: contract.motorcycle.model,
      year: contract.motorcycle.year,
      color: contract.motorcycle.color,
      code: contract.motorcycle.code,
      plate: contract.motorcycle.plate,
      chassis: contract.motorcycle.chassis,
      assetValueCents: contract.motorcycle.assetValueCents,
      maxWeightKg: contract.motorcycle.maxWeightKg,
    },
    signature: contract.signature
      ? {
          signerName: contract.signature.signerName,
          signedAt: contract.signature.signedAt.toISOString(),
          signaturePng: contract.signature.signaturePng,
          contentHash: contract.signature.contentHash,
        }
      : null,
  };
}
