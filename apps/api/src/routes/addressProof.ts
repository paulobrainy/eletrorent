import { Router } from "express";
import rateLimit from "express-rate-limit";
import { addressProofAnalyzeSchema } from "@eletrorent/shared";
import { addressProofValidationEnabled } from "../env";
import { requireAuth } from "../lib/auth";
import { AppError } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { prisma } from "../lib/prisma";
import { analyzeAddressProof, assertAddressProofValidationEnabled } from "../services/addressProofValidation";
import { decodeAddressProofUpload } from "../services/contracts";

const router = Router();
router.use(requireAuth);

// Cada análise pode gerar custo na IA: limita por funcionário.
const analyzeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.employee?.id ?? req.ip ?? "anon",
  message: { error: { code: "RATE_LIMIT", message: "Muitas análises de comprovante. Aguarde alguns minutos." } },
});

// Informa ao front se a validação automática está ativa, sem consultar o banco.
router.get("/config", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ validationEnabled: addressProofValidationEnabled() });
});

router.post(
  "/analyze",
  analyzeLimiter,
  (_req, _res, next) => {
    try {
      assertAddressProofValidationEnabled();
      next();
    } catch (error) {
      next(error);
    }
  },
  validate(addressProofAnalyzeSchema),
  asyncHandler(async (req, res) => {
    const customer = await prisma.customer.findUnique({
      where: { id: req.body.customerId },
      select: { id: true, name: true },
    });
    if (!customer) throw new AppError(404, "NOT_FOUND", "Cliente não encontrado.");
    decodeAddressProofUpload(req.body);
    const analysis = await analyzeAddressProof({
      mimeType: req.body.mimeType,
      dataBase64: req.body.dataBase64,
      customerName: customer.name,
      startDate: req.body.startDate,
      informedIssuedAt: req.body.issuedAt || null,
    });
    res.json({
      ...analysis,
      customerName: customer.name,
      canOverride: req.employee?.role === "ADMIN",
    });
  }),
);

export default router;
