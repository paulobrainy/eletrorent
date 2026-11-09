import { Router } from "express";
import bcrypt from "bcryptjs";
import type { Role } from "@eletrorent/shared";
import { employeeSchema, employeeUpdateSchema } from "@eletrorent/shared";
import { requireAuth } from "../lib/auth";
import { AppError } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { prisma } from "../lib/prisma";

const router = Router();
router.use(requireAuth);

const managerRoles: Role[] = ["GERENTE", "ATTENDANT"];

function present(employee: { id: string; name: string; email: string; role: Role; active: boolean; createdAt: Date }) {
  return {
    id: employee.id,
    name: employee.name,
    email: employee.email,
    role: employee.role,
    active: employee.active,
    createdAt: employee.createdAt.toISOString(),
  };
}

function canManage(role: Role) {
  return role === "ADMIN" || role === "GERENTE";
}

function assertCanManage(role: Role) {
  if (!canManage(role)) {
    throw new AppError(403, "FORBIDDEN", "Apenas administrador ou gerente pode fazer isso.");
  }
}

function hiddenFrom(actorRole: Role, targetRole: Role) {
  return actorRole === "GERENTE" && targetRole === "ADMIN";
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const actor = req.employee!;
    const items = await prisma.employee.findMany({
      where:
        actor.role === "ADMIN"
          ? undefined
          : actor.role === "GERENTE"
            ? { role: { in: managerRoles } }
            : { id: actor.id },
      orderBy: { name: "asc" },
    });
    res.json({ items: items.map(present) });
  }),
);

router.post(
  "/",
  validate(employeeSchema),
  asyncHandler(async (req, res) => {
    const actor = req.employee!;
    assertCanManage(actor.role);
    if (actor.role === "GERENTE" && req.body.role === "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "Um gerente não pode criar um administrador.");
    }
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const employee = await prisma.employee.create({
      data: {
        name: req.body.name,
        email: String(req.body.email).toLowerCase(),
        passwordHash,
        role: req.body.role,
      },
    });
    await prisma.auditLog.create({
      data: {
        employeeId: actor.id,
        action: "employee.created",
        entity: "Employee",
        entityId: employee.id,
      },
    });
    res.status(201).json(present(employee));
  }),
);

router.patch(
  "/:id",
  validate(employeeUpdateSchema),
  asyncHandler(async (req, res) => {
    const actor = req.employee!;
    const existing = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!existing || hiddenFrom(actor.role, existing.role)) {
      throw new AppError(404, "NOT_FOUND", "Funcionário não encontrado.");
    }
    if (actor.role === "ATTENDANT" && existing.id !== actor.id) {
      throw new AppError(404, "NOT_FOUND", "Funcionário não encontrado.");
    }

    const nextRole: Role = actor.role === "ATTENDANT" ? existing.role : req.body.role;
    const nextActive = actor.role === "ATTENDANT" ? existing.active : req.body.active;
    if (actor.role === "GERENTE" && nextRole === "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "Um gerente não pode definir um administrador.");
    }
    if (actor.role === "ATTENDANT" && (req.body.role !== existing.role || req.body.active !== existing.active)) {
      throw new AppError(403, "FORBIDDEN", "Um atendente não altera papel nem situação do acesso.");
    }

    const willBeActiveAdmin = nextActive && nextRole === "ADMIN";
    if (existing.role === "ADMIN" && existing.active && !willBeActiveAdmin) {
      const others = await prisma.employee.count({
        where: { role: "ADMIN", active: true, id: { not: existing.id } },
      });
      if (others === 0) {
        throw new AppError(409, "LAST_ADMIN", "A loja precisa manter ao menos um administrador ativo.");
      }
    }

    const password = typeof req.body.password === "string" ? req.body.password : "";
    const currentPassword = typeof req.body.currentPassword === "string" ? req.body.currentPassword : "";
    if (password) {
      const matches = await bcrypt.compare(currentPassword, existing.passwordHash);
      if (!matches) {
        throw new AppError(422, "VALIDATION", "A senha atual não confere.", {
          currentPassword: "A senha atual não confere.",
        });
      }
    }
    const employee = await prisma.employee.update({
      where: { id: existing.id },
      data: {
        name: req.body.name,
        role: nextRole,
        active: nextActive,
        ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}),
      },
    });
    await prisma.auditLog.create({
      data: {
        employeeId: actor.id,
        action: "employee.updated",
        entity: "Employee",
        entityId: employee.id,
      },
    });
    res.json(present(employee));
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const actor = req.employee!;
    assertCanManage(actor.role);
    const existing = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!existing || hiddenFrom(actor.role, existing.role)) {
      throw new AppError(404, "NOT_FOUND", "Funcionário não encontrado.");
    }
    if (existing.id === actor.id) {
      throw new AppError(409, "SELF", "Você não pode excluir o próprio acesso.");
    }
    if (existing.role === "ADMIN" && existing.active) {
      const others = await prisma.employee.count({
        where: { role: "ADMIN", active: true, id: { not: existing.id } },
      });
      if (others === 0) {
        throw new AppError(409, "LAST_ADMIN", "A loja precisa manter ao menos um administrador ativo.");
      }
    }
    const contracts = await prisma.contract.count({ where: { createdById: existing.id } });
    if (contracts > 0) {
      throw new AppError(409, "IN_USE", "Esta pessoa abriu contratos e permanece no histórico. Desative o acesso.");
    }
    await prisma.$transaction([
      prisma.auditLog.updateMany({ where: { employeeId: existing.id }, data: { employeeId: null } }),
      prisma.employee.delete({ where: { id: existing.id } }),
    ]);
    await prisma.auditLog.create({
      data: {
        employeeId: actor.id,
        action: "employee.deleted",
        entity: "Employee",
        entityId: existing.id,
      },
    });
    res.json({ ok: true });
  }),
);

export default router;
