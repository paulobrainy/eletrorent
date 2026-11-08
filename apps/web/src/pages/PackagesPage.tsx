import { formatBRL, maskBRLInput, reaisToCents, rentalPackageSchema } from "@veltroni/shared";
import { FormEvent, useEffect, useState } from "react";
import { api, ApiError, zodFields } from "../lib/api";
import { useNotice } from "../components/NoticeDialog";
import { Banner, EmptyState, Field, Loading, PageHeader } from "../components/ui";

type Package = { id: string; name: string; kind: "HOURS" | "DAILY"; hours: number; dayBracket: number | null; priceCents: number };

const bracketLabel: Record<number, string> = {
  1: "1 Diária",
  2: "2 Diárias",
  3: "3 Diárias ou Mais",
};

export function PackagesPage() {
  const [items, setItems] = useState<Package[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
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

  return (
    <div className="space-y-5">
      {notice.dialog}
      <PageHeader title="Pacotes" description="Pacotes de horas e de diárias. Na locação por diária, o valor segue a faixa de 1, 2 ou 3 ou mais diárias." />
      {error ? <Banner tone="error">{error}</Banner> : null}
      <PackageForm
        title="Novo pacote"
        submitLabel="Cadastrar"
        success="Pacote cadastrado com sucesso."
        onSaved={reload}
      />
      {items.length === 0 ? (
        <EmptyState title="Nenhum pacote" text="Cadastre o nome, o tipo e o valor. Para diária, escolha a faixa de 1, 2 ou 3 ou mais." />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <PackageForm
              key={item.id}
              title={item.name}
              submitLabel="Salvar alterações"
              success="Pacote alterado com sucesso."
              item={item}
              onSaved={reload}
              onDeleted={async () => {
                await reload();
                notice.open("Pacote excluído com sucesso.");
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PackageForm({
  title,
  submitLabel,
  success,
  item,
  onSaved,
  onDeleted,
}: {
  title: string;
  submitLabel: string;
  success: string;
  item?: Package;
  onSaved: () => Promise<void>;
  onDeleted?: () => Promise<void>;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [kind, setKind] = useState<"HOURS" | "DAILY">(item?.kind ?? "HOURS");
  const [hours, setHours] = useState(item && item.kind === "HOURS" ? String(item.hours) : "");
  const [dayBracket, setDayBracket] = useState(item?.dayBracket ? String(item.dayBracket) : "1");
  const [price, setPrice] = useState(item ? formatBRL(item.priceCents) : "");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const notice = useNotice();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (notice.active) return;
    const parsed = rentalPackageSchema.safeParse({
      name,
      kind,
      hours: kind === "HOURS" ? Number(hours) : 0,
      dayBracket: kind === "DAILY" ? Number(dayBracket) : null,
      priceCents: reaisToCents(price) ?? -1,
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
      }
      await onSaved();
      notice.open(success);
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
    if (!item || notice.active) return;
    setSaving(true);
    setError("");
    try {
      await api(`/api/packages/${item.id}`, { method: "DELETE" });
      await onDeleted?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível excluir.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      {notice.dialog}
      <h2 className="font-bold">{title}</h2>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nome do pacote" error={fields.name}>
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Tipo" error={fields.kind}>
          <select className="field" value={kind} onChange={(event) => setKind(event.target.value as "HOURS" | "DAILY")}>
            <option value="HOURS">Horas</option>
            <option value="DAILY">Diárias</option>
          </select>
        </Field>
        {kind === "HOURS" ? (
          <Field label="Horas" error={fields.hours}>
            <input className="field" inputMode="numeric" value={hours} onChange={(event) => setHours(event.target.value)} placeholder="4" />
          </Field>
        ) : (
          <Field label="Faixa de Diárias" error={fields.dayBracket}>
            <select className="field" value={dayBracket} onChange={(event) => setDayBracket(event.target.value)}>
              <option value="1">{bracketLabel[1]}</option>
              <option value="2">{bracketLabel[2]}</option>
              <option value="3">{bracketLabel[3]}</option>
            </select>
          </Field>
        )}
        <Field label={kind === "HOURS" ? "Valor Hora (R$)" : "Valor Diária (R$)"} error={fields.priceCents}>
          <input className="field" inputMode="numeric" value={price} onChange={(event) => setPrice(maskBRLInput(event.target.value))} placeholder="R$ 0,00" />
        </Field>
      </div>
      {kind === "DAILY" ? <p className="text-sm text-ink/70">Este valor é o preço de uma diária quando a locação cai nesta faixa.</p> : null}
      <div className="flex flex-wrap gap-2">
        <button className={item ? "btn-secondary" : "btn-primary"} disabled={saving || notice.active}>{saving ? "Salvando" : submitLabel}</button>
        {item ? (
          confirmDelete ? (
            <button type="button" className="btn-secondary" disabled={saving || notice.active} onClick={() => void remove()}>Confirmar exclusão</button>
          ) : (
            <button type="button" className="btn-secondary" onClick={() => setConfirmDelete(true)}>Excluir</button>
          )
        ) : null}
      </div>
    </form>
  );
}
