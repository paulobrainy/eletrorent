import { centsToInput, motorcycleSchema, motorcycleStatusLabel, reaisToCents } from "@eletrorent/shared";
import { reportApiErrors, reportFormErrors } from "../lib/formValidationDom";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNotice } from "../components/NoticeDialog";
import { Banner, Field, Loading, PageHeader } from "../components/ui";

type Motorcycle = {
  id: string;
  code: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  plate: string | null;
  chassis: string | null;
  assetValueCents: number;
  maxWeightKg: number;
  status: "AVAILABLE" | "RESERVED" | "RENTED" | "MAINTENANCE" | "INACTIVE";
  notes: string | null;
  contracts?: number;
};

const empty = { code: "", brand: "", model: "", year: String(new Date().getFullYear()), color: "", plate: "", chassis: "", assetValue: "", weight: "", status: "AVAILABLE", notes: "" };

export function MotorcycleFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [lockedStatus, setLockedStatus] = useState(false);
  const [contracts, setContracts] = useState(0);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const notice = useNotice();
  const { employee } = useAuth();

  useEffect(() => {
    if (!id) return;
    api<Motorcycle>(`/api/motorcycles/${id}`)
      .then((moto) => {
        setForm({
          code: moto.code,
          brand: moto.brand,
          model: moto.model,
          year: String(moto.year),
          color: moto.color,
          plate: moto.plate ?? "",
          chassis: moto.chassis ?? "",
          assetValue: centsToInput(moto.assetValueCents),
          weight: moto.maxWeightKg > 0 ? String(moto.maxWeightKg) : "",
          status: moto.status === "RESERVED" || moto.status === "RENTED" ? "AVAILABLE" : moto.status,
          notes: moto.notes ?? "",
        });
        setLockedStatus(moto.status === "RESERVED" || moto.status === "RENTED");
        setContracts(moto.contracts ?? 0);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Motocicleta não encontrada."))
      .finally(() => setLoading(false));
  }, [id]);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (notice.active) return;
    const assetValueCents = reaisToCents(form.assetValue);
    const weight = form.weight.trim();
    const payload = {
      code: form.code,
      brand: form.brand,
      model: form.model,
      year: Number(form.year),
      color: form.color,
      plate: form.plate,
      chassis: form.chassis,
      assetValueCents: assetValueCents ?? -1,
      maxWeightKg: /^\d+$/.test(weight) ? Number(weight) : -1,
      status: lockedStatus ? undefined : form.status,
      notes: form.notes,
    };
    const parsed = motorcycleSchema.safeParse(payload);
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }
    setSaving(true);
    setError("");
    setFields({});
    try {
      await api<Motorcycle>(id ? `/api/motorcycles/${id}` : "/api/motorcycles", {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(parsed.data),
      });
      notice.open(id ? "Moto alterada com sucesso." : "Moto cadastrada com sucesso.", { then: () => navigate("/motos") });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
        setFields(err.fields ?? {});
      } else setError("Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id) return;
    setSaving(true);
    try {
      await api(`/api/motorcycles/${id}`, { method: "DELETE" });
      navigate("/motos");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível excluir.");
      setSaving(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      {notice.dialog}
      <PageHeader title={id ? "Editar moto" : "Nova moto"} description="O status Locada e Reservada é definido pelo contrato, não por este formulário." />
      <form onSubmit={onSubmit} className="card space-y-4 p-5 md:p-6">
        {error ? <Banner tone="error">{error}</Banner> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <Field fieldName="code" label="Código interno" error={fields.code}><input className="field" value={form.code} onChange={(event) => set("code", event.target.value)} /></Field>
          <Field fieldName="brand" label="Marca" error={fields.brand}><input className="field" value={form.brand} onChange={(event) => set("brand", event.target.value)} /></Field>
          <Field fieldName="model" label="Modelo" error={fields.model}><input className="field" value={form.model} onChange={(event) => set("model", event.target.value)} /></Field>
          <Field fieldName="year" label="Ano" error={fields.year}><input className="field" inputMode="numeric" value={form.year} onChange={(event) => set("year", event.target.value)} /></Field>
          <Field fieldName="color" label="Cor" error={fields.color}><input className="field" value={form.color} onChange={(event) => set("color", event.target.value)} /></Field>
          <Field fieldName="plate" label="Placa" error={fields.plate}><input className="field" value={form.plate} onChange={(event) => set("plate", event.target.value)} /></Field>
          <Field fieldName="chassis" label="Chassi" error={fields.chassis}><input className="field" value={form.chassis} onChange={(event) => set("chassis", event.target.value)} /></Field>
          <Field fieldName="assetValueCents" label="Valor pago (R$)" error={fields.assetValueCents}><input className="field" value={form.assetValue} onChange={(event) => set("assetValue", event.target.value)} placeholder="22000,00" /></Field>
          <Field fieldName="maxWeightKg" label="Peso (kg)" error={fields.maxWeightKg}><input className="field" inputMode="numeric" value={form.weight} onChange={(event) => set("weight", event.target.value)} placeholder="150" /></Field>
          <Field fieldName="status" label="Status" error={fields.status}>
            <select className="field" value={form.status} disabled={lockedStatus} onChange={(event) => set("status", event.target.value)}>
              {(["AVAILABLE", "MAINTENANCE", "INACTIVE"] as const).map((value) => (
                <option key={value} value={value}>{motorcycleStatusLabel[value]}</option>
              ))}
            </select>
          </Field>
        </div>
        {lockedStatus ? <p className="text-sm text-ink/70">Esta moto está presa a um contrato aberto. O status volta a ficar editável depois da devolução ou do cancelamento.</p> : null}
        <Field fieldName="notes" label="Observações" error={fields.notes}><textarea className="area min-h-24" value={form.notes} onChange={(event) => set("notes", event.target.value)} /></Field>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={saving || notice.active}>{saving ? "Salvando" : "Salvar"}</button>
          <Link to="/motos" className="btn-secondary">Voltar</Link>
          {id && (employee?.role === "ADMIN" || employee?.role === "GERENTE") && contracts === 0 && !lockedStatus ? (
            confirmDelete ? (
              <button type="button" className="btn-secondary" disabled={saving} onClick={() => void remove()}>Confirmar exclusão</button>
            ) : (
              <button type="button" className="btn-secondary" onClick={() => setConfirmDelete(true)}>Excluir</button>
            )
          ) : null}
        </div>
      </form>
    </div>
  );
}
