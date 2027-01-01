import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { captureScale, pdfPageHeightPx, planPdfLayout, rentalPdfFileName, splitPdfPages } from "../src/lib/rentalPdfLayout";

describe("PDF do popup Como alugar", () => {
  it("gera o nome do arquivo a partir do plano", () => {
    assert.equal(rentalPdfFileName("Delivery Plus"), "como-alugar-delivery-plus.pdf");
    assert.equal(rentalPdfFileName("  Locação Avançada / 2  "), "como-alugar-locacao-avancada-2.pdf");
    assert.equal(rentalPdfFileName("***"), "como-alugar.pdf");
  });

  it("mantém conteúdo curto em uma página", () => {
    assert.deepEqual(splitPdfPages(500, 800, [100, 200]), [{ start: 0, end: 500 }]);
  });

  it("divide entre etapas e preserva todo o conteúdo", () => {
    const pages = splitPdfPages(1900, 800, [300, 700, 1100, 1450, 1700]);
    assert.deepEqual(pages, [
      { start: 0, end: 700 },
      { start: 700, end: 1450 },
      { start: 1450, end: 1900 },
    ]);
  });

  it("divide etapas maiores que uma página sem perder linhas", () => {
    assert.deepEqual(splitPdfPages(1700, 800, [], [600, 1300]), [
      { start: 0, end: 600 },
      { start: 600, end: 1300 },
      { start: 1300, end: 1700 },
    ]);
    const pages = splitPdfPages(2001, 800, []);
    assert.equal(pages[0]!.start, 0);
    assert.equal(pages[pages.length - 1]!.end, 2001);
    pages.forEach((page, index) => {
      assert.ok(page.end > page.start && page.end - page.start <= 800);
      if (index > 0) assert.equal(page.start, pages[index - 1]!.end);
    });
  });

  it("calcula a página A4 e limita o tamanho da captura", () => {
    assert.equal(pdfPageHeightPx(1900), 2770);
    assert.equal(captureScale(672, 1400), 2);
    const scale = captureScale(672, 20000);
    assert.ok(scale < 2);
    assert.ok(672 * 20000 * scale * scale <= 12_000_001);
    assert.ok(20000 * scale <= 8192);
    assert.throws(() => splitPdfPages(0, 800, []));
  });
  it("reduz levemente o conteúdo para evitar uma última página quase vazia", () => {
    const single = planPdfLayout(1020, 1000, [400, 930]);
    assert.deepEqual(single.pages, [{ start: 0, end: 1020 }]);
    assert.ok(single.scale < 1 && single.scale >= 0.85);
    assert.ok(1020 * single.scale <= 1000.001);

    const mobile = planPdfLayout(2076, 1096, [944, 1038, 1925]);
    assert.equal(mobile.pages.length, 2);
    assert.equal(mobile.pages[1]!.end, 2076);
    assert.equal(mobile.scale, 1);

    const long = planPdfLayout(3500, 1000, [500, 950, 1500, 1950, 2500, 2950]);
    assert.equal(long.pages[0]!.start, 0);
    assert.equal(long.pages[long.pages.length - 1]!.end, 3500);
    long.pages.forEach((page, index) => {
      assert.ok((page.end - page.start) * long.scale <= 1000.001);
      if (index > 0) assert.equal(page.start, long.pages[index - 1]!.end);
    });
  });
});
