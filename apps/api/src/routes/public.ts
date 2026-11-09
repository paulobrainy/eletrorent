import { Router } from "express";
import rateLimit from "express-rate-limit";
import { signatureSchema } from "@eletrorent/shared";
import { AppError } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { presentPublicContract } from "../lib/present";
import { prisma } from "../lib/prisma";
import { contractInclude, expireUnsignedContracts, signContract } from "../services/contracts";

const router = Router();

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMIT", message: "Muitas tentativas. Aguarde alguns minutos." } },
});

router.use(publicLimiter);

router.get(
  "/contracts/:token",
  asyncHandler(async (req, res) => {
    await expireUnsignedContracts();
    const contract = await prisma.contract.findUnique({
      where: { publicToken: req.params.token },
      include: contractInclude,
    });
    if (!contract || !contract.termsSnapshot) {
      throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    }
    res.json(presentPublicContract(contract));
  }),
);

router.post(
  "/contracts/:token/sign",
  validate(signatureSchema),
  asyncHandler(async (req, res) => {
    const contract = await signContract(req.params.token, req.body, {
      ip: req.ip || "",
      userAgent: req.get("user-agent") || "",
    });
    res.json(presentPublicContract(contract));
  }),
);

export default router;
