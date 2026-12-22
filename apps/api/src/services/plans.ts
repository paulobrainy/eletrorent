import type { Prisma, RentalPlan } from "@prisma/client";
import { prisma } from "../lib/prisma";

export const DEFAULT_RENTAL_PLANS = [
  {
    slug: "delivery",
    name: "Delivery",
    billingCycle: "WEEKLY" as const,
    priceCents: 29500,
    includedKm: 270,
    extraKmCents: 40,
    depositCents: 40000,
    batteriesCount: 1,
    minMonths: 3,
    earlyTerminationFeePct: 30,
    includedItems: "1 bateria, carregador, manutenção preventiva, suporte em Praia Grande",
    notes: "Plano profissional ideal para até 354 km/semana.",
    active: true,
    sortOrder: 1,
  },
  {
    slug: "delivery-plus",
    name: "Delivery Plus",
    billingCycle: "WEEKLY" as const,
    priceCents: 32900,
    includedKm: 400,
    extraKmCents: 35,
    depositCents: 60000,
    batteriesCount: 2,
    minMonths: 3,
    earlyTerminationFeePct: 30,
    includedItems: "2 baterias, carregador, manutenção preventiva, suporte em Praia Grande",
    notes: "Plano profissional ideal de 356 a 485 km/semana.",
    active: true,
    sortOrder: 2,
  },
  {
    slug: "delivery-pro",
    name: "Delivery Pro",
    billingCycle: "WEEKLY" as const,
    priceCents: 35900,
    includedKm: 550,
    extraKmCents: 30,
    depositCents: 60000,
    batteriesCount: 2,
    minMonths: 3,
    earlyTerminationFeePct: 30,
    includedItems: "2 baterias, baú para entregas, carregador, manutenção preventiva, suporte em Praia Grande",
    notes: "Plano profissional ideal a partir de 486 km/semana.",
    active: true,
    sortOrder: 3,
  },
];

let seededCheckDone = false;

export async function ensureDefaultRentalPlans(db: Prisma.TransactionClient | typeof prisma = prisma): Promise<void> {
  if (seededCheckDone) return;
  const count = await db.rentalPlan.count();
  if (count > 0) {
    seededCheckDone = true;
    return;
  }
  for (const plan of DEFAULT_RENTAL_PLANS) {
    await db.rentalPlan.upsert({
      where: { slug: plan.slug },
      update: {},
      create: plan,
    });
  }
  seededCheckDone = true;
}

export function slugifyPlanName(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "plano";
}

export async function uniquePlanSlug(raw: string, exceptId?: string): Promise<string> {
  const base = slugifyPlanName(raw);
  let candidate = base;
  let suffix = 2;
  while (true) {
    const existing = await prisma.rentalPlan.findFirst({
      where: { slug: candidate, ...(exceptId ? { id: { not: exceptId } } : {}) },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

export function presentRentalPlan(plan: RentalPlan & { _count?: { contracts: number } }) {
  return {
    id: plan.id,
    slug: plan.slug,
    name: plan.name,
    billingCycle: plan.billingCycle,
    priceCents: plan.priceCents,
    includedKm: plan.includedKm,
    extraKmCents: plan.extraKmCents,
    depositCents: plan.depositCents,
    batteriesCount: plan.batteriesCount,
    minMonths: plan.minMonths,
    earlyTerminationFeePct: plan.earlyTerminationFeePct,
    includedItems: plan.includedItems,
    notes: plan.notes,
    active: plan.active,
    sortOrder: plan.sortOrder,
    contractsCount: plan._count?.contracts ?? 0,
    createdAt: plan.createdAt.toISOString(),
    updatedAt: plan.updatedAt.toISOString(),
  };
}
