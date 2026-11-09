import { toWhatsappNumber } from "@eletrorent/shared";
import { env, whatsappConfigured } from "../env";

export type SendResult =
  | { ok: true; id: string }
  | { ok: false; code: "NOT_CONFIGURED" }
  | { ok: false; code: "PROVIDER_ERROR"; message: string };

export async function sendWhatsappText(to: string, body: string): Promise<SendResult> {
  if (!whatsappConfigured()) return { ok: false, code: "NOT_CONFIGURED" };

  try {
    const response = await fetch(
      `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        signal: AbortSignal.timeout(15_000),
        headers: {
          Authorization: `Bearer ${env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: toWhatsappNumber(to),
          type: "text",
          text: { preview_url: true, body },
        }),
      },
    );
    const data = (await response.json().catch(() => null)) as {
      error?: { message?: string };
      messages?: { id?: string }[];
    } | null;

    if (!response.ok) {
      return {
        ok: false,
        code: "PROVIDER_ERROR",
        message: data?.error?.message || `A API do WhatsApp respondeu HTTP ${response.status}.`,
      };
    }

    return { ok: true, id: data?.messages?.[0]?.id || "" };
  } catch (error) {
    return {
      ok: false,
      code: "PROVIDER_ERROR",
      message: error instanceof Error ? error.message : "Falha de rede ao contactar a API do WhatsApp.",
    };
  }
}
