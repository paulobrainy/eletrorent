import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { describe, it } from "node:test";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { formatBRL } from "../src/money";
import {
  buildMonthlyContractSheet,
  monthlyContractSheetMatchesSnapshot,
  monthlyContractSheetPlainText,
  type MonthlyContractSheetData,
} from "../src/monthlyContractSheet";
import { addDaysIso, addMonthsIso, dateIsoInTimeZone, formatDateBR, formatWeeklyRecurrenceBR, monthlyContractBillingPeriods, weeklyPaymentText } from "../src/text";

function sheet(
  startDate: string,
  billingCycle: "WEEKLY" | "MONTHLY" = "WEEKLY",
  dueDay: number | null = null,
): MonthlyContractSheetData {
  return {
    number: 1,
    lessor: {
      legalName: "EletroRent",
      tradeName: "EletroRent",
      cnpj: "",
      address: "Rua Teste, 1",
      city: "Praia Grande/SP",
      phone: "",
    },
    lesseeName: "Cliente Teste",
    lesseeCpf: "",
    lesseePhone: "",
    lesseeAddress: null,
    startDate,
    generatedDate: startDate,
    expectedEndDate: addMonthsIso(startDate, 3),
    vehicles: [],
    plan: {
      name: "Delivery",
      billingCycle,
      priceCents: 30000,
      includedKm: 300,
      extraKmCents: 100,
      depositCents: 40000,
      batteriesCount: 1,
      minMonths: 3,
      earlyTerminationFeePct: 20,
      includedItems: "",
      dueDay,
    },
    totalCents: 390000,
  };
}

function suffix(data: MonthlyContractSheetData) {
  const periods = monthlyContractBillingPeriods(data.startDate, data.expectedEndDate, data.plan.billingCycle);
  const unit = data.plan.billingCycle === "WEEKLY" ? (periods === 1 ? "semana" : "semanas") : periods === 1 ? "mês" : "meses";
  return "total-base do período mínimo " + formatBRL(data.totalCents) + " (" + periods + " " + unit + "), conforme número efetivo de dias.";
}

describe("vencimento do contrato de locação mensal", () => {
  const cases: [string, string][] = [
    ["2026-12-30", "toda quarta-feira, a cada 7 dias a partir de 06/01/2027"],
    ["2026-12-31", "toda quinta-feira, a cada 7 dias a partir de 07/01/2027"],
    ["2027-01-01", "toda sexta-feira, a cada 7 dias a partir de 08/01/2027"],
    ["2027-01-02", "todo sábado, a cada 7 dias a partir de 09/01/2027"],
    ["2027-01-03", "todo domingo, a cada 7 dias a partir de 10/01/2027"],
    ["2027-01-04", "toda segunda-feira, a cada 7 dias a partir de 11/01/2027"],
    ["2027-01-05", "toda terça-feira, a cada 7 dias a partir de 12/01/2027"],
    ["2028-02-25", "toda sexta-feira, a cada 7 dias a partir de 03/03/2028"],
  ];

  for (const [generated, expected] of cases) {
    it("gera vencimento semanal contado da geração em " + generated, () => {
      const data = sheet(addDaysIso(generated, 2));
      data.generatedDate = generated;
      const payment = "primeira cobrança na geração do contrato (" + formatDateBR(generated) + "); demais parcelas com vencimento semanal, " + expected;
      const line = "PIX; " + payment + "; " + suffix(data);
      assert.equal(buildMonthlyContractSheet(data).summary.paymentLine, line);
      assert.equal(weeklyPaymentText(generated), payment);
      const text = monthlyContractSheetPlainText(data);
      assert.ok(text.split("\n").includes("Pagamento: " + line));
      assert.equal(monthlyContractSheetMatchesSnapshot(text, data), true);
      assert.ok(text.includes("O aluguel é pago antecipadamente a cada sete dias contados da geração do contrato"));
    });
  }

  it("usa o dia de São Paulo para contrato gerado às 23h30", () => {
    const createdAt = new Date("2027-01-01T02:30:00.000Z");
    assert.equal(dateIsoInTimeZone(createdAt), "2026-12-31");
    assert.equal(dateIsoInTimeZone("2026-12-31T23:30:00-03:00"), "2026-12-31");
    assert.equal(dateIsoInTimeZone("2027-01-01T03:00:00.000Z"), "2027-01-01");
    const data = sheet("2027-01-02");
    data.generatedDate = dateIsoInTimeZone(createdAt);
    assert.equal(
      buildMonthlyContractSheet(data).summary.paymentLine,
      "PIX; primeira cobrança na geração do contrato (31/12/2026); demais parcelas com vencimento semanal, toda quinta-feira, a cada 7 dias a partir de 07/01/2027; " + suffix(data),
    );
  });

  it("usa sempre o WhatsApp oficial da EletroRent sem acrescentar o contato de privacidade", () => {
    for (const cycle of ["WEEKLY", "MONTHLY"] as const) {
      for (const phone of ["13999999999", ""]) {
        const data = sheet("2027-01-01", cycle);
        data.lessor.phone = phone;
        data.lessor.email = "loja@example.com";
        assert.equal(buildMonthlyContractSheet(data).summary.contactLine, "WhatsApp (11) 4863-5501.");
        const text = monthlyContractSheetPlainText(data);
        assert.ok(text.split("\n").includes("Contato da EletroRent: WhatsApp (11) 4863-5501."));
        assert.doesNotMatch(text, /privacidade:/);
      }
    }
  });

  it("ignora o dia de vencimento anterior nos contratos semanais", () => {
    const withoutDueDay = sheet("2027-01-01");
    for (const dueDay of [1, 10, 31]) {
      const old = sheet("2027-01-01", "WEEKLY", dueDay);
      assert.equal(monthlyContractSheetPlainText(old), monthlyContractSheetPlainText(withoutDueDay));
      assert.doesNotMatch(buildMonthlyContractSheet(old).summary.paymentLine, /dia de vencimento/);
    }
  });

  it("mantém o texto dos contratos com cobrança mensal", () => {
    const withDay = sheet("2027-01-01", "MONTHLY", 10);
    assert.equal(
      buildMonthlyContractSheet(withDay).summary.paymentLine,
      "PIX; dia de vencimento 10; primeira cobrança 01/01/2027; " + suffix(withDay),
    );
    const withoutDay = sheet("2027-01-01", "MONTHLY", null);
    assert.equal(
      buildMonthlyContractSheet(withoutDay).summary.paymentLine,
      "PIX; primeira cobrança 01/01/2027; " + suffix(withoutDay),
    );
  });

  it("não desloca o dia da semana em fusos diferentes", () => {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const moduleUrl = pathToFileURL(path.resolve(dir, "../src/text.ts")).href;
    const script =
      "import(" + JSON.stringify(moduleUrl) + ").then(m => console.log(JSON.stringify([" +
      "m.formatWeeklyRecurrenceBR('2027-01-01'), m.formatWeeklyRecurrenceBR('2026-12-30'), " +
      "m.dateIsoInTimeZone('2027-01-01T02:30:00.000Z'), m.addDaysIso('2026-12-31', 7)])))";
    for (const tz of ["America/Sao_Paulo", "UTC", "Pacific/Kiritimati", "Pacific/Honolulu"]) {
      const output = execFileSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", script], {
        cwd: path.resolve(dir, ".."),
        env: { ...process.env, TZ: tz },
        encoding: "utf8",
      });
      assert.deepEqual(JSON.parse(output), ["toda sexta-feira", "toda quarta-feira", "2026-12-31", "2027-01-07"], tz);
    }
    assert.equal(formatWeeklyRecurrenceBR("2027-01-01T00:00:00.000Z"), "toda sexta-feira");
  });
});
