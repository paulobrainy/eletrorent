import { Router } from "express";
import { motorcycleSchema } from "@eletrorent/shared";
import { requireAuth } from "../lib/auth";
import { AppError, emptyToNull } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { prisma } from "../lib/prisma";

const router = Router();
router.use(requireAuth);

function clean(body: {
  code: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  plate?: string;
  chassis?: string;
  assetValueCents: number;
  maxWeightKg: number;
  status?: "AVAILABLE" | "MAINTENANCE" | "INACTIVE";
  notes?: string;
}) {
  return {
    code: body.code.toUpperCase(),
    brand: body.brand,
    model: body.model,
    year: body.year,
    color: body.color,
    plate: emptyToNull(body.plate)?.toUpperCase() ?? null,
    chassis: emptyToNull(body.chassis)?.toUpperCase() ?? null,
    assetValueCents: body.assetValueCents,
    maxWeightKg: body.maxWeightKg,
    notes: emptyToNull(body.notes),
    status: body.status,
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const q = String(req.query.q ?? "").trim();
    const status = String(req.query.status ?? "").trim();
    const allowed = ["AVAILABLE", "RESERVED", "RENTED", "MAINTENANCE", "INACTIVE"];
    const items = await prisma.motorcycle.findMany({
      where: {
        ...(status && allowed.includes(status) ? { status: status as "AVAILABLE" } : {}),
        ...(q
          ? {
              OR: [
                { code: { contains: q, mode: "insensitive" } },
                { brand: { contains: q, mode: "insensitive" } },
                { model: { contains: q, mode: "insensitive" } },
                { plate: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { code: "asc" },
      take: 100,
    });
    const total = await prisma.motorcycle.count();
    res.json({ items, total, shown: items.length });
  }),
);

router.post(
  "/",
  validate(motorcycleSchema),
  asyncHandler(async (req, res) => {
    const data = clean(req.body);
    const motorcycle = await prisma.motorcycle.create({
      data: { ...data, dailyRateCents: 0, status: data.status ?? "AVAILABLE" },
    });
    await prisma.auditLog.create({
      data: {
        employeeId: req.employee!.id,
        action: "motorcycle.created",
        entity: "Motorcycle",
        entityId: motorcycle.id,
      },
    });
    res.status(201).json(motorcycle);
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const motorcycle = await prisma.motorcycle.findUnique({ where: { id: req.params.id } });
    if (!motorcycle) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
    const contracts = await prisma.contract.count({
      where: { OR: [{ motorcycleId: motorcycle.id }, { items: { some: { motorcycleId: motorcycle.id } } }] },
    });
    res.json({ ...motorcycle, contracts });
  }),
);

router.patch(
  "/:id",
  validate(motorcycleSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.motorcycle.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
    const data = clean(req.body);
    if ((existing.status === "RESERVED" || existing.status === "RENTED") && data.status) {
      throw new AppError(
        409,
        "IN_USE",
        "Não é possível alterar o status enquanto houver contrato em aberto.",
      );
    }
    const motorcycle = await prisma.motorcycle.update({
      where: { id: existing.id },
      data: {
        ...data,
        status: existing.status === "RESERVED" || existing.status === "RENTED" ? existing.status : data.status ?? existing.status,
      },
    });
    await prisma.auditLog.create({
      data: {
        employeeId: req.employee!.id,
        action: "motorcycle.updated",
        entity: "Motorcycle",
        entityId: motorcycle.id,
      },
    });
    res.json(motorcycle);
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const contracts = await prisma.contract.count({
      where: { OR: [{ motorcycleId: req.params.id }, { items: { some: { motorcycleId: req.params.id } } }] },
    });
    if (contracts > 0) {
      throw new AppError(409, "IN_USE", "Motocicletas com contrato não podem ser excluídas.");
    }
    const existing = await prisma.motorcycle.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
    await prisma.motorcycle.delete({ where: { id: existing.id } });
    await prisma.auditLog.create({
      data: {
        employeeId: req.employee!.id,
        action: "motorcycle.deleted",
        entity: "Motorcycle",
        entityId: existing.id,
      },
    });
    res.json({ ok: true });
  }),
);

export default router;
