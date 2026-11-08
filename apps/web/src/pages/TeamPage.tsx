import { employeeSchema, employeeUpdateSchema, roleLabel, type Role } from "@veltroni/shared";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNotice } from "../components/NoticeDialog";
import { Banner, Field, Loading, PageHeader, StatusPill } from "../components/ui";

type Employee = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
};

const managedRoles: Role[] = ["ATTENDANT", "GERENTE"];

export function TeamPage() {
  const { employee: me } = useAuth();
  const [items, setItems] = useState<Employee[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const canManage = me?.role === "ADMIN" || me?.role === "GERENTE";
  const roleOptions: Role[] = me?.role === "ADMIN" ? [...managedRoles, "ADMIN"] : managedRoles;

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
      <PageHeader
        title="Equipe"
        description={canManage ? "Quem opera o painel. O cliente não recebe usuário aqui." : "Seus dados de acesso. Outras pessoas da equipe não aparecem aqui."}
      />
      {error ? <Banner tone="error">{error}</Banner> : null}
      {canManage ? <CreateEmployee roles={roleOptions} onCreated={reload} /> : null}
      <div className="space-y-4">
        {items.map((employee) => (
          canManage ? (
            <EmployeeCard key={employee.id} employee={employee} roles={roleOptions} onSaved={reload} />
          ) : (
            <OwnAccess key={employee.id} employee={employee} />
          )
        ))}
      </div>
    </div>
  );
}

function CreateEmployee({ roles, onCreated }: { roles: Role[]; onCreated: () => Promise<void> }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "ATTENDANT" });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const notice = useNotice();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (notice.active) return;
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
      notice.open("Novo usuário cadastrado com sucesso.");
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
      {notice.dialog}
      <h2 className="font-bold">Novo funcionário</h2>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nome" error={fields.name}><input className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
        <Field label="E-mail" error={fields.email}><input className="field" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
        <Field label="Senha" error={fields.password}><input className="field" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></Field>
        <Field label="Papel" error={fields.role}>
          <select className="field" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            {roles.map((role) => (
              <option key={role} value={role}>{roleLabel[role]}</option>
            ))}
          </select>
        </Field>
      </div>
      <button className="btn-primary" disabled={saving || notice.active}>{saving ? "Salvando" : "Criar acesso"}</button>
    </form>
  );
}

function OwnAccess({ employee }: { employee: Employee }) {
  return (
    <section className="card space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold">{employee.name}</h2>
          <p className="text-sm text-ink/60">{employee.email}</p>
        </div>
        <StatusPill value={employee.active ? "ACTIVE" : "INACTIVE"} label={employee.active ? "Ativo" : "Desativado"} />
      </div>
      <p className="text-sm">{roleLabel[employee.role]}</p>
      <PasswordChange employee={employee} />
    </section>
  );
}

function PasswordChange({ employee }: { employee: Employee }) {
  const [open, setOpen] = useState(false);
  const notice = useNotice();

  return (
    <>
      <button type="button" className="btn-secondary" disabled={notice.active} onClick={() => setOpen(true)}>Alterar senha</button>
      {notice.dialog}
      {open ? (
        <PasswordDialog
          employee={employee}
          onClose={() => setOpen(false)}
          onChanged={() => {
            setOpen(false);
            notice.open("Senha alterada com sucesso.");
          }}
        />
      ) : null}
    </>
  );
}

function EmployeeCard({ employee, roles, onSaved }: { employee: Employee; roles: Role[]; onSaved: () => Promise<void> }) {
  const { employee: me, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(employee.name);
  const [role, setRole] = useState(employee.role);
  const [active, setActive] = useState(employee.active);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const notice = useNotice();
  const canDelete = me?.id !== employee.id;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (notice.active) return;
    const parsed = employeeUpdateSchema.safeParse({ name, role, active, currentPassword: "", password: "", passwordConfirmation: "" });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError("Verifique os campos.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api(`/api/employees/${employee.id}`, { method: "PATCH", body: JSON.stringify(parsed.data) });
      const signedOut = me?.id === employee.id && !active;
      if (!signedOut) await onSaved();
      notice.open("Usuário alterado com sucesso.", signedOut ? { then: () => { void logout().then(() => navigate("/login")); } } : undefined);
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
    if (notice.active) return;
    setSaving(true);
    setError("");
    try {
      await api(`/api/employees/${employee.id}`, { method: "DELETE" });
      await onSaved();
      notice.open("Pessoa excluída com sucesso.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível excluir.");
      setSaving(false);
    }
  }

  return (
    <>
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
          <select className="field" value={role} onChange={(event) => setRole(event.target.value as Role)}>
            {roles.map((option) => (
              <option key={option} value={option}>{roleLabel[option]}</option>
            ))}
          </select>
        </Field>
        <label className="mt-7 flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
          Acesso ativo
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn-secondary" disabled={saving || notice.active}>{saving ? "Salvando" : "Salvar alterações"}</button>
        <PasswordChange employee={employee} />
        {canDelete ? (
          confirmDelete ? (
            <button type="button" className="btn-secondary" disabled={saving || notice.active} onClick={() => void remove()}>Confirmar exclusão</button>
          ) : (
            <button type="button" className="btn-secondary" onClick={() => setConfirmDelete(true)}>Excluir</button>
          )
        ) : null}
      </div>
    </form>
    {notice.dialog}
    </>
  );
}

function PasswordDialog({
  employee,
  onClose,
  onChanged,
}: {
  employee: Employee;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    event.stopPropagation();
    const parsed = employeeUpdateSchema.safeParse({
      name: employee.name,
      role: employee.role,
      active: employee.active,
      currentPassword,
      password,
      passwordConfirmation,
    });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError("Verifique os campos.");
      return;
    }
    if (!parsed.data.password) {
      setFields({
        currentPassword: "Informe a senha atual",
        password: "Informe a nova senha",
        passwordConfirmation: "Repita a nova senha",
      });
      setError("Verifique os campos.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api(`/api/employees/${employee.id}`, { method: "PATCH", body: JSON.stringify(parsed.data) });
      onChanged();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields ?? {});
      } else setError("Não foi possível alterar a senha.");
      setSaving(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <form onSubmit={onSubmit} role="dialog" aria-modal="true" aria-labelledby="password-dialog-title" className="card w-full max-w-md space-y-4 p-6">
        <div>
          <h2 id="password-dialog-title" className="text-lg font-bold text-ink">Alterar senha</h2>
          <p className="mt-2 text-sm leading-6 text-ink/70">Informe a senha atual de {employee.name} e, em seguida, a nova senha duas vezes.</p>
        </div>
        {error ? <Banner tone="error">{error}</Banner> : null}
        <Field label="1. Senha atual" error={fields.currentPassword}>
          <input className="field" type="password" autoComplete="current-password" autoFocus value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        </Field>
        <Field label="2. Nova senha" error={fields.password}>
          <input className="field" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </Field>
        <Field label="3. Repetir a nova senha" error={fields.passwordConfirmation}>
          <input className="field" type="password" autoComplete="new-password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} />
        </Field>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" disabled={saving} onClick={onClose}>Cancelar</button>
          <button className="btn-primary" disabled={saving}>{saving ? "Salvando" : "Alterar senha"}</button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
