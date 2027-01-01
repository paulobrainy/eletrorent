import { dateIsoInTimeZone, contractSheetMatchesSnapshot, equipmentSheet, formatDateAtTime, monthlyContractSheetMatchesSnapshot, onlyDigits, rentalPackageLabel, SIGNATURE_WINDOW_MINUTES, signatureSchema, type ContractSheetData, type MonthlyContractSheetData, type PlanBillingCycle } from "@eletrorent/shared";
import { dismissFieldError, reportApiErrors, reportFormErrors } from "../lib/formValidationDom";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { SignaturePad } from "../components/SignaturePad";
import { BrandLockup } from "../components/BrandLockup";
import { ContractSheet, signedLine } from "../components/ContractSheet";
import { MonthlyContractSheet } from "../components/MonthlyContractSheet";
import { useNotice } from "../components/NoticeDialog";
import { Banner, Field, Loading } from "../components/ui";
import { api, ApiError, zodFields } from "../lib/api";

type PublicContract = {
  number: number;
  code: string;
  contractType?: "STANDARD" | "MONTHLY";
  planNameSnapshot?: string | null;
  planBillingCycle?: PlanBillingCycle | null;
  planPriceCents?: number | null;
  planIncludedKm?: number | null;
  planExtraKmCents?: number | null;
  planBatteriesCount?: number | null;
  planIncludedItems?: string | null;
  planMinMonths?: number | null;
  planDueDay?: number | null;
  planTerminationFeePct?: number | null;
  storeProfile?: {
    legalName: string;
    tradeName: string;
    cnpj: string;
    address: string;
    city: string;
    phone: string;
    email?: string;
    representativeName?: string;
    representativeCpf?: string;
    authorizedMunicipalities?: string;
    insuranceProvider?: string;
    insurancePolicy?: string;
    insuranceValidity?: string;
    insuranceCoverage?: string;
    insuranceExclusions?: string;
    insuranceDeductible?: string;
    insuranceClaimInstructions?: string;
  } | null;
  status: "DRAFT" | "AWAITING_SIGNATURE" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  expired: boolean;
  startDate: string;
  expectedEndDate: string;
  billingMode: "DAILY" | "HOURS";
  dailyRateCents: number;
  packageName: string;
  startTime: string;
  endTime: string;
  days: number;
  totalCents: number;
  depositCents: number;
  lesseeName: string | null;
  lesseeCpf: string | null;
  lesseeRg?: string | null;
  lesseeBirthDate?: string | null;
  lesseeEmail?: string | null;
  lesseePhone?: string | null;
  address: string | null;
  createdAt: string;
  terms: string | null;
  tokenExpiresAt: string | null;
  signatureDueAt: string | null;
  signatureSecondsLeft: number | null;
  cancelReason: string | null;
  signedAt: string | null;
  motorcycle: {
    brand: string;
    model: string;
    year?: number;
    color?: string;
    code: string;
    plate?: string | null;
    chassis?: string | null;
    assetValueCents: number;
    maxWeightKg: number;
  };
  items?: {
    brand: string;
    model: string;
    year?: number;
    color?: string;
    code: string;
    plate?: string | null;
    chassis?: string | null;
    assetValueCents: number;
    maxWeightKg: number;
  }[];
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

  const reloading = useRef(false);

  async function reload() {
    if (reloading.current) return null;
    reloading.current = true;
    try {
      const data = await api<PublicContract>(`/api/public/contracts/${token}`);
      setContract(data);
      setName((current) => current || data.lesseeName || "");
      return data;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Contrato não encontrado.");
      return null;
    } finally {
      reloading.current = false;
    }
  }

  useEffect(() => {
    void reload().finally(() => setLoading(false));
  }, [token]);

  async function onWindowElapsed() {
    const data = await reload();
    if (data?.status === "AWAITING_SIGNATURE" && (data.signatureSecondsLeft ?? 0) <= 0) {
      window.setTimeout(() => void reload(), 1000);
    }
  }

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
      setError(reportFormErrors(zodFields(parsed.error.issues)));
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
        setError(reportApiErrors(err));
        setFields(err.fields ?? {});
        if (err.code === "SIGNATURE_WINDOW_EXPIRED") void reload();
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
      <main className="mx-auto w-full max-w-[752px] space-y-4 px-4 py-6">
        {notice.dialog}
        {loading ? <Loading /> : null}
        {!loading && error && !contract ? <Banner tone="error">{error}</Banner> : null}
        {contract ? (
          <>
            {contract.status === "CANCELLED" ? (
              <Banner tone="error">{contract.cancelReason || "Este contrato foi cancelado pela loja."}</Banner>
            ) : null}
            {contract.status === "AWAITING_SIGNATURE" && !contract.expired && !sheetStale(contract) && contract.signatureSecondsLeft != null ? (
              <SignatureCountdown secondsLeft={contract.signatureSecondsLeft} onElapsed={() => void onWindowElapsed()} />
            ) : null}
            {contract.expired && contract.status === "AWAITING_SIGNATURE" ? <Banner tone="error">Este link expirou. Peça um novo link à loja.</Banner> : null}
            {contract.status === "AWAITING_SIGNATURE" && sheetStale(contract) ? <Banner tone="error">Este link foi gerado com o texto anterior do contrato. Peça um novo link à loja.</Banner> : null}
            {contract.signature || contract.signedAt ? <Banner tone="ok">Contrato Assinado</Banner> : null}
            {contract.contractType === "MONTHLY" ? (
              <MonthlyContractSheet data={monthlySheetData(contract)} signedAt={null} />
            ) : (
              <ContractSheet data={sheetData(contract)} signedAt={null} />
            )}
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
                <Field fieldName="signerName" label="Nome completo" error={fields.signerName}>
                  <input name="signer-name" autoComplete="name" className="field" value={name} onChange={(event) => setName(event.target.value)} />
                </Field>
                <Field fieldName="signerCpf" label="CPF" error={fields.signerCpf}>
                  <input name="signer-cpf" autoComplete="off" className="field" inputMode="numeric" maxLength={14} value={cpf} onChange={(event) => setCpf(maskCpf(event.target.value))} placeholder="123.456.789-00" />
                </Field>
                <div role="group" aria-labelledby="assinatura-label" className={fields.signaturePng ? "rounded-xl ring-2 ring-red-600 p-2" : undefined} data-field="signaturePng" data-field-label="Assinatura" data-field-invalid={fields.signaturePng ? "true" : undefined} aria-describedby={fields.signaturePng ? "assinatura-erro" : undefined}>
                  <span className="label" id="assinatura-label">Assinatura</span>
                  <SignaturePad onChange={(value, hasInk) => {
                    setSignature(value);
                    setDrawn(hasInk);
                    if (hasInk && fields.signaturePng) {
                      dismissFieldError(document.querySelector<HTMLElement>('[data-field="signaturePng"]'));
                      setFields((current) => {
                        const next = { ...current };
                        delete next.signaturePng;
                        return next;
                      });
                    }
                  }} />
                  {fields.signaturePng ? <span id="assinatura-erro" className="mt-1 block text-sm font-medium text-red-700">{fields.signaturePng}</span> : null}
                </div>
                <label className="flex items-start gap-2 text-sm">
                  <input className="mt-1" type="checkbox" checked={accepted} data-field="accepted" data-field-label="Aceite do contrato" aria-invalid={fields.accepted ? true : undefined} aria-describedby={fields.accepted ? "aceite-erro" : undefined} style={fields.accepted ? { outline: "3px solid #dc2626", outlineOffset: "2px" } : undefined} onChange={(event) => {
                    setAccepted(event.target.checked);
                    if (fields.accepted) dismissFieldError(event.currentTarget);
                    setFields((current) => {
                      const next = { ...current };
                      delete next.accepted;
                      return next;
                    });
                  }} />
                  <span>Li o contrato e concordo com as condições da locação.</span>
                </label>
                {fields.accepted ? <p id="aceite-erro" className="text-sm font-medium text-red-700">{fields.accepted}</p> : null}
                <button className="btn-primary w-full" disabled={saving || notice.active}>{saving ? "Registrando" : "Assinar contrato"}</button>
              </form>
            ) : null}
          </>
        ) : null}
      </main>
    </div>
  );
}

function maskCpf(value: string) {
  const digits = onlyDigits(value).slice(0, 11);
  const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter((part) => part.length > 0);
  const head = parts.join(".");
  const tail = digits.slice(9);
  return tail ? `${head}-${tail}` : head;
}

function SignatureCountdown({ secondsLeft, onElapsed }: { secondsLeft: number; onElapsed: () => void }) {
  const [remaining, setRemaining] = useState(secondsLeft);
  const onElapsedRef = useRef(onElapsed);
  onElapsedRef.current = onElapsed;

  useEffect(() => {
    const endsAt = Date.now() + secondsLeft * 1000;
    let fired = false;
    const tick = () => {
      const next = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemaining(next);
      if (next <= 0 && !fired) {
        fired = true;
        onElapsedRef.current();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [secondsLeft]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const urgent = remaining <= 60;
  return (
    <div className={`sticky top-0 z-10 rounded-2xl border px-4 py-4 text-center ${urgent ? "border-red-200 bg-red-50 text-red-950" : "border-amber-200 bg-amber-50 text-amber-950"}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em]">Tempo para assinar</p>
      <p className="mt-1 text-4xl font-bold tabular-nums" aria-live="polite">
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </p>
      <p className="mt-2 text-sm leading-6">
        O prazo de {SIGNATURE_WINDOW_MINUTES} minutos começou quando a loja gerou este link. Se ele acabar sem assinatura, o contrato é cancelado e a moto é liberada.
      </p>
    </div>
  );
}

function sheetData(contract: PublicContract): ContractSheetData {
  return {
    number: contract.number,
    lesseeName: contract.lesseeName ?? "",
    lesseeCpf: contract.lesseeCpf ?? "",
    address: contract.address,
    ...equipmentSheet({
      bikes: contract.items && contract.items.length > 0 ? contract.items : [contract.motorcycle],
      billingMode: contract.billingMode,
      days: contract.days,
      rateCents: contract.dailyRateCents,
    }),
    packageName: rentalPackageLabel(contract.packageName, contract.billingMode),
    startsAt: formatDateAtTime(contract.startDate, contract.startTime),
    endsAt: formatDateAtTime(contract.expectedEndDate, contract.endTime),
  };
}

function monthlySheetData(contract: PublicContract): MonthlyContractSheetData {
  const bikes = contract.items && contract.items.length > 0 ? contract.items : [contract.motorcycle];
  return {
    number: contract.number,
    lessor: {
      legalName: contract.storeProfile?.legalName ?? "",
      tradeName: contract.storeProfile?.tradeName ?? "EletroRent",
      cnpj: contract.storeProfile?.cnpj ?? "",
      address: contract.storeProfile?.address ?? "",
      city: contract.storeProfile?.city ?? "",
      phone: contract.storeProfile?.phone ?? "",
      email: contract.storeProfile?.email ?? null,
      representativeName: contract.storeProfile?.representativeName ?? null,
      representativeCpf: contract.storeProfile?.representativeCpf ?? null,
      authorizedMunicipalities: contract.storeProfile?.authorizedMunicipalities ?? null,
      insuranceProvider: contract.storeProfile?.insuranceProvider ?? null,
      insurancePolicy: contract.storeProfile?.insurancePolicy ?? null,
      insuranceValidity: contract.storeProfile?.insuranceValidity ?? null,
      insuranceCoverage: contract.storeProfile?.insuranceCoverage ?? null,
      insuranceExclusions: contract.storeProfile?.insuranceExclusions ?? null,
      insuranceDeductible: contract.storeProfile?.insuranceDeductible ?? null,
      insuranceClaimInstructions: contract.storeProfile?.insuranceClaimInstructions ?? null,
    },
    lesseeName: contract.lesseeName ?? "",
    lesseeCpf: contract.lesseeCpf ?? "",
    lesseeRg: contract.lesseeRg ?? null,
    lesseeBirthDate: contract.lesseeBirthDate ?? null,
    lesseeEmail: contract.lesseeEmail ?? null,
    lesseePhone: contract.lesseePhone ?? "",
    lesseeAddress: contract.address,
    startDate: contract.startDate,
    expectedEndDate: contract.expectedEndDate,
    startTime: contract.startTime,
    vehicles: bikes.map((bike) => ({
      code: bike.code,
      brand: bike.brand,
      model: bike.model,
      year: bike.year ?? 0,
      color: bike.color ?? "",
      plate: bike.plate ?? null,
      chassis: bike.chassis ?? null,
      assetValueCents: bike.assetValueCents,
      maxWeightKg: bike.maxWeightKg,
    })),
    plan: {
      name: contract.planNameSnapshot || contract.packageName || "Plano Mensal",
      billingCycle: contract.planBillingCycle ?? "WEEKLY",
      priceCents: contract.planPriceCents ?? contract.dailyRateCents,
      includedKm: contract.planIncludedKm ?? 0,
      extraKmCents: contract.planExtraKmCents ?? 0,
      depositCents: contract.depositCents,
      batteriesCount: contract.planBatteriesCount ?? 1,
      minMonths: contract.planMinMonths ?? 3,
      earlyTerminationFeePct: contract.planTerminationFeePct ?? 20,
      includedItems: contract.planIncludedItems ?? "",
      dueDay: contract.planDueDay ?? null,
    },
    totalCents: contract.totalCents,
    generatedDate: dateIsoInTimeZone(contract.createdAt),
  };
}

function sheetStale(contract: PublicContract) {
  if (!contract.terms) return true;
  if (contract.contractType === "MONTHLY") {
    return !monthlyContractSheetMatchesSnapshot(contract.terms, monthlySheetData(contract));
  }
  return !contractSheetMatchesSnapshot(contract.terms, sheetData(contract));
}
