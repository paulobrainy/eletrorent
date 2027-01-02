import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";
import { ADDRESS_PROOF_AI_PROVIDERS, isAddressProofValidationEnabled, type AddressProofAiProviderSetting } from "@eletrorent/shared";
import { assertDatabaseTarget, resolveAppEnv } from "./lib/databaseTarget";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3333),
  DATABASE_URL: z.string().min(1, "DATABASE_URL é obrigatória"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET precisa ter ao menos 16 caracteres"),
  APP_PUBLIC_URL: z.string().url().default("http://localhost:5173"),
  COOKIE_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  TOKEN_TTL_HOURS: z.coerce.number().int().min(1).max(24 * 30).default(72),
  WHATSAPP_TOKEN: z.string().default(""),
  WHATSAPP_PHONE_NUMBER_ID: z.string().default(""),
  WHATSAPP_API_VERSION: z.string().default("v21.0"),
  RESEND_API_KEY: z.string().trim().default(""),
  EMAIL_FROM: z.string().trim().default(""),
  ADDRESS_PROOF_AI_PROVIDER: z
    .string()
    .default("off")
    .transform((value) => value.trim().toLowerCase() || "off")
    .pipe(z.enum(ADDRESS_PROOF_AI_PROVIDERS)),
  OPENAI_API_KEY: z.string().default(""),
  OPENAI_ADDRESS_PROOF_MODEL: z.string().default("gpt-4o-mini"),
  GEMINI_API_KEY: z.string().default(""),
  GEMINI_ADDRESS_PROOF_MODEL: z.string().default("gemini-3.5-flash-lite"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const fields = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("\n");
  throw new Error(`Variáveis de ambiente inválidas.\n${fields}\nCopie apps/api/.env.example para apps/api/.env.`);
}

const appEnv = resolveAppEnv(process.env.APP_ENV, parsed.data.NODE_ENV);
const databaseTarget = assertDatabaseTarget(appEnv, parsed.data.NODE_ENV, parsed.data.DATABASE_URL);

export const env = {
  ...parsed.data,
  APP_ENV: appEnv,
  DATABASE_SCHEMA: databaseTarget.schema,
};

export const COOKIE_NAME = "eletrorent_session";

export function whatsappConfigured(): boolean {
  return Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID);
}

export function emailConfigured(): boolean {
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}

export function signingUrl(token: string): string {
  return `${env.APP_PUBLIC_URL.replace(/\/$/, "")}/assinatura/${token}`;
}

export type AddressProofAiProvider = "openai" | "gemini";

export function addressProofValidationEnabled(): boolean {
  return isAddressProofValidationEnabled(env.ADDRESS_PROOF_AI_PROVIDER);
}

/** Configuração da IA que lê o comprovante de endereço. Nunca registre a chave em log. */
export function addressProofAiConfig(): {
  provider: AddressProofAiProviderSetting;
  model: string;
  apiKey: string;
  configured: boolean;
} {
  const provider = env.ADDRESS_PROOF_AI_PROVIDER;
  if (provider === "off") {
    return { provider, model: "", apiKey: "", configured: false };
  }
  const model =
    (provider === "gemini" ? env.GEMINI_ADDRESS_PROOF_MODEL : env.OPENAI_ADDRESS_PROOF_MODEL).trim() ||
    (provider === "gemini" ? "gemini-3.5-flash-lite" : "gpt-4o-mini");
  const apiKey = (provider === "gemini" ? env.GEMINI_API_KEY : env.OPENAI_API_KEY).trim();
  return { provider, model, apiKey, configured: apiKey.length > 0 };
}
