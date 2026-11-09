import { Prisma } from "@prisma/client";
import { Router } from "express";
import { contractNumber } from "@eletrorent/shared";
import { whatsappConfigured } from "../env";
import { requireAuth } from "../lib/auth";
import { dateToIso } from "../lib/http";
import { asyncHandler } from "../lib/middleware";
import { prisma } from "../lib/prisma";
import { expireUnsignedContracts } from "../services/contracts";
import { getStoreProfile, profileIsComplete } from "../services/store";

const router = Router();

function countOf<Status extends string>(rows: { status: Status; _count: { _all: number } }[], status: Status) {
  return rows.find((row) => row.status === status)?._count._all ?? 0;
}

function databaseDropped(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P1001" || error.code === "P1017");
}

async function loadDashboard() {
  await expireUnsignedContracts();
  const [motorcycles, contracts, recent] = await prisma.$transaction(async (tx) => {
    const motorcycleRows = await tx.motorcycle.groupBy({ by: ["status"], _count: { _all: true } });
    const contractRows = await tx.contract.groupBy({ by: ["status"], _count: { _all: true } });
    const recentRows = await tx.contract.findMany({
      where: { status: { in: ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE"] } },
      orderBy: [{ expectedEndDate: "asc" }, { endTime: "asc" }],
      include: {
        customer: { select: { name: true, phone: true } },
        motorcycle: { select: { code: true, model: true, plate: true } },
        package: { select: { extraHourCents: true } },
      },
    });
    return [motorcycleRows, contractRows, recentRows] as const;
  });
  return { motorcycles, contracts, recent, profile: await getStoreProfile() };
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
        motorcycle: `${item.motorcycle.code} · ${item.motorcycle.model}`,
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
