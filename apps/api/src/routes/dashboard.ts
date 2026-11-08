import { Router } from "express";
import { contractNumber, contractTotalCents, rentalDays } from "@veltroni/shared";
import { whatsappConfigured } from "../env";
import { requireAuth } from "../lib/auth";
import { dateToIso } from "../lib/http";
import { asyncHandler } from "../lib/middleware";
import { prisma } from "../lib/prisma";
import { getStoreProfile, profileIsComplete } from "../services/store";

const router = Router();

router.get(
  "/",
  requireAuth,
  asyncHandler(async (_req, res) => {
    const [
      available,
      reserved,
      rented,
      maintenance,
      inactive,
      draft,
      awaiting,
      active,
      completed,
      cancelled,
      activeContracts,
      recent,
      profile,
    ] = await Promise.all([
      prisma.motorcycle.count({ where: { status: "AVAILABLE" } }),
      prisma.motorcycle.count({ where: { status: "RESERVED" } }),
      prisma.motorcycle.count({ where: { status: "RENTED" } }),
      prisma.motorcycle.count({ where: { status: "MAINTENANCE" } }),
      prisma.motorcycle.count({ where: { status: "INACTIVE" } }),
      prisma.contract.count({ where: { status: "DRAFT" } }),
      prisma.contract.count({ where: { status: "AWAITING_SIGNATURE" } }),
      prisma.contract.count({ where: { status: "ACTIVE" } }),
      prisma.contract.count({ where: { status: "COMPLETED" } }),
      prisma.contract.count({ where: { status: "CANCELLED" } }),
      prisma.contract.findMany({
        where: { status: "ACTIVE" },
        select: { startDate: true, expectedEndDate: true, dailyRateCents: true, billingMode: true },
      }),
      prisma.contract.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true } },
          motorcycle: { select: { code: true, model: true } },
        },
      }),
      getStoreProfile(),
    ]);

    const activeValueCents = activeContracts.reduce((sum, item) => {
      const days = rentalDays(dateToIso(item.startDate), dateToIso(item.expectedEndDate));
      return sum + contractTotalCents(item.billingMode, days, item.dailyRateCents);
    }, 0);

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
      activeValueCents,
      profileReady: profileIsComplete(profile),
      whatsappConfigured: whatsappConfigured(),
      recent: recent.map((item) => ({
        id: item.id,
        code: contractNumber(item.number),
        status: item.status,
        customerName: item.customer.name,
        motorcycle: `${item.motorcycle.code} · ${item.motorcycle.model}`,
        createdAt: item.createdAt.toISOString(),
      })),
    });
  }),
);

export default router;
