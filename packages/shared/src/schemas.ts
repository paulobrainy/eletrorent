import { z } from "zod";
import { isValidCnpj, isValidCpf } from "./documents";
import { isValidPhone } from "./phone";
import { rentalDays } from "./text";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const loginSchema = z.object({
  email: z.string().trim().email("E-mail inválido").max(160),
  password: z.string().min(1, "Informe a senha").max(72),
});

export const passwordSchema = z
  .string()
  .min(8, "A senha precisa ter ao menos 8 caracteres")
  .max(72)
  .regex(/[A-Za-z]/, "A senha precisa ter ao menos uma letra")
  .regex(/[0-9]/, "A senha precisa ter ao menos um número");

export const employeeSchema = z.object({
  name: z.string().trim().min(3, "Informe o nome").max(120),
  email: z.string().trim().email("E-mail inválido").max(160),
  password: passwordSchema,
  role: z.enum(["ADMIN", "ATTENDANT"]),
});

export const employeeUpdateSchema = z.object({
  name: z.string().trim().min(3).max(120),
  role: z.enum(["ADMIN", "ATTENDANT"]),
  active: z.boolean(),
  password: passwordSchema.optional().or(z.literal("")),
});

export const customerSchema = z.object({
  name: z.string().trim().min(3, "Informe o nome").max(120),
  cpf: z.string().trim().refine(isValidCpf, "CPF inválido"),
  phone: z.string().trim().refine(isValidPhone, "Telefone inválido"),
  email: z.string().trim().email("E-mail inválido").max(160).optional().or(z.literal("")),
  cnh: optionalText(20),
  cnhExpiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida").optional().or(z.literal("")),
  address: optionalText(240),
});

const currentYear = new Date().getFullYear();

export const motorcycleSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Informe o código")
    .max(20)
    .regex(/^[A-Za-z0-9-]+$/, "Use letras, números ou hífen"),
  brand: z.string().trim().min(2).max(60),
  model: z.string().trim().min(1).max(80),
  year: z.number().int().min(2010).max(currentYear + 1),
  color: z.string().trim().min(2).max(40),
  plate: optionalText(8),
  chassis: optionalText(30),
  dailyRateCents: z.number().int().positive("Informe a diária").max(100_000_00),
  assetValueCents: z.number().int().positive("Informe o valor pago").max(10_000_000_00),
  status: z.enum(["AVAILABLE", "MAINTENANCE", "INACTIVE"]).optional(),
  notes: optionalText(1000),
});

export const contractSchema = z
  .object({
    customerId: z.string().min(1, "Selecione o cliente"),
    motorcycleId: z.string().min(1, "Selecione a motocicleta"),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
    expectedEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
    dailyRateCents: z.number().int().positive("Informe a diária").max(100_000_00),
    depositCents: z.number().int().min(0).max(100_000_00),
    notes: optionalText(1000),
  })
  .superRefine((value, ctx) => {
    try {
      rentalDays(value.startDate, value.expectedEndDate);
    } catch (error) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expectedEndDate"],
        message: error instanceof Error ? error.message : "Período inválido",
      });
    }
  });

export const storeProfileSchema = z.object({
  legalName: z.string().trim().min(3, "Informe a razão social").max(160),
  tradeName: z.string().trim().min(2, "Informe o nome fantasia").max(80),
  cnpj: z.string().trim().refine(isValidCnpj, "CNPJ inválido"),
  address: z.string().trim().min(5, "Informe o endereço").max(200),
  city: z.string().trim().min(2, "Informe a cidade").max(80),
  phone: z.string().trim().refine(isValidPhone, "Telefone inválido"),
});

export const signatureSchema = z.object({
  signerName: z.string().trim().min(3).max(120),
  signerCpf: z.string().trim().refine(isValidCpf, "CPF inválido"),
  accepted: z.literal(true, { errorMap: () => ({ message: "É preciso aceitar o contrato" }) }),
  signaturePng: z
    .string()
    .regex(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/, "Assinatura inválida")
    .refine((value) => value.length > 100 && value.length < 700_000, "Desenhe a assinatura no campo"),
});

export const cancelSchema = z.object({
  reason: z.string().trim().min(3, "Informe o motivo").max(300),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type EmployeeInput = z.infer<typeof employeeSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type MotorcycleInput = z.infer<typeof motorcycleSchema>;
export type ContractInput = z.infer<typeof contractSchema>;
export type StoreProfileInput = z.infer<typeof storeProfileSchema>;
export type SignatureInput = z.infer<typeof signatureSchema>;
