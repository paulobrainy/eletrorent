import { Prisma } from "@prisma/client";
import { Router } from "express";
import { computeContractRentalCents, contractNumber } from "@eletrorent/shared";
import { requireAuth } from "../lib/auth";
import { AppError, dateToIso, parseDate } from "../lib/http";
import { asyncHandler } from "../lib/middleware";
import { prisma } from "../lib/prisma";

const router = Router();
router.use(requireAuth);

const statuses = ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE", "COMPLETED", "CANCELLED"] as const;
type Status = (typeof statuses)[number];
type Mode = "DAILY" | "HOURS";

function databaseDropped(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P1001" || error.code === "P1017");
}

function readDate(value: unknown, label: string) {
  const text = String(value ?? "").trim();
  if (!text) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new AppError(422, "VALIDATION", `${label} inválida.`);
  return text;
}

function amount(contract: {
  contractType: "STANDARD" | "MONTHLY";
  billingMode: Mode;
  startDate: Date;
  expectedEndDate: Date;
  dailyRateCents: number;
  planBillingCycle: "WEEKLY" | "MONTHLY" | null;
  planPriceCents: number | null;
  discountCents: number;
  items: unknown[];
  charges: { amountCents: number }[];
}) {
  const itemCount = contract.items.length > 0 ? contract.items.length : 1;
  const additionalCents = contract.charges.reduce((sum, charge) => sum + charge.amountCents, 0);
  let rental = 0;
  try {
    rental = computeContractRentalCents({
      contractType: contract.contractType,
      billingMode: contract.billingMode,
      startDate: dateToIso(contract.startDate),
      expectedEndDate: dateToIso(contract.expectedEndDate),
      dailyRateCents: contract.dailyRateCents,
      planBillingCycle: contract.planBillingCycle,
      planPriceCents: contract.planPriceCents,
      itemCount,
    });
  } catch {
    rental = contract.billingMode === "HOURS" ? contract.dailyRateCents * itemCount : 0;
  }
  return Math.max(0, rental + additionalCents - contract.discountCents);
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const from = readDate(req.query.from, "Data inicial");
    const to = readDate(req.query.to, "Data final");
    if (from && to && from > to) throw new AppError(422, "VALIDATION", "A data final não pode ser anterior à inicial.");

    const billingMode = String(req.query.billingMode ?? "").trim();
    if (billingMode && billingMode !== "DAILY" && billingMode !== "HOURS") {
      throw new AppError(422, "VALIDATION", "Período inválido.");
    }

    const status = String(req.query.status ?? "BILLED").trim();
    if (status !== "BILLED" && status !== "ALL" && !statuses.includes(status as Status)) {
      throw new AppError(422, "VALIDATION", "Situação inválida.");
    }

    const where: Prisma.ContractWhereInput = {};
    if (from || to) {
      where.startDate = {};
      if (from) where.startDate.gte = parseDate(from);
      if (to) where.startDate.lte = parseDate(to);
    }
    if (billingMode === "DAILY" || billingMode === "HOURS") where.billingMode = billingMode;

    const load = async () => {
      return prisma.contract.findMany({
        where,
        include: {
          customer: { select: { id: true, name: true } },
          motorcycle: { select: { id: true, brand: true, model: true, code: true } },
          items: { orderBy: { sortOrder: "asc" }, select: { motorcycle: { select: { id: true, brand: true, model: true, code: true } } } },
          charges: { select: { amountCents: true } },
        },
        orderBy: [{ startDate: "desc" }, { number: "desc" }],
      });
    };

    const contracts = await load().catch(async (error: unknown) => {
      if (!databaseDropped(error)) throw error;
      return load();
    });

    const ranked = contracts
      .map((contract) => ({
        id: contract.id,
        code: contractNumber(contract.number),
        status: contract.status,
        billingMode: contract.billingMode,
        startDate: dateToIso(contract.startDate),
        expectedEndDate: dateToIso(contract.expectedEndDate),
        packageName: contract.packageName.trim() || "Sem pacote",
        cents: amount(contract),
        depositCents: contract.depositCents,
        customerId: contract.customer.id,
        customerName: contract.customer.name,
        motorcycleId: contract.motorcycle.id,
        model: (contract.items.length > 0 ? contract.items.map((item) => item.motorcycle) : [contract.motorcycle])
          .map((bike) => `${bike.brand} ${bike.model}`.trim())
          .join(", "),
        motorcycleCode: (contract.items.length > 0 ? contract.items.map((item) => item.motorcycle) : [contract.motorcycle])
          .map((bike) => bike.code)
          .join(", "),
      }))
      .filter((contract) => (status === "ALL" ? true : status === "BILLED" ? contract.status === "ACTIVE" || contract.status === "COMPLETED" : contract.status === status));

    const revenueCents = ranked.reduce((sum, contract) => sum + contract.cents, 0);
    const depositCents = ranked.reduce((sum, contract) => sum + contract.depositCents, 0);
    const hours = ranked.filter((contract) => contract.billingMode === "HOURS");
    const daily = ranked.filter((contract) => contract.billingMode === "DAILY");

    const byStatus = statuses.map((item) => {
      const rows = contracts.filter((contract) => contract.status === item);
      return {
        status: item,
        count: rows.length,
        cents: rows.reduce((sum, contract) => sum + amount(contract), 0),
      };
    });

    res.json({
      from: from ?? null,
      to: to ?? null,
      summary: {
        count: ranked.length,
        revenueCents,
        averageTicketCents: ranked.length ? Math.round(revenueCents / ranked.length) : 0,
        depositCents,
        hours: { count: hours.length, cents: hours.reduce((sum, contract) => sum + contract.cents, 0) },
        daily: { count: daily.length, cents: daily.reduce((sum, contract) => sum + contract.cents, 0) },
      },
      byStatus,
      byModel: group(ranked, (contract) => contract.model.toLocaleLowerCase("pt-BR"), (contract) => ({ label: contract.model })),
      byCustomer: group(ranked, (contract) => contract.customerId, (contract) => ({ label: contract.customerName })),
      byPackage: group(ranked, (contract) => contract.packageName.toLocaleLowerCase("pt-BR"), (contract) => ({ label: contract.packageName })),
      contracts: ranked.map((contract) => ({
        id: contract.id,
        code: contract.code,
        status: contract.status,
        billingMode: contract.billingMode,
        startDate: contract.startDate,
        expectedEndDate: contract.expectedEndDate,
        customerName: contract.customerName,
        model: contract.model,
        motorcycleCode: contract.motorcycleCode,
        packageName: contract.packageName,
        cents: contract.cents,
      })),
    });
  }),
);

function group<T extends { cents: number }>(rows: T[], keyOf: (row: T) => string, labelOf: (row: T) => { label: string }) {
  const map = new Map<string, { label: string; count: number; cents: number }>();
  for (const row of rows) {
    const key = keyOf(row);
    const current = map.get(key) ?? { ...labelOf(row), count: 0, cents: 0 };
    current.count += 1;
    current.cents += row.cents;
    map.set(key, current);
  }
  return [...map.values()].sort((left, right) => right.cents - left.cents || left.label.localeCompare(right.label, "pt-BR"));
}

export default router;
