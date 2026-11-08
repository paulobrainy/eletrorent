import { contractEquipmentName, contractSheetMatchesSnapshot, formatCpf, formatDateAtTime, rentalPackageLabel, signatureSchema, type ContractSheetData } from "@veltroni/shared";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { SignaturePad } from "../components/SignaturePad";
import { BrandLockup } from "../components/BrandLockup";
import { ContractSheet, signedLine } from "../components/ContractSheet";
import { useNotice } from "../components/NoticeDialog";
import { Banner, Field, Loading } from "../components/ui";
import { api, ApiError, zodFields } from "../lib/api";

type PublicContract = {
  number: number;
  code: string;
  status: "DRAFT" | "AWAITING_SIGNATURE" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  expired: boolean;
  startDate: string;
  expectedEndDate: string;
  billingMode: "DAILY" | "HOURS";
  packageName: string;
  startTime: string;
  endTime: string;
  days: number;
  totalCents: number;
  depositCents: number;
  lesseeName: string | null;
  lesseeCpf: string | null;
  address: string | null;
  terms: string | null;
  tokenExpiresAt: string | null;
  signedAt: string | null;
  motorcycle: { brand: string; model: string; code: string; assetValueCents: number };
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
  const notice = useNotice();

  useEffect(() => {
    api<PublicContract>(`/api/public/contracts/${token}`)
      .then((data) => {
        setContract(data);
        setName(data.lesseeName ?? "");
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Contrato não encontrado."))
      .finally(() => setLoading(false));
  }, [token]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (notice.active) return;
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
      notice.open("Contrato assinado com sucesso.");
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
        <div className="mx-auto flex max-w-[600px] items-center justify-between gap-4">
          <BrandLockup onDark compact />
          <p className="hidden text-sm text-mist sm:block">Sua locação. Sob controle.</p>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[632px] space-y-4 px-4 py-6">
        {notice.dialog}
        {loading ? <Loading /> : null}
        {!loading && error && !contract ? <Banner tone="error">{error}</Banner> : null}
        {contract ? (
          <>
            {contract.status === "CANCELLED" ? <Banner>Este contrato foi cancelado pela loja.</Banner> : null}
            {contract.expired && contract.status === "AWAITING_SIGNATURE" ? <Banner tone="error">Este link expirou. Peça um novo link à loja.</Banner> : null}
            {contract.status === "AWAITING_SIGNATURE" && sheetStale(contract) ? <Banner tone="error">Este link foi gerado com o texto anterior do contrato. Peça um novo link à loja.</Banner> : null}
            {contract.signature || contract.signedAt ? <Banner tone="ok">Contrato Assinado</Banner> : null}
            <ContractSheet data={sheetData(contract)} signedAt={null} />
            {contract.signature ? (
              <section className="card p-5">
                <Banner tone="ok">Assinatura registrada.</Banner>
                <img src={contract.signature.signaturePng} alt="Assinatura" className="mt-3 max-h-32" />
              </section>
            ) : null}
            {contract.signature?.signedAt || contract.signedAt ? (
              <p className="text-center text-[15px] font-extrabold leading-6 text-[#117A65]">
                {signedLine(contract.signature?.signedAt ?? contract.signedAt ?? "")}
              </p>
            ) : null}
            {contract.status === "AWAITING_SIGNATURE" && !contract.expired && !sheetStale(contract) ? (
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
                  <input className="field" value={cpf} onChange={(event) => setCpf(event.target.value)} placeholder={formatCpf(contract.lesseeCpf ?? "")} />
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
                <button className="btn-primary w-full" disabled={saving || notice.active}>{saving ? "Registrando" : "Assinar contrato"}</button>
              </form>
            ) : null}
          </>
        ) : null}
      </main>
    </div>
  );
}

function sheetData(contract: PublicContract): ContractSheetData {
  return {
    number: contract.number,
    lesseeName: contract.lesseeName ?? "",
    lesseeCpf: contract.lesseeCpf ?? "",
    address: contract.address,
    equipmentName: contractEquipmentName(contract.motorcycle.brand, contract.motorcycle.model),
    totalCents: contract.totalCents,
    packageName: rentalPackageLabel(contract.packageName, contract.billingMode),
    startsAt: formatDateAtTime(contract.startDate, contract.startTime),
    endsAt: formatDateAtTime(contract.expectedEndDate, contract.endTime),
    assetValueCents: contract.motorcycle.assetValueCents,
  };
}

function sheetStale(contract: PublicContract) {
  return !contract.terms || !contractSheetMatchesSnapshot(contract.terms, sheetData(contract));
}
