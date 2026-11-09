import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { loginSchema } from "@eletrorent/shared";
import { COOKIE_NAME, env } from "../env";
import { requireAuth, signToken } from "../lib/auth";
import { AppError } from "../lib/http";
import { asyncHandler, validate } from "../lib/middleware";
import { prisma } from "../lib/prisma";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMIT", message: "Muitas tentativas. Aguarde alguns minutos." } },
});

function sessionCookie() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: env.COOKIE_SECURE,
    maxAge: 12 * 60 * 60 * 1000,
    path: "/",
  };
}

router.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const email = String(req.body.email).toLowerCase();
    const employee = await prisma.employee.findUnique({ where: { email } });
    const valid = employee ? await bcrypt.compare(req.body.password, employee.passwordHash) : false;
    if (!employee || !valid) {
      throw new AppError(401, "INVALID_CREDENTIALS", "E-mail ou senha inválidos.");
    }
    if (!employee.active) {
      throw new AppError(403, "INACTIVE", "Acesso desativado. Fale com um administrador.");
    }
    const token = signToken({
      id: employee.id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
    });
    res.cookie(COOKIE_NAME, token, sessionCookie());
    await prisma.auditLog.create({
      data: { employeeId: employee.id, action: "auth.login", entity: "Employee", entityId: employee.id },
    });
    res.json({ id: employee.id, name: employee.name, email: employee.email, role: employee.role });
  }),
);

router.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, { path: "/", sameSite: "lax", secure: env.COOKIE_SECURE, httpOnly: true });
  res.json({ ok: true });
});

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(req.employee);
  }),
);

export default router;
