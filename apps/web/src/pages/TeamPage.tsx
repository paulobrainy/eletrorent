import { employeeSchema, employeeUpdateSchema, passwordSchema, roleLabel } from "@veltroni/shared";
import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Banner, Field, Loading, PageHeader, StatusPill } from "../components/ui";

type Employee = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "ATTENDANT";
  active: boolean;
};

export function TeamPage() {
  const [items, setItems] = useState<Employee[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function reload() {
    const data = await api<{ items: Employee[] }>("/api/employees");
    setItems(data.items);
  }

  useEffect(() => {
    reload()
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar a equipe."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="space-y-5">
      <PageHeader title="Equipe" description="Quem opera o painel. O cliente não recebe usuário aqui." />
      {error ? <Banner tone="error">{error}</Banner> : null}
      <CreateEmployee onCreated={reload} />
      <div className="space-y-4">
        {items.map((employee) => (
          <EmployeeCard key={employee.id} employee={employee} onSaved={reload} />
        ))}
      </div>
    </div>
  );
}

function CreateEmployee({ onCreated }: { onCreated: () => Promise<void> }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "ATTENDANT" });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = employeeSchema.safeParse(form);
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError("Verifique os campos.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api("/api/employees", { method: "POST", body: JSON.stringify(parsed.data) });
      setForm({ name: "", email: "", password: "", role: "ATTENDANT" });
      setFields({});
      await onCreated();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields ?? {});
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      <h2 className="font-bold">Novo funcionário</h2>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nome" error={fields.name}><input className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
        <Field label="E-mail" error={fields.email}><input className="field" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
        <Field label="Senha" error={fields.password}><input className="field" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></Field>
        <Field label="Papel" error={fields.role}>
          <select className="field" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="ATTENDANT">{roleLabel.ATTENDANT}</option>
            <option value="ADMIN">{roleLabel.ADMIN}</option>
          </select>
        </Field>
      </div>
      <button className="btn-primary" disabled={saving}>{saving ? "Salvando" : "Criar acesso"}</button>
    </form>
  );
}

function EmployeeCard({ employee, onSaved }: { employee: Employee; onSaved: () => Promise<void> }) {
  const { employee: me, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(employee.name);
  const [role, setRole] = useState(employee.role);
  const [active, setActive] = useState(employee.active);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (password) {
      const passwordCheck = passwordSchema.safeParse(password);
      if (!passwordCheck.success) {
        setFields({ password: passwordCheck.error.issues[0]?.message ?? "Senha inválida" });
        return;
      }
    }
    const parsed = employeeUpdateSchema.safeParse({ name, role, active, password });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError("Verifique os campos.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api(`/api/employees/${employee.id}`, { method: "PATCH", body: JSON.stringify(parsed.data) });
      setPassword("");
      if (me?.id === employee.id && !active) {
        await logout();
        navigate("/login");
        return;
      }
      await onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold">{employee.email}</h2>
          <p className="text-sm text-ink/60">{roleLabel[employee.role]}</p>
        </div>
        <StatusPill value={active ? "ACTIVE" : "INACTIVE"} label={active ? "Ativo" : "Desativado"} />
      </div>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nome" error={fields.name}><input className="field" value={name} onChange={(event) => setName(event.target.value)} /></Field>
        <Field label="Papel" error={fields.role}>
          <select className="field" value={role} onChange={(event) => setRole(event.target.value as Employee["role"])}>
            <option value="ATTENDANT">{roleLabel.ATTENDANT}</option>
            <option value="ADMIN">{roleLabel.ADMIN}</option>
          </select>
        </Field>
        <Field label="Nova senha" error={fields.password}><input className="field" type="password" value={password} placeholder="Em branco mantém a atual" onChange={(event) => setPassword(event.target.value)} /></Field>
        <label className="mt-7 flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
          Acesso ativo
        </label>
      </div>
      <button className="btn-secondary" disabled={saving}>{saving ? "Salvando" : "Salvar alterações"}</button>
    </form>
  );
}
