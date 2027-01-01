import assert from "node:assert/strict";
import { it } from "node:test";
import { createPdfPreviewCache, type PdfEndpoint } from "../src/lib/pdfPreviewCache";

it("carrega cada PDF sob demanda e reutiliza o resultado", async () => {
  const calls: PdfEndpoint[] = [];
  const cache = createPdfPreviewCache(async (endpoint) => {
    calls.push(endpoint);
    return new Blob([endpoint]);
  });
  assert.deepEqual(calls, []);
  const first = cache.load("pdf");
  assert.equal(cache.load("pdf"), first);
  assert.equal(await (await first).text(), "pdf");
  assert.equal(await cache.load("pdf"), await first);
  assert.deepEqual(calls, ["pdf"]);
  assert.equal(await (await cache.load("inspection-pdf")).text(), "inspection-pdf");
  assert.deepEqual(calls, ["pdf", "inspection-pdf"]);
});

it("permite tentar novamente após uma falha", async () => {
  let calls = 0;
  const cache = createPdfPreviewCache(async () => {
    calls += 1;
    if (calls === 1) throw new Error("falha");
    return new Blob(["ok"]);
  });
  await assert.rejects(cache.load("pdf"), /falha/);
  assert.equal(await (await cache.load("pdf")).text(), "ok");
  assert.equal(calls, 2);
});

it("cancela requisições ao limpar e ignora falhas de requisições antigas", async () => {
  const requests: { signal: AbortSignal; reject: (error: Error) => void; resolve: (blob: Blob) => void }[] = [];
  const cache = createPdfPreviewCache(
    (_endpoint, signal) =>
      new Promise<Blob>((resolve, reject) => {
        requests.push({ signal, resolve, reject });
      }),
  );
  const old = cache.load("pdf");
  await Promise.resolve();
  cache.clear();
  assert.equal(requests[0]!.signal.aborted, true);

  const current = cache.load("pdf");
  await Promise.resolve();
  requests[0]!.reject(new Error("cancelada"));
  await assert.rejects(old, /cancelada/);
  assert.equal(cache.load("pdf"), current);
  requests[1]!.resolve(new Blob(["novo"]));
  assert.equal(await (await current).text(), "novo");

  cache.invalidate("pdf");
  assert.equal(requests[1]!.signal.aborted, true);
  cache.clear();
});
