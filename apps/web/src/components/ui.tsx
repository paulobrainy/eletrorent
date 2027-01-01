import { contractStatusLabel, type ContractStatus } from "@eletrorent/shared";
import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  dismissFieldError,
  getValidationReport,
  serverValidationReport,
  serverValidationVersion,
  subscribeValidation,
  validationVersion,
} from "../lib/formValidationDom";
import { Link } from "react-router-dom";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-forest">{eyebrow}</p> : null}
        <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/70">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Banner({ tone = "info", children }: { tone?: "info" | "error" | "ok"; children: ReactNode }) {
  const toneClass =
    tone === "error" ? "border-ink bg-ink text-white" : tone === "ok" ? "border-limebrand bg-limebrand/30 text-forest" : "border-mist bg-white text-ink";
  const report = useSyncExternalStore(subscribeValidation, getValidationReport, serverValidationReport);
  const content =
    tone === "error" && typeof children === "string" && report && children === report.initial && report.form?.isConnected
      ? report.current
      : children;
  if (tone === "error" && content === "") return null;
  return <div role={tone === "error" ? "alert" : undefined} className={`rounded-2xl border px-4 py-3 text-sm leading-6 ${toneClass}`}>{content}</div>;
}


export function Field({ label, error, children, fieldName }: { label: string; error?: string; children: ReactNode; fieldName?: string }) {
  const id = useId();
  const ref = useRef<HTMLLabelElement>(null);
  const version = useSyncExternalStore(subscribeValidation, validationVersion, serverValidationVersion);
  const [dismissed, setDismissed] = useState<{ version: number; error: string } | null>(null);
  const activeError = error && !(dismissed && dismissed.error === error && dismissed.version === version) ? error : undefined;
  const invalid = Boolean(activeError);

  useLayoutEffect(() => {
    if (!error) setDismissed(null);
  }, [error]);

  useLayoutEffect(() => {
    const controls = Array.from(ref.current?.querySelectorAll<HTMLElement>("input:not([type=hidden]), select, textarea") ?? []);
    for (const control of controls) {
      if (invalid) {
        control.setAttribute("aria-invalid", "true");
        control.setAttribute("aria-describedby", id);
      } else {
        control.removeAttribute("aria-invalid");
        if (control.getAttribute("aria-describedby") === id) control.removeAttribute("aria-describedby");
      }
    }
  }, [invalid, id, children]);

  function onEdit() {
    if (!activeError) return;
    setDismissed({ version, error: activeError });
    dismissFieldError(ref.current);
  }

  return (
    <label
      ref={ref}
      className="block"
      data-field={fieldName ?? ""}
      data-field-label={label}
      data-field-invalid={invalid ? "true" : undefined}
      onInput={onEdit}
      onChange={onEdit}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("li > button[type=button]")) onEdit();
      }}
    >
      <span className="label">{label}</span>
      {children}
      {activeError ? <span id={id} className="mt-1 block text-sm font-medium text-red-700">{activeError}</span> : null}
    </label>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card px-6 py-12 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/70">{text}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

const contractFarol: Record<ContractStatus, { chip: string; lamp: string }> = {
  DRAFT: { chip: "bg-yellow-100 text-yellow-950", lamp: "bg-yellow-400" },
  AWAITING_SIGNATURE: { chip: "bg-amber-100 text-amber-950", lamp: "bg-amber-500" },
  ACTIVE: { chip: "bg-green-100 text-green-950", lamp: "bg-green-600" },
  COMPLETED: { chip: "bg-emerald-100 text-emerald-950", lamp: "bg-emerald-600" },
  CANCELLED: { chip: "bg-red-100 text-red-900", lamp: "bg-red-600" },
};

export function ContractStatusPill({ status }: { status: ContractStatus }) {
  const tone = contractFarol[status];
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${tone.chip}`}>
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone.lamp}`} aria-hidden="true" />
      {contractStatusLabel[status]}
    </span>
  );
}

export function StatusPill({ value, label }: { value: string; label: string }) {
  const className =
    value === "AVAILABLE" || value === "ACTIVE" || value === "SENT"
      ? "bg-limebrand/50 text-forest"
      : value === "RENTED"
        ? "bg-forest text-limebrand"
        : value === "FAILED"
          ? "bg-ink text-white"
          : "border border-ink/10 bg-canvas text-ink";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{label}</span>;
}

export function Loading({ full = false }: { full?: boolean }) {
  return (
    <div className={`grid place-items-center text-sm font-medium text-ink/60 ${full ? "min-h-screen" : "py-16"}`}>
      Carregando
    </div>
  );
}

export function PrimaryLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="btn-primary">
      {children}
    </Link>
  );
}
