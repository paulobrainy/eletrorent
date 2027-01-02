import { ADDRESS_PROOF_OVERRIDE_MIN_REASON } from "./addressProof";
import { z } from "zod";
import { isValidCnpj, isValidCpf, onlyDigits } from "./documents";
import { isValidPhone } from "./phone";
import { meetsMinimumMonths, rentalDays } from "./text";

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
  role: z.enum(["ADMIN", "GERENTE", "ATTENDANT"]),
});

export const employeeUpdateSchema = z
  .object({
    name: z.string().trim().min(3).max(120),
    role: z.enum(["ADMIN", "GERENTE", "ATTENDANT"]),
    active: z.boolean(),
    currentPassword: z.string().max(72).optional().or(z.literal("")),
    password: z.string().max(72).optional().or(z.literal("")),
    passwordConfirmation: z.string().max(72).optional().or(z.literal("")),
  })
  .superRefine((value, ctx) => {
    const current = value.currentPassword ?? "";
    const next = value.password ?? "";
    const confirmation = value.passwordConfirmation ?? "";
    if (!current && !next && !confirmation) return;
    if (!current) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["currentPassword"], message: "Informe a senha atual" });
    }
    const parsed = passwordSchema.safeParse(next);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: parsed.error.issues[0]?.message ?? "Senha inválida",
      });
    }
    if (!confirmation) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["passwordConfirmation"], message: "Repita a nova senha" });
    } else if (next !== confirmation) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["passwordConfirmation"], message: "A confirmação não confere com a nova senha" });
    }
  });

export const customerSchema = z.object({
  name: z.string().trim().min(3, "Informe o nome").max(120),
  cpf: z.string().trim().refine(isValidCpf, "CPF inválido"),
  rg: optionalText(30),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida").optional().or(z.literal("")),
  phone: z.string().trim().refine(isValidPhone, "Telefone inválido"),
  email: z.string().trim().email("E-mail inválido").max(160).optional().or(z.literal("")),
  cnh: optionalText(20),
  cnhExpiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida").optional().or(z.literal("")),
  address: optionalText(240),
  streetNumber: optionalText(20),
  complement: optionalText(80),
  district: optionalText(80),
  zipCode: z
    .string()
    .trim()
    .refine((value) => onlyDigits(value).length === 0 || onlyDigits(value).length === 8, "CEP inválido"),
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
  assetValueCents: z.number().int().positive("Informe o valor pago").max(10_000_000_00),
  maxWeightKg: z.number().int().positive("Informe o peso").max(1000, "O peso máximo é 1000 kg"),
  status: z.enum(["AVAILABLE", "MAINTENANCE", "INACTIVE"]).optional(),
  notes: optionalText(1000),
});

const clockTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Hora inválida");

export const rentalPackageSchema = z
  .object({
    name: z.string().trim().min(2, "Informe o nome").max(80),
    kind: z.enum(["HOURS", "DAILY"]),
    hours: z.number().int().min(0).max(72),
    dayBracket: z.number().int().min(1).max(3).nullable().optional(),
    priceCents: z.number().int().positive("Informe o valor").max(100_000_00),
    extraHourCents: z.number().int().positive("Informe a hora adicional").max(100_000_00),
  })
  .superRefine((value, ctx) => {
    if (value.kind === "HOURS" && value.hours < 1) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["hours"], message: "Informe as horas" });
    }
    if (value.kind === "DAILY" && value.dayBracket !== 1 && value.dayBracket !== 2 && value.dayBracket !== 3) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["dayBracket"], message: "Selecione a faixa" });
    }
  });

export const rentalPlanSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do plano").max(80),
  slug: z.string().trim().max(80).optional().or(z.literal("")),
  billingCycle: z.enum(["WEEKLY", "MONTHLY"]).default("WEEKLY"),
  priceCents: z.number().int().positive("Informe o valor do plano").max(100_000_00),
  includedKm: z.number().int().min(0, "Franquia inválida").max(100_000),
  extraKmCents: z.number().int().min(0, "Valor inválido").max(100_000),
  depositCents: z.number().int().min(0, "Caução inválida").max(100_000_00),
  batteriesCount: z.number().int().min(1, "Mínimo 1 bateria").max(10).default(1),
  minMonths: z.number().int().min(1, "Mínimo 1 mês").max(36).default(3),
  earlyTerminationFeePct: z.number().int().min(0).max(100).default(20),
  includedItems: z.string().trim().max(500).default(""),
  notes: optionalText(1000),
  active: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const CONTRACT_DOCUMENT_MAX_BYTES = 5 * 1024 * 1024;
export const CONTRACT_DOCUMENT_ALLOWED_MIMES = ["application/pdf", "image/jpeg", "image/png"] as const;

export const contractDocumentUploadSchema = z.object({
  kind: z.enum(["ADDRESS_PROOF"]).default("ADDRESS_PROOF"),
  fileName: z.string().trim().min(1, "Informe o nome do arquivo").max(200),
  mimeType: z.enum(CONTRACT_DOCUMENT_ALLOWED_MIMES, {
    errorMap: () => ({ message: "Envie um arquivo PDF, JPG ou PNG" }),
  }),
  issuedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data de emissão do comprovante"),
  dataBase64: z.string().min(1, "Arquivo vazio"),
  overrideReason: z
    .string()
    .trim()
    .max(500, "Motivo muito longo")
    .optional()
    .or(z.literal("")),
});

export const identityDocumentUploadSchema = contractDocumentUploadSchema
  .pick({ fileName: true, mimeType: true, dataBase64: true })
  .extend({ kind: z.enum(["CPF", "RG"]) });

export type IdentityDocumentUploadInput = z.infer<typeof identityDocumentUploadSchema>;

export const contractSchema = z
  .object({
    contractType: z.enum(["STANDARD", "MONTHLY"]).default("STANDARD"),
    rentalPlanId: z.string().optional().or(z.literal("")),
    planDueDay: z.number().int().min(1, "Dia entre 1 e 31").max(31, "Dia entre 1 e 31").nullable().optional(),
    planMinMonths: z.number().int().min(1).max(36).optional(),
    customerId: z.string().min(1, "Selecione o cliente"),
    motorcycleIds: z.array(z.string().min(1)).min(1, "Selecione a motocicleta").max(10),
    billingMode: z.enum(["DAILY", "HOURS"]).default("DAILY"),
    packageId: z.string().optional().or(z.literal("")),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
    expectedEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
    startTime: clockTime.optional().or(z.literal("")),
    endTime: clockTime.optional().or(z.literal("")),
    dailyRateCents: z.number().int().positive("Informe o valor").max(100_000_00),
    depositCents: z.number().int().min(0).max(100_000_00),
    notes: optionalText(1000),
    addressProof: contractDocumentUploadSchema.optional(),
    addressProofOverrideReason: z
      .string()
      .trim()
      .max(500, "Motivo muito longo")
      .optional()
      .or(z.literal("")),
  })
  .superRefine((value, ctx) => {
    if (new Set(value.motorcycleIds).size !== value.motorcycleIds.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["motorcycleIds"], message: "Esta motocicleta já foi incluída." });
    }
    try {
      rentalDays(value.startDate, value.expectedEndDate);
    } catch (error) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expectedEndDate"],
        message: error instanceof Error ? error.message : "Período inválido",
      });
    }
    if (value.contractType === "MONTHLY") {
      if (!value.rentalPlanId || !value.rentalPlanId.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["rentalPlanId"], message: "Selecione o plano" });
      }
      const minMonths = value.planMinMonths ?? 3;
      if (!meetsMinimumMonths(value.startDate, value.expectedEndDate, minMonths)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["expectedEndDate"],
          message: `O prazo mínimo para locação mensal é de ${minMonths} meses.`,
        });
      }
      return;
    }
    if (value.billingMode !== "HOURS") return;
    if (!value.packageId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["packageId"], message: "Selecione o pacote" });
    }
    if (!value.startTime) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["startTime"], message: "Informe a hora inicial" });
    }
    if (!value.endTime) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["endTime"], message: "Informe a hora final" });
    }
    if (!value.startTime || !value.endTime) return;
    const [startHour, startMinute] = value.startTime.split(":").map(Number);
    const [endHour, endMinute] = value.endTime.split(":").map(Number);
    const [startYear, startMonth, startDay] = value.startDate.split("-").map(Number);
    const [endYear, endMonth, endDay] = value.expectedEndDate.split("-").map(Number);
    const start = Date.UTC(startYear, startMonth - 1, startDay, startHour, startMinute);
    const end = Date.UTC(endYear, endMonth - 1, endDay, endHour, endMinute);
    if (end <= start) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["endTime"], message: "A hora final precisa ser depois da inicial" });
    }
  });

export const storeProfileSchema = z.object({
  legalName: z.string().trim().min(3, "Informe a razão social").max(160),
  tradeName: z.string().trim().min(2, "Informe o nome fantasia").max(80),
  cnpj: z.string().trim().refine(isValidCnpj, "CNPJ inválido"),
  address: z.string().trim().min(5, "Informe o endereço").max(200),
  city: z.string().trim().min(2, "Informe a cidade").max(80),
  phone: z.string().trim().refine(isValidPhone, "Telefone inválido"),
  email: z.string().trim().email("E-mail inválido").max(160).optional().or(z.literal("")),
  representativeName: optionalText(120),
  representativeCpf: z
    .string()
    .trim()
    .refine((v) => onlyDigits(v).length === 0 || isValidCpf(v), "CPF inválido")
    .optional()
    .or(z.literal("")),
  authorizedMunicipalities: optionalText(240),
  insuranceProvider: optionalText(160),
  insurancePolicy: optionalText(160),
  insuranceValidity: optionalText(120),
  insuranceCoverage: optionalText(600),
  insuranceExclusions: optionalText(600),
  insuranceDeductible: optionalText(300),
  insuranceClaimInstructions: optionalText(600),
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

/** Separa os endereços digitados em um campo só, por vírgula, ponto e vírgula ou espaço. */
export function parseEmailList(value: string): string[] {
  return [...new Set(value.split(/[\s,;]+/).map((item) => item.trim()).filter(Boolean))];
}

const emailAddress = z.string().trim().email("E-mail inválido").max(160);

export const contractEmailSchema = z.object({
  to: z.string().trim().min(1, "Informe o destinatário").pipe(emailAddress),
  cc: z.array(emailAddress).max(10, "Use até 10 e-mails em cópia").default([]),
  subject: z
    .string()
    .trim()
    .min(1, "Informe o assunto")
    .max(200, "Assunto muito longo")
    .refine((value) => !/[\r\n]/.test(value), "O assunto precisa ter uma linha só"),
  message: z.string().trim().min(1, "Escreva a mensagem").max(10_000, "Mensagem muito longa"),
});

export const contractChargesSchema = z
  .object({
    description: z.string().trim().max(2000),
    discountCents: z.number().int().min(0).max(100_000_00).default(0),
    lines: z
      .array(
        z.object({
          reason: z.enum(["LATE_RETURN", "PICKUP"]),
          amountCents: z.number().int().min(0).max(100_000_00),
        }),
      )
      .max(20),
  })
  .superRefine((value, ctx) => {
    value.lines.forEach((line, index) => {
      if (line.reason === "PICKUP" && line.amountCents < 1) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["lines", index, "amountCents"], message: "Informe o valor" });
      }
    });
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type EmployeeInput = z.infer<typeof employeeSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type MotorcycleInput = z.infer<typeof motorcycleSchema>;
export type RentalPlanInput = z.infer<typeof rentalPlanSchema>;
export type ContractInput = z.infer<typeof contractSchema>;
export type StoreProfileInput = z.infer<typeof storeProfileSchema>;
export type ContractEmailInput = z.infer<typeof contractEmailSchema>;
export type SignatureInput = z.infer<typeof signatureSchema>;
export type ContractDocumentUploadInput = z.infer<typeof contractDocumentUploadSchema>;

export const addressProofAnalyzeSchema = z.object({
  customerId: z.string().min(1, "Selecione o cliente"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  fileName: z.string().trim().min(1, "Informe o nome do arquivo").max(200),
  mimeType: z.enum(CONTRACT_DOCUMENT_ALLOWED_MIMES, {
    errorMap: () => ({ message: "Envie um arquivo PDF, JPG ou PNG" }),
  }),
  dataBase64: z.string().min(1, "Arquivo vazio"),
  issuedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data de emissão inválida")
    .optional()
    .or(z.literal("")),
});

export const addressProofOverrideSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(ADDRESS_PROOF_OVERRIDE_MIN_REASON, `Informe o motivo da liberação (mínimo ${ADDRESS_PROOF_OVERRIDE_MIN_REASON} caracteres)`)
    .max(500, "Motivo muito longo"),
});

export type AddressProofAnalyzeInput = z.infer<typeof addressProofAnalyzeSchema>;
export type AddressProofOverrideInput = z.infer<typeof addressProofOverrideSchema>;
