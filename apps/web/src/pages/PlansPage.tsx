import { reportApiErrors, reportFormErrors } from "../lib/formValidationDom";
import {
  formatBRL,
  maskBRLInput,
  reaisToCents,
  rentalPlanSchema,
  type PlanBillingCycle,
} from "@eletrorent/shared";
import { BatteryCharging, Check, Pencil, Power, Trash2, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNotice } from "../components/NoticeDialog";
import { Banner, EmptyState, Field, Loading, PageHeader } from "../components/ui";
import { api, ApiError, peek, zodFields } from "../lib/api";

export type RentalPlanItem = {
  id: string;
  slug: string;
  name: string;
  billingCycle: PlanBillingCycle;
  priceCents: number;
  includedKm: number;
  extraKmCents: number;
  depositCents: number;
  batteriesCount: number;
  minMonths: number;
  earlyTerminationFeePct: number;
  includedItems: string;
  notes: string | null;
  active: boolean;
  sortOrder: number;
  contractsCount: number;
};

export function PlansPage() {
  const initial = peek<{ items: RentalPlanItem[] }>("/api/plans");
  const [items, setItems] = useState<RentalPlanItem[]>(initial?.items ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initial);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<RentalPlanItem | null>(null);
  const [removing, setRemoving] = useState<RentalPlanItem | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const notice = useNotice();

  async function reload() {
    const data = await api<{ items: RentalPlanItem[] }>("/api/plans");
    setItems(data.items);
  }

  useEffect(() => {
    reload()
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar os planos."))
      .finally(() => setLoading(false));
  }, []);

  async function toggleActive(plan: RentalPlanItem) {
    setTogglingId(plan.id);
    setError("");
    try {
      await api(`/api/plans/${plan.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: plan.name,
          billingCycle: plan.billingCycle,
          priceCents: plan.priceCents,
          includedKm: plan.includedKm,
          extraKmCents: plan.extraKmCents,
          depositCents: plan.depositCents,
          batteriesCount: plan.batteriesCount,
          minMonths: plan.minMonths,
          earlyTerminationFeePct: plan.earlyTerminationFeePct,
          includedItems: plan.includedItems,
          notes: plan.notes ?? "",
          active: !plan.active,
          sortOrder: plan.sortOrder,
        }),
      });
      await reload();
      notice.open(plan.active ? `Plano ${plan.name} desativado.` : `Plano ${plan.name} ativado.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível alterar o status do plano.");
    } finally {
      setTogglingId(null);
    }
  }

  if (loading) return <Loading />;

  return (
    <div className="space-y-5">
      {notice.dialog}
      <PageHeader
        title="Planos de Locação Mensal"
        description="Planos profissionais com fidelidade mínima (padrão 3 meses), franquia de quilometragem, KM excedente e caução. Os valores são congelados em cada contrato no momento da emissão."
        action={
          <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
            Cadastrar Plano
          </button>
        }
      />
      {error ? <Banner tone="error">{error}</Banner> : null}
      {items.length === 0 ? (
        <EmptyState
          title="Nenhum plano cadastrado"
          text="Cadastre os planos de locação profissional/mensal para utilizá-los nos contratos."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:items-stretch">
          {items.map((item) => (
            <PlanCard
              key={item.id}
              plan={item}
              busy={togglingId === item.id}
              onEdit={() => setEditing(item)}
              onToggleActive={() => void toggleActive(item)}
              onRemove={() => setRemoving(item)}
            />
          ))}
        </div>
      )}

      {creating || editing ? (
        <PlanModal
          plan={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={async (msg) => {
            setCreating(false);
            setEditing(null);
            await reload();
            notice.open(msg);
          }}
        />
      ) : null}

      {removing ? (
        <DeletePlanModal
          plan={removing}
          onClose={() => setRemoving(null)}
          onRemoved={async (deactivated) => {
            setRemoving(null);
            await reload();
            notice.open(
              deactivated
                ? "O plano possui contratos vinculados e foi desativado com segurança."
                : "Plano excluído com sucesso.",
            );
          }}
        />
      ) : null}
    </div>
  );
}

function formatPlanMoney(cents: number) {
  const formatted = formatBRL(cents);
  return cents % 100 === 0 ? formatted.replace(/,00$/, "") : formatted;
}

function normalizePlanText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function capitalizePlanText(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

const batteryItemPattern = /^\d+\s*baterias?$/;

function planChecklist(plan: RentalPlanItem) {
  const entries = plan.includedItems
    .split(/[,;\n]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const items: { key: string; label: string; included: boolean }[] = [];
  let hasDeliveryBox = false;
  entries.forEach((entry, index) => {
    const normalized = normalizePlanText(entry);
    if (batteryItemPattern.test(normalized)) return;
    const isBox = normalized.includes("bau");
    if (isBox) {
      hasDeliveryBox = true;
      return;
    }
    items.push({ key: `item-${index}`, label: capitalizePlanText(entry), included: true });
  });
  items.push({
    key: "delivery-box",
    label: "Baú para entregas",
    included: hasDeliveryBox,
  });
  return items;
}

function PlanCard({
  plan,
  busy,
  onEdit,
  onToggleActive,
  onRemove,
}: {
  plan: RentalPlanItem;
  busy: boolean;
  onEdit: () => void;
  onToggleActive: () => void;
  onRemove: () => void;
}) {
  const recommended = plan.slug === "delivery-plus" && plan.active;
  const weekly = plan.billingCycle === "WEEKLY";
  const checklist = planChecklist(plan);
  const period = weekly ? "semanal" : "mensal";

  return (
    <article
      className={`relative flex flex-col rounded-3xl p-6 transition sm:p-7 ${
        recommended
          ? "border-2 border-[#B2F25C] bg-[#061A27] shadow-[0_0_0_4px_rgba(178,242,92,0.14),0_18px_40px_rgba(7,19,29,0.22)]"
          : "border border-white/15 bg-[#07131D] shadow-[0_14px_34px_rgba(7,19,29,0.18)]"
      } ${plan.active ? "" : "opacity-60"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-2xl font-extrabold italic tracking-tight text-white">{plan.name}</h3>
          <p className="mt-1 text-xs font-medium text-white/65">
            Período {period} · mín. {plan.minMonths} {plan.minMonths === 1 ? "mês" : "meses"}
          </p>
        </div>
        {!plan.active ? (
          <span className="inline-flex shrink-0 items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold text-white">
            Inativo
          </span>
        ) : recommended ? (
          <span className="inline-flex shrink-0 items-center rounded-full bg-[#B2F25C] px-3 py-1 text-xs font-bold text-[#02080E]">
            Recomendado
          </span>
        ) : null}
      </div>

      <div className="mt-6 flex items-baseline gap-1.5 border-b border-white/10 pb-6">
        <span className="text-4xl font-extrabold tracking-tight text-white sm:text-[2.65rem]">
          {formatPlanMoney(plan.priceCents)}
        </span>
        <span className="text-sm font-medium text-white/70">{weekly ? "/semana" : "/mês"}</span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#B2F25C]/25 bg-[#B2F25C]/[0.06] px-3.5 py-3">
          <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-white/65">
            Franquia {period}
          </span>
          <span className="mt-0.5 block text-lg font-extrabold text-[#B2F25C]">
            {plan.includedKm > 0 ? `${plan.includedKm} km` : "Livre"}
          </span>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
          <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-white/65">Baterias</span>
          <span className="mt-0.5 inline-flex items-center gap-1.5 text-lg font-extrabold text-white">
            <BatteryCharging className="h-4 w-4 text-[#B2F25C]" aria-hidden="true" />
            {plan.batteriesCount} {plan.batteriesCount === 1 ? "bateria" : "baterias"}
          </span>
        </div>
      </div>

      <ul className="mt-6 space-y-2.5 text-sm">
        {checklist.map((entry) => (
          <li
            key={entry.key}
            className={`flex items-center gap-2.5 ${entry.included ? "text-white/90" : "text-white/45"}`}
          >
            {entry.included ? (
              <Check className="h-4 w-4 shrink-0 text-[#B2F25C]" strokeWidth={2.6} aria-hidden="true" />
            ) : (
              <X className="h-4 w-4 shrink-0 text-white/35" strokeWidth={2.4} aria-hidden="true" />
            )}
            <span>
              {entry.label}{" "}
              <span className="text-xs text-white/60">({entry.included ? "incluso" : "não incluso"})</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs">
        <dl className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-white/60">KM excedente</dt>
            <dd className="mt-0.5 text-sm font-bold text-white">{formatBRL(plan.extraKmCents)}/km</dd>
          </div>
          <div>
            <dt className="text-white/60">Caução</dt>
            <dd className="mt-0.5 text-sm font-bold text-white">{formatPlanMoney(plan.depositCents)}</dd>
          </div>
        </dl>
        <p className="mt-3 border-t border-white/10 pt-2.5 text-[0.7rem] text-white/55">
          Prazo mín.: {plan.minMonths} {plan.minMonths === 1 ? "mês" : "meses"} · Multa: {plan.earlyTerminationFeePct}%
          {plan.contractsCount > 0
            ? ` · ${plan.contractsCount} ${plan.contractsCount === 1 ? "contrato" : "contratos"}`
            : ""}
        </p>
      </div>

      {plan.notes ? <p className="mt-3 text-xs leading-relaxed text-white/55">{plan.notes}</p> : null}

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Editar ${plan.name}`}
          className={`inline-flex w-full items-center justify-center gap-2.5 rounded-full px-5 py-3.5 text-sm font-bold transition sm:text-base ${
            recommended
              ? "bg-[linear-gradient(100deg,#BDF76C_0%,#AEF24F_45%,#A3EC45_100%)] text-[#08160B] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_24px_rgba(174,242,79,0.28)] hover:brightness-105"
              : "border-[1.5px] border-[#B2F25C]/70 bg-[#02080E]/65 text-white hover:border-[#B2F25C] hover:bg-[#B2F25C]/[0.12]"
          }`}
        >
          <Pencil className={`h-4 w-4 shrink-0 ${recommended ? "" : "text-[#B2F25C]}"}`} aria-hidden="true" />
          <span>Editar plano</span>
        </button>
        <div className="mt-3 flex items-center justify-center gap-4 text-xs font-semibold">
          <button
            type="button"
            disabled={busy}
            onClick={onToggleActive}
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-white/75 transition hover:text-[#B2F25C] disabled:opacity-50"
          >
            <Power className="h-3.5 w-3.5" aria-hidden="true" />
            {busy ? "Salvando..." : plan.active ? "Desativar" : "Ativar"}
          </button>
          <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remover ${plan.name}`}
            title={plan.contractsCount > 0 ? "Desativar" : "Excluir"}
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-white/75 transition hover:text-red-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Excluir
          </button>
        </div>
      </div>
    </article>
  );
}

function PlanModal({
  plan,
  onClose,
  onSaved,
}: {
  plan: RentalPlanItem | null;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const [name, setName] = useState(plan?.name ?? "");
  const [billingCycle, setBillingCycle] = useState<PlanBillingCycle>(plan?.billingCycle ?? "WEEKLY");
  const [price, setPrice] = useState(plan ? formatBRL(plan.priceCents) : "");
  const [includedKm, setIncludedKm] = useState(plan ? String(plan.includedKm) : "270");
  const [extraKm, setExtraKm] = useState(plan ? formatBRL(plan.extraKmCents) : "R$ 0,40");
  const [deposit, setDeposit] = useState(plan ? formatBRL(plan.depositCents) : "R$ 400,00");
  const [batteriesCount, setBatteriesCount] = useState(plan ? String(plan.batteriesCount) : "1");
  const [minMonths, setMinMonths] = useState(plan ? String(plan.minMonths) : "3");
  const [earlyTerminationFeePct, setEarlyTerminationFeePct] = useState(
    plan ? String(plan.earlyTerminationFeePct) : "20",
  );
  const [includedItems, setIncludedItems] = useState(plan?.includedItems ?? "");
  const [notes, setNotes] = useState(plan?.notes ?? "");
  const [active, setActive] = useState(plan?.active ?? true);
  const [sortOrder, setSortOrder] = useState(plan ? String(plan.sortOrder) : "10");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = rentalPlanSchema.safeParse({
      name,
      billingCycle,
      priceCents: reaisToCents(price) ?? -1,
      includedKm: Number(includedKm),
      extraKmCents: reaisToCents(extraKm) ?? -1,
      depositCents: reaisToCents(deposit) ?? -1,
      batteriesCount: Number(batteriesCount),
      minMonths: Number(minMonths),
      earlyTerminationFeePct: Number(earlyTerminationFeePct),
      includedItems,
      notes,
      active,
      sortOrder: Number(sortOrder) || 0,
    });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }

    setSaving(true);
    setError("");
    try {
      if (plan) {
        await api(`/api/plans/${plan.id}`, { method: "PATCH", body: JSON.stringify(parsed.data) });
        await onSaved("Plano atualizado com sucesso.");
      } else {
        await api("/api/plans", { method: "POST", body: JSON.stringify(parsed.data) });
        await onSaved("Plano cadastrado com sucesso.");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
        setFields(err.fields ?? {});
      } else {
        setError("Não foi possível salvar o plano.");
      }
    } finally {
      setSaving(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <form
        onSubmit={onSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-modal-title"
        className="card max-h-[calc(100vh-2rem)] w-full max-w-2xl space-y-4 overflow-y-auto p-6"
      >
        <h2 id="plan-modal-title" className="text-lg font-bold">
          {plan ? `Editar plano: ${plan.name}` : "Cadastrar Plano"}
        </h2>
        {error ? <Banner tone="error">{error}</Banner> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field fieldName="name" label="Nome do plano" error={fields.name}>
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Delivery Plus" />
          </Field>
          <Field fieldName="billingCycle" label="Periodicidade da cobrança" error={fields.billingCycle}>
            <select
              className="field"
              value={billingCycle}
              onChange={(e) => setBillingCycle(e.target.value as PlanBillingCycle)}
            >
              <option value="WEEKLY">Semanal</option>
              <option value="MONTHLY">Mensal</option>
            </select>
          </Field>
          <Field fieldName="priceCents" label={billingCycle === "WEEKLY" ? "Valor semanal" : "Valor mensal"} error={fields.priceCents}>
            <input
              className="field"
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(maskBRLInput(e.target.value))}
              placeholder="R$ 295,00"
            />
          </Field>
          <Field fieldName="depositCents" label="Caução" error={fields.depositCents}>
            <input
              className="field"
              inputMode="numeric"
              value={deposit}
              onChange={(e) => setDeposit(maskBRLInput(e.target.value))}
              placeholder="R$ 400,00"
            />
          </Field>
          <Field fieldName="includedKm" label={billingCycle === "WEEKLY" ? "Franquia semanal (km)" : "Franquia mensal (km)"} error={fields.includedKm}>
            <input
              className="field"
              type="number"
              min={0}
              value={includedKm}
              onChange={(e) => setIncludedKm(e.target.value)}
            />
          </Field>
          <Field fieldName="extraKmCents" label="Valor por KM excedente" error={fields.extraKmCents}>
            <input
              className="field"
              inputMode="numeric"
              value={extraKm}
              onChange={(e) => setExtraKm(maskBRLInput(e.target.value))}
              placeholder="R$ 0,40"
            />
          </Field>
          <Field fieldName="batteriesCount" label="Baterias inclusas" error={fields.batteriesCount}>
            <input
              className="field"
              type="number"
              min={1}
              max={10}
              value={batteriesCount}
              onChange={(e) => setBatteriesCount(e.target.value)}
            />
          </Field>
          <Field fieldName="minMonths" label="Prazo mínimo (meses)" error={fields.minMonths}>
            <input
              className="field"
              type="number"
              min={1}
              max={36}
              value={minMonths}
              onChange={(e) => setMinMonths(e.target.value)}
            />
          </Field>
          <Field fieldName="earlyTerminationFeePct" label="Multa rescisória (% proporcional aos dias restantes)" error={fields.earlyTerminationFeePct}>
            <input
              className="field"
              type="number"
              min={0}
              max={100}
              value={earlyTerminationFeePct}
              onChange={(e) => setEarlyTerminationFeePct(e.target.value)}
            />
          </Field>
          <Field fieldName="sortOrder" label="Ordem de exibição" error={fields.sortOrder}>
            <input
              className="field"
              type="number"
              min={0}
              max={999}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </Field>
        </div>
        <Field fieldName="includedItems" label="Itens inclusos no plano" error={fields.includedItems}>
          <input
            className="field"
            value={includedItems}
            onChange={(e) => setIncludedItems(e.target.value)}
            placeholder="Ex.: 2 baterias, carregador, baú, manutenção preventiva"
          />
        </Field>
        <Field fieldName="notes" label="Observações internas" error={fields.notes}>
          <textarea className="area min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          <span>Plano ativo para novos contratos</span>
        </label>
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" disabled={saving} onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-primary" disabled={saving}>
            {saving ? "Salvando" : "Salvar plano"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

function DeletePlanModal({
  plan,
  onClose,
  onRemoved,
}: {
  plan: RentalPlanItem;
  onClose: () => void;
  onRemoved: (deactivated: boolean) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      const res = await api<{ ok: boolean; deactivated: boolean }>(`/api/plans/${plan.id}`, { method: "DELETE" });
      await onRemoved(res.deactivated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível remover o plano.");
      setBusy(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div role="dialog" aria-modal="true" className="card w-full max-w-md space-y-4 p-6">
        <h2 className="text-lg font-bold">
          {plan.contractsCount > 0 ? `Desativar plano ${plan.name}?` : `Excluir plano ${plan.name}?`}
        </h2>
        <p className="text-sm text-ink/70">
          {plan.contractsCount > 0
            ? "Este plano já possui contratos vinculados. Ele será apenas desativado para novos contratos, preservando todo o histórico."
            : "O plano será removido permanentemente do cadastro."}
        </p>
        {error ? <Banner tone="error">{error}</Banner> : null}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" disabled={busy} onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="btn-primary" disabled={busy} onClick={() => void confirm()}>
            {busy ? "Processando" : plan.contractsCount > 0 ? "Desativar" : "Excluir"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
