import { employeeSchema, employeeUpdateSchema, roleLabel, type Role } from "@eletrorent/shared";
import { reportApiErrors, reportFormErrors } from "../lib/formValidationDom";
import { Pencil, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { api, ApiError, peek, zodFields } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNotice } from "../components/NoticeDialog";
import { Banner, EmptyState, Field, Loading, PageHeader, StatusPill } from "../components/ui";

type Employee = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
};

const managedRoles: Role[] = ["ATTENDANT", "GERENTE"];

export function TeamPage() {
  const initial = peek<{ items: Employee[] }>("/api/employees");
  const { employee: me, logout } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<Employee[]>(initial?.items ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initial);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [removing, setRemoving] = useState<Employee | null>(null);
  const [passwordFor, setPasswordFor] = useState<Employee | null>(null);
  const notice = useNotice();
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
      {notice.dialog}
      <PageHeader
        title="Equipe"
        description={canManage ? "Quem opera o painel. O cliente não recebe usuário aqui." : "Seus dados de acesso. Outras pessoas da equipe não aparecem aqui."}
        action={canManage ? <button type="button" className="btn-primary" onClick={() => setCreating(true)}>Novo funcionário</button> : undefined}
      />
      {error ? <Banner tone="error">{error}</Banner> : null}
      {items.length === 0 ? (
        <EmptyState title="Nenhuma pessoa na equipe" text="Cadastre quem opera o painel." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-5 py-3 font-semibold">Nome</th>
                <th className="px-5 py-3 font-semibold">E-mail</th>
                <th className="px-5 py-3 font-semibold">Papel</th>
                <th className="px-5 py-3 font-semibold">Situação</th>
                <th className="px-5 py-3 text-right font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map((employee) => (
                <tr key={employee.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 font-semibold">{employee.name}</td>
                  <td className="px-5 py-4">{employee.email}</td>
                  <td className="px-5 py-4">{roleLabel[employee.role]}</td>
                  <td className="px-5 py-4">
                    <StatusPill value={employee.active ? "ACTIVE" : "INACTIVE"} label={employee.active ? "Ativo" : "Desativado"} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className="grid h-9 w-9 place-items-center rounded-xl bg-green-100 text-green-700 hover:bg-green-200"
                        aria-label={canManage ? `Editar ${employee.name}` : `Alterar senha de ${employee.name}`}
                        onClick={() => (canManage ? setEditing(employee) : setPasswordFor(employee))}
                      >
                        <Pencil size={16} />
                      </button>
                      {canManage && me?.id !== employee.id ? (
                        <button
                          type="button"
                          className="grid h-9 w-9 place-items-center rounded-xl bg-red-100 text-red-700 hover:bg-red-200"
                          aria-label={`Excluir ${employee.name}`}
                          onClick={() => setRemoving(employee)}
                        >
                          <Trash2 size={16} />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {creating ? (
        <CreateEmployee
          roles={roleOptions}
          onClose={() => setCreating(false)}
          onCreated={async () => {
            setCreating(false);
            await reload();
            notice.open("Novo usuário cadastrado com sucesso.");
          }}
        />
      ) : null}
      {editing ? (
        <EmployeeDialog
          employee={editing}
          roles={roleOptions}
          onClose={() => setEditing(null)}
          onSaved={async (signedOut) => {
            setEditing(null);
            if (!signedOut) await reload();
            notice.open("Usuário alterado com sucesso.", signedOut ? { then: () => { void logout().then(() => navigate("/login")); } } : undefined);
          }}
        />
      ) : null}
      {removing ? (
        <DeleteEmployeeDialog
          employee={removing}
          onClose={() => setRemoving(null)}
          onDeleted={async () => {
            setRemoving(null);
            await reload();
            notice.open("Pessoa excluída com sucesso.");
          }}
        />
      ) : null}
      {passwordFor ? (
        <PasswordDialog
          employee={passwordFor}
          onClose={() => setPasswordFor(null)}
          onChanged={() => {
            setPasswordFor(null);
            notice.open("Senha alterada com sucesso.");
          }}
        />
      ) : null}
    </div>
  );
}

function CreateEmployee({ roles, onClose, onCreated }: { roles: Role[]; onClose: () => void; onCreated: () => Promise<void> }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "ATTENDANT" });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = employeeSchema.safeParse(form);
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api("/api/employees", { method: "POST", body: JSON.stringify(parsed.data) });
      await onCreated();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
        setFields(err.fields ?? {});
      }
      setSaving(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <form onSubmit={onSubmit} role="dialog" aria-modal="true" aria-labelledby="employee-create-title" className="card w-full max-w-2xl space-y-4 p-6">
        <h2 id="employee-create-title" className="text-lg font-bold">Novo funcionário</h2>
        {error ? <Banner tone="error">{error}</Banner> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <Field fieldName="name" label="Nome" error={fields.name}><input className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
          <Field fieldName="email" label="E-mail" error={fields.email}><input className="field" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
          <Field fieldName="password" label="Senha" error={fields.password}><input className="field" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></Field>
          <Field fieldName="role" label="Papel" error={fields.role}>
            <select className="field" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
              {roles.map((role) => (
                <option key={role} value={role}>{roleLabel[role]}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" disabled={saving} onClick={onClose}>Cancelar</button>
          <button className="btn-primary" disabled={saving}>{saving ? "Salvando" : "Criar acesso"}</button>
        </div>
      </form>
    </div>,
    document.body,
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

function EmployeeDialog({
  employee,
  roles,
  onClose,
  onSaved,
}: {
  employee: Employee;
  roles: Role[];
  onClose: () => void;
  onSaved: (signedOut: boolean) => Promise<void>;
}) {
  const { employee: me } = useAuth();
  const [name, setName] = useState(employee.name);
  const [role, setRole] = useState(employee.role);
  const [active, setActive] = useState(employee.active);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const roleChoices = roles.includes(employee.role) ? roles : [employee.role, ...roles];

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = employeeUpdateSchema.safeParse({ name, role, active, currentPassword: "", password: "", passwordConfirmation: "" });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api(`/api/employees/${employee.id}`, { method: "PATCH", body: JSON.stringify(parsed.data) });
      await onSaved(me?.id === employee.id && !active);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
        setFields(err.fields ?? {});
      } else setError("Não foi possível salvar.");
      setSaving(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <form onSubmit={onSubmit} role="dialog" aria-modal="true" aria-labelledby="employee-edit-title" className="card w-full max-w-2xl space-y-4 p-6">
        <div>
          <h2 id="employee-edit-title" className="text-lg font-bold">Editar {employee.name}</h2>
          <p className="mt-1 text-sm text-ink/60">{employee.email}</p>
        </div>
        {error ? <Banner tone="error">{error}</Banner> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <Field fieldName="name" label="Nome" error={fields.name}><input className="field" value={name} onChange={(event) => setName(event.target.value)} /></Field>
          <Field fieldName="role" label="Papel" error={fields.role}>
            <select className="field" value={role} onChange={(event) => setRole(event.target.value as Role)}>
              {roleChoices.map((option) => (
                <option key={option} value={option}>{roleLabel[option]}</option>
              ))}
            </select>
          </Field>
          <label className="mt-7 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
            Acesso ativo
          </label>
        </div>
        <PasswordChange employee={employee} />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" disabled={saving} onClick={onClose}>Cancelar</button>
          <button className="btn-secondary" disabled={saving}>{saving ? "Salvando" : "Salvar alterações"}</button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

function DeleteEmployeeDialog({ employee, onClose, onDeleted }: { employee: Employee; onClose: () => void; onDeleted: () => Promise<void> }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function remove() {
    setSaving(true);
    setError("");
    try {
      await api(`/api/employees/${employee.id}`, { method: "DELETE" });
      await onDeleted();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível excluir.");
      setSaving(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="employee-delete-title" className="card w-full max-w-sm p-6">
        <h2 id="employee-delete-title" className="text-lg font-bold">Excluir pessoa</h2>
        <p className="mt-2 text-sm leading-6 text-ink/70">Excluir {employee.name}? Essa ação não pode ser desfeita.</p>
        {error ? <div className="mt-3"><Banner tone="error">{error}</Banner></div> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-secondary" disabled={saving} onClick={onClose}>Cancelar</button>
          <button type="button" className="inline-flex h-11 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50" disabled={saving} onClick={() => void remove()}>
            {saving ? "Excluindo" : "Excluir"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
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
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }
    if (!parsed.data.password) {
      setFields({
        currentPassword: "Informe a senha atual",
        password: "Informe a nova senha",
        passwordConfirmation: "Repita a nova senha",
      });
      setError(reportFormErrors({ currentPassword: "Informe a senha atual", password: "Informe a nova senha", passwordConfirmation: "Repita a nova senha" }));
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api(`/api/employees/${employee.id}`, { method: "PATCH", body: JSON.stringify(parsed.data) });
      onChanged();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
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
        <Field fieldName="currentPassword" label="1. Senha atual" error={fields.currentPassword}>
          <input className="field" type="password" autoComplete="current-password" autoFocus value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        </Field>
        <Field fieldName="password" label="2. Nova senha" error={fields.password}>
          <input className="field" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </Field>
        <Field fieldName="passwordConfirmation" label="3. Repetir a nova senha" error={fields.passwordConfirmation}>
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
