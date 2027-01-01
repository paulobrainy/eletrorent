import { Component, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchContractPdf } from "../../lib/files";
import { createPdfPreviewCache, type PdfEndpoint } from "../../lib/pdfPreviewCache";

const tabs: { endpoint: PdfEndpoint; label: string }[] = [
  { endpoint: "pdf", label: "Contrato de locação" },
  { endpoint: "inspection-pdf", label: "Termo de vistoria" },
];

function loadViewer() {
  return lazy(() => import("./PdfDocumentViewer"));
}

function ViewerFallback() {
  return (
    <div
      className="flex h-[70vh] max-h-[800px] w-full items-center justify-center rounded-xl border border-ink/15 bg-[#E8ECEF] text-sm text-ink/70"
      role="status"
    >
      Carregando visualizador...
    </div>
  );
}

class ViewerBoundary extends Component<{ children: ReactNode; onRetry: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div
          className="flex h-[70vh] max-h-[800px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-ink/15 bg-[#E8ECEF] p-6 text-center"
          role="alert"
        >
          <p className="text-sm text-ink/70">Não foi possível carregar o visualizador de PDF.</p>
          <button type="button" className="btn-secondary" onClick={this.props.onRetry}>
            Tentar novamente
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function ContractPdfPreview({
  contractId,
  revision,
  blockedReason,
}: {
  contractId: string;
  revision: string;
  blockedReason: string | null;
}) {
  const [selected, setSelected] = useState<PdfEndpoint>("pdf");
  const [viewer, setViewer] = useState(() => ({ Component: loadViewer(), attempt: 0 }));
  const Viewer = viewer.Component;

  const cache = useMemo(
    () => createPdfPreviewCache((endpoint, signal) => fetchContractPdf(contractId, endpoint, signal)),
    // A revisão invalida os PDFs quando os dados do contrato mudam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [contractId, revision, blockedReason],
  );

  useEffect(() => {
    return () => cache.clear();
  }, [cache]);

  const active = tabs.find((tab) => tab.endpoint === selected) ?? tabs[0]!;

  return (
    <section className="card space-y-3 p-4 sm:p-5" aria-label="Visualização dos documentos">
      <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-ink/10 bg-canvas p-1" role="tablist" aria-label="Escolher documento">
        {tabs.map((tab) => {
          const isActive = tab.endpoint === selected;
          return (
            <button
              key={tab.endpoint}
              id={"pdf-tab-" + tab.endpoint}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="pdf-preview-panel"
              className={
                "rounded-lg px-4 py-2 text-sm font-semibold transition " +
                (isActive ? "bg-forest text-white shadow-sm" : "text-ink/70 hover:bg-white hover:text-ink")
              }
              tabIndex={isActive ? 0 : -1}
              onClick={() => setSelected(tab.endpoint)}
              onKeyDown={(event) => {
                const index = tabs.findIndex((item) => item.endpoint === tab.endpoint);
                let next: number;
                if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
                else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = tabs.length - 1;
                else return;
                event.preventDefault();
                const target = tabs[next]!;
                setSelected(target.endpoint);
                document.getElementById("pdf-tab-" + target.endpoint)?.focus();
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div id="pdf-preview-panel" role="tabpanel" aria-labelledby={"pdf-tab-" + active.endpoint}>
        {blockedReason ? (
          <div className="flex h-[70vh] max-h-[800px] w-full items-center justify-center rounded-xl border border-ink/15 bg-[#E8ECEF] p-6 text-center text-sm text-ink/70">
            {blockedReason}
          </div>
        ) : (
          <ViewerBoundary
            key={viewer.attempt}
            onRetry={() => setViewer((current) => ({ Component: loadViewer(), attempt: current.attempt + 1 }))}
          >
            <Suspense fallback={<ViewerFallback />}>
              <Viewer cache={cache} endpoint={active.endpoint} label={active.label} />
            </Suspense>
          </ViewerBoundary>
        )}
      </div>
    </section>
  );
}
