import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import path from "node:path";
import { ADDRESS_PROOF_VALIDATION_STATUSES, addMonthsIso, todayIsoInTimeZone, type ContractInput } from "@eletrorent/shared";

process.env.APP_ENV = "development";
process.env.DATABASE_URL = "postgresql://user:pass@db.invalido.example:5432/test?schema=dev";
process.env.JWT_SECRET = "segredo-de-teste-com-16-caracteres";
// Vazio impede que o dotenv aplique o valor do .env local e equivale ao padrão (off).
process.env.ADDRESS_PROOF_AI_PROVIDER = "";

type AnyFn = (...args: any[]) => any;

let envModule: typeof import("../src/env");
let contracts: typeof import("../src/services/contracts");
let validation: typeof import("../src/services/addressProofValidation");
let db: any;
let aiCalls: string[] = [];
let aiMode: "rejected" | "unavailable" | "approved" = "rejected";
let created: any[] = [];
let uploaded: any[] = [];
let audit: any[] = [];
let storedDocuments: any[] = [];
const restores: (() => void)[] = [];
const originalFetch = globalThis.fetch;

const today = todayIsoInTimeZone();
const endDate = addMonthsIso(today, 3);
const customer = {
  id: "customer-1",
  name: "João Carlos Souza Pereira",
  rg: "123456789",
  birthDate: new Date("1990-01-01T00:00:00Z"),
};
const bike = { id: "bike-1", status: "AVAILABLE", code: "M1", brand: "Teste", model: "Teste" };
const actor = { id: "admin-1", name: "Admin", role: "ADMIN" };

function patch(target: any, key: string, value: AnyFn) {
  const original = Object.getOwnPropertyDescriptor(target, key);
  const previous = target[key];
  Object.defineProperty(target, key, { value, configurable: true, writable: true });
  restores.push(() => {
    if (original) Object.defineProperty(target, key, original);
    else {
      delete target[key];
      try {
        target[key] = previous;
      } catch {
        // O delegado original do Prisma volta a valer quando a propriedade própria é removida.
      }
    }
  });
}

function proof(overrides: Record<string, unknown> = {}) {
  return {
    kind: "ADDRESS_PROOF" as const,
    fileName: "comprovante.pdf",
    mimeType: "application/pdf" as const,
    issuedAt: today,
    dataBase64: Buffer.from("%PDF-1.4 comprovante de teste").toString("base64"),
    ...overrides,
  };
}

function input(overrides: Record<string, unknown> = {}): ContractInput {
  return {
    contractType: "MONTHLY",
    rentalPlanId: "plan-1",
    customerId: customer.id,
    motorcycleIds: [bike.id],
    billingMode: "DAILY",
    startDate: today,
    expectedEndDate: endDate,
    dailyRateCents: 1000,
    depositCents: 0,
    addressProof: proof(),
    ...overrides,
  } as ContractInput;
}

function stored(status: (typeof ADDRESS_PROOF_VALIDATION_STATUSES)[number]) {
  return {
    id: "doc-1",
    contractId: "contract-1",
    kind: "ADDRESS_PROOF",
    fileName: "comprovante.pdf",
    mimeType: "application/pdf",
    sizeBytes: 10,
    data: Buffer.from("teste"),
    issuedAt: new Date(today),
    uploadedBy: actor.id,
    createdAt: new Date(),
    validationStatus: status,
    validationReasons: null,
    validatedAt: null,
    overrideAt: null,
    contract: { startDate: new Date(today), contractType: "MONTHLY", lesseeName: customer.name, customer },
  };
}

function hasCode(code: string) {
  return (error: any) => {
    assert.equal(error?.code, code, "erro inesperado: " + (error?.stack ?? String(error)));
    return true;
  };
}

before(async () => {
  envModule = await import("../src/env");
  db = (await import("../src/lib/prisma")).prisma;
  contracts = await import("../src/services/contracts");
  validation = await import("../src/services/addressProofValidation");
});

beforeEach(() => {
  aiCalls = [];
  aiMode = "rejected";
  created = [];
  uploaded = [];
  audit = [];
  storedDocuments = [];
  validation.clearAddressProofCache();

  globalThis.fetch = (async (url: any) => {
    const target = String(url);
    aiCalls.push(target);
    if (!target.startsWith("https://api.openai.com/") && !target.startsWith("https://generativelanguage.googleapis.com/")) {
      throw new Error("Chamada de rede não permitida no teste: " + target);
    }
    if (aiMode === "unavailable") return new Response("{}", { status: 503 });
    const extraction = {
      isAddressProof: aiMode === "approved",
      documentType: aiMode === "approved" ? "ELECTRICITY" : "OTHER",
      holderName: customer.name,
      issueDate: today,
    };
    const body = target.includes("openai.com")
      ? { output_text: JSON.stringify(extraction) }
      : { candidates: [{ content: { parts: [{ text: JSON.stringify(extraction) }] } }] };
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;

  envModule.env.OPENAI_API_KEY = "chave-teste";
  envModule.env.GEMINI_API_KEY = "chave-teste";
  envModule.env.ADDRESS_PROOF_AI_PROVIDER = "off";

  patch(db, "$transaction", async (fn: AnyFn) => fn(db));
  patch(db.customer, "findUnique", async () => customer);
  patch(db.employee, "findUnique", async () => actor);
  patch(db.motorcycle, "findMany", async () => [bike]);
  patch(db.motorcycle, "updateMany", async () => ({ count: 1 }));
  patch(db.rentalPlan, "count", async () => 1);
  patch(db.rentalPlan, "findUnique", async () => ({
    id: "plan-1",
    name: "Plano mensal",
    billingCycle: "MONTHLY",
    priceCents: 30000,
    minMonths: 3,
    active: true,
  }));
  patch(db.contract, "findMany", async () => []);
  patch(db.contract, "create", async ({ data }: any) => {
    created.push(data);
    const doc = data.documents?.create;
    return { id: "contract-1", ...data, documents: doc ? [{ id: "doc-1", ...doc }] : [] };
  });
  patch(db.contract, "findUniqueOrThrow", async ({ where }: any) => ({ id: where.id, ...created.at(-1) }));
  patch(db.contract, "findUnique", async () => {
    const data = created[0] ?? {};
    return {
      id: "contract-1",
      number: 1,
      contractType: "MONTHLY",
      ...data,
      startDate: new Date(today),
      expectedEndDate: new Date(endDate),
      createdAt: new Date(),
      signedAt: null,
      customer,
      lesseeName: customer.name,
      lesseeCpf: "",
      motorcycle: bike,
      items: [],
      documents: storedDocuments,
    };
  });
  patch(db.contractDocument, "deleteMany", async () => ({ count: 0 }));
  patch(db.contractDocument, "create", async ({ data }: any) => {
    uploaded.push(data);
    return { ...stored("PENDING"), ...data };
  });
  patch(db.contractDocument, "findFirst", async () => storedDocuments[0] ?? null);
  patch(db.auditLog, "create", async ({ data }: any) => {
    audit.push(data);
    return data;
  });
  patch(db.storeProfile, "upsert", async () => ({ legalName: "EletroRent", tradeName: "EletroRent" }));
});

afterEach(() => {
  while (restores.length) restores.pop()!();
  globalThis.fetch = originalFetch;
});

after(() => {
  globalThis.fetch = originalFetch;
});

describe("comprovante sem validação por IA", () => {
  it("desligado é o padrão; aceita off, openai e gemini e recusa outros valores", () => {
    assert.equal(envModule.env.ADDRESS_PROOF_AI_PROVIDER, "off");
    for (const value of [undefined, "off", "openai", "gemini", "inválido"]) {
      const childEnv = { ...process.env };
      if (value === undefined) childEnv.ADDRESS_PROOF_AI_PROVIDER = "";
      else childEnv.ADDRESS_PROOF_AI_PROVIDER = value;
      const script = 'import("./src/env.ts").then(m => console.log(m.env.ADDRESS_PROOF_AI_PROVIDER + ":" + m.addressProofValidationEnabled()))';
      const run = () =>
        execFileSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", script], {
          cwd: path.resolve(__dirname, ".."),
          env: childEnv,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        }).trim();
      if (value === "inválido") assert.throws(run);
      else assert.equal(run(), value === "openai" || value === "gemini" ? value + ":true" : "off:false");
    }
  });

  it("off cria o contrato, não chama a IA e grava apenas o anexo", async () => {
    await contracts.createContract(actor.id, input(), "ATTENDANT");
    assert.equal(aiCalls.length, 0);
    assert.equal(created.length, 1);
    const doc = created[0].documents.create;
    assert.equal(doc.fileName, "comprovante.pdf");
    assert.equal(doc.issuedAt.toISOString().slice(0, 10), today);
    for (const key of ["validationStatus", "sha256", "aiProvider", "aiModel", "extracted", "validatedAt", "overrideReason"]) {
      assert.equal(key in doc, false, key);
    }
    assert.deepEqual(audit.map((item) => item.action), ["contract.created"]);
  });

  it("off ignora motivo de liberação enviado e não o registra", async () => {
    await contracts.createContract(actor.id, input({ addressProofOverrideReason: "Conferido manualmente" }), "ATTENDANT");
    assert.equal(created.length, 1);
    assert.equal(aiCalls.length, 0);
    assert.equal("overrideReason" in created[0].documents.create, false);
  });

  it("off mantém anexo obrigatório e os limites de tipo, tamanho e data", async () => {
    await assert.rejects(contracts.createContract(actor.id, input({ addressProof: undefined })), hasCode("ADDRESS_PROOF_REQUIRED"));
    await assert.rejects(
      contracts.createContract(actor.id, input({ addressProof: proof({ mimeType: "text/plain" }) })),
      hasCode("VALIDATION"),
    );
    await assert.rejects(
      contracts.createContract(
        actor.id,
        input({ addressProof: proof({ dataBase64: Buffer.alloc(5 * 1024 * 1024 + 1).toString("base64") }) }),
      ),
      hasCode("FILE_TOO_LARGE"),
    );
    await assert.rejects(
      contracts.createContract(actor.id, input({ addressProof: proof({ dataBase64: "" }) })),
      hasCode("VALIDATION"),
    );
    for (const issuedAt of [addMonthsIso(today, -4), addMonthsIso(today, 1), "2026-02-30"]) {
      await assert.rejects(
        contracts.createContract(actor.id, input({ addressProof: proof({ issuedAt }) })),
        hasCode("ADDRESS_PROOF_EXPIRED"),
      );
    }
    assert.equal(created.length, 0);
    await contracts.createContract(actor.id, input({ addressProof: proof({ issuedAt: addMonthsIso(today, -3) }) }));
    assert.equal(created.length, 1);
    assert.equal(aiCalls.length, 0);
  });

  it("off libera o PDF com qualquer status anterior, mas exige o anexo", async () => {
    for (const status of ADDRESS_PROOF_VALIDATION_STATUSES) {
      storedDocuments = [stored(status)];
      const result = await contracts.getMonthlyContractSheetDataForPdf("contract-1");
      assert.equal(result.contract.id, "contract-1");
    }
    storedDocuments = [];
    await assert.rejects(contracts.getMonthlyContractSheetDataForPdf("contract-1"), hasCode("ADDRESS_PROOF_REQUIRED"));
    assert.equal(aiCalls.length, 0);
  });

  it("off substitui o comprovante sem IA e confere a data informada", async () => {
    const result = await contracts.uploadContractDocument("contract-1", actor, proof());
    assert.equal(result.validationStatus, "PENDING");
    assert.equal(uploaded.length, 1);
    assert.equal("aiProvider" in uploaded[0], false);
    assert.equal(uploaded[0].validationStatus, "PENDING");
    await assert.rejects(
      contracts.uploadContractDocument("contract-1", actor, proof({ issuedAt: addMonthsIso(today, -4) })),
      hasCode("ADDRESS_PROOF_EXPIRED"),
    );
    assert.equal(aiCalls.length, 0);
  });

  it("off não analisa, revalida nem libera comprovantes", async () => {
    storedDocuments = [stored("UNAVAILABLE")];
    await assert.rejects(
      validation.analyzeAddressProof({ ...proof(), customerName: customer.name, startDate: today }),
      hasCode("ADDRESS_PROOF_VALIDATION_OFF"),
    );
    await assert.rejects(contracts.revalidateContractDocument("contract-1", "doc-1", actor), hasCode("ADDRESS_PROOF_VALIDATION_OFF"));
    await assert.rejects(
      contracts.overrideContractDocument("contract-1", "doc-1", actor, "Conferido manualmente"),
      hasCode("ADDRESS_PROOF_VALIDATION_OFF"),
    );
    assert.equal(aiCalls.length, 0);
  });
});

for (const provider of ["openai", "gemini"] as const) {
  describe("comprovante com validação " + provider, () => {
    it("bloqueia contrato com comprovante reprovado ou indisponível", async () => {
      envModule.env.ADDRESS_PROOF_AI_PROVIDER = provider;
      for (const mode of ["rejected", "unavailable"] as const) {
        aiMode = mode;
        validation.clearAddressProofCache();
        await assert.rejects(contracts.createContract(actor.id, input()), hasCode("ADDRESS_PROOF_NOT_APPROVED"));
      }
      assert.equal(created.length, 0);
      assert.equal(aiCalls.length, 2);
      assert.ok(aiCalls.every((url) => url.includes(provider === "openai" ? "api.openai.com" : "generativelanguage.googleapis.com")));
    });

    it("cria contrato com comprovante aprovado ou liberado por administrador", async () => {
      envModule.env.ADDRESS_PROOF_AI_PROVIDER = provider;
      aiMode = "approved";
      await contracts.createContract(actor.id, input());
      assert.equal(created[0].documents.create.validationStatus, "APPROVED");

      validation.clearAddressProofCache();
      aiMode = "rejected";
      const overridden = input({ addressProofOverrideReason: "Conferido com o documento original" });
      await assert.rejects(contracts.createContract(actor.id, overridden, "ATTENDANT"), hasCode("FORBIDDEN"));
      await contracts.createContract(actor.id, overridden, "ADMIN");
      assert.equal(created[1].documents.create.validationStatus, "OVERRIDDEN");
    });

    it("bloqueia o PDF de comprovante não aprovado e libera aprovado ou liberado", async () => {
      envModule.env.ADDRESS_PROOF_AI_PROVIDER = provider;
      for (const status of ADDRESS_PROOF_VALIDATION_STATUSES) {
        storedDocuments = [stored(status)];
        if (status === "APPROVED" || status === "OVERRIDDEN") {
          const result = await contracts.getMonthlyContractSheetDataForPdf("contract-1");
          assert.equal(result.contract.id, "contract-1");
        } else {
          await assert.rejects(contracts.getMonthlyContractSheetDataForPdf("contract-1"), hasCode("ADDRESS_PROOF_NOT_APPROVED"));
        }
      }
    });

    it("analisa o comprovante substituído", async () => {
      envModule.env.ADDRESS_PROOF_AI_PROVIDER = provider;
      const result = await contracts.uploadContractDocument("contract-1", actor, proof());
      assert.equal(result.validationStatus, "REJECTED");
      assert.equal(aiCalls.length, 1);
    });
  });
}
