import { contractEmailSchema, parseEmailList, type MessageStatus } from "@eletrorent/shared";
import { useState, type FormEvent } from "react";
import { api, ApiError, zodFields } from "../../lib/api";
import { reportApiErrors, reportFormErrors } from "../../lib/formValidationDom";
import { Banner, Field } from "../ui";
import type { ContractDetailData } from "./ContractDetailBase";

type Delivery = { status: MessageStatus; error: string | null };

function emailNotice(delivery: Delivery, to: string): { title?: string; message: string } {
  if (delivery.status === "SENT") return { message: `E-mail enviado para ${to}, com o contrato em anexo.` };
  if (delivery.status === "NOT_CONFIGURED") {
    return { title: "Atenção", message: "O envio de e-mail não está configurado. Nenhuma mensagem foi enviada." };
  }
  return { title: "Atenção", message: `O e-mail não foi enviado. ${delivery.error ?? ""}`.trim() };
}

export function ContractEmailCard({
  contract,
  blockedReason,
  locked,
  onSent,
  onNotice,
}: {
  contract: ContractDetailData;
  blockedReason: string | null;
  locked: boolean;
  onSent: (contract: ContractDetailData) => void;
  onNotice: (message: string, title?: string) => void;
}) {
  const [to, setTo] = useState(contract.customer.email ?? "");
  const [cc, setCc] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const ccError = Object.entries(fields).find(([key]) => key === "cc" || key.startsWith("cc."))?.[1];

  async function send(event: FormEvent) {
    event.preventDefault();
    if (sending || locked || blockedReason) return;
    const parsed = contractEmailSchema.safeParse({ to, cc: parseEmailList(cc), subject, message });
    if (!parsed.success) {
      const errors = zodFields(parsed.error.issues);
      setFields(errors);
      setError(reportFormErrors(errors));
      return;
    }
    setSending(true);
    setError("");
    setFields({});
    try {
      const result = await api<{ contract: ContractDetailData; delivery: Delivery }>(`/api/contracts/${contract.id}/email`, {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      onSent(result.contract);
      const notice = emailNotice(result.delivery, parsed.data.to);
      onNotice(notice.message, notice.title);
    } catch (err) {
      if (err instanceof ApiError) {
        setFields(err.fields ?? {});
        setError(reportApiErrors(err));
      } else setError("Não foi possível enviar o e-mail.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={send} noValidate className="card space-y-4 p-5" aria-label="Enviar contrato por e-mail">
      <div>
        <h2 className="font-bold">Enviar contrato por e-mail</h2>
        <p className="mt-1 text-sm text-ink/70">O PDF do contrato de locação vai em anexo.</p>
      </div>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field fieldName="to" label="Destinatário" error={fields.to}>
          <input className="field" type="email" autoComplete="off" value={to} onChange={(event) => setTo(event.target.value)} placeholder="cliente@exemplo.com" />
        </Field>
        <Field fieldName="cc" label="C/c" error={ccError}>
          <input className="field" type="text" inputMode="email" autoComplete="off" value={cc} onChange={(event) => setCc(event.target.value)} placeholder="Opcional. Separe por vírgula" />
        </Field>
      </div>
      <Field fieldName="subject" label="Assunto" error={fields.subject}>
        <input className="field" type="text" maxLength={200} value={subject} onChange={(event) => setSubject(event.target.value)} />
      </Field>
      <Field fieldName="message" label="Mensagem" error={fields.message}>
        <textarea className="area min-h-64" maxLength={10000} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Texto do e-mail" />
      </Field>
      {blockedReason ? <p className="text-sm text-ink/70">{blockedReason}</p> : null}
      <button className="btn-primary" disabled={sending || locked || Boolean(blockedReason)}>
        {sending ? "Enviando..." : "Enviar e-mail"}
      </button>
    </form>
  );
}
