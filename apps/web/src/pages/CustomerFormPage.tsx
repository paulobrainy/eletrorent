import { customerSchema, formatCpf, formatPhone } from "@eletrorent/shared";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { useNotice } from "../components/NoticeDialog";
import { Banner, Field, Loading, PageHeader } from "../components/ui";

type Customer = {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  email: string | null;
  cnh: string | null;
  cnhExpiry: string | null;
  address: string | null;
  contracts?: number;
};

const empty = { name: "", cpf: "", phone: "", email: "", cnh: "", cnhExpiry: "", address: "" };

export function CustomerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [contracts, setContracts] = useState(0);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const notice = useNotice();

  useEffect(() => {
    if (!id) return;
    api<Customer>(`/api/customers/${id}`)
      .then((customer) => {
        setForm({
          name: customer.name,
          cpf: formatCpf(customer.cpf),
          phone: formatPhone(customer.phone),
          email: customer.email ?? "",
          cnh: customer.cnh ?? "",
          cnhExpiry: customer.cnhExpiry ?? "",
          address: customer.address ?? "",
        });
        setContracts(customer.contracts ?? 0);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Cliente não encontrado."))
      .finally(() => setLoading(false));
  }, [id]);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (notice.active) return;
    const parsed = customerSchema.safeParse(form);
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError("Verifique os campos.");
      return;
    }
    setSaving(true);
    setError("");
    setFields({});
    try {
      await api<Customer>(id ? `/api/customers/${id}` : "/api/customers", {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(parsed.data),
      });
      if (id) notice.open("Cliente alterado com sucesso.");
      else notice.open("Cliente cadastrado com sucesso.", { then: () => navigate("/clientes") });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields ?? {});
      } else setError("Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id) return;
    setSaving(true);
    setError("");
    try {
      await api(`/api/customers/${id}`, { method: "DELETE" });
      navigate("/clientes");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível excluir.");
      setSaving(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      {notice.dialog}
      <PageHeader title={id ? "Cliente" : "Novo cliente"} description="Os dados entram no contrato no momento em que o link de assinatura é gerado." />
      <form onSubmit={onSubmit} className="card space-y-4 p-5 md:p-6">
        {error ? <Banner tone="error">{error}</Banner> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nome completo" error={fields.name}>
            <input className="field" value={form.name} onChange={(event) => set("name", event.target.value)} />
          </Field>
          <Field label="CPF" error={fields.cpf}>
            <input className="field" value={form.cpf} onChange={(event) => set("cpf", event.target.value)} />
          </Field>
          <Field label="WhatsApp" error={fields.phone}>
            <input className="field" value={form.phone} onChange={(event) => set("phone", event.target.value)} />
          </Field>
          <Field label="E-mail" error={fields.email}>
            <input className="field" value={form.email} onChange={(event) => set("email", event.target.value)} />
          </Field>
          <Field label="CNH" error={fields.cnh}>
            <input className="field" value={form.cnh} onChange={(event) => set("cnh", event.target.value)} />
          </Field>
          <Field label="Validade da CNH" error={fields.cnhExpiry}>
            <input className="field" type="date" value={form.cnhExpiry} onChange={(event) => set("cnhExpiry", event.target.value)} />
          </Field>
        </div>
        <Field label="Endereço" error={fields.address}>
          <input className="field" value={form.address} onChange={(event) => set("address", event.target.value)} />
        </Field>
        <p className="text-sm text-ink/70">A CNH pode ficar em branco no cadastro. A cláusula do contrato registra o que estiver preenchido.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={saving || notice.active}>{saving ? "Salvando" : "Salvar"}</button>
          <Link to="/clientes" className="btn-secondary">Voltar</Link>
          {id && contracts === 0 ? (
            confirmDelete ? (
              <button type="button" className="btn-secondary" onClick={() => void remove()} disabled={saving}>Confirmar exclusão</button>
            ) : (
              <button type="button" className="btn-secondary" onClick={() => setConfirmDelete(true)}>Excluir</button>
            )
          ) : null}
        </div>
        {id && contracts > 0 ? <p className="text-sm text-ink/70">Este cliente tem contrato e permanece no histórico.</p> : null}
      </form>
    </div>
  );
}
