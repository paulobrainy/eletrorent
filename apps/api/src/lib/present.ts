import type { Customer, OutboundMessage } from "@prisma/client";
import { contractNumber, contractRentalCents, customerAddressLine, rentalDays } from "@eletrorent/shared";
import { signingUrl } from "../env";
import { dateToIso } from "../lib/http";
import type { ContractRecord } from "../services/contracts";

export function presentCustomer(customer: Customer) {
  return {
    id: customer.id,
    name: customer.name,
    cpf: customer.cpf,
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
    assetValueCents: bike.assetValueCents,
    maxWeightKg: bike.maxWeightKg,
  }));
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

export function presentContract(contract: ContractRecord, extras?: { previewTerms?: string | null; profileReady?: boolean }) {
  const startDate = dateToIso(contract.startDate);
  const expectedEndDate = dateToIso(contract.expectedEndDate);
  const days = rentalDays(startDate, expectedEndDate);
  return {
    id: contract.id,
    number: contract.number,
    code: contractNumber(contract.number),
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
    totalCents: contractRentalCents(contract.billingMode, days, contract.dailyRateCents, listedBikes(contract).length),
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
  };
}

export function presentPublicContract(contract: ContractRecord) {
  const startDate = dateToIso(contract.startDate);
  const expectedEndDate = dateToIso(contract.expectedEndDate);
  const days = rentalDays(startDate, expectedEndDate);
  const expired =
    contract.status === "AWAITING_SIGNATURE" &&
    !!contract.tokenExpiresAt &&
    contract.tokenExpiresAt.getTime() < Date.now();

  return {
    number: contract.number,
    code: contractNumber(contract.number),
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
    totalCents: contractRentalCents(contract.billingMode, days, contract.dailyRateCents, listedBikes(contract).length),
    items: presentItems(contract),
    lesseeName: contract.lesseeName,
    lesseeCpf: contract.lesseeCpf,
    address: customerAddressLine(contract.customer),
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
