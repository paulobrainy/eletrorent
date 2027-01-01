import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions, type PDFDocumentLoadingTask, type RenderTask } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { ApiError } from "../../lib/api";
import type { PdfEndpoint, PdfPreviewCache } from "../../lib/pdfPreviewCache";

GlobalWorkerOptions.workerSrc = workerUrl;

// 1 ponto do PDF equivale a 96/72 pixels CSS: mantém a página próxima do tamanho real.
const CSS_SCALE = 96 / 72;

export default function PdfDocumentViewer({
  cache,
  endpoint,
  label,
}: {
  cache: PdfPreviewCache;
  endpoint: PdfEndpoint;
  label: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ status: "loading" | "ready" | "error"; message?: string }>({
    status: "loading",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const pages = pagesRef.current;
    if (!container || !pages) return;

    let cancelled = false;
    let loadingTask: PDFDocumentLoadingTask | null = null;
    let renderTask: RenderTask | null = null;

    function clearPages() {
      if (!pages) return;
      for (const canvas of Array.from(pages.querySelectorAll("canvas"))) {
        canvas.width = 0;
        canvas.height = 0;
      }
      pages.replaceChildren();
    }

    container.scrollTop = 0;
    container.scrollLeft = 0;
    setState({ status: "loading" });

    async function render() {
      try {
        const blob = await cache.load(endpoint);
        if (cancelled) return;
        const data = new Uint8Array(await blob.arrayBuffer());
        if (cancelled) return;
        loadingTask = getDocument({ data });
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        for (let number = 1; number <= pdf.numPages; number += 1) {
          const page = await pdf.getPage(number);
          if (cancelled) return;
          const viewport = page.getViewport({ scale: CSS_SCALE });
          const ratio = window.devicePixelRatio || 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width * ratio);
          canvas.height = Math.ceil(viewport.height * ratio);
          canvas.style.width = viewport.width + "px";
          canvas.style.height = viewport.height + "px";
          canvas.className = "block max-w-none shrink-0 bg-white shadow-sm";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", label + " — página " + number + " de " + pdf.numPages);
          pages!.appendChild(canvas);
          renderTask = page.render({
            canvas,
            viewport,
            transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined,
          });
          await renderTask.promise;
          renderTask = null;
          page.cleanup();
          if (cancelled) return;
        }
        setState({ status: "ready" });
      } catch (error) {
        if (cancelled) return;
        clearPages();
        setState({
          status: "error",
          message: error instanceof ApiError ? error.message : "Não foi possível exibir o PDF.",
        });
      }
    }

    void render();

    return () => {
      cancelled = true;
      renderTask?.cancel();
      renderTask = null;
      if (loadingTask) void loadingTask.destroy().catch(() => undefined);
      loadingTask = null;
      clearPages();
    };
  }, [cache, endpoint, label, attempt]);

  function retry() {
    cache.invalidate(endpoint);
    setAttempt((value) => value + 1);
  }

  return (
    <div
      ref={containerRef}
      className="relative h-[70vh] max-h-[800px] w-full overflow-auto rounded-xl border border-ink/15 bg-[#E8ECEF]"
      tabIndex={0}
      role="region"
      aria-label={"Visualização: " + label}
      aria-busy={state.status === "loading"}
    >
      {state.status === "loading" ? (
        <div className="pointer-events-none sticky top-0 z-10 h-0" role="status">
          <p className="sticky left-0 bg-white/90 px-4 py-2 text-center text-sm text-ink/70">Carregando PDF...</p>
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center" role="alert">
          <p className="text-sm text-ink/70">{state.message}</p>
          <button type="button" className="btn-secondary" onClick={retry}>
            Tentar novamente
          </button>
        </div>
      ) : null}
      <div ref={pagesRef} className="flex w-max min-w-full flex-col items-center gap-4 p-4" />
    </div>
  );
}
