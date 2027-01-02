import assert from "node:assert/strict";
import { afterEach, before, beforeEach, describe, it } from "node:test";
import { addMonthsIso, buildMonthlyContractSheet, todayIsoInTimeZone, type ContractInput } from "@eletrorent/shared";
import type { StoreProfile } from "@prisma/client";

process.env.APP_ENV = "development";
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "postgresql://user:pass@db.invalido.example:5432/test?schema=dev";
process.env.JWT_SECRET = "segredo-de-teste-com-16-caracteres";
// Vazio impede que o dotenv aplique o valor do .env local e equivale ao padrão (off).
process.env.ADDRESS_PROOF_AI_PROVIDER = "";
process.env.WHATSAPP_TOKEN = "";

type AnyFn = (...args: any[]) => any;

let contracts: typeof import("../src/services/contracts");
let contractText: typeof import("../src/services/contractText");
let contractPdf: typeof import("../src/services/contractPdf");
let db: any;
let cycle: "WEEKLY" | "MONTHLY" = "WEEKLY";
let created: any[] = [];
const restores: (() => void)[] = [];

const customer = {
  id: "customer-1",
  name: "Cliente Teste",
  rg: "123456789",
  birthDate: new Date("1990-01-01T00:00:00Z"),
};
const bike = { id: "bike-1", status: "AVAILABLE", code: "M1", brand: "Teste", model: "Teste" };

function patch(target: any, key: string, value: AnyFn) {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { value, configurable: true, writable: true });
  restores.push(() => {
    if (original) Object.defineProperty(target, key, original);
    else delete target[key];
  });
}

before(async () => {
  db = (await import("../src/lib/prisma")).prisma;
  contracts = await import("../src/services/contracts");
  contractText = await import("../src/services/contractText");
  contractPdf = await import("../src/services/contractPdf");
});

beforeEach(() => {
  cycle = "WEEKLY";
  created = [];
  patch(db, "$transaction", async (fn: AnyFn) => fn(db));
  patch(db.customer, "findUnique", async () => customer);
  patch(db.motorcycle, "findMany", async () => [bike]);
  patch(db.motorcycle, "updateMany", async () => ({ count: 1 }));
  patch(db.rentalPlan, "count", async () => 1);
  patch(db.rentalPlan, "findUnique", async () => ({
    id: "plan-1",
    name: "Delivery",
    billingCycle: cycle,
    priceCents: 30000,
    minMonths: 3,
    active: true,
  }));
  patch(db.contract, "findMany", async () => []);
  patch(db.contract, "create", async ({ data }: any) => {
    created.push(data);
    return { id: "contract-1", ...data, documents: [] };
  });
  patch(db.contract, "findUniqueOrThrow", async ({ where }: any) => ({ id: where.id, ...created.at(-1) }));
  patch(db.auditLog, "create", async ({ data }: any) => data);
});

afterEach(() => {
  while (restores.length) restores.pop()!();
});

function input(overrides: Record<string, unknown> = {}): ContractInput {
  const today = todayIsoInTimeZone();
  return {
    contractType: "MONTHLY",
    rentalPlanId: "plan-1",
    customerId: customer.id,
    motorcycleIds: [bike.id],
    billingMode: "DAILY",
    startDate: today,
    expectedEndDate: addMonthsIso(today, 3),
    dailyRateCents: 1000,
    depositCents: 0,
    addressProof: {
      kind: "ADDRESS_PROOF",
      fileName: "comprovante.pdf",
      mimeType: "application/pdf",
      issuedAt: today,
      dataBase64: Buffer.from("%PDF-1.4 comprovante de teste").toString("base64"),
    },
    ...overrides,
  } as ContractInput;
}

describe("dia de vencimento na criação do contrato", () => {
  it("grava null para plano semanal mesmo quando o dia é enviado", async () => {
    for (const overrides of [{ planDueDay: 10 }, { planDueDay: 1 }, { planDueDay: 31 }, { planDueDay: null }, {}]) {
      await contracts.createContract("admin-1", input(overrides));
    }
    assert.equal(created.length, 5);
    for (const data of created) {
      assert.equal(data.planBillingCycle, "WEEKLY");
      assert.equal(data.planDueDay, null);
    }
  });

  it("mantém o dia informado para plano com cobrança mensal", async () => {
    cycle = "MONTHLY";
    await contracts.createContract("admin-1", input({ planDueDay: 10 }));
    await contracts.createContract("admin-1", input({ planDueDay: null }));
    await contracts.createContract("admin-1", input());
    assert.deepEqual(created.map((data) => data.planDueDay), [10, null, null]);
    assert.ok(created.every((data) => data.planBillingCycle === "MONTHLY"));
  });

  it("relê o contrato completo só depois de encerrar a transação", async () => {
    let open = false;
    const reads: boolean[] = [];
    patch(db, "$transaction", async (fn: AnyFn) => {
      open = true;
      try {
        return await fn(db);
      } finally {
        open = false;
      }
    });
    patch(db.contract, "create", async ({ data, include }: any) => {
      assert.equal(include, undefined);
      created.push(data);
      return { id: "contract-1", documents: [] };
    });
    patch(db.contract, "findUniqueOrThrow", async ({ where, include }: any) => {
      reads.push(open);
      assert.ok(include.customer && include.documents);
      return { id: where.id };
    });
    const saved = await contracts.createContract("admin-1", input());
    assert.equal(saved.id, "contract-1");
    assert.deepEqual(reads, [false]);
  });

  it("mantém null para contrato padrão", async () => {
    await contracts.createContract("admin-1", input({ contractType: "STANDARD", planDueDay: 10 }));
    assert.equal(created[0].planDueDay, null);
  });
});

describe("texto emitido e PDF", () => {
  function textInput(): import("../src/services/contractText").RenderContractTextInput {
    return {
      number: 1,
      contractType: "MONTHLY",
      profile: {
        legalName: "EletroRent",
        tradeName: "EletroRent",
        cnpj: "",
        address: "Rua Teste, 1",
        city: "Praia Grande/SP",
        phone: "",
      } as StoreProfile,
      customerName: "Cliente Teste",
      customerCpf: "",
      customerAddress: null,
      motorcycles: [],
      startDate: "2027-01-01",
      expectedEndDate: "2027-04-01",
      billingMode: "DAILY",
      packageName: "Delivery",
      startTime: "",
      endTime: "",
      dailyRateCents: 30000,
      depositCents: 0,
      planBillingCycle: "WEEKLY",
      planPriceCents: 30000,
      planDueDay: 10,
      createdAt: new Date("2027-01-01T02:30:00Z"),
      issuedAt: new Date("2027-01-02T12:00:00Z"),
    };
  }

  it("emite vencimento semanal e ignora o dia salvo em contrato anterior", async () => {
    const value = textInput();
    const text = contractText.renderContractText(value);
    const expected = "PIX; primeira cobrança na geração do contrato (31/12/2026); demais parcelas com vencimento semanal, toda quinta-feira, a cada 7 dias a partir de 07/01/2027;";
    assert.ok(text.includes("Pagamento: " + expected));
    assert.doesNotMatch(text, /dia de vencimento/);
    const data = contractText.buildMonthlySheetDataFromInput(value);
    assert.ok(buildMonthlyContractSheet(data).summary.paymentLine.startsWith(expected));
    const pdf = await contractPdf.generateMonthlyContractPdf(data);
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  });

  it("mantém o dia de vencimento no texto de cobrança mensal", () => {
    const text = contractText.renderContractText({ ...textInput(), planBillingCycle: "MONTHLY" });
    assert.ok(text.includes("Pagamento: PIX; dia de vencimento 10; primeira cobrança 01/01/2027;"));
  });
});

describe("mesma data de geração em todas as versões do contrato", () => {
  it("usa createdAt na prévia, no início do contrato, no PDF, no detalhe e na assinatura", async () => {
    const env = (await import("../src/env")).env;
    const previousToken = env.WHATSAPP_TOKEN;
    env.WHATSAPP_TOKEN = "";
    try {
      const present = await import("../src/lib/present");
      const shared = await import("@eletrorent/shared");
      const createdAt = new Date("2027-01-01T02:30:00.000Z");
      const profile = {
        legalName: "EletroRent Ltda",
        tradeName: "EletroRent",
        cnpj: "11222333000181",
        address: "Rua Teste, 100",
        city: "Praia Grande/SP",
        phone: "13999999999",
        email: "",
        representativeName: "",
        representativeCpf: "",
      } as StoreProfile;
      let contract: any = {
        id: "contract-1",
        number: 1,
        contractType: "MONTHLY",
        status: "DRAFT",
        customer: { ...customer, cpf: "", phone: "13999999999", email: null, cnh: null, cnhExpiry: null, createdAt, updatedAt: createdAt },
        motorcycle: bike,
        items: [],
        documents: [{
          kind: "ADDRESS_PROOF",
          validationStatus: "PENDING",
          issuedAt: createdAt,
          createdAt,
        }],
        charges: [],
        messages: [],
        signature: null,
        startDate: new Date("2027-01-03T00:00:00Z"),
        expectedEndDate: new Date("2027-04-03T00:00:00Z"),
        billingMode: "DAILY",
        packageName: "Delivery",
        startTime: "",
        endTime: "",
        dailyRateCents: 30000,
        depositCents: 40000,
        planNameSnapshot: "Delivery",
        planBillingCycle: "WEEKLY",
        planPriceCents: 30000,
        planDueDay: 10,
        createdAt,
        signedAt: null,
        tokenExpiresAt: null,
        signatureDueAt: null,
        completedAt: null,
        cancelledAt: null,
        termsSnapshot: null,
        publicToken: null,
        createdBy: { name: "Admin" },
      };
      patch(db.storeProfile, "upsert", async () => profile);
      patch(db.contract, "findUnique", async () => contract);
      patch(db.contract, "findUniqueOrThrow", async () => contract);
      patch(db.contract, "updateMany", async ({ data }: any) => {
        contract = { ...contract, ...data };
        return { count: 1 };
      });
      patch(db.contract, "update", async ({ data }: any) => {
        contract = { ...contract, ...data };
        return contract;
      });
      patch(db.outboundMessage, "create", async ({ data }: any) => ({ ...data, status: data.status }));

      const expected = "PIX; primeira cobrança na geração do contrato (31/12/2026); demais parcelas com vencimento semanal, toda quinta-feira, a cada 7 dias a partir de 07/01/2027;";
      const preview = await contracts.contractPreview(contract);
      assert.ok(preview?.includes("Pagamento: " + expected));

      await assert.rejects(contracts.issueContract(contract.id, "admin-1"), /não usa link de assinatura/);
      assert.equal(contract.termsSnapshot, null);
      await contracts.startContract(contract.id, "admin-1");
      assert.ok(contract.termsSnapshot.includes("Pagamento: " + expected));
      const frozen = contract.termsSnapshot;
      assert.equal(frozen, preview);

      const pdf = await contracts.getMonthlyContractSheetDataForPdf(contract.id);
      assert.equal(pdf.sheetData.generatedDate, "2026-12-31");
      // A data final de local e assinatura tem outra origem; aqui comparamos o restante do contrato.
      const withoutClosingDate = (text: string) =>
        text.split("\n").filter((line) => !/^Praia Grande\/SP, \d{2}\/\d{2}\/\d{4}\.$/.test(line));
      const paymentLine = (text: string) => text.split("\n").find((line) => line.startsWith("Pagamento: "));
      const assertSameContract = (data: typeof pdf.sheetData) => {
        const text = shared.monthlyContractSheetPlainText(data);
        assert.equal(paymentLine(text), paymentLine(frozen));
        assert.ok(text.includes("Contato da EletroRent: WhatsApp (11) 4863-5501."));
        assert.deepEqual(withoutClosingDate(text), withoutClosingDate(frozen));
      };
      assertSameContract(pdf.sheetData);

      const detail = present.presentContract(contract, { storeProfile: profile });
      const pub = present.presentPublicContract({ ...contract, documents: [] });
      for (const presented of [detail, pub]) {
        const data = { ...pdf.sheetData, generatedDate: shared.dateIsoInTimeZone(presented.createdAt) };
        assert.equal(data.generatedDate, "2026-12-31");
        assertSameContract(data);
      }

      contract = { ...contract, status: "ACTIVE", signedAt: new Date("2027-01-02T12:00:00Z") };
      const signedPdf = await contracts.getMonthlyContractSheetDataForPdf(contract.id);
      assert.equal(signedPdf.sheetData.generatedDate, "2026-12-31");
      assertSameContract(signedPdf.sheetData);
    } finally {
      env.WHATSAPP_TOKEN = previousToken;
    }
  });
});
