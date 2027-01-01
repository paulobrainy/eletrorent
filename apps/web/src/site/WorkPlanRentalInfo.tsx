import { Check, Download, Info, LoaderCircle, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  getWorkPlanRentalInfo,
  workPlanRentalLabels,
  type WorkPlan,
} from "./content";

interface DialogProps {
  plan: WorkPlan;
  trigger: HTMLButtonElement;
  onClose: () => void;
}

function WorkPlanRentalDialog({ plan, trigger, onClose }: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const generatingRef = useRef(false);
  const [generating, setGenerating] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();
  const info = getWorkPlanRentalInfo(plan);

  useEffect(() => {
    const body = document.body;
    const html = document.documentElement;
    const previousBodyOverflow = body.style.overflow;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyPadding = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    if (scrollbarWidth > 0) {
      const padding = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = String(padding + scrollbarWidth) + "px";
    }
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    const root = document.getElementById("root");
    const previousInert = root?.inert ?? false;
    if (root) root.inert = true;

    const dialog = dialogRef.current;
    dialog?.focus({ preventScroll: true });

    function getFocusable(): HTMLElement[] {
      if (!dialog) return [];
      return Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus({ preventScroll: true });
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === dialog || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    function handleFocusIn(event: FocusEvent) {
      if (dialog && event.target instanceof Node && !dialog.contains(event.target)) {
        dialog.focus({ preventScroll: true });
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
      body.style.overflow = previousBodyOverflow;
      html.style.overflow = previousHtmlOverflow;
      body.style.paddingRight = previousBodyPadding;
      if (root) root.inert = previousInert;
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger, onClose]);

  async function handleDownloadPdf() {
    const dialog = dialogRef.current;
    if (!dialog || generatingRef.current) return;
    generatingRef.current = true;
    setGenerating(true);
    setPdfError(null);
    try {
      const { downloadRentalPdf } = await import("../lib/rentalPdf");
      await downloadRentalPdf(dialog, plan.name);
    } catch {
      setPdfError("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      generatingRef.current = false;
      setGenerating(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/75 p-2 sm:p-6"
      style={{ zIndex: 100, fontFamily: '"Poppins", "Segoe UI", system-ui, sans-serif' }}
      onMouseDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget) onClose();
        pressedOutside.current = false;
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-full w-full min-w-0 max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#B2F25C]/40 bg-[#061A27] text-left text-white shadow-[0_18px_60px_rgba(0,0,0,0.6)] outline-none"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6 sm:py-5">
          <h2 id={titleId} className="site-title min-w-0 break-words py-1 text-lg leading-snug text-white sm:text-2xl">
            {info.title}
          </h2>
          <button
            type="button"
            data-pdf-exclude
            onClick={onClose}
            aria-label={workPlanRentalLabels.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white transition hover:border-[#B2F25C]/70 hover:text-[#B2F25C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B2F25C]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div
          tabIndex={0}
          data-pdf-scroll
          role="region"
          aria-labelledby={titleId}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain break-words px-4 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#B2F25C] sm:px-6 sm:py-5"
        >
          <ol className="space-y-4">
            {info.steps.map((step, index) => (
              <li key={step.title} className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#B2F25C] text-xs font-bold text-[#02080E]"
                >
                  {index + 1}
                </span>
                <div
                  className={
                    step.highlighted
                      ? "min-w-0 flex-1 rounded-xl border border-[#B2F25C]/25 bg-[#B2F25C]/[0.06] p-3"
                      : "min-w-0 flex-1"
                  }
                >
                  <p className={step.highlighted ? "text-sm font-semibold leading-relaxed text-[#B2F25C] sm:text-base" : "text-sm font-semibold leading-relaxed text-white sm:text-base"}>
                    {step.title}
                  </p>
                  {step.description ? (
                    <p className="mt-1 text-[0.8125rem] leading-relaxed text-white/80 sm:text-sm">
                      {step.description}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>

          <section className="mt-6 border-t border-white/10 pt-5">
            <h3 className="text-sm font-semibold text-white sm:text-base">
              {workPlanRentalLabels.responsibilitiesTitle}
            </h3>
            <ul className="mt-3 space-y-2.5">
              {info.responsibilities.map((responsibility) => (
                <li key={responsibility} className="flex items-start gap-2.5 text-[0.8125rem] leading-relaxed text-white/80 sm:text-sm">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#B2F25C]" aria-hidden="true" />
                  <span className="min-w-0">{responsibility}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div data-pdf-exclude className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-white/10 px-4 py-3 sm:px-6 sm:py-4">
          {pdfError ? (
            <p role="alert" className="w-full text-xs text-red-300 sm:text-sm">
              {pdfError}
            </p>
          ) : null}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={generating}
            aria-busy={generating}
            className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-[#B2F25C]/60 px-4 py-2.5 text-sm font-semibold text-[#B2F25C] transition hover:bg-[#B2F25C]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2F25C] disabled:cursor-wait disabled:opacity-60 sm:flex-none sm:px-6"
          >
            {generating ? (
              <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            {generating ? "Gerando PDF..." : "Baixar PDF"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-0 flex-1 rounded-full bg-[#B2F25C] px-6 py-2.5 text-sm font-bold text-[#02080E] transition hover:brightness-95 sm:flex-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2F25C] sm:w-auto"
          >
            {workPlanRentalLabels.close}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function WorkPlanRentalInfo({ plan }: { plan: WorkPlan }) {
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const close = useCallback(() => setTrigger(null), []);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={trigger !== null}
        aria-label={workPlanRentalLabels.button + ": " + plan.name}
        onClick={(event) => setTrigger(event.currentTarget)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-[#B2F25C] transition hover:bg-[#B2F25C]/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B2F25C]"
      >
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{workPlanRentalLabels.button}</span>
      </button>
      {trigger ? <WorkPlanRentalDialog plan={plan} trigger={trigger} onClose={close} /> : null}
    </>
  );
}
