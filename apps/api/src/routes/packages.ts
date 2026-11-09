import { Router } from "express";
import { rentalPackageSchema } from "@eletrorent/shared";
import { requireAuth } from "../lib/auth";
import { AppError } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { prisma } from "../lib/prisma";

const router = Router();
router.use(requireAuth);

function present(item: { id: string; name: string; kind: "HOURS" | "DAILY"; hours: number; dayBracket: number | null; priceCents: number; extraHourCents: number | null }) {
  return {
    id: item.id,
    name: item.name,
    kind: item.kind,
    hours: item.hours,
    dayBracket: item.dayBracket,
    priceCents: item.priceCents,
    extraHourCents: item.extraHourCents,
  };
}

async function assertUniqueBracket(kind: "HOURS" | "DAILY", dayBracket: number | null, exceptId?: string) {
  if (kind !== "DAILY" || dayBracket == null) return;
  const existing = await prisma.rentalPackage.findFirst({
    where: { kind: "DAILY", dayBracket, ...(exceptId ? { id: { not: exceptId } } : {}) },
  });
  if (existing) {
    throw new AppError(409, "CONFLICT", "Já existe um pacote para esta faixa de diárias.");
  }
}

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const items = await prisma.rentalPackage.findMany({ orderBy: { name: "asc" }, take: 100 });
    res.json({ items: items.map(present), total: items.length, shown: items.length });
  }),
);

router.post(
  "/",
  validate(rentalPackageSchema),
  asyncHandler(async (req, res) => {
    const kind = req.body.kind as "HOURS" | "DAILY";
    const dayBracket = kind === "DAILY" ? req.body.dayBracket : null;
    await assertUniqueBracket(kind, dayBracket);
    const item = await prisma.rentalPackage.create({
      data: {
        name: req.body.name,
        kind,
        hours: kind === "HOURS" ? req.body.hours : 0,
        dayBracket,
        priceCents: req.body.priceCents,
        extraHourCents: req.body.extraHourCents,
      },
    });
    await prisma.auditLog.create({
      data: { employeeId: req.employee!.id, action: "package.created", entity: "RentalPackage", entityId: item.id },
    });
    res.status(201).json(present(item));
  }),
);

router.patch(
  "/:id",
  validate(rentalPackageSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.rentalPackage.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Pacote não encontrado.");
    const kind = req.body.kind as "HOURS" | "DAILY";
    const dayBracket = kind === "DAILY" ? req.body.dayBracket : null;
    await assertUniqueBracket(kind, dayBracket, existing.id);
    const item = await prisma.rentalPackage.update({
      where: { id: existing.id },
      data: {
        name: req.body.name,
        kind,
        hours: kind === "HOURS" ? req.body.hours : 0,
        dayBracket,
        priceCents: req.body.priceCents,
        extraHourCents: req.body.extraHourCents,
      },
    });
    await prisma.auditLog.create({
      data: { employeeId: req.employee!.id, action: "package.updated", entity: "RentalPackage", entityId: item.id },
    });
    res.json(present(item));
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const existing = await prisma.rentalPackage.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Pacote não encontrado.");
    await prisma.rentalPackage.delete({ where: { id: existing.id } });
    await prisma.auditLog.create({
      data: { employeeId: req.employee!.id, action: "package.deleted", entity: "RentalPackage", entityId: existing.id },
    });
    res.json({ ok: true });
  }),
);

export default router;
