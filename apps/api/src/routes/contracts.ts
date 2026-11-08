import { Router } from "express";
import { z } from "zod";
import { cancelSchema, contractNumber, contractSchema, contractTotalCents, rentalDays } from "@veltroni/shared";
import { requireAuth } from "../lib/auth";
import { AppError, dateToIso } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { presentContract } from "../lib/present";
import { prisma } from "../lib/prisma";
import {
  cancelContract,
  completeContract,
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
    const status = String(req.query.status ?? "").trim();
    const allowed = ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE", "COMPLETED", "CANCELLED"];
    const items = await prisma.contract.findMany({
      where: status && allowed.includes(status) ? { status: status as "DRAFT" } : undefined,
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        motorcycle: { select: { id: true, code: true, brand: true, model: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    const total = await prisma.contract.count();
    res.json({
      total,
      shown: items.length,
      items: items.map((item) => {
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
      }),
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

export default router;
