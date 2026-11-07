import { centsToInput, contractSchema, formatBRL, rentalDays, reaisToCents } from "@veltroni/shared";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { Banner, EmptyState, Field, Loading, PageHeader, PrimaryLink } from "../components/ui";

type Customer = { id: string; name: string; cpf: string; cnh: string | null };
type Motorcycle = { id: string; code: string; brand: string; model: string; dailyRateCents: number };

export function ContractFormPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [motorcycleId, setMotorcycleId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [expectedEndDate, setExpectedEndDate] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [deposit, setDeposit] = useState("0,00");
  const [notes, setNotes] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api<{ items: Customer[] }>("/api/customers"),
      api<{ items: Motorcycle[] }>("/api/motorcycles?status=AVAILABLE"),
    ])
      .then(([customerData, motorcycleData]) => {
        setCustomers(customerData.items);
        setMotorcycles(motorcycleData.items);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar os dados."))
      .finally(() => setLoading(false));
  }, []);

  const preview = useMemo(() => {
    const rate = reaisToCents(dailyRate);
    if (!startDate || !expectedEndDate || rate == null) return null;
    try {
      const days = rentalDays(startDate, expectedEndDate);
      return { days, total: days * rate };
    } catch {
      return null;
    }
  }, [startDate, expectedEndDate, dailyRate]);

  const selectedCustomer = customers.find((item) => item.id === customerId);

  function chooseMotorcycle(id: string) {
    setMotorcycleId(id);
    const moto = motorcycles.find((item) => item.id === id);
    if (moto) setDailyRate(centsToInput(moto.dailyRateCents));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const dailyRateCents = reaisToCents(dailyRate);
    const depositCents = reaisToCents(deposit);
    const parsed = contractSchema.safeParse({
      customerId,
      motorcycleId,
      startDate,
      expectedEndDate,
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
      const saved = await api<{ id: string }>("/api/contracts", { method: "POST", body: JSON.stringify(parsed.data) });
      navigate(`/contratos/${saved.id}`);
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
      <PageHeader title="Nova locação" description="A moto fica reservada ao salvar. O texto definitivo do contrato é gravado quando o link de assinatura é gerado." />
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
          <Field label="Retirada" error={fields.startDate}>
            <input className="field" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          </Field>
          <Field label="Devolução prevista" error={fields.expectedEndDate}>
            <input className="field" type="date" value={expectedEndDate} onChange={(event) => setExpectedEndDate(event.target.value)} />
          </Field>
          <Field label="Diária (R$)" error={fields.dailyRateCents}>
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
            <p><strong>{preview.days}</strong> {preview.days === 1 ? "diária" : "diárias"} · previsto <strong>{formatBRL(preview.total)}</strong></p>
          ) : (
            <p>Informe o período e a diária para ver o valor previsto.</p>
          )}
          <p className="mt-1 text-ink/70">A data de devolução não gera diária extra. No mesmo dia, cobra-se 1 diária.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={saving}>{saving ? "Salvando" : "Reservar e criar"}</button>
          <Link to="/contratos" className="btn-secondary">Voltar</Link>
        </div>
      </form>
    </div>
  );
}
