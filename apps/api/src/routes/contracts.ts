import { Prisma } from "@prisma/client";
import { Router } from "express";
import { cancelSchema, computeContractRentalCents, contractChargesSchema, contractNumber, contractSchema, reaisToCents, rentalDays } from "@eletrorent/shared";
import { requireAuth } from "../lib/auth";
import { AppError, dateToIso, parseDate } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { presentContract } from "../lib/present";
import { prisma } from "../lib/prisma";
import {
  cancelContract,
  completeContract,
  saveContractCharges,
  contractInclude,
  contractPreview,
  createContract,
  issueContract,
  sendContractWhatsapp,
} from "../services/contracts";
import { getStoreProfile, profileIsComplete } from "../services/store";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const code = String(req.query.code ?? "").trim();
    const customer = String(req.query.customer ?? "").trim();
    const motorcycle = String(req.query.motorcycle ?? "").trim();
    const date = String(req.query.date ?? "").trim();
    const value = String(req.query.value ?? "").trim();
    const status = String(req.query.status ?? "").trim();
    const additional = String(req.query.additional ?? "").trim();
    const allowed = ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE", "COMPLETED", "CANCELLED"];
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError(422, "VALIDATION", "Data inválida.");
    const valueCents = value ? reaisToCents(value) : null;
    if (value && valueCents == null) throw new AppError(422, "VALIDATION", "Valor inválido.");
    if (status && !allowed.includes(status)) throw new AppError(422, "VALIDATION", "Status inválido.");
    if (additional && additional !== "1" && additional !== "0") throw new AppError(422, "VALIDATION", "Filtro inválido.");

    const where: Prisma.ContractWhereInput = {};
    if (status) where.status = status as "DRAFT";
    if (customer) where.customer = { name: { contains: customer, mode: "insensitive" } };
    if (motorcycle) where.OR = [{ motorcycleId: motorcycle }, { items: { some: { motorcycleId: motorcycle } } }];
    if (date) {
      const day = parseDate(date);
      where.startDate = { lte: day };
      where.expectedEndDate = { gte: day };
    }
    if (additional === "1") where.charges = { some: { amountCents: { gt: 0 } } };
    if (additional === "0") where.charges = { none: { amountCents: { gt: 0 } } };

    const rows = await prisma.contract.findMany({
      where,
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        motorcycle: { select: { id: true, code: true, brand: true, model: true } },
        items: { orderBy: { sortOrder: "asc" }, select: { motorcycle: { select: { code: true, model: true } } } },
        charges: { select: { amountCents: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    const needle = code.toLowerCase();
    const matched = rows
      .map((item) => {
        const startDate = dateToIso(item.startDate);
        const expectedEndDate = dateToIso(item.expectedEndDate);
        const days = rentalDays(startDate, expectedEndDate);
        const itemCount = item.items.length > 0 ? item.items.length : 1;
        const totalCents = computeContractRentalCents({
          contractType: item.contractType,
          billingMode: item.billingMode,
          startDate,
          expectedEndDate,
          dailyRateCents: item.dailyRateCents,
          planBillingCycle: item.planBillingCycle,
          planPriceCents: item.planPriceCents,
          itemCount,
        });
        const additionalCents = item.charges.reduce((sum, charge) => sum + charge.amountCents, 0);
        return {
          id: item.id,
          code: contractNumber(item.number),
          contractType: item.contractType,
          planNameSnapshot: item.planNameSnapshot,
          status: item.status,
          startDate,
          expectedEndDate,
          days,
          totalCents,
          additionalCents,
          discountCents: item.discountCents,
          finalCents: Math.max(0, totalCents + additionalCents - item.discountCents),
          customer: item.customer,
          motorcycle: item.motorcycle,
          items: (item.items.length > 0 ? item.items.map((row) => row.motorcycle) : [item.motorcycle]),
          createdAt: item.createdAt.toISOString(),
        };
      })
      .filter((item) => (needle ? item.code.toLowerCase().includes(needle) : true))
      .filter((item) => (valueCents == null ? true : item.totalCents === valueCents));
    const items = matched.slice(0, 100);
    const total = await prisma.contract.count();
    res.json({
      total,
      shown: items.length,
      items,
    });
  }),
);

router.post(
  "/",
  validate(contractSchema),
  asyncHandler(async (req, res) => {
    const created = await createContract(req.employee!.id, req.body);
    const profile = await getStoreProfile();
    if (!profileIsComplete(profile)) {
      res.status(201).json({
        ...presentContract(created, { profileReady: false, storeProfile: profile }),
        delivery: null,
      });
      return;
    }

    try {
      const result = await issueContract(created.id, req.employee!.id);
      const fresh = await prisma.contract.findUniqueOrThrow({
        where: { id: created.id },
        include: contractInclude,
      });
      res.status(201).json({
        ...presentContract(fresh, { profileReady: true, storeProfile: profile }),
        delivery: {
          status: result.delivery.status,
          error: result.delivery.error,
        },
      });
    } catch (error) {
      console.error(error);
      const message = error instanceof AppError ? error.message : "Não foi possível gerar o link de assinatura.";
      res.status(201).json({
        ...presentContract(created, { profileReady: true, storeProfile: profile }),
        delivery: null,
        issueError: message,
      });
    }
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [contract, profile] = await Promise.all([
      prisma.contract.findUnique({
        where: { id: req.params.id },
        include: contractInclude,
      }),
      getStoreProfile(),
    ]);
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    const profileReady = profileIsComplete(profile);
    const previewTerms = await contractPreview(contract);
    res.json(presentContract(contract, { previewTerms, profileReady, storeProfile: profile }));
  }),
);

router.post(
  "/:id/issue",
  asyncHandler(async (req, res) => {
    const result = await issueContract(req.params.id, req.employee!.id);
    const [fresh, profile] = await Promise.all([
      prisma.contract.findUniqueOrThrow({
        where: { id: result.contract.id },
        include: contractInclude,
      }),
      getStoreProfile(),
    ]);
    res.json({
      contract: presentContract(fresh, { profileReady: true, storeProfile: profile }),
      delivery: result.delivery,
    });
  }),
);

router.post(
  "/:id/whatsapp",
  asyncHandler(async (req, res) => {
    const delivery = await sendContractWhatsapp(req.params.id, req.employee!.id);
    res.json({ delivery });
  }),
);

router.post(
  "/:id/cancel",
  validate(cancelSchema),
  asyncHandler(async (req, res) => {
    const [contract, profile] = await Promise.all([
      cancelContract(req.params.id, req.employee!.id, req.body.reason),
      getStoreProfile(),
    ]);
    res.json(presentContract(contract, { storeProfile: profile }));
  }),
);

router.post(
  "/:id/complete",
  asyncHandler(async (req, res) => {
    const [contract, profile] = await Promise.all([
      completeContract(req.params.id, req.employee!.id),
      getStoreProfile(),
    ]);
    res.json(presentContract(contract, { storeProfile: profile }));
  }),
);

router.post(
  "/:id/charges",
  validate(contractChargesSchema),
  asyncHandler(async (req, res) => {
    const [contract, profile] = await Promise.all([
      saveContractCharges(req.params.id, req.employee!.id, req.body),
      getStoreProfile(),
    ]);
    res.json(presentContract(contract, { storeProfile: profile }));
  }),
);

export default router;
