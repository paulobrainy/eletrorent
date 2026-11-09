import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { cancelSchema, contractChargesSchema, contractNumber, contractSchema, contractTotalCents, reaisToCents, rentalDays } from "@eletrorent/shared";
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
  expireUnsignedContracts,
  issueContract,
  sendContractWhatsapp,
} from "../services/contracts";
import { getStoreProfile, profileIsComplete } from "../services/store";

const router = Router();
router.use(requireAuth);

const issueSchema = z.object({
  sendWhatsapp: z.boolean().optional().default(false),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    await expireUnsignedContracts();
    const code = String(req.query.code ?? "").trim();
    const customer = String(req.query.customer ?? "").trim();
    const motorcycle = String(req.query.motorcycle ?? "").trim();
    const date = String(req.query.date ?? "").trim();
    const value = String(req.query.value ?? "").trim();
    const status = String(req.query.status ?? "").trim();
    const allowed = ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE", "COMPLETED", "CANCELLED"];
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError(422, "VALIDATION", "Data inválida.");
    const valueCents = value ? reaisToCents(value) : null;
    if (value && valueCents == null) throw new AppError(422, "VALIDATION", "Valor inválido.");
    if (status && !allowed.includes(status)) throw new AppError(422, "VALIDATION", "Status inválido.");

    const where: Prisma.ContractWhereInput = {};
    if (status) where.status = status as "DRAFT";
    if (customer) where.customer = { name: { contains: customer, mode: "insensitive" } };
    if (motorcycle) where.motorcycleId = motorcycle;
    if (date) {
      const day = parseDate(date);
      where.startDate = { lte: day };
      where.expectedEndDate = { gte: day };
    }

    const rows = await prisma.contract.findMany({
      where,
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        motorcycle: { select: { id: true, code: true, brand: true, model: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    const needle = code.toLowerCase();
    const matched = rows
      .map((item) => {
        const startDate = dateToIso(item.startDate);
        const expectedEndDate = dateToIso(item.expectedEndDate);
        const days = rentalDays(startDate, expectedEndDate);
        return {
          id: item.id,
          code: contractNumber(item.number),
          status: item.status,
          startDate,
          expectedEndDate,
          days,
          totalCents: contractTotalCents(item.billingMode, days, item.dailyRateCents),
          customer: item.customer,
          motorcycle: item.motorcycle,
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
    const contract = await createContract(req.employee!.id, req.body);
    res.status(201).json(presentContract(contract));
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    await expireUnsignedContracts();
    const contract = await prisma.contract.findUnique({
      where: { id: req.params.id },
      include: contractInclude,
    });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    const profile = await getStoreProfile();
    const profileReady = profileIsComplete(profile);
    const previewTerms = await contractPreview(contract);
    res.json(presentContract(contract, { previewTerms, profileReady }));
  }),
);

router.post(
  "/:id/issue",
  validate(issueSchema),
  asyncHandler(async (req, res) => {
    const result = await issueContract(req.params.id, req.employee!.id, req.body.sendWhatsapp);
    const fresh = await prisma.contract.findUniqueOrThrow({
      where: { id: result.contract.id },
      include: contractInclude,
    });
    res.json({
      contract: presentContract(fresh, { profileReady: true }),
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
    const contract = await cancelContract(req.params.id, req.employee!.id, req.body.reason);
    res.json(presentContract(contract));
  }),
);

router.post(
  "/:id/complete",
  asyncHandler(async (req, res) => {
    const contract = await completeContract(req.params.id, req.employee!.id);
    res.json(presentContract(contract));
  }),
);

router.post(
  "/:id/charges",
  validate(contractChargesSchema),
  asyncHandler(async (req, res) => {
    const contract = await saveContractCharges(req.params.id, req.employee!.id, req.body);
    res.json(presentContract(contract));
  }),
);

export default router;
