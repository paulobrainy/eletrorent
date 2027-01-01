import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import { buildMonthlyContractSheet, formatCpf, formatDateBR, type MonthlyContractSheetData } from "@eletrorent/shared";

const MARGIN = 56.7; // ~2 cm
const FOOTER_SAFE_HEIGHT = 36;
const CONTENT_BOTTOM_OFFSET = MARGIN + FOOTER_SAFE_HEIGHT;

function resolveFontsDir(): string {
  const candidates = [
    path.resolve(__dirname, "../../assets/fonts"), // src/services/contractPdf.ts
    path.resolve(__dirname, "../assets/fonts"),    // dist/index.js
    path.resolve(process.cwd(), "apps/api/assets/fonts"),
    path.resolve(process.cwd(), "assets/fonts"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "LiberationSans-Regular.ttf"))) {
      return dir;
    }
  }
  throw new Error("Fontes LiberationSans não encontradas para geração de PDF.");
}

export async function generateMonthlyContractPdf(data: MonthlyContractSheetData): Promise<Buffer> {
  return generatePdf(data, "contract");
}

export async function generateInspectionPdf(data: MonthlyContractSheetData): Promise<Buffer> {
  return generatePdf(data, "inspection");
}

async function generatePdf(data: MonthlyContractSheetData, mode: "contract" | "inspection"): Promise<Buffer> {
  const built = buildMonthlyContractSheet(data);
  const fontsDir = resolveFontsDir();

  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
      bufferPages: true,
      info: {
        Title: `${mode === "inspection" ? "ANEXO I: TERMO DE VISTORIA" : built.title} - ${built.contractCode}`,
        Author: built.lessorLabel,
        Subject: `Contrato de Locação Mensal ${built.contractCode}`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.registerFont("Regular", path.join(fontsDir, "LiberationSans-Regular.ttf"));
    doc.registerFont("Bold", path.join(fontsDir, "LiberationSans-Bold.ttf"));
    doc.registerFont("Italic", path.join(fontsDir, "LiberationSans-Italic.ttf"));

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const contentWidth = pageWidth - MARGIN * 2;
    const maxY = pageHeight - CONTENT_BOTTOM_OFFSET;

    function ensureSpace(needed: number) {
      if (doc.y + needed > maxY) {
        doc.addPage();
      }
    }

    function drawTableRow(
      cells: { text: string; width: number; font?: "Regular" | "Bold" | "Italic"; align?: "left" | "right" | "center" }[],
      opts?: { fontSize?: number; padX?: number; padY?: number; bg?: string; minHeight?: number },
    ) {
      const fontSize = opts?.fontSize ?? 8.5;
      const padX = opts?.padX ?? 6;
      const padY = opts?.padY ?? 4.5;
      const minHeight = opts?.minHeight ?? 16;

      let rowHeight = minHeight;
      for (const cell of cells) {
        doc.font(cell.font ?? "Regular").fontSize(fontSize);
        const h = doc.heightOfString(cell.text || " ", { width: Math.max(10, cell.width - padX * 2), lineGap: 1.5 });
        rowHeight = Math.max(rowHeight, h + padY * 2);
      }

      ensureSpace(rowHeight + 2);
      const startY = doc.y;
      let x = MARGIN;

      for (const cell of cells) {
        if (opts?.bg) {
          doc.save();
          doc.rect(x, startY, cell.width, rowHeight).fill(opts.bg);
          doc.restore();
        }
        doc.save();
        doc.lineWidth(0.5).strokeColor("#000000").rect(x, startY, cell.width, rowHeight).stroke();
        doc.restore();

        doc
          .font(cell.font ?? "Regular")
          .fontSize(fontSize)
          .fillColor("#000000")
          .text(cell.text, x + padX, startY + padY, {
            width: Math.max(10, cell.width - padX * 2),
            align: cell.align ?? "left",
            lineGap: 1.5,
          });
        x += cell.width;
      }

      doc.y = startY + rowHeight;
    }

    function drawSignatureBlock(leftTitle: string, rightTitle: string, leftName?: string, rightName?: string) {
      ensureSpace(88);
      const gap = 30;
      const colW = (contentWidth - gap) / 2;
      const baseY = doc.y + 24;

      const drawCol = (x: number, title: string, prefilledName?: string) => {
        doc
          .save()
          .lineWidth(0.7)
          .strokeColor("#000000")
          .moveTo(x, baseY)
          .lineTo(x + colW, baseY)
          .stroke()
          .restore();

        doc.font("Bold").fontSize(8.5).fillColor("#000000").text(title, x, baseY + 5, { width: colW, align: "center" });
        const nameLine = prefilledName ? `Nome: ${prefilledName}` : "Nome: ____________________________________";
        doc.font("Regular").fontSize(8).fillColor("#000000").text(nameLine, x, baseY + 19, { width: colW });
        doc.font("Regular").fontSize(8).fillColor("#000000").text("Data: ______/______/__________", x, baseY + 32, { width: colW });
      };

      drawCol(MARGIN, leftTitle, leftName);
      drawCol(MARGIN + colW + gap, rightTitle, rightName);
      doc.y = baseY + 50;
    }

    if (mode === "contract") {
    // ==================== HEADER ====================
    doc.font("Bold").fontSize(13).fillColor("#000000").text(built.title, MARGIN, MARGIN, {
      width: contentWidth,
      align: "center",
    });
    doc.moveDown(0.2);
    doc.font("Regular").fontSize(9.5).fillColor("#222222").text(built.subtitle, {
      width: contentWidth,
      align: "center",
    });
    doc.moveDown(0.25);
    doc.font("Bold").fontSize(9.5).fillColor("#000000").text(`Contrato nº: ${built.contractCode}`, {
      width: contentWidth,
      align: "center",
    });
    doc.moveDown(0.4);
    doc
      .save()
      .lineWidth(1)
      .strokeColor("#000000")
      .moveTo(MARGIN, doc.y)
      .lineTo(MARGIN + contentWidth, doc.y)
      .stroke()
      .restore();
    doc.moveDown(0.6);

    // ==================== QUADRO RESUMO ====================
    doc.font("Bold").fontSize(10).fillColor("#000000").text("QUADRO RESUMO", MARGIN, doc.y, { width: contentWidth });
    doc.moveDown(0.3);

    const labelColW = 112;
    const valueColW = contentWidth - labelColW;

    const topSummaryRows: [string, string][] = [
      ["LOCADORA", built.summary.lessorLine],
      ["LOCATÁRIO(A)", built.summary.lesseeLine],
      ["Scooter", built.summary.scooterLine],
      ["Período", built.summary.periodLine],
      ["Plano escolhido", built.summary.planName],
    ];

    for (const [label, value] of topSummaryRows) {
      drawTableRow(
        [
          { text: label, width: labelColW, font: "Bold" },
          { text: value, width: valueColW, font: "Regular" },
        ],
        { fontSize: 8.3, padX: 6, padY: 4 },
      );
    }

    doc.moveDown(0.35);

    // Plan condition sub-table (only the chosen plan)
    const condColW = Math.round(contentWidth * 0.52);
    const planValColW = contentWidth - condColW;
    drawTableRow(
      [
        { text: "Condição do Plano", width: condColW, font: "Bold" },
        { text: built.summary.planName, width: planValColW, font: "Bold", align: "right" },
      ],
      { fontSize: 8.5, padX: 6, padY: 4.5, bg: "#F2F2F2" },
    );

    for (let i = 0; i < built.summary.planRows.length; i += 1) {
      const row = built.summary.planRows[i];
      const isLast = i === built.summary.planRows.length - 1;
      drawTableRow(
        [
          { text: row.label, width: condColW, font: isLast ? "Bold" : "Regular" },
          { text: row.value, width: planValColW, font: isLast ? "Bold" : "Regular", align: "right" },
        ],
        { fontSize: 8.3, padX: 6, padY: 3.8, bg: isLast ? "#F7F7F7" : undefined },
      );
    }

    doc.moveDown(0.25);
    doc.font("Italic").fontSize(7.6).fillColor("#222222").text(built.summary.planFootnote, MARGIN, doc.y, {
      width: contentWidth,
      align: "justify",
      lineGap: 1.5,
    });
    doc.moveDown(0.4);

    const bottomSummaryRows: [string, string][] = [
      ["Pagamento", built.summary.paymentLine],
      ["Seguro/proteção", built.summary.insuranceLine],
      ["Área de uso", built.summary.areaLine],
      ["Contato EletroRent", built.summary.contactLine],
    ];

    for (const [label, value] of bottomSummaryRows) {
      drawTableRow(
        [
          { text: label, width: labelColW, font: "Bold" },
          { text: value, width: valueColW, font: "Regular" },
        ],
        { fontSize: 8.3, padX: 6, padY: 4 },
      );
    }

    doc.moveDown(0.6);

    // Intro paragraph
    ensureSpace(40);
    doc.font("Regular").fontSize(9.2).fillColor("#000000").text(built.introParagraph, MARGIN, doc.y, {
      width: contentWidth,
      align: "justify",
      lineGap: 2,
    });
    doc.moveDown(0.6);

    // ==================== CLAUSULAS 1 A 11 ====================
    for (const section of built.sections) {
      ensureSpace(68);
      doc
        .font("Bold")
        .fontSize(9.8)
        .fillColor("#000000")
        .text(`${section.number}. ${section.title}`, MARGIN, doc.y, { width: contentWidth });
      doc.moveDown(0.25);

      for (const clause of section.clauses) {
        const text = clause.map((run) => run.text).join("");
        doc.font("Regular").fontSize(9).fillColor("#000000");
        const needed = doc.heightOfString(text, { width: contentWidth, align: "justify", lineGap: 1.8 });
        if (needed < 120) {
          ensureSpace(needed + 6);
        } else {
          ensureSpace(40);
        }
        doc.text(text, MARGIN, doc.y, {
          width: contentWidth,
          align: "justify",
          lineGap: 1.8,
        });
        doc.moveDown(0.35);
      }
      doc.moveDown(0.2);
    }

    // ==================== LOCAL, DATA E ASSINATURAS ====================
    ensureSpace(115);
    doc.moveDown(0.4);
    doc.font("Regular").fontSize(9.2).fillColor("#000000").text(built.placeAndDate, MARGIN, doc.y, {
      width: contentWidth,
    });
    doc.moveDown(0.4);
    drawSignatureBlock(
      "LOCADORA / REPRESENTANTE",
      "LOCATÁRIO(A)",
      data.lessor.representativeName?.trim() || built.lessorLabel,
      data.lesseeName,
    );

    } else {
    // ==================== ANEXO I: TERMO DE VISTORIA ====================
    const annex = built.annexI;

    doc.font("Bold").fontSize(12).fillColor("#000000").text(annex.title, MARGIN, MARGIN, {
      width: contentWidth,
      align: "center",
    });
    doc.moveDown(0.25);
    doc
      .font("Bold")
      .fontSize(8.8)
      .fillColor("#000000")
      .text(`Contrato nº ${annex.contractRef}   |   Scooter nº de série / cód.: ${annex.scooterSerial}`, MARGIN, doc.y, {
        width: contentWidth,
        align: "center",
      });
    doc.moveDown(0.45);

    const identification: [string, string][] = [
      ["LOCADORA", data.lessor.legalName || data.lessor.tradeName || "EletroRent"],
      ["LOCATÁRIO(A)", data.lesseeName + (data.lesseeCpf ? " — CPF: " + formatCpf(data.lesseeCpf) : "")],
    ];
    for (const vehicle of data.vehicles) {
      const parts = [
        [vehicle.brand, vehicle.model].filter(Boolean).join(" ") || "Scooter elétrica",
        "Código: " + vehicle.code,
      ];
      if (vehicle.year) parts.push("Ano: " + vehicle.year);
      if (vehicle.color?.trim()) parts.push("Cor: " + vehicle.color.trim());
      if (vehicle.plate?.trim()) parts.push("Placa: " + vehicle.plate.trim());
      if (vehicle.chassis?.trim()) parts.push("Série/chassi: " + vehicle.chassis.trim());
      identification.push(["Moto", parts.join(" · ")]);
    }
    if (data.vehicles.length === 0) identification.push(["Moto", "Não informada"]);
    identification.push(["Geração do contrato", formatDateBR(data.generatedDate)]);
    for (const [label, value] of identification) {
      drawTableRow(
        [
          { text: label, width: 112, font: "Bold" },
          { text: value, width: contentWidth - 112, font: "Regular" },
        ],
        { fontSize: 8, padX: 6, padY: 4 },
      );
    }
    doc.moveDown(0.4);

    // Annex metadata block
    const metaLines = [
      `Retirada: ${annex.pickupDate}  |  Hodômetro: ________ km  |  Responsável pela entrega: _____________________`,
      "Devolução: ___/___/_____ __:__  |  Hodômetro: ________ km  |  Responsável pelo recebimento: ________________",
      `Especificações confirmadas: ${annex.specsLine}`,
    ];
    for (const line of metaLines) {
      drawTableRow([{ text: line, width: contentWidth, font: "Regular" }], { fontSize: 8, padX: 6, padY: 4 });
    }

    doc.moveDown(0.4);

    // Inspection checklist table
    const col1 = Math.round(contentWidth * 0.30);
    const col2 = Math.round(contentWidth * 0.35);
    const col3 = contentWidth - col1 - col2;

    drawTableRow(
      [
        { text: "Item", width: col1, font: "Bold" },
        { text: "Retirada (estado, série ou quantidade)", width: col2, font: "Bold" },
        { text: "Devolução (estado, série ou quantidade)", width: col3, font: "Bold" },
      ],
      { fontSize: 8, padX: 5, padY: 4.5, bg: "#F2F2F2", minHeight: 18 },
    );

    for (const item of annex.items) {
      drawTableRow(
        [
          { text: item.item, width: col1, font: "Bold" },
          { text: item.pickup, width: col2, font: "Regular" },
          { text: item.returnState, width: col3, font: "Regular" },
        ],
        { fontSize: 8, padX: 5, padY: 4.5, minHeight: 19 },
      );
    }

    doc.moveDown(0.5);
    const postLines = [
      annex.preExistingDamage,
      annex.returnDamage,
      annex.photoRecord,
      annex.referenceValuesLine,
      annex.guidelinesLine,
    ];
    for (const line of postLines) {
      ensureSpace(22);
      doc.font("Regular").fontSize(8.1).fillColor("#000000").text(line, MARGIN, doc.y, {
        width: contentWidth,
        lineGap: 1.8,
      });
      doc.moveDown(0.32);
    }

    ensureSpace(115);
    doc.font("Italic").fontSize(8).fillColor("#222222").text(annex.footerNote, MARGIN, doc.y, {
      width: contentWidth,
    });
    doc.moveDown(0.35);
    doc.font("Bold").fontSize(8.3).fillColor("#000000").text(annex.stageLine, MARGIN, doc.y, {
      width: contentWidth,
    });
    doc.moveDown(0.3);

    drawSignatureBlock("RESPONSÁVEL ELETRORENT", "LOCATÁRIO(A)", undefined, data.lesseeName);

    }

    // ==================== PAGE NUMBERS FOOTER ====================
    const range = doc.bufferedPageRange();
    const totalPages = range.count;
    for (let i = 0; i < totalPages; i += 1) {
      doc.switchToPage(range.start + i);
      const footerY = pageHeight - MARGIN - 16;
      doc
        .save()
        .lineWidth(0.5)
        .strokeColor("#555555")
        .moveTo(MARGIN, footerY - 4)
        .lineTo(MARGIN + contentWidth, footerY - 4)
        .stroke()
        .restore();

      doc
        .font("Regular")
        .fontSize(7.5)
        .fillColor("#444444")
        .text(`${data.lessor.tradeName || "EletroRent"} · Contrato nº ${built.contractCode}`, MARGIN, footerY, {
          width: contentWidth / 2,
          align: "left",
          lineBreak: false,
        });
      doc
        .font("Regular")
        .fontSize(7.5)
        .fillColor("#444444")
        .text(`Página ${i + 1} de ${totalPages}`, MARGIN + contentWidth / 2, footerY, {
          width: contentWidth / 2,
          align: "right",
          lineBreak: false,
        });
    }

    doc.end();
  });
}
