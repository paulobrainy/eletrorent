import { formatBRL, formatCpf, formatDateBR, formatDateTimeBR, signatureSchema } from "@veltroni/shared";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { SignaturePad } from "../components/SignaturePad";
import { BrandLockup } from "../components/BrandLockup";
import { Banner, Field, Loading } from "../components/ui";
import { api, ApiError, zodFields } from "../lib/api";

type PublicContract = {
  code: string;
  status: "DRAFT" | "AWAITING_SIGNATURE" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  expired: boolean;
  startDate: string;
  expectedEndDate: string;
  days: number;
  totalCents: number;
  depositCents: number;
  lesseeName: string;
  lesseeCpf: string;
  terms: string | null;
  tokenExpiresAt: string | null;
  signedAt: string | null;
  motorcycle: { brand: string; model: string; code: string };
  signature: { signerName: string; signedAt: string; signaturePng: string } | null;
};

export function SignPage() {
  const { token } = useParams();
  const [contract, setContract] = useState<PublicContract | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [signature, setSignature] = useState("");
  const [drawn, setDrawn] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<PublicContract>(`/api/public/contracts/${token}`)
      .then((data) => {
        setContract(data);
        setName(data.lesseeName);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Contrato não encontrado."))
      .finally(() => setLoading(false));
  }, [token]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!drawn) {
      setFields({ signaturePng: "Desenhe a assinatura no campo." });
      setError("Desenhe a assinatura no campo.");
      return;
    }
    const parsed = signatureSchema.safeParse({
      signerName: name,
      signerCpf: cpf,
      accepted: accepted ? true : false,
      signaturePng: signature,
    });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError("Verifique os campos.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const signed = await api<PublicContract>(`/api/public/contracts/${token}/sign`, {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setContract(signed);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields ?? {});
      } else setError("Não foi possível registrar a assinatura.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-ink/10 bg-ink px-4 py-4 text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <BrandLockup onDark compact />
          <p className="hidden text-sm text-mist sm:block">Sua locação. Sob controle.</p>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        {loading ? <Loading /> : null}
        {!loading && error && !contract ? <Banner tone="error">{error}</Banner> : null}
        {contract ? (
          <>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">{contract.code}</p>
              <h1 className="mt-1 text-2xl font-bold">Contrato de locação</h1>
              <p className="mt-2 text-sm text-ink/70">
                {contract.motorcycle.brand} {contract.motorcycle.model} · {formatDateBR(contract.startDate)} a {formatDateBR(contract.expectedEndDate)} · {formatBRL(contract.totalCents)}
              </p>
            </div>
            {contract.status === "CANCELLED" ? <Banner>Este contrato foi cancelado pela loja.</Banner> : null}
            {contract.expired && contract.status === "AWAITING_SIGNATURE" ? <Banner tone="error">Este link expirou. Peça um novo link à loja.</Banner> : null}
            <article className="card p-5">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-6">{contract.terms}</pre>
            </article>
            {contract.signature ? (
              <section className="card p-5">
                <Banner tone="ok">Assinatura registrada em {formatDateTimeBR(contract.signature.signedAt)}.</Banner>
                <p className="mt-4 text-sm font-semibold">{contract.signature.signerName}</p>
                <p className="text-sm text-ink/70">CPF {formatCpf(contract.lesseeCpf)}</p>
                <img src={contract.signature.signaturePng} alt="Assinatura" className="mt-3 max-h-32" />
                <p className="mt-2 text-sm">Caução prevista: {formatBRL(contract.depositCents)}.</p>
                <button type="button" className="btn-secondary no-print mt-4" onClick={() => window.print()}>Imprimir</button>
              </section>
            ) : null}
            {contract.status === "AWAITING_SIGNATURE" && !contract.expired ? (
              <form onSubmit={onSubmit} className="card space-y-4 p-5">
                <h2 className="font-bold">Assinatura eletrônica</h2>
                <p className="text-sm leading-6 text-ink/70">
                  Confira se o nome e o CPF são os seus. A assinatura fica registrada com data e hora e vale para esta locação.
                </p>
                {error ? <Banner tone="error">{error}</Banner> : null}
                <Field label="Nome completo" error={fields.signerName}>
                  <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
                </Field>
                <Field label="CPF" error={fields.signerCpf}>
                  <input className="field" value={cpf} onChange={(event) => setCpf(event.target.value)} placeholder={formatCpf(contract.lesseeCpf)} />
                </Field>
                <div role="group" aria-labelledby="assinatura-label">
                  <span className="label" id="assinatura-label">Assinatura</span>
                  <SignaturePad onChange={(value, hasInk) => { setSignature(value); setDrawn(hasInk); }} />
                  {fields.signaturePng ? <span className="mt-1 block text-xs font-medium text-ink">{fields.signaturePng}</span> : null}
                </div>
                <label className="flex items-start gap-2 text-sm">
                  <input className="mt-1" type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
                  <span>Li o contrato e concordo com as condições da locação.</span>
                </label>
                {fields.accepted ? <p className="text-xs font-medium">{fields.accepted}</p> : null}
                <button className="btn-primary w-full" disabled={saving}>{saving ? "Registrando" : "Assinar contrato"}</button>
              </form>
            ) : null}
          </>
        ) : null}
      </main>
    </div>
  );
}
