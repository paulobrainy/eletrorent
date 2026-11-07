import { Router } from "express";
import bcrypt from "bcryptjs";
import { employeeSchema, employeeUpdateSchema } from "@veltroni/shared";
import { requireAdmin, requireAuth } from "../lib/auth";
import { AppError } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { prisma } from "../lib/prisma";

const router = Router();
router.use(requireAuth, requireAdmin);

function present(employee: { id: string; name: string; email: string; role: "ADMIN" | "ATTENDANT"; active: boolean; createdAt: Date }) {
  return {
    id: employee.id,
    name: employee.name,
    email: employee.email,
    role: employee.role,
    active: employee.active,
    createdAt: employee.createdAt.toISOString(),
  };
}

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const items = await prisma.employee.findMany({ orderBy: { name: "asc" } });
    res.json({ items: items.map(present) });
  }),
);

router.post(
  "/",
  validate(employeeSchema),
  asyncHandler(async (req, res) => {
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
        employeeId: req.employee!.id,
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
    const existing = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Funcionário não encontrado.");

    const willBeActiveAdmin = req.body.active && req.body.role === "ADMIN";
    if (existing.role === "ADMIN" && existing.active && !willBeActiveAdmin) {
      const others = await prisma.employee.count({
        where: { role: "ADMIN", active: true, id: { not: existing.id } },
      });
      if (others === 0) {
        throw new AppError(409, "LAST_ADMIN", "A loja precisa manter ao menos um administrador ativo.");
      }
    }

    const password = typeof req.body.password === "string" ? req.body.password : "";
    const employee = await prisma.employee.update({
      where: { id: existing.id },
      data: {
        name: req.body.name,
        role: req.body.role,
        active: req.body.active,
        ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}),
      },
    });
    await prisma.auditLog.create({
      data: {
        employeeId: req.employee!.id,
        action: "employee.updated",
        entity: "Employee",
        entityId: employee.id,
      },
    });
    res.json(present(employee));
  }),
);

export default router;
