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
  return storeProfileSchema.safeParse(profile).success;
}

export async function saveStoreProfile(input: StoreProfileInput) {
  const data = {
    legalName: input.legalName,
    tradeName: input.tradeName,
    cnpj: onlyDigits(input.cnpj),
    address: input.address,
    city: input.city,
    phone: onlyDigits(input.phone),
  };
  return prisma.storeProfile.upsert({
    where: { id: "default" },
    create: { id: "default", ...data },
    update: data,
  });
}
