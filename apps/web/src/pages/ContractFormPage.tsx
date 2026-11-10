import { addHours, centsToInput, contractSchema, contractTotalCents, dailyBracket, formatBRL, rentalDays, reaisToCents } from "@eletrorent/shared";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { useNotice } from "../components/NoticeDialog";
import { Banner, EmptyState, Field, Loading, PageHeader, PrimaryLink } from "../components/ui";

type Customer = { id: string; name: string; cpf: string; cnh: string | null };
type Motorcycle = { id: string; code: string; brand: string; model: string; dailyRateCents: number };
type Package = { id: string; name: string; kind: "HOURS" | "DAILY"; hours: number; dayBracket: number | null; priceCents: number };

const bracketLabel: Record<number, string> = {
  1: "1 Diária",
  2: "2 Diárias",
  3: "3 Diárias ou Mais",
};

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function nowTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function reservationNotice(saved: {
  profileReady: boolean | null;
  delivery: { status: "SENT" | "FAILED" | "NOT_CONFIGURED" | "PENDING"; error: string | null } | null;
  issueError?: string;
}) {
  if (saved.issueError) return `Reserva criada, mas o link não foi enviado. ${saved.issueError}`;
  if (!saved.delivery) {
    return "Reserva criada. Cadastre os dados da loja em Configurações para gerar e enviar o link de assinatura.";
  }
  if (saved.delivery.status === "SENT") {
    return "Reserva criada com sucesso, oriente o cliente a assinar o contrato enviado pelo WhatsApp para finalizar a locação.";
  }
  if (saved.delivery.status === "NOT_CONFIGURED") {
    return "Reserva criada e o link de assinatura foi gerado, mas o WhatsApp não está configurado. Nenhuma mensagem foi enviada.";
  }
  return `Reserva criada e o link foi gerado, mas o WhatsApp recusou o envio. ${saved.delivery.error ?? ""}`.trim();
}

export function ContractFormPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [motorcycleId, setMotorcycleId] = useState("");
  const [billingMode, setBillingMode] = useState<"" | "DAILY" | "HOURS">("");
  const [packageId, setPackageId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [expectedEndDate, setExpectedEndDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [deposit, setDeposit] = useState("0,00");
  const [notes, setNotes] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const notice = useNotice();

  useEffect(() => {
    Promise.all([
      api<{ items: Customer[] }>("/api/customers"),
      api<{ items: Motorcycle[] }>("/api/motorcycles?status=AVAILABLE"),
      api<{ items: Package[] }>("/api/packages"),
    ])
      .then(([customerData, motorcycleData, packageData]) => {
        setCustomers(customerData.items);
        setMotorcycles(motorcycleData.items);
        setPackages(packageData.items);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar os dados."))
      .finally(() => setLoading(false));
  }, []);

  const preview = useMemo(() => {
    const rate = reaisToCents(dailyRate);
    if (!billingMode || !packageId || !startDate || !expectedEndDate || rate == null) return null;
    try {
      const days = rentalDays(startDate, expectedEndDate);
      return { days, total: contractTotalCents(billingMode, days, rate) };
    } catch {
      return null;
    }
  }, [billingMode, packageId, startDate, expectedEndDate, dailyRate]);

  const selectedCustomer = customers.find((item) => item.id === customerId);
  const selectedPackage = packages.find((item) => item.id === packageId);
  const visiblePackages = useMemo(() => {
    if (!billingMode) return [];
    const kind = billingMode;
    return packages
      .filter((item) => item.kind === kind)
      .sort((left, right) => {
        const size = kind === "HOURS" ? left.hours - right.hours : (left.dayBracket ?? 0) - (right.dayBracket ?? 0);
        if (size !== 0) return size;
        return left.priceCents - right.priceCents || left.name.localeCompare(right.name, "pt-BR");
      });
  }, [packages, billingMode]);

  function applyPackage(id: string, mode = billingMode, day = startDate, time = startTime) {
    setPackageId(id);
    const pack = packages.find((item) => item.id === id);
    if (!pack) {
      setDailyRate("");
      return;
    }
    if (mode === "DAILY" && day && expectedEndDate) {
      try {
        const days = rentalDays(day, expectedEndDate);
        const matched = packages.find((item) => item.kind === "DAILY" && item.dayBracket === dailyBracket(days));
        if (matched) {
          setPackageId(matched.id);
          setDailyRate(centsToInput(matched.priceCents));
          return;
        }
      } catch {
        setDailyRate(centsToInput(pack.priceCents));
        return;
      }
    }
    setDailyRate(centsToInput(pack.priceCents));
    if (mode !== "HOURS" || pack.kind !== "HOURS") return;
    const startDay = day || todayIso();
    const start = time || nowTime();
    const end = addHours(startDay, start, pack.hours);
    setStartDate(startDay);
    setStartTime(start);
    setExpectedEndDate(end.date);
    setEndTime(end.time);
  }

  function applyDailyBracket(start: string, end: string) {
    if (!packageId) return;
    let days: number;
    try {
      days = rentalDays(start, end);
    } catch {
      return;
    }
    const pack = packages.find((item) => item.kind === "DAILY" && item.dayBracket === dailyBracket(days));
    if (!pack) return;
    setPackageId(pack.id);
    setDailyRate(centsToInput(pack.priceCents));
  }

  function chooseMotorcycle(id: string) {
    setMotorcycleId(id);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (notice.active) return;
    if (!billingMode) {
      setFields({ billingMode: "Selecione o período" });
      setError("Verifique os campos.");
      return;
    }
    const dailyRateCents = reaisToCents(dailyRate);
    const depositCents = reaisToCents(deposit);
    const parsed = contractSchema.safeParse({
      customerId,
      motorcycleId,
      startDate,
      expectedEndDate,
      billingMode,
      packageId,
      startTime,
      endTime,
      dailyRateCents: dailyRateCents ?? -1,
      depositCents: depositCents ?? -1,
      notes,
    });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError("Verifique os campos.");
      return;
    }
    setSaving(true);
    setError("");
    setFields({});
    try {
      const saved = await api<{
        id: string;
        profileReady: boolean | null;
        delivery: { status: "SENT" | "FAILED" | "NOT_CONFIGURED" | "PENDING"; error: string | null } | null;
        issueError?: string;
      }>("/api/contracts", { method: "POST", body: JSON.stringify(parsed.data) });
      notice.open(reservationNotice(saved), { then: () => navigate(`/contratos/${saved.id}`) });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields ?? {});
      } else setError("Não foi possível abrir a locação.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;
  if (!error && (customers.length === 0 || motorcycles.length === 0)) {
    return (
      <div>
        <PageHeader title="Nova locação" />
        <EmptyState
          title="Ainda falta cadastro"
          text={customers.length === 0 ? "Cadastre um cliente antes de abrir o contrato." : "Não há motocicleta disponível no momento."}
          action={customers.length === 0 ? <PrimaryLink to="/clientes/novo">Novo cliente</PrimaryLink> : <PrimaryLink to="/motos">Ver frota</PrimaryLink>}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Nova locação" description="A moto fica reservada ao salvar. Com a loja configurada, o link de assinatura é gerado e enviado pelo WhatsApp do cliente." />
      {notice.dialog}
      <form onSubmit={onSubmit} className="card space-y-4 p-5 md:p-6">
        {error ? <Banner tone="error">{error}</Banner> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Cliente" error={fields.customerId}>
            <select className="field" value={customerId} onChange={(event) => setCustomerId(event.target.value)}>
              <option value="">Selecione</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Motocicleta disponível" error={fields.motorcycleId}>
            <select className="field" value={motorcycleId} onChange={(event) => chooseMotorcycle(event.target.value)}>
              <option value="">Selecione</option>
              {motorcycles.map((moto) => (
                <option key={moto.id} value={moto.id}>{moto.code} · {moto.brand} {moto.model}</option>
              ))}
            </select>
          </Field>
          <Field label="Período" error={fields.billingMode}>
            <select className="field" value={billingMode} onChange={(event) => {
              const mode = event.target.value as "" | "DAILY" | "HOURS";
              setBillingMode(mode);
              if (!mode) {
                setPackageId("");
                setDailyRate("");
                return;
              }
              if (mode === "DAILY") {
                if (startDate && expectedEndDate) applyDailyBracket(startDate, expectedEndDate);
                return;
              }
              const current = packages.find((item) => item.id === packageId);
              if (current?.kind === "HOURS") applyPackage(packageId, mode);
              else {
                setPackageId("");
                setDailyRate("");
              }
            }}>
              <option value="">Selecione</option>
              <option value="HOURS">Horas</option>
              <option value="DAILY">Diária</option>
            </select>
          </Field>
          <Field label="Pacote" error={fields.packageId}>
            <select className="field" value={packageId} onChange={(event) => applyPackage(event.target.value)}>
              <option value="">Selecione</option>
              {visiblePackages.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.kind === "HOURS" ? `${item.name} · ${item.hours}h` : `${item.name} · ${bracketLabel[item.dayBracket ?? 0] ?? ""}`}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Data Retirada" error={fields.startDate}>
            <input className="field" type="date" value={startDate} onChange={(event) => {
              const day = event.target.value;
              setStartDate(day);
              if (billingMode === "HOURS" && selectedPackage?.kind === "HOURS" && startTime) {
                const end = addHours(day, startTime, selectedPackage.hours);
                setExpectedEndDate(end.date);
                setEndTime(end.time);
              }
              if (billingMode === "DAILY" && expectedEndDate) applyDailyBracket(day, expectedEndDate);
            }} />
          </Field>
          <Field label="Data Devolução" error={fields.expectedEndDate}>
            <input className="field" type="date" value={expectedEndDate} readOnly={billingMode === "HOURS"} onChange={(event) => {
              const day = event.target.value;
              setExpectedEndDate(day);
              if (billingMode === "DAILY" && startDate) applyDailyBracket(startDate, day);
            }} />
          </Field>
          {billingMode === "HOURS" ? (
            <>
              <Field label="Hora inicial" error={fields.startTime}>
                <input className="field" type="time" value={startTime} onChange={(event) => {
                  const time = event.target.value;
                  setStartTime(time);
                  if (selectedPackage?.kind === "HOURS" && startDate && time) {
                    const end = addHours(startDate, time, selectedPackage.hours);
                    setExpectedEndDate(end.date);
                    setEndTime(end.time);
                  }
                }} />
              </Field>
              <Field label="Hora final" error={fields.endTime}>
                <input className="field" type="time" value={endTime} readOnly />
              </Field>
            </>
          ) : null}
          <Field label={billingMode === "HOURS" ? "Valor Pacote (R$)" : billingMode === "DAILY" ? "Valor Diária (R$)" : "Valor (R$)"} error={fields.dailyRateCents}>
            <input className="field" value={dailyRate} onChange={(event) => setDailyRate(event.target.value)} />
          </Field>
          <Field label="Caução (R$)" error={fields.depositCents}>
            <input className="field" value={deposit} onChange={(event) => setDeposit(event.target.value)} />
          </Field>
        </div>
        <Field label="Observação interna" error={fields.notes}>
          <textarea className="area min-h-24" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </Field>
        {selectedCustomer && !selectedCustomer.cnh ? <p className="text-sm text-ink/70">Este cliente está sem CNH no cadastro.</p> : null}
        <div className="rounded-xl bg-canvas px-4 py-3 text-sm">
          {preview ? (
            <p>
              {billingMode === "HOURS" ? "Pacote" : <><strong>{preview.days}</strong> {preview.days === 1 ? "diária" : "diárias"}</>}
              {" "}· previsto <strong>{formatBRL(preview.total)}</strong>
            </p>
          ) : (
            <p>Informe o período e o valor para ver o total previsto.</p>
          )}
          <p className="mt-1 text-ink/70">
            {billingMode === "HOURS"
              ? "A hora final acompanha as horas do pacote escolhido."
              : billingMode === "DAILY"
                ? "A data de devolução não gera diária extra. O valor segue o pacote de 1, 2 ou 3 ou mais diárias."
                : "Selecione o período para continuar."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={saving || notice.active}>{saving ? "Salvando" : "Reservar e enviar"}</button>
          <Link to="/contratos" className="btn-secondary">Voltar</Link>
        </div>
      </form>
    </div>
  );
}
