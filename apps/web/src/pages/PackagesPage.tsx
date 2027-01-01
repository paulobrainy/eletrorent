import { formatBRL, maskBRLInput, reaisToCents, rentalPackageSchema } from "@eletrorent/shared";
import { reportApiErrors, reportFormErrors } from "../lib/formValidationDom";
import { Pencil, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { api, ApiError, peek, zodFields } from "../lib/api";
import { useNotice } from "../components/NoticeDialog";
import { Banner, EmptyState, Field, Loading, PageHeader } from "../components/ui";

type Package = { id: string; name: string; kind: "HOURS" | "DAILY"; hours: number; dayBracket: number | null; priceCents: number; extraHourCents: number | null };

const bracketLabel: Record<number, string> = {
  1: "1 Diária",
  2: "2 Diárias",
  3: "3 Diárias ou Mais",
};

export function PackagesPage() {
  const initial = peek<{ items: Package[] }>("/api/packages");
  const [items, setItems] = useState<Package[]>(initial?.items ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initial);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Package | null>(null);
  const [removing, setRemoving] = useState<Package | null>(null);
  const notice = useNotice();

  async function reload() {
    const data = await api<{ items: Package[] }>("/api/packages");
    setItems(data.items);
  }

  useEffect(() => {
    reload()
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar os pacotes."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const ordered = [...items].sort(
    (left, right) => left.priceCents - right.priceCents || left.name.localeCompare(right.name, "pt-BR"),
  );

  return (
    <div className="space-y-5">
      {notice.dialog}
      <PageHeader
        title="Pacotes"
        description="Pacotes de horas e de diárias. Na locação por diária, o valor segue a faixa de 1, 2 ou 3 ou mais diárias."
        action={<button type="button" className="btn-primary" onClick={() => setCreating(true)}>Cadastrar Pacote</button>}
      />
      {error ? <Banner tone="error">{error}</Banner> : null}
      {ordered.length === 0 ? (
        <EmptyState title="Nenhum pacote" text="Cadastre o nome, o tipo e o valor. Para diária, escolha a faixa de 1, 2 ou 3 ou mais." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-5 py-3 font-semibold">Pacote</th>
                <th className="px-5 py-3 font-semibold">Tipo</th>
                <th className="px-5 py-3 font-semibold">Detalhe</th>
                <th className="px-5 py-3 font-semibold">Valor</th>
                <th className="px-5 py-3 font-semibold">Hora adicional</th>
                <th className="px-5 py-3 text-right font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {ordered.map((item) => (
                <tr key={item.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 font-semibold">{item.name}</td>
                  <td className="px-5 py-4">{item.kind === "HOURS" ? "Horas" : "Diárias"}</td>
                  <td className="px-5 py-4">{item.kind === "HOURS" ? `${item.hours}h` : bracketLabel[item.dayBracket ?? 0] ?? "—"}</td>
                  <td className="px-5 py-4">{formatBRL(item.priceCents)}</td>
                  <td className="px-5 py-4">{item.extraHourCents == null ? "—" : formatBRL(item.extraHourCents)}</td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button type="button" className="grid h-9 w-9 place-items-center rounded-xl bg-green-100 text-green-700 hover:bg-green-200" aria-label={`Editar ${item.name}`} onClick={() => setEditing(item)}>
                        <Pencil size={16} />
                      </button>
                      <button type="button" className="grid h-9 w-9 place-items-center rounded-xl bg-red-100 text-red-700 hover:bg-red-200" aria-label={`Excluir ${item.name}`} onClick={() => setRemoving(item)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {creating ? (
        <PackageDialog
          onClose={() => setCreating(false)}
          onSaved={async () => {
            setCreating(false);
            await reload();
            notice.open("Pacote cadastrado com sucesso.");
          }}
        />
      ) : null}
      {editing ? (
        <PackageDialog
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await reload();
            notice.open("Pacote alterado com sucesso.");
          }}
        />
      ) : null}
      {removing ? (
        <DeleteDialog
          item={removing}
          onClose={() => setRemoving(null)}
          onDeleted={async () => {
            setRemoving(null);
            await reload();
            notice.open("Pacote excluído com sucesso.");
          }}
        />
      ) : null}
    </div>
  );
}

function PackageDialog({ item, onClose, onSaved }: { item?: Package; onClose: () => void; onSaved: () => Promise<void> }) {
  const titleId = item ? "package-dialog-title" : "package-create-title";
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="card w-full max-w-2xl p-6">
        <PackageForm
          title={item ? "Editar pacote" : "Novo pacote"}
          titleId={titleId}
          submitLabel={item ? "Salvar alterações" : "Cadastrar"}
          success=""
          item={item}
          onSaved={onSaved}
          onCancel={onClose}
        />
      </div>
    </div>,
    document.body,
  );
}

function DeleteDialog({ item, onClose, onDeleted }: { item: Package; onClose: () => void; onDeleted: () => Promise<void> }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function remove() {
    setSaving(true);
    setError("");
    try {
      await api(`/api/packages/${item.id}`, { method: "DELETE" });
      await onDeleted();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível excluir.");
      setSaving(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="package-delete-title" className="card w-full max-w-sm p-6">
        <h2 id="package-delete-title" className="text-lg font-bold">Excluir pacote</h2>
        <p className="mt-2 text-sm leading-6 text-ink/70">Excluir {item.name}? Essa ação não pode ser desfeita.</p>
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

function PackageForm({
  title,
  titleId,
  submitLabel,
  success,
  item,
  onSaved,
  onCancel,
}: {
  title: string;
  titleId?: string;
  submitLabel: string;
  success: string;
  item?: Package;
  onSaved: () => Promise<void>;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [kind, setKind] = useState<"HOURS" | "DAILY">(item?.kind ?? "HOURS");
  const [hours, setHours] = useState(item && item.kind === "HOURS" ? String(item.hours) : "");
  const [dayBracket, setDayBracket] = useState(item?.dayBracket ? String(item.dayBracket) : "1");
  const [price, setPrice] = useState(item ? formatBRL(item.priceCents) : "");
  const [extraHour, setExtraHour] = useState(item?.extraHourCents == null ? "" : formatBRL(item.extraHourCents));
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const notice = useNotice();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (notice.active) return;
    const parsed = rentalPackageSchema.safeParse({
      name,
      kind,
      hours: kind === "HOURS" ? Number(hours) : 0,
      dayBracket: kind === "DAILY" ? Number(dayBracket) : null,
      priceCents: reaisToCents(price) ?? -1,
      extraHourCents: reaisToCents(extraHour) ?? -1,
    });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }
    setSaving(true);
    setError("");
    setFields({});
    try {
      await api(item ? `/api/packages/${item.id}` : "/api/packages", {
        method: item ? "PATCH" : "POST",
        body: JSON.stringify(parsed.data),
      });
      if (!item) {
        setName("");
        setKind("HOURS");
        setHours("");
        setDayBracket("1");
        setPrice("");
        setExtraHour("");
      }
      await onSaved();
      if (success) notice.open(success);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
        setFields(err.fields ?? {});
      } else setError("Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {notice.dialog}
      <h2 id={titleId} className="text-lg font-bold">{title}</h2>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field fieldName="name" label="Nome do pacote" error={fields.name}>
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field fieldName="kind" label="Tipo" error={fields.kind}>
          <select className="field" value={kind} onChange={(event) => setKind(event.target.value as "HOURS" | "DAILY")}>
            <option value="HOURS">Horas</option>
            <option value="DAILY">Diárias</option>
          </select>
        </Field>
        {kind === "HOURS" ? (
          <Field fieldName="hours" label="Horas" error={fields.hours}>
            <input className="field" inputMode="numeric" value={hours} onChange={(event) => setHours(event.target.value)} placeholder="4" />
          </Field>
        ) : (
          <Field fieldName="dayBracket" label="Faixa de Diárias" error={fields.dayBracket}>
            <select className="field" value={dayBracket} onChange={(event) => setDayBracket(event.target.value)}>
              <option value="1">{bracketLabel[1]}</option>
              <option value="2">{bracketLabel[2]}</option>
              <option value="3">{bracketLabel[3]}</option>
            </select>
          </Field>
        )}
        <div className="hidden md:block" />
        <Field fieldName="priceCents" label={kind === "HOURS" ? "Valor Hora (R$)" : "Valor Diária (R$)"} error={fields.priceCents}>
          <input className="field" inputMode="numeric" value={price} onChange={(event) => setPrice(maskBRLInput(event.target.value))} placeholder="R$ 0,00" />
        </Field>
        <Field fieldName="extraHourCents" label="Valor Hora Adicional (R$)" error={fields.extraHourCents}>
          <input className="field" inputMode="numeric" value={extraHour} onChange={(event) => setExtraHour(maskBRLInput(event.target.value))} placeholder="R$ 0,00" />
        </Field>
      </div>
      {kind === "DAILY" ? <p className="text-sm text-ink/70">Este valor é o preço de uma diária quando a locação cai nesta faixa.</p> : null}
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel ? <button type="button" className="btn-secondary" disabled={saving || notice.active} onClick={onCancel}>Cancelar</button> : null}
        <button className={item ? "btn-secondary" : "btn-primary"} disabled={saving || notice.active}>{saving ? "Salvando" : submitLabel}</button>
      </div>
    </form>
  );
}
