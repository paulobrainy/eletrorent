import { emailConfigured, env } from "../env";
import type { SendResult } from "./whatsapp";

export type EmailInput = {
  to: string;
  cc?: string[];
  replyTo?: string;
  subject: string;
  text: string;
  attachments?: { filename: string; content: Buffer }[];
};

/** Envio pela API HTTP do Resend. O Railway bloqueia SMTP em parte dos planos. */
export async function sendEmail(input: EmailInput): Promise<SendResult> {
  if (!emailConfigured()) return { ok: false, code: "NOT_CONFIGURED" };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(20_000),
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [input.to],
        ...(input.cc?.length ? { cc: input.cc } : {}),
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
        subject: input.subject,
        text: input.text,
        ...(input.attachments?.length
          ? {
              attachments: input.attachments.map((file) => ({
                filename: file.filename,
                content: file.content.toString("base64"),
              })),
            }
          : {}),
      }),
    });
    const data = (await response.json().catch(() => null)) as { id?: string; message?: string } | null;
    if (!response.ok) {
      return {
        ok: false,
        code: "PROVIDER_ERROR",
        message: data?.message || `O serviço de e-mail respondeu HTTP ${response.status}.`,
      };
    }
    return { ok: true, id: data?.id || "" };
  } catch (error) {
    return {
      ok: false,
      code: "PROVIDER_ERROR",
      message: error instanceof Error ? error.message : "Falha de rede ao contactar o serviço de e-mail.",
    };
  }
}
