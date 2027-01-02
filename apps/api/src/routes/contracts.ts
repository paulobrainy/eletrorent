import { Prisma } from "@prisma/client";
import { Router } from "express";
import { addressProofOverrideSchema, cancelSchema, computeContractRentalCents, contractChargesSchema, contractDocumentUploadSchema, contractEmailSchema, contractNumber, identityDocumentUploadSchema, contractSchema, reaisToCents, rentalDays, slugifyFilenamePart } from "@eletrorent/shared";
import { requireAuth } from "../lib/auth";
import { AppError, dateToIso, parseDate } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { presentContract } from "../lib/present";
import { prisma } from "../lib/prisma";
import {
  cancelContract,
  completeContract,
  deleteContractDocument,
  getContractDocumentWithData,
  getMonthlyContractSheetDataForPdf,
  listContractDocuments,
  overrideContractDocument,
  revalidateContractDocument,
  uploadContractDocument,
  saveContractCharges,
  contractInclude,
  contractPreview,
  createContract,
  issueContract,
  monthlyContractFileName,
  sendContractEmail,
  sendContractWhatsapp,
  startContract,
} from "../services/contracts";
import { generateInspectionPdf, generateMonthlyContractPdf } from "../services/contractPdf";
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
    const created = await createContract(req.employee!.id, req.body, req.employee!.role);
    const profile = await getStoreProfile();
    const profileReady = profileIsComplete(profile);
    // A locação mensal não gera link: o contrato segue por e-mail, pela tela do contrato.
    if (!profileReady || created.contractType === "MONTHLY") {
      res.status(201).json({
        ...presentContract(created, { profileReady, storeProfile: profile }),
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
  "/:id/email",
  validate(contractEmailSchema),
  asyncHandler(async (req, res) => {
    const { contract, delivery } = await sendContractEmail(req.params.id, req.employee!.id, req.body);
    const profile = await getStoreProfile();
    res.json({
      contract: presentContract(contract, { profileReady: true, storeProfile: profile }),
      delivery: { status: delivery.status, error: delivery.error },
    });
  }),
);

router.post(
  "/:id/start",
  asyncHandler(async (req, res) => {
    const contract = await startContract(req.params.id, req.employee!.id);
    const profile = await getStoreProfile();
    res.json(presentContract(contract, { profileReady: true, storeProfile: profile }));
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


router.get(
  "/:id/documents",
  asyncHandler(async (req, res) => {
    const items = await listContractDocuments(req.params.id);
    res.json({ items });
  }),
);

const validateAddressProofUpload = validate(contractDocumentUploadSchema);
const validateIdentityDocumentUpload = validate(identityDocumentUploadSchema);

router.post(
  "/:id/documents",
  (req, res, next) => {
    const kind = req.body?.kind;
    if (kind === "CPF" || kind === "RG") validateIdentityDocumentUpload(req, res, next);
    else validateAddressProofUpload(req, res, next);
  },
  asyncHandler(async (req, res) => {
    const doc = await uploadContractDocument(
      req.params.id,
      { id: req.employee!.id, name: req.employee!.name, role: req.employee!.role },
      req.body,
    );
    res.status(201).json(doc);
  }),
);

router.get(
  "/:id/documents/:docId",
  asyncHandler(async (req, res) => {
    const doc = await getContractDocumentWithData(req.params.id, req.params.docId);
    const safeFileName = doc.fileName.replace(/["\r\n]+/g, "_");
    const disposition = req.query.download === "1" ? "attachment" : "inline";
    res.setHeader("Content-Type", doc.mimeType);
    res.setHeader("Content-Length", String(doc.sizeBytes));
    res.setHeader("Content-Disposition", `${disposition}; filename="${safeFileName}"`);
    res.send(Buffer.from(doc.data));
  }),
);

router.post(
  "/:id/documents/:docId/revalidate",
  asyncHandler(async (req, res) => {
    const doc = await revalidateContractDocument(req.params.id, req.params.docId, {
      id: req.employee!.id,
      name: req.employee!.name,
      role: req.employee!.role,
    });
    res.json(doc);
  }),
);

router.post(
  "/:id/documents/:docId/override",
  validate(addressProofOverrideSchema),
  asyncHandler(async (req, res) => {
    const doc = await overrideContractDocument(
      req.params.id,
      req.params.docId,
      { id: req.employee!.id, name: req.employee!.name, role: req.employee!.role },
      req.body.reason,
    );
    res.json(doc);
  }),
);

router.delete(
  "/:id/documents/:docId",
  asyncHandler(async (req, res) => {
    await deleteContractDocument(req.params.id, req.params.docId, req.employee!.id);
    res.json({ ok: true });
  }),
);

router.get(
  "/:id/pdf",
  asyncHandler(async (req, res) => {
    const { contract, sheetData } = await getMonthlyContractSheetDataForPdf(req.params.id);
    const pdfBuffer = await generateMonthlyContractPdf(sheetData);
    const fileName = monthlyContractFileName(contract);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Length", String(pdfBuffer.length));
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
    res.send(pdfBuffer);
  }),
);

router.get(
  "/:id/inspection-pdf",
  asyncHandler(async (req, res) => {
    const { contract, sheetData } = await getMonthlyContractSheetDataForPdf(req.params.id);
    const pdfBuffer = await generateInspectionPdf(sheetData);
    const customerSlug = slugifyFilenamePart(contract.lesseeName || contract.customer.name);
    const fileName = `termo-vistoria-${contract.number}-${customerSlug}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Length", String(pdfBuffer.length));
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
    res.send(pdfBuffer);
  }),
);

export default router;
