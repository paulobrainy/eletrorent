export type PdfEndpoint = "pdf" | "inspection-pdf";

export type PdfPreviewCache = {
  load: (endpoint: PdfEndpoint) => Promise<Blob>;
  invalidate: (endpoint: PdfEndpoint) => void;
  clear: () => void;
};

export function createPdfPreviewCache(
  fetchPdf: (endpoint: PdfEndpoint, signal: AbortSignal) => Promise<Blob>,
): PdfPreviewCache {
  const entries = new Map<PdfEndpoint, { promise: Promise<Blob>; controller: AbortController }>();

  function invalidate(endpoint: PdfEndpoint) {
    const entry = entries.get(endpoint);
    if (!entry) return;
    entries.delete(endpoint);
    entry.controller.abort();
  }

  return {
    load(endpoint) {
      const existing = entries.get(endpoint);
      if (existing) return existing.promise;
      const controller = new AbortController();
      const promise = Promise.resolve()
        .then(() => fetchPdf(endpoint, controller.signal))
        .catch((error: unknown) => {
          if (entries.get(endpoint)?.controller === controller) entries.delete(endpoint);
          throw error;
        });
      entries.set(endpoint, { promise, controller });
      return promise;
    },
    invalidate,
    clear() {
      for (const endpoint of [...entries.keys()]) invalidate(endpoint);
    },
  };
}
