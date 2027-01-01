import {
  isValidationApiError,
  matchesField,
  validationMessage,
  type FieldErrors,
  type FieldLabel,
} from "./formValidation";

type Report = {
  form: HTMLElement | null;
  errors: FieldErrors;
  cleared: Set<string>;
  labels: FieldLabel[];
  initial: string;
  current: string;
};

let activeForm: HTMLFormElement | null = null;
let version = 0;
let report: Report | null = null;
let timer: number | undefined;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

if (typeof document !== "undefined") {
  document.addEventListener(
    "submit",
    (event) => {
      if (event.target instanceof HTMLFormElement) activeForm = event.target;
    },
    true,
  );
}

export function subscribeValidation(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const zero = () => 0;
const empty = () => null;
export const serverValidationVersion = zero;
export const serverValidationReport = empty;

export function validationVersion() {
  return version;
}

export function getValidationReport() {
  return report;
}

function fieldsIn(form: HTMLElement | null): HTMLElement[] {
  if (!form || !form.isConnected) return [];
  return Array.from(form.querySelectorAll<HTMLElement>("[data-field]"));
}

function visible(element: HTMLElement) {
  return element.getClientRects().length > 0;
}

export function reportFormErrors(errors: FieldErrors, form?: HTMLElement | null): string {
  const target = form ?? (activeForm?.isConnected ? activeForm : null);
  const labels = fieldsIn(target)
    .filter(visible)
    .map((element) => ({ name: element.dataset.field ?? "", label: element.dataset.fieldLabel ?? "" }))
    .filter((field) => field.name);
  const message = validationMessage(errors, labels);
  version += 1;
  report = { form: target, errors, cleared: new Set(), labels, initial: message, current: message };
  emit();

  if (timer !== undefined) window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    timer = undefined;
    const first = fieldsIn(target).find(
      (element) =>
        visible(element) &&
        Boolean(element.dataset.field) &&
        Object.keys(errors).some((key) => Boolean(errors[key]) && matchesField(key, element.dataset.field!)),
    );
    if (!first) return;
    const control =
      first.matches("input, select, textarea")
        ? first
        : Array.from(first.querySelectorAll<HTMLElement>("input:not([type=hidden]), select, textarea, button, [tabindex]")).find(
            (element) => !element.hasAttribute("disabled") && !element.hasAttribute("readonly"),
          );
    const focusTarget = control ?? first;
    if (!control) focusTarget.setAttribute("tabindex", "-1");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    first.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    focusTarget.focus({ preventScroll: true });
  }, 50);

  return message;
}

export function reportApiErrors(error: { code?: string; message: string; fields?: FieldErrors }): string {
  if (!isValidationApiError(error)) return error.message;
  return reportFormErrors(error.fields ?? {});
}

export function dismissFieldError(element: HTMLElement | null) {
  if (!report || !element) return;
  if (report.form && !report.form.contains(element)) return;
  const name = element.dataset.field;
  if (!name) return;
  const cleared = new Set(report.cleared);
  cleared.add(name);
  const remaining: FieldErrors = {};
  for (const [key, message] of Object.entries(report.errors)) {
    if (![...cleared].some((field) => matchesField(key, field))) remaining[key] = message;
  }
  report = {
    ...report,
    cleared,
    current: Object.keys(remaining).length ? validationMessage(remaining, report.labels) : "",
  };
  emit();
}
