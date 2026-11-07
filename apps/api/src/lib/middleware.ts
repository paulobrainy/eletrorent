import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodType } from "zod";
import { Prisma } from "@prisma/client";
import { AppError } from "./http";

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(new AppError(422, "VALIDATION", "Verifique os campos.", fieldErrors(parsed.error)));
      return;
    }
    req.body = parsed.data;
    next();
  };
}

function fieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.status).json({
      error: { code: err.code, message: err.message, fields: err.fields },
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(" ") : String(err.meta?.target ?? "");
    let message = "Já existe um registro com estes dados.";
    if (target.includes("cpf")) message = "Já existe um cliente com este CPF.";
    if (target.includes("email")) message = "Já existe um funcionário com este e-mail.";
    if (target.includes("code")) message = "Já existe uma motocicleta com este código.";
    if (target.includes("plate")) message = "Já existe uma motocicleta com esta placa.";
    if (target.includes("chassis")) message = "Já existe uma motocicleta com este chassi.";
    if (target.includes("contractId")) message = "Este contrato já foi assinado.";
    res.status(409).json({ error: { code: "CONFLICT", message } });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ error: { code: "BAD_JSON", message: "Não foi possível ler a requisição." } });
    return;
  }

  console.error(err);
  res.status(500).json({ error: { code: "INTERNAL", message: "Erro interno. Tente novamente." } });
}
