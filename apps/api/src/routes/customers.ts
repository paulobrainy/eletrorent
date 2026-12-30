import { Router } from "express";
import { customerSchema, onlyDigits } from "@eletrorent/shared";
import { requireAuth } from "../lib/auth";
import { AppError, emptyToNull, parseDate } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { presentCustomer } from "../lib/present";
import { prisma } from "../lib/prisma";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const q = String(req.query.q ?? "").trim();
    const digits = onlyDigits(q);
    const items = await prisma.customer.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { rg: { contains: q, mode: "insensitive" } },
              ...(digits ? [{ cpf: { contains: digits } }, { phone: { contains: digits } }] : []),
            ],
          }
        : undefined,
      orderBy: { name: "asc" },
      take: 100,
    });
    const total = await prisma.customer.count();
    res.json({ items: items.map(presentCustomer), total, shown: items.length });
  }),
);

router.post(
  "/",
  validate(customerSchema),
  asyncHandler(async (req, res) => {
    const customer = await prisma.customer.create({
      data: {
        name: req.body.name,
        cpf: onlyDigits(req.body.cpf),
        rg: emptyToNull(req.body.rg),
        birthDate: req.body.birthDate ? parseDate(req.body.birthDate) : null,
        phone: onlyDigits(req.body.phone),
        email: emptyToNull(req.body.email)?.toLowerCase() ?? null,
        cnh: emptyToNull(req.body.cnh),
        cnhExpiry: req.body.cnhExpiry ? parseDate(req.body.cnhExpiry) : null,
        address: emptyToNull(req.body.address),
        streetNumber: emptyToNull(req.body.streetNumber),
        complement: emptyToNull(req.body.complement),
        district: emptyToNull(req.body.district),
        zipCode: emptyToNull(onlyDigits(req.body.zipCode ?? "")),
      },
    });
    await prisma.auditLog.create({
      data: {
        employeeId: req.employee!.id,
        action: "customer.created",
        entity: "Customer",
        entityId: customer.id,
      },
    });
    res.status(201).json(presentCustomer(customer));
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const customer = await prisma.customer.findUnique({ where: { id: req.params.id } });
    if (!customer) throw new AppError(404, "NOT_FOUND", "Cliente não encontrado.");
    const contracts = await prisma.contract.count({ where: { customerId: customer.id } });
    res.json({ ...presentCustomer(customer), contracts });
  }),
);

router.patch(
  "/:id",
  validate(customerSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.customer.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Cliente não encontrado.");
    const customer = await prisma.customer.update({
      where: { id: existing.id },
      data: {
        name: req.body.name,
        cpf: onlyDigits(req.body.cpf),
        rg: emptyToNull(req.body.rg),
        birthDate: req.body.birthDate ? parseDate(req.body.birthDate) : null,
        phone: onlyDigits(req.body.phone),
        email: emptyToNull(req.body.email)?.toLowerCase() ?? null,
        cnh: emptyToNull(req.body.cnh),
        cnhExpiry: req.body.cnhExpiry ? parseDate(req.body.cnhExpiry) : null,
        address: emptyToNull(req.body.address),
        streetNumber: emptyToNull(req.body.streetNumber),
        complement: emptyToNull(req.body.complement),
        district: emptyToNull(req.body.district),
        zipCode: emptyToNull(onlyDigits(req.body.zipCode ?? "")),
      },
    });
    await prisma.auditLog.create({
      data: {
        employeeId: req.employee!.id,
        action: "customer.updated",
        entity: "Customer",
        entityId: customer.id,
      },
    });
    res.json(presentCustomer(customer));
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const contracts = await prisma.contract.count({ where: { customerId: req.params.id } });
    if (contracts > 0) {
      throw new AppError(409, "IN_USE", "Clientes com contrato não podem ser excluídos.");
    }
    const existing = await prisma.customer.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Cliente não encontrado.");
    await prisma.customer.delete({ where: { id: existing.id } });
    await prisma.auditLog.create({
      data: {
        employeeId: req.employee!.id,
        action: "customer.deleted",
        entity: "Customer",
        entityId: existing.id,
      },
    });
    res.json({ ok: true });
  }),
);

export default router;
