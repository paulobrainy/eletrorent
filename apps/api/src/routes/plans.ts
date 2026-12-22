import { Router } from "express";
import { rentalPlanSchema } from "@eletrorent/shared";
import { requireAuth } from "../lib/auth";
import { AppError, emptyToNull } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { prisma } from "../lib/prisma";
import { ensureDefaultRentalPlans, presentRentalPlan, uniquePlanSlug } from "../services/plans";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    await ensureDefaultRentalPlans();
    const onlyActive = String(req.query.active ?? "").trim() === "1";
    const items = await prisma.rentalPlan.findMany({
      where: onlyActive ? { active: true } : undefined,
      include: { _count: { select: { contracts: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: 100,
    });
    res.json({
      items: items.map(presentRentalPlan),
      total: items.length,
      shown: items.length,
    });
  }),
);

router.post(
  "/",
  validate(rentalPlanSchema),
  asyncHandler(async (req, res) => {
    await ensureDefaultRentalPlans();
    const slug = await uniquePlanSlug(req.body.slug?.trim() || req.body.name);
    const created = await prisma.rentalPlan.create({
      data: {
        slug,
        name: req.body.name,
        billingCycle: req.body.billingCycle,
        priceCents: req.body.priceCents,
        includedKm: req.body.includedKm,
        extraKmCents: req.body.extraKmCents,
        depositCents: req.body.depositCents,
        batteriesCount: req.body.batteriesCount,
        minMonths: req.body.minMonths,
        earlyTerminationFeePct: req.body.earlyTerminationFeePct,
        includedItems: req.body.includedItems ?? "",
        notes: emptyToNull(req.body.notes),
        active: req.body.active ?? true,
        sortOrder: req.body.sortOrder ?? 0,
      },
      include: { _count: { select: { contracts: true } } },
    });
    await prisma.auditLog.create({
      data: { employeeId: req.employee!.id, action: "plan.created", entity: "RentalPlan", entityId: created.id },
    });
    res.status(201).json(presentRentalPlan(created));
  }),
);

router.patch(
  "/:id",
  validate(rentalPlanSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.rentalPlan.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Plano não encontrado.");
    const slug = req.body.slug?.trim()
      ? await uniquePlanSlug(req.body.slug.trim(), existing.id)
      : existing.slug;
    const updated = await prisma.rentalPlan.update({
      where: { id: existing.id },
      data: {
        slug,
        name: req.body.name,
        billingCycle: req.body.billingCycle,
        priceCents: req.body.priceCents,
        includedKm: req.body.includedKm,
        extraKmCents: req.body.extraKmCents,
        depositCents: req.body.depositCents,
        batteriesCount: req.body.batteriesCount,
        minMonths: req.body.minMonths,
        earlyTerminationFeePct: req.body.earlyTerminationFeePct,
        includedItems: req.body.includedItems ?? "",
        notes: emptyToNull(req.body.notes),
        active: req.body.active ?? existing.active,
        sortOrder: req.body.sortOrder ?? existing.sortOrder,
      },
      include: { _count: { select: { contracts: true } } },
    });
    await prisma.auditLog.create({
      data: { employeeId: req.employee!.id, action: "plan.updated", entity: "RentalPlan", entityId: updated.id },
    });
    res.json(presentRentalPlan(updated));
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const existing = await prisma.rentalPlan.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { contracts: true } } },
    });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Plano não encontrado.");

    if (existing._count.contracts > 0) {
      await prisma.rentalPlan.update({
        where: { id: existing.id },
        data: { active: false },
      });
      await prisma.auditLog.create({
        data: { employeeId: req.employee!.id, action: "plan.deactivated", entity: "RentalPlan", entityId: existing.id },
      });
      res.json({ ok: true, deactivated: true });
      return;
    }

    await prisma.rentalPlan.delete({ where: { id: existing.id } });
    await prisma.auditLog.create({
      data: { employeeId: req.employee!.id, action: "plan.deleted", entity: "RentalPlan", entityId: existing.id },
    });
    res.json({ ok: true, deactivated: false });
  }),
);

export default router;
