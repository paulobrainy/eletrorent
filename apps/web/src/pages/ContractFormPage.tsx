import { addHours, centsToInput, contractRentalCents, contractSchema, dailyBracket, formatBRL, formatDateBR, rentalDays, reaisToCents } from "@eletrorent/shared";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { useNotice } from "../components/NoticeDialog";
import { Banner, EmptyState, Field, Loading, PageHeader, PrimaryLink } from "../components/ui";

type Customer = { id: string; name: string; cpf: string; cnh: string | null };
type Motorcycle = { id: string; code: string; brand: string; model: string; dailyRateCents: number; assetValueCents: number };
type Package = { id: string; name: string; kind: "HOURS" | "DAILY"; hours: number; dayBracket: number | null; priceCents: number };
type BillingMode = "" | "DAILY" | "HOURS";

type Draft = {
  id: string;
  customerId: string;
  motorcycleId: string;
  billingMode: "DAILY" | "HOURS";
  packageId: string;
  startDate: string;
  expectedEndDate: string;
  startTime: string;
  endTime: string;
  dailyRateCents: number;
  depositCents: number;
  notes: string;
  days: number;
  totalCents: number;
  theftCents: number;
};

const bracketLabel: Record<number, string> = {
  1: "1 Diária",
  2: "2 Diárias",
  3: "3 Diárias ou Mais",
};

function customerSearchKey(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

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
  const [lines, setLines] = useState<Draft[]>([]);
  const [editor, setEditor] = useState<{ id: string | null } | null>(null);
  const [customerId, setCustomerId] = useState("");
  const [motorcycleId, setMotorcycleId] = useState("");
  const [billingMode, setBillingMode] = useState<BillingMode>("");
  const [packageId, setPackageId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [expectedEndDate, setExpectedEndDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [deposit, setDeposit] = useState("0,00");
  const [notes, setNotes] = useState("");
  const [customerQuery, setCustomerQuery] = useState("");
  const [customerOpen, setCustomerOpen] = useState(false);
  const customerAnchor = useRef<HTMLDivElement>(null);
  const customerInput = useRef<HTMLInputElement>(null);
  const [customerBox, setCustomerBox] = useState<{ top: number; left: number; width: number } | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const notice = useNotice();

  useEffect(() => {
    if (!customerOpen) return;
    function place() {
      const rect = customerAnchor.current?.getBoundingClientRect();
      if (!rect) return;
      setCustomerBox({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    }
    place();
    customerInput.current?.select();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [customerOpen]);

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
      return { days, total: contractRentalCents(billingMode, days, rate, 1) };
    } catch {
      return null;
    }
  }, [billingMode, packageId, startDate, expectedEndDate, dailyRate]);

  const selectedCustomer = customers.find((item) => item.id === customerId);
  const customerNeedle = customerSearchKey(customerQuery.trim());
  const selectedCustomerKey = customerSearchKey(selectedCustomer?.name ?? "");
  const visibleCustomers = !customerNeedle || customerNeedle === selectedCustomerKey
    ? customers
    : customers.filter((item) => customerSearchKey(item.name).includes(customerNeedle));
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
  const takenIds = lines.filter((line) => line.id !== editor?.id).map((line) => line.motorcycleId);
  const moto = motorcycles.find((item) => item.id === motorcycleId);
  const theftCents = moto?.assetValueCents ?? 0;
  const totalCents = lines.reduce((sum, line) => sum + line.totalCents, 0);
  const totalTheftCents = lines.reduce((sum, line) => sum + line.theftCents, 0);
  const summaryModes = new Set(lines.map((line) => line.billingMode));
  const sameDays = lines.length > 0 && lines.every((line) => line.days === lines[0].days);
  const customerLocked = Boolean(editor && lines[0] && editor.id !== lines[0].id);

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

  function resetForm() {
    setCustomerId("");
    setCustomerQuery("");
    setCustomerOpen(false);
    setMotorcycleId("");
    setBillingMode("");
    setPackageId("");
    setStartDate("");
    setExpectedEndDate("");
    setStartTime("");
    setEndTime("");
    setDailyRate("");
    setDeposit("0,00");
    setNotes("");
    setFields({});
  }

  function openCreate() {
    resetForm();
    if (lines[0]) setCustomerId(lines[0].customerId);
    setError("");
    setEditor({ id: null });
  }

  function openEdit(line: Draft) {
    setCustomerId(line.customerId);
    setMotorcycleId(line.motorcycleId);
    setBillingMode(line.billingMode);
    setPackageId(line.packageId);
    setStartDate(line.startDate);
    setExpectedEndDate(line.expectedEndDate);
    setStartTime(line.startTime);
    setEndTime(line.endTime);
    setDailyRate(centsToInput(line.dailyRateCents));
    setDeposit(centsToInput(line.depositCents));
    setNotes(line.notes);
    setFields({});
    setError("");
    setEditor({ id: line.id });
  }

  function saveLine(event: FormEvent) {
    event.preventDefault();
    if (!editor) return;
    if (!motorcycleId) {
      setFields({ motorcycleIds: "Selecione a motocicleta" });
      setError("Verifique os campos.");
      return;
    }
    if (takenIds.includes(motorcycleId)) {
      setFields({ motorcycleIds: "Esta motocicleta já foi incluída." });
      setError("Verifique os campos.");
      return;
    }
    if (!billingMode) {
      setFields({ billingMode: "Selecione o período" });
      setError("Verifique os campos.");
      return;
    }
    const dailyRateCents = reaisToCents(dailyRate);
    const depositCents = reaisToCents(deposit);
    const leadCustomerId = lines[0] && editor.id !== lines[0].id ? lines[0].customerId : customerId;
    const parsed = contractSchema.safeParse({
      customerId: leadCustomerId,
      motorcycleIds: [motorcycleId],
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
    const days = rentalDays(parsed.data.startDate, parsed.data.expectedEndDate);
    const next: Draft = {
      id: editor.id ?? crypto.randomUUID(),
      customerId: parsed.data.customerId,
      motorcycleId,
      billingMode: parsed.data.billingMode,
      packageId: parsed.data.packageId ?? "",
      startDate: parsed.data.startDate,
      expectedEndDate: parsed.data.expectedEndDate,
      startTime: parsed.data.startTime ?? "",
      endTime: parsed.data.endTime ?? "",
      dailyRateCents: parsed.data.dailyRateCents,
      depositCents: parsed.data.depositCents,
      notes: parsed.data.notes ?? "",
      days,
      totalCents: contractRentalCents(parsed.data.billingMode, days, parsed.data.dailyRateCents, 1),
      theftCents: motorcycles.find((item) => item.id === motorcycleId)?.assetValueCents ?? 0,
    };
    setLines((current) => {
      const nextLines = editor.id ? current.map((line) => (line.id === editor.id ? next : line)) : [...current, next];
      if (nextLines[0]?.id !== next.id) return nextLines;
      return nextLines.map((line) => ({ ...line, customerId: next.customerId }));
    });
    setEditor(null);
    setError("");
    setFields({});
  }

  async function reserve() {
    if (lines.length === 0 || saving || notice.active) return;
    setSaving(true);
    setError("");
    const first = lines[0];
    try {
      const saved = await api<{
        id: string;
        profileReady: boolean | null;
        delivery: { status: "SENT" | "FAILED" | "NOT_CONFIGURED" | "PENDING"; error: string | null } | null;
        issueError?: string;
      }>("/api/contracts", {
        method: "POST",
        body: JSON.stringify({
          customerId: first.customerId,
          motorcycleIds: lines.map((line) => line.motorcycleId),
          startDate: first.startDate,
          expectedEndDate: first.expectedEndDate,
          billingMode: first.billingMode,
          packageId: first.packageId,
          startTime: first.startTime,
          endTime: first.endTime,
          dailyRateCents: first.dailyRateCents,
          depositCents: first.depositCents,
          notes: first.notes,
        }),
      });
      setSaving(false);
      notice.open(reservationNotice(saved), { then: () => navigate(`/contratos/${saved.id}`) });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields ?? {});
      } else setError("Não foi possível abrir a locação.");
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
      <PageHeader
        title="Nova locação"
        description="A moto fica reservada ao salvar. Com a loja configurada, o link de assinatura é gerado e enviado pelo WhatsApp do cliente."
        action={<button type="button" className="btn-primary" disabled={lines.length >= Math.min(10, motorcycles.length)} onClick={openCreate}>Adicionar Item</button>}
      />
      {notice.dialog}
      {error && !editor ? <Banner tone="error">{error}</Banner> : null}
      {lines.length > 0 ? (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
                <tr>
                  <th className="px-5 py-3 font-semibold">Cliente</th>
                  <th className="px-5 py-3 font-semibold">Moto</th>
                  <th className="px-5 py-3 font-semibold">Período</th>
                  <th className="px-5 py-3 font-semibold">Pacote</th>
                  <th className="px-5 py-3 font-semibold">Valor</th>
                  <th className="px-5 py-3 font-semibold"></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => {
                  const customer = customers.find((item) => item.id === line.customerId);
                  const bike = motorcycles.find((item) => item.id === line.motorcycleId);
                  const pack = packages.find((item) => item.id === line.packageId);
                  const period = line.billingMode === "HOURS"
                    ? `${formatDateBR(line.startDate)} ${line.startTime} – ${formatDateBR(line.expectedEndDate)} ${line.endTime}`
                    : `${formatDateBR(line.startDate)} – ${formatDateBR(line.expectedEndDate)}`;
                  return (
                    <tr key={line.id} className="border-b border-ink/5">
                      <td className="px-5 py-4">{customer?.name ?? ""}</td>
                      <td className="px-5 py-4">{bike ? `${bike.code} · ${bike.model}` : ""}</td>
                      <td className="px-5 py-4">{period}</td>
                      <td className="px-5 py-4">{pack?.name ?? ""}</td>
                      <td className="px-5 py-4">{formatBRL(line.totalCents)}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="btn-secondary h-9" onClick={() => openEdit(line)}>Editar</button>
                          <button type="button" className="btn-secondary h-9" onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}>Excluir</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td className="px-5 py-4 font-semibold">Total</td>
                  <td className="px-5 py-4"></td>
                  <td className="px-5 py-4"></td>
                  <td className="px-5 py-4"></td>
                  <td className="px-5 py-4 font-semibold">{formatBRL(totalCents)}</td>
                  <td className="px-5 py-4"></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-xl border border-ink/25 bg-canvas px-4 py-3 text-sm">
            <p>
              {summaryModes.size === 1 && lines[0].billingMode === "HOURS" ? "Pacote" : null}
              {summaryModes.size === 1 && lines[0].billingMode === "DAILY" && sameDays ? <><strong>{lines[0].days}</strong> {lines[0].days === 1 ? "diária" : "diárias"}</> : null}
              {(summaryModes.size === 1 && (lines[0].billingMode === "HOURS" || sameDays) ? " · " : "")}
              previsto <strong>{formatBRL(totalCents)}</strong>
            </p>
            <p className="mt-1">Roubo, furto ou perda total <strong>{formatBRL(totalTheftCents)}</strong></p>
            {summaryModes.has("HOURS") ? <p className="mt-1 text-ink/70">A hora final acompanha as horas do pacote escolhido.</p> : null}
            {summaryModes.has("DAILY") ? <p className="mt-1 text-ink/70">A data de devolução não gera diária extra. O valor segue o pacote de 1, 2 ou 3 ou mais diárias.</p> : null}
          </div>
          <div className="mt-4">
            <button type="button" className="btn-primary" disabled={saving || notice.active} onClick={reserve}>{saving ? "Salvando" : "Reservar e Enviar"}</button>
          </div>
        </>
      ) : null}
      {editor ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
          <form onSubmit={saveLine} role="dialog" aria-modal="true" aria-labelledby="item-dialog-title" className="card max-h-[calc(100vh-2rem)] w-full max-w-3xl space-y-4 overflow-y-auto p-6">
            <h2 id="item-dialog-title" className="text-lg font-bold">{editor.id ? "Editar item" : "Adicionar Item"}</h2>
            {error ? <Banner tone="error">{error}</Banner> : null}
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Cliente" error={fields.customerId}>
                <div className="relative" ref={customerAnchor}>
                  <input
                    ref={customerInput}
                    className="field pr-9"
                    value={customerOpen ? customerQuery : (selectedCustomer?.name ?? "")}
                    disabled={customerLocked}
                    placeholder="Selecione"
                    aria-expanded={customerOpen}
                    onFocus={() => {
                      if (customerLocked) return;
                      setCustomerQuery(selectedCustomer?.name ?? "");
                      setCustomerOpen(true);
                    }}
                    onBlur={() => setCustomerOpen(false)}
                    onChange={(event) => {
                      const next = event.target.value;
                      setCustomerQuery(next);
                      setCustomerOpen(true);
                      if (selectedCustomer && customerSearchKey(selectedCustomer.name) !== customerSearchKey(next.trim())) setCustomerId("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.preventDefault();
                      if (event.key === "Escape") setCustomerOpen(false);
                    }}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-ink/70"
                    aria-label="Abrir lista de clientes"
                    disabled={customerLocked}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      if (customerOpen) {
                        setCustomerOpen(false);
                        return;
                      }
                      setCustomerQuery(selectedCustomer?.name ?? "");
                      setCustomerOpen(true);
                      customerInput.current?.focus();
                    }}
                  >
                    <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
                      <path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                {customerOpen && !customerLocked && customerBox
                  ? createPortal(
                      <ul
                        className="fixed z-[60] max-h-48 overflow-auto rounded-xl border border-ink/10 bg-white py-1 shadow-card"
                        style={{ top: customerBox.top, left: customerBox.left, width: customerBox.width }}
                      >
                        {visibleCustomers.map((customer) => (
                          <li key={customer.id}>
                            <button
                              type="button"
                              className="w-full px-3 py-2 text-left text-sm hover:bg-canvas"
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                setCustomerId(customer.id);
                                setCustomerQuery("");
                                setCustomerOpen(false);
                              }}
                            >
                              {customer.name}
                            </button>
                          </li>
                        ))}
                        {visibleCustomers.length === 0 ? <li className="px-3 py-2 text-sm text-ink/60">Nenhum cliente encontrado</li> : null}
                      </ul>,
                      document.body,
                    )
                  : null}
              </Field>
              <Field label="Motocicleta disponível" error={fields.motorcycleIds}>
                <select className="field" value={motorcycleId} onChange={(event) => setMotorcycleId(event.target.value)}>
                  <option value="">Selecione</option>
                  {motorcycles.filter((item) => item.id === motorcycleId || !takenIds.includes(item.id)).map((item) => (
                    <option key={item.id} value={item.id}>{item.code} · {item.brand} {item.model}</option>
                  ))}
                </select>
              </Field>
              <Field label="Período" error={fields.billingMode}>
                <select className="field" value={billingMode} onChange={(event) => {
                  const mode = event.target.value as BillingMode;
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
              {motorcycleId ? <p className="mt-1">Roubo, furto ou perda total <strong>{formatBRL(theftCents)}</strong></p> : null}
              <p className="mt-1 text-ink/70">
                {billingMode === "HOURS"
                  ? "A hora final acompanha as horas do pacote escolhido."
                  : billingMode === "DAILY"
                    ? "A data de devolução não gera diária extra. O valor segue o pacote de 1, 2 ou 3 ou mais diárias."
                    : "Selecione o período para continuar."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary btn-ok">OK</button>
              <button type="button" className="btn-secondary" onClick={() => {
                const kept = customerLocked ? lines[0].customerId : "";
                resetForm();
                if (kept) setCustomerId(kept);
                setError("");
              }}>Limpar</button>
              <button type="button" className="btn-secondary" onClick={() => { setEditor(null); setError(""); setFields({}); }}>Cancelar</button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
