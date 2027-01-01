import {
  PDF_MARGIN_MM,
  PDF_PAGE_HEIGHT_MM,
  PDF_PAGE_WIDTH_MM,
  captureScale,
  pdfPageHeightPx,
  rentalPdfFileName,
  planPdfLayout,
} from "./rentalPdfLayout";

const BACKGROUND = "#061A27";

function releaseCanvas(canvas: HTMLCanvasElement | null): void {
  if (canvas) {
    canvas.width = 0;
    canvas.height = 0;
  }
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Não foi possível criar a imagem do PDF."));
    }, "image/png");
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem do PDF."));
    reader.readAsDataURL(blob);
  });
}

function isSafari(): boolean {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Safari") && !/Chrome|Chromium|CriOS|FxiOS|EdgiOS|Android/.test(ua));
}

function collectBreaks(clone: HTMLElement): { preferred: number[]; fallback: number[] } {
  const top = clone.getBoundingClientRect().top;
  const preferred: number[] = [];
  const fallback: number[] = [];
  const body = clone.querySelector<HTMLElement>("[data-pdf-scroll]");
  const blocks: { top: number; bottom: number }[] = [];
  const add = (element: Element | null | undefined, last: Element | null | undefined = element) => {
    if (!element) return;
    blocks.push({
      top: element.getBoundingClientRect().top,
      bottom: (last ?? element).getBoundingClientRect().bottom,
    });
  };
  add(clone.querySelector("h2"));
  if (body) {
    body.querySelectorAll(":scope > ol > li").forEach((item) => add(item));
    const responsibilities = Array.from(body.querySelectorAll(":scope > section ul > li"));
    // Keep the responsibilities heading together with its first item.
    add(body.querySelector(":scope > section h3"), responsibilities[0]);
    responsibilities.slice(1).forEach((item) => add(item));
  }

  for (let i = 1; i < blocks.length; i++) {
    preferred.push((blocks[i - 1]!.bottom + blocks[i]!.top) / 2 - top);
  }

  // Used only if a single block is taller than one PDF page.
  const lines: { top: number; bottom: number }[] = [];
  const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if (node.textContent?.trim()) {
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of Array.from(range.getClientRects())) {
        if (rect.height > 0) lines.push({ top: rect.top - top, bottom: rect.bottom - top });
      }
    }
    node = walker.nextNode();
  }
  for (const element of Array.from(clone.querySelectorAll<HTMLElement>("li > span[aria-hidden], li > svg"))) {
    const rect = element.getBoundingClientRect();
    lines.push({ top: rect.top - top, bottom: rect.bottom - top });
  }
  lines.sort((a, b) => a.top - b.top);
  let coveredUntil = 0;
  for (const line of lines) {
    if (line.top > coveredUntil && coveredUntil > 0) fallback.push((coveredUntil + line.top) / 2);
    coveredUntil = Math.max(coveredUntil, line.bottom);
  }
  return { preferred, fallback };
}

export async function downloadRentalPdf(dialog: HTMLElement, planName: string): Promise<void> {
  const [imageLibrary, pdfLibrary] = await Promise.all([import("html-to-image"), import("jspdf")]);

  if (document.fonts) {
    await document.fonts.ready;
    const text = dialog.textContent ?? "";
    await Promise.all([
      document.fonts.load('400 14px "Poppins"', text),
      document.fonts.load('600 16px "Poppins"', text),
      document.fonts.load('italic 800 24px "Poppins"', text),
    ]);
    await document.fonts.ready;
  }

  const width = Math.round(dialog.getBoundingClientRect().width);
  const wrapper = document.createElement("div");
  wrapper.setAttribute("aria-hidden", "true");
  wrapper.inert = true;
  wrapper.setAttribute("data-rental-pdf-clone", "");
  Object.assign(wrapper.style, {
    position: "fixed",
    top: "0",
    left: (-width - 100) + "px",
    width: width + "px",
    pointerEvents: "none",
    zIndex: "-1",
    fontFamily: getComputedStyle(dialog).fontFamily,
  });

  const clone = dialog.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[data-pdf-exclude]").forEach((element) => element.remove());
  for (const element of [clone, ...Array.from(clone.querySelectorAll<HTMLElement>("*"))]) {
    element.removeAttribute("id");
    element.removeAttribute("role");
    element.removeAttribute("aria-modal");
    element.removeAttribute("aria-labelledby");
    element.removeAttribute("tabindex");
  }
  Object.assign(clone.style, {
    width: width + "px",
    maxWidth: "none",
    height: "auto",
    maxHeight: "none",
    overflow: "visible",
    boxShadow: "none",
    borderColor: BACKGROUND,
    borderRadius: "0",
    backgroundColor: BACKGROUND,
    outline: "none",
  });
  clone.querySelectorAll<HTMLElement>("[data-pdf-scroll]").forEach((element) => {
    Object.assign(element.style, {
      flex: "none",
      height: "auto",
      maxHeight: "none",
      overflow: "visible",
    });
  });

  let captured: HTMLCanvasElement | null = null;
  try {
    // Keep the clone inside the original modal wrapper to inherit its typography.
    (dialog.parentElement ?? document.body).appendChild(wrapper);
    wrapper.appendChild(clone);

    const rect = clone.getBoundingClientRect();
    const height = Math.ceil(rect.height);
    if (width <= 0 || height <= 0) throw new Error("Conteúdo indisponível para gerar o PDF.");

    const breaks = collectBreaks(clone);
    const scale = captureScale(width, height);
    const options = {
      width,
      height,
      pixelRatio: scale,
      backgroundColor: BACKGROUND,
      preferredFontFormat: "woff2" as const,
      style: {
        margin: "0",
      },
    };

    captured = await imageLibrary.toCanvas(clone, options);
    if (isSafari()) {
      // Safari may omit embedded web fonts on the first rendering.
      releaseCanvas(captured);
      captured = null;
      captured = await imageLibrary.toCanvas(clone, options);
    }
    wrapper.remove();

    if (!captured.width || !captured.height) throw new Error("Imagem vazia.");
    const ratio = captured.height / height;
    const usableWidth = PDF_PAGE_WIDTH_MM - 2 * PDF_MARGIN_MM;
    const usableHeight = PDF_PAGE_HEIGHT_MM - 2 * PDF_MARGIN_MM;
    const layout = planPdfLayout(
      captured.height,
      pdfPageHeightPx(captured.width),
      breaks.preferred.map((value) => value * ratio),
      breaks.fallback.map((value) => value * ratio),
    );
    const pages = layout.pages;
    const imageWidth = usableWidth * layout.scale;
    const imageLeft = (PDF_PAGE_WIDTH_MM - imageWidth) / 2;
    const mmPerPx = imageWidth / captured.width;

    const pdf = new pdfLibrary.jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });
    pdf.setProperties({ title: "Como alugar o plano " + planName, creator: "EletroRent" });

    for (let index = 0; index < pages.length; index++) {
      const page = pages[index]!;
      if (index > 0) pdf.addPage("a4", "portrait");
      const pageCanvas = document.createElement("canvas");
      try {
        pageCanvas.width = captured.width;
        pageCanvas.height = page.end - page.start;
        const context = pageCanvas.getContext("2d");
        if (!context) throw new Error("Não foi possível criar a página do PDF.");
        context.fillStyle = BACKGROUND;
        context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        context.drawImage(
          captured,
          0,
          page.start,
          captured.width,
          page.end - page.start,
          0,
          0,
          captured.width,
          page.end - page.start,
        );
        const data = await blobToDataUrl(await canvasToBlob(pageCanvas));
        pdf.setFillColor(6, 26, 39);
        pdf.rect(0, 0, PDF_PAGE_WIDTH_MM, PDF_PAGE_HEIGHT_MM, "F");
        pdf.addImage(
          data,
          "PNG",
          imageLeft,
          PDF_MARGIN_MM,
          imageWidth,
          Math.min(usableHeight, (page.end - page.start) * mmPerPx),
          undefined,
          "FAST",
        );
      } finally {
        releaseCanvas(pageCanvas);
      }
    }

    const blob = pdf.output("blob");
    const url = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = rentalPdfFileName(planName);
    link.rel = "noopener";
    link.style.display = "none";
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
      // iOS needs time to read the file after the download starts.
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }
  } finally {
    wrapper.remove();
    releaseCanvas(captured);
  }
}
