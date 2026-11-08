import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { COOKIE_NAME, env } from "../env";
import { AppError } from "../lib/http";
import { asyncHandler } from "../lib/middleware";
import { prisma } from "../lib/prisma";

export type AuthEmployee = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "GERENTE" | "ATTENDANT";
};

declare global {
  namespace Express {
    interface Request {
      employee?: AuthEmployee;
    }
  }
}

export function signToken(employee: AuthEmployee): string {
  return jwt.sign(
    { role: employee.role, name: employee.name, email: employee.email },
    env.JWT_SECRET,
    { subject: employee.id, expiresIn: "12h" },
  );
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || typeof token !== "string") {
    throw new AppError(401, "UNAUTHENTICATED", "Faça login para continuar.");
  }

  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
  } catch {
    throw new AppError(401, "UNAUTHENTICATED", "Sua sessão expirou. Entre novamente.");
  }

  if (!payload.sub) throw new AppError(401, "UNAUTHENTICATED", "Sua sessão expirou. Entre novamente.");

  const employee = await prisma.employee.findUnique({ where: { id: payload.sub } });
  if (!employee || !employee.active) {
    throw new AppError(401, "UNAUTHENTICATED", "Sua sessão expirou. Entre novamente.");
  }

  req.employee = {
    id: employee.id,
    name: employee.name,
    email: employee.email,
    role: employee.role,
  };
  next();
});

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.employee?.role !== "ADMIN") {
    next(new AppError(403, "FORBIDDEN", "Apenas um administrador pode fazer isso."));
    return;
  }
  next();
}
