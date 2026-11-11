import { Prisma } from "@prisma/client";
import { Router } from "express";
import { contractNumber } from "@eletrorent/shared";
import { whatsappConfigured } from "../env";
import { requireAuth } from "../lib/auth";
import { dateToIso } from "../lib/http";
import { asyncHandler } from "../lib/middleware";
import { prisma } from "../lib/prisma";
import { getStoreProfile, profileIsComplete } from "../services/store";

const router = Router();

function countOf<Status extends string>(rows: { status: Status; _count: { _all: number } }[], status: Status) {
  return rows.find((row) => row.status === status)?._count._all ?? 0;
}

function databaseDropped(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P1001" || error.code === "P1017");
}

async function loadDashboard() {
  const [motorcycles, contracts, recent, profile] = await Promise.all([
    prisma.motorcycle.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.contract.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.contract.findMany({
      where: { status: { in: ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE"] } },
      orderBy: [{ expectedEndDate: "asc" }, { endTime: "asc" }],
      include: {
        customer: { select: { name: true, phone: true } },
        motorcycle: { select: { code: true, model: true, plate: true } },
        items: { orderBy: { sortOrder: "asc" }, select: { motorcycle: { select: { code: true, model: true, plate: true } } } },
        package: { select: { extraHourCents: true } },
      },
    }),
    getStoreProfile(),
  ]);
  return { motorcycles, contracts, recent, profile };
}

router.get(
  "/",
  requireAuth,
  asyncHandler(async (_req, res) => {
    const snapshot = await loadDashboard().catch(async (error: unknown) => {
      if (!databaseDropped(error)) throw error;
      return loadDashboard();
    });
    const { motorcycles: motorcycleRows, contracts: contractRows, recent, profile } = snapshot;
    const available = countOf(motorcycleRows, "AVAILABLE");
    const reserved = countOf(motorcycleRows, "RESERVED");
    const rented = countOf(motorcycleRows, "RENTED");
    const maintenance = countOf(motorcycleRows, "MAINTENANCE");
    const inactive = countOf(motorcycleRows, "INACTIVE");
    const draft = countOf(contractRows, "DRAFT");
    const awaiting = countOf(contractRows, "AWAITING_SIGNATURE");
    const active = countOf(contractRows, "ACTIVE");
    const completed = countOf(contractRows, "COMPLETED");
    const cancelled = countOf(contractRows, "CANCELLED");

    res.json({
      motorcycles: {
        available,
        reserved,
        rented,
        maintenance,
        inactive,
        total: available + reserved + rented + maintenance + inactive,
      },
      contracts: { draft, awaiting, active, completed, cancelled },
      profileReady: profileIsComplete(profile),
      whatsappConfigured: whatsappConfigured(),
      recent: recent.map((item) => ({
        id: item.id,
        code: contractNumber(item.number),
        status: item.status,
        customerName: item.customer.name,
        customerPhone: item.customer.phone,
        motorcycle: (item.items.length > 0 ? item.items.map((row) => row.motorcycle) : [item.motorcycle])
          .map((bike) => `${bike.code} · ${bike.model}`)
          .join(", "),
        plate: item.motorcycle.plate,
        packageName: item.packageName,
        extraHourCents: item.package?.extraHourCents ?? null,
        startDate: dateToIso(item.startDate),
        expectedEndDate: dateToIso(item.expectedEndDate),
        startTime: item.startTime,
        endTime: item.endTime,
        signatureDueAt: item.signatureDueAt?.toISOString() ?? null,
      })),
    });
  }),
);

export default router;
