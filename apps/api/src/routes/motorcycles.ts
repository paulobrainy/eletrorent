import { Prisma } from "@prisma/client";
import { Router } from "express";
import { motorcycleSchema } from "@eletrorent/shared";
import type { NextFunction, Request, Response } from "express";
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

const uniqueLabels = {
  code: "Já existe uma motocicleta com este código.",
  plate: "Já existe uma motocicleta com esta placa.",
  chassis: "Já existe uma motocicleta com este chassi.",
};

function duplicateError(field: keyof typeof uniqueLabels) {
  const message = uniqueLabels[field];
  return new AppError(409, "CONFLICT", message, { [field]: message });
}

function blockedDelete(message: string) {
  return new AppError(409, "IN_USE", message);
}

const genericBlocked =
  "Não é possível excluir esta motocicleta porque ela está em uso ou possui contratos vinculados. Após encerrar o contrato, marque-a como Inativa pela edição.";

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
    const inUse = existing.status === "RESERVED" || existing.status === "RENTED";
    if (inUse && data.status) {
      throw new AppError(
        409,
        "IN_USE",
        "Não é possível alterar o status enquanto houver contrato em aberto.",
      );
    }

    const duplicates = await prisma.motorcycle.findMany({
      where: {
        id: { not: existing.id },
        OR: [
          { code: data.code },
          ...(data.plate ? [{ plate: data.plate }] : []),
          ...(data.chassis ? [{ chassis: data.chassis }] : []),
        ],
      },
      select: { code: true, plate: true, chassis: true },
    });
    for (const field of ["code", "plate", "chassis"] as const) {
      if (data[field] && duplicates.some((item) => item[field] === data[field])) {
        throw duplicateError(field);
      }
    }

    let motorcycle;
    try {
      motorcycle = await prisma.motorcycle.update({
        where: { id: existing.id, status: existing.status },
        data: {
          ...data,
          status: inUse ? existing.status : data.status ?? existing.status,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
          const target = Array.isArray(err.meta?.target) ? err.meta.target.join(" ") : String(err.meta?.target ?? "");
          for (const field of ["code", "plate", "chassis"] as const) {
            if (target.includes(field)) throw duplicateError(field);
          }
        }
        if (err.code === "P2025") {
          const current = await prisma.motorcycle.findUnique({ where: { id: existing.id } });
          if (!current) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
          throw new AppError(409, "CONFLICT", "O status da motocicleta mudou. Recarregue a página e tente novamente.");
        }
      }
      throw err;
    }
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

// Excluir moto: administrador e gerente.
function requireAdminOrManager(req: Request, _res: Response, next: NextFunction) {
  const role = req.employee?.role;
  if (role !== "ADMIN" && role !== "GERENTE") {
    next(new AppError(403, "FORBIDDEN", "Apenas administrador ou gerente pode excluir motos."));
    return;
  }
  next();
}

router.delete(
  "/:id",
  requireAdminOrManager,
  asyncHandler(async (req, res) => {
    try {
      await prisma.$transaction(async (tx) => {
        const existing = await tx.motorcycle.findUnique({ where: { id: req.params.id } });
        if (!existing) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
        if (existing.status === "RENTED" || existing.status === "RESERVED") {
          const state = existing.status === "RENTED" ? "locada" : "reservada";
          throw blockedDelete(
            "Não é possível excluir esta motocicleta porque ela está " + state + ". Após encerrar o contrato, marque-a como Inativa pela edição.",
          );
        }
        const contracts = await tx.contract.count({ where: { motorcycleId: existing.id } });
        const items = await tx.contractItem.count({ where: { motorcycleId: existing.id } });
        if (contracts > 0 || items > 0) {
          throw blockedDelete(
            "Não é possível excluir esta motocicleta porque ela possui contratos vinculados. Marque-a como Inativa pela edição.",
          );
        }
        const deleted = await tx.motorcycle.deleteMany({
          where: {
            id: existing.id,
            status: { notIn: ["RENTED", "RESERVED"] },
            contracts: { none: {} },
            contractItems: { none: {} },
          },
        });
        if (deleted.count === 0) {
          const current = await tx.motorcycle.findUnique({ where: { id: existing.id } });
          if (!current) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
          throw blockedDelete(genericBlocked);
        }
        await tx.auditLog.create({
          data: {
            employeeId: req.employee!.id,
            action: "motorcycle.deleted",
            entity: "Motorcycle",
            entityId: existing.id,
          },
        });
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && ["P2003", "P2014", "P2034"].includes(err.code)) {
        throw blockedDelete(genericBlocked);
      }
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
        throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
      }
      throw err;
    }
    res.json({ ok: true });
  }),
);

export default router;
