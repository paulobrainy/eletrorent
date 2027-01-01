export interface PdfPageRange {
  start: number;
  end: number;
}

export function rentalPdfFileName(planName: string): string {
  const slug = planName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug ? "como-alugar-" + slug + ".pdf" : "como-alugar.pdf";
}

export const PDF_PAGE_WIDTH_MM = 210;
export const PDF_PAGE_HEIGHT_MM = 297;
export const PDF_MARGIN_MM = 10;

export function pdfPageHeightPx(widthPx: number): number {
  const usableWidth = PDF_PAGE_WIDTH_MM - 2 * PDF_MARGIN_MM;
  const usableHeight = PDF_PAGE_HEIGHT_MM - 2 * PDF_MARGIN_MM;
  return Math.floor((widthPx * usableHeight) / usableWidth);
}

export function captureScale(width: number, height: number): number {
  // iOS Safari limits the total area and dimensions of a canvas.
  const maxArea = 12_000_000;
  const maxDimension = 8192;
  return Math.min(2, Math.sqrt(maxArea / (width * height)), maxDimension / width, maxDimension / height);
}

/**
 * Splits the whole image into contiguous pages without losing any rows.
 * Preferred breaks separate steps; fallback breaks separate text lines.
 */
export function splitPdfPages(
  totalHeight: number,
  pageHeight: number,
  preferredBreaks: number[],
  fallbackBreaks: number[] = [],
): PdfPageRange[] {
  if (!Number.isFinite(totalHeight) || totalHeight <= 0 || !Number.isFinite(pageHeight) || pageHeight < 1) {
    throw new Error("Dimensões inválidas para gerar o PDF.");
  }
  const last = Math.ceil(totalHeight);
  const limit = Math.floor(pageHeight);
  const preferred = normalizeBreaks(preferredBreaks, last);
  const fallback = normalizeBreaks(fallbackBreaks, last);
  const pages: PdfPageRange[] = [];
  let start = 0;

  while (start < last) {
    const maxEnd = Math.min(start + limit, last);
    let end = maxEnd;
    if (maxEnd < last) {
      const choose = (breaks: number[]): number | undefined => {
        let selected: number | undefined;
        for (const value of breaks) {
          if (value > start && value <= maxEnd && value - start >= limit * 0.3) selected = value;
        }
        return selected;
      };
      end = choose(preferred) ?? choose(fallback) ?? maxEnd;
    }
    pages.push({ start, end });
    start = end;
  }
  return pages;
}

function normalizeBreaks(breaks: number[], total: number): number[] {
  return Array.from(new Set(breaks.filter(Number.isFinite).map((value) => Math.round(value))))
    .filter((value) => value > 0 && value < total)
    .sort((a, b) => a - b);
}

export interface PdfLayout {
  pages: PdfPageRange[];
  /** Size of the content relative to the full usable width. */
  scale: number;
}

/**
 * Slightly reduces the content (at most 15%) when that removes a page.
 * Otherwise, balances multiple pages so the last one is not almost empty.
 */
export function planPdfLayout(
  totalHeight: number,
  pageHeight: number,
  preferredBreaks: number[],
  fallbackBreaks: number[] = [],
): PdfLayout {
  const split = (height: number) => splitPdfPages(totalHeight, height, preferredBreaks, fallbackBreaks);
  const initial = split(pageHeight);
  if (initial.length === 1) return { pages: initial, scale: 1 };

  const last = Math.ceil(totalHeight);
  const full = Math.floor(pageHeight);
  const minScale = 0.85;
  const maxCapacity = Math.floor(full / minScale);

  // Candidate capacities are the distances between possible page boundaries.
  const boundaries = Array.from(new Set([0, ...normalizeBreaks(preferredBreaks, last), last])).sort((a, b) => a - b);
  const candidates = new Set<number>();
  for (let i = 0; i < boundaries.length; i++) {
    for (let j = i + 1; j < boundaries.length; j++) {
      const distance = boundaries[j]! - boundaries[i]!;
      if (distance <= maxCapacity) candidates.add(distance);
    }
  }
  candidates.add(full);
  candidates.add(maxCapacity);

  let best: PdfLayout = { pages: initial, scale: 1 };
  const reduced = split(maxCapacity);
  if (reduced.length < initial.length) {
    // Single page: use the exact required size.
    if (reduced.length === 1) {
      return { pages: [{ start: 0, end: last }], scale: Math.min(1, full / last) };
    }
    const ascending = Array.from(candidates)
      .filter((value) => value > full && value <= maxCapacity)
      .sort((a, b) => a - b);
    for (const capacity of ascending) {
      const pages = split(capacity);
      if (pages.length <= reduced.length) {
        const largest = Math.max(...pages.map((page) => page.end - page.start));
        best = { pages, scale: Math.min(1, full / largest) };
        break;
      }
    }
    if (best.pages.length === initial.length) {
      best = { pages: reduced, scale: minScale };
    }
    return best;
  }

  const final = initial[initial.length - 1]!;
  if (final.end - final.start < full * 0.35) {
    const ascending = Array.from(candidates)
      .filter((value) => value < full && value >= Math.floor(last / initial.length))
      .sort((a, b) => a - b);
    for (const capacity of ascending) {
      const pages = split(capacity);
      if (pages.length === initial.length) {
        const tail = pages[pages.length - 1]!;
        if (tail.end - tail.start > final.end - final.start) return { pages, scale: 1 };
        break;
      }
    }
  }
  return best;
}
