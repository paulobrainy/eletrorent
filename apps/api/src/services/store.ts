import { storeProfileSchema, onlyDigits, type StoreProfileInput } from "@eletrorent/shared";
import { prisma } from "../lib/prisma";

export async function getStoreProfile() {
  return prisma.storeProfile.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default", tradeName: "EletroRent" },
  });
}

export function profileIsComplete(profile: {
  legalName: string;
  tradeName: string;
  cnpj: string;
  address: string;
  city: string;
  phone: string;
}): boolean {
  return storeProfileSchema.safeParse({
    legalName: profile.legalName,
    tradeName: profile.tradeName,
    cnpj: profile.cnpj,
    address: profile.address,
    city: profile.city,
    phone: profile.phone,
  }).success;
}

export async function saveStoreProfile(input: StoreProfileInput) {
  const data = {
    legalName: input.legalName,
    tradeName: input.tradeName,
    cnpj: onlyDigits(input.cnpj),
    address: input.address,
    city: input.city,
    phone: onlyDigits(input.phone),
    email: (input.email ?? "").trim().toLowerCase(),
    representativeName: (input.representativeName ?? "").trim(),
    representativeCpf: onlyDigits(input.representativeCpf ?? ""),
    authorizedMunicipalities: (input.authorizedMunicipalities ?? "").trim(),
    insuranceProvider: (input.insuranceProvider ?? "").trim(),
    insurancePolicy: (input.insurancePolicy ?? "").trim(),
    insuranceValidity: (input.insuranceValidity ?? "").trim(),
    insuranceCoverage: (input.insuranceCoverage ?? "").trim(),
    insuranceExclusions: (input.insuranceExclusions ?? "").trim(),
    insuranceDeductible: (input.insuranceDeductible ?? "").trim(),
    insuranceClaimInstructions: (input.insuranceClaimInstructions ?? "").trim(),
  };
  return prisma.storeProfile.upsert({
    where: { id: "default" },
    create: { id: "default", ...data },
    update: data,
  });
}
