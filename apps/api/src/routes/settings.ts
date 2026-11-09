import { Router } from "express";
import { storeProfileSchema } from "@eletrorent/shared";
import { whatsappConfigured } from "../env";
import { requireAdmin, requireAuth } from "../lib/auth";
import { asyncHandler, validate } from "../lib/middleware";
import { prisma } from "../lib/prisma";
import { getStoreProfile, profileIsComplete, saveStoreProfile } from "../services/store";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const profile = await getStoreProfile();
    res.json({
      profile,
      profileReady: profileIsComplete(profile),
      whatsappConfigured: whatsappConfigured(),
    });
  }),
);

router.put(
  "/",
  requireAdmin,
  validate(storeProfileSchema),
  asyncHandler(async (req, res) => {
    const profile = await saveStoreProfile(req.body);
    await prisma.auditLog.create({
      data: {
        employeeId: req.employee!.id,
        action: "store.updated",
        entity: "StoreProfile",
        entityId: profile.id,
      },
    });
    res.json({
      profile,
      profileReady: true,
      whatsappConfigured: whatsappConfigured(),
    });
  }),
);

export default router;
