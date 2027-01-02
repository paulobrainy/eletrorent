import assert from "node:assert/strict";
import { CONTRACT_DOCUMENT_MAX_BYTES, todayIsoInTimeZone } from "@eletrorent/shared";
import { createHash } from "node:crypto";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";

process.env.APP_ENV = "development";
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "postgresql://user:pass@db.invalido.example:5432/test?schema=dev";
process.env.JWT_SECRET = "segredo-de-teste-com-16-caracteres";
process.env.ADDRESS_PROOF_AI_PROVIDER = "";
process.env.WHATSAPP_TOKEN = "";

let dbGlobal: any;
let server: Server;
let base = "";
let cookie = "";
let contract: any;
const restores: (() => void)[] = [];

function patch(target: any, key: string, value: any) {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { value, configurable: true, writable: true });
  restores.push(() => {
    if (original) Object.defineProperty(target, key, original);
    else delete target[key];
  });
}


before(async () => {
  const { prisma } = await import("../src/lib/prisma");
  const auth = await import("../src/lib/auth");
  const { COOKIE_NAME } = await import("../src/env");
  const db: any = prisma;
  dbGlobal = db;
  const employee = { id: "admin-1", name: "Admin", email: "admin@example.com", role: "ADMIN" as const, active: true };
  patch(db.employee, "findUnique", async () => employee);
  patch(db.contract, "findUnique", async ({ where }: any) => (contract && where.id === contract.id ? contract : null));
  patch(db.contract, "update", async () => {
    throw new Error("O download não pode alterar o contrato.");
  });
  patch(db.storeProfile, "upsert", async () => ({
    legalName: "EletroRent Ltda",
    tradeName: "EletroRent",
    cnpj: "11222333000181",
    address: "Rua Teste, 100",
    city: "Praia Grande/SP",
    phone: "13999999999",
  }));
  cookie = COOKIE_NAME + "=" + auth.signToken(employee);
  const { createApp } = await import("../src/app");
  server = createApp().listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  base = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  await setupDocumentMocks();
});

beforeEach(() => {
  const bike = {
    id: "bike-1",
    code: "M1",
    brand: "MarcaTeste",
    model: "ScooterX",
    year: 2026,
    color: "Preta",
    plate: null,
    chassis: "CHASSI123",
    assetValueCents: 800000,
    maxWeightKg: 120,
  };
  const termsSnapshot = "texto congelado do contrato incluindo o anexo de vistoria";
  contract = {
    id: "contract-1",
    number: 7,
    contractType: "MONTHLY",
    status: "ACTIVE",
    customer: { name: "Cliente Teste", cpf: "", phone: "13999999999", rg: "123", birthDate: null },
    lesseeName: "Cliente Teste",
    lesseeCpf: "",
    motorcycle: bike,
    items: [{ motorcycleId: bike.id, motorcycle: bike }],
    documents: [{ kind: "ADDRESS_PROOF", validationStatus: "PENDING" }],
    startDate: new Date("2027-01-03T00:00:00Z"),
    expectedEndDate: new Date("2027-04-03T00:00:00Z"),
    billingMode: "DAILY",
    packageName: "Delivery",
    startTime: "",
    endTime: "",
    dailyRateCents: 30000,
    depositCents: 40000,
    planBillingCycle: "WEEKLY",
    planPriceCents: 30000,
    planBatteriesCount: 1,
    createdAt: new Date("2027-01-01T02:30:00Z"),
    signedAt: new Date("2027-01-01T02:35:00Z"),
    termsSnapshot,
    contentHash: createHash("sha256").update(termsSnapshot).digest("hex"),
  };
});

after(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  while (restores.length) restores.pop()!();
});


let docs: any[] = [];
let audits: any[] = [];
let seq = 0;
let env: any;
const originalFetch = globalThis.fetch;
let externalCalls = 0;

function matches(doc: any, where: any): boolean {
  return Object.entries(where ?? {}).every(([key, value]) => doc[key] === value);
}
function withContract(doc: any) {
  return doc ? { ...doc, contract } : null;
}
function syncDocuments() {
  contract.documents = docs.filter((d) => d.contractId === contract.id);
}



beforeEach(() => {
  docs = [{
    id: "proof-existing",
    contractId: "contract-1",
    kind: "ADDRESS_PROOF",
    fileName: "comprovante.pdf",
    mimeType: "application/pdf",
    sizeBytes: 8,
    data: Buffer.from("%PDF-old"),
    issuedAt: new Date(todayIsoInTimeZone() + "T00:00:00Z"),
    uploadedBy: "admin-1",
    createdAt: new Date("2026-12-30T12:00:00Z"),
    sha256: null,
    validationStatus: "PENDING",
    validationReasons: null,
    aiProvider: null,
    aiModel: null,
    extracted: null,
    validatedAt: null,
    overrideReason: null,
    overrideBy: null,
    overrideAt: null,
  }];
  audits = [];
  externalCalls = 0;
  env.ADDRESS_PROOF_AI_PROVIDER = "";
  syncDocuments();
});

after(() => {
  globalThis.fetch = originalFetch;
});

function payload(kind: string | undefined, content = "%PDF-1.4 documento", overrides: Record<string, unknown> = {}) {
  return {
    ...(kind === undefined ? {} : { kind }),
    fileName: (kind ?? "endereco").toLowerCase() + ".pdf",
    mimeType: "application/pdf",
    dataBase64: Buffer.from(content).toString("base64"),
    ...overrides,
  };
}

async function call(method: string, path: string, body?: unknown, authenticated = true, contractId = "contract-1") {
  return originalFetch(base + "/api/contracts/" + contractId + "/" + path, {
    method,
    headers: {
      ...(authenticated ? { cookie } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

async function json(response: Response): Promise<any> {
  return response.json();
}


async function setupDocumentMocks() {
  env = (await import("../src/env")).env;
  patch(dbGlobal, "$transaction", async (fn: any) => fn(dbGlobal));
  patch(dbGlobal.contractDocument, "findMany", async ({ where }: any) => docs.filter((d) => matches(d, where)));
  patch(dbGlobal.contractDocument, "findFirst", async ({ where }: any) => withContract(docs.find((d) => matches(d, where))));
  patch(dbGlobal.contractDocument, "findUniqueOrThrow", async ({ where }: any) => {
    const doc = docs.find((d) => matches(d, where));
    if (!doc) throw new Error("not found");
    return doc;
  });
  patch(dbGlobal.contractDocument, "deleteMany", async ({ where }: any) => {
    const beforeCount = docs.length;
    docs = docs.filter((d) => !matches(d, where));
    return { count: beforeCount - docs.length };
  });
  patch(dbGlobal.contractDocument, "create", async ({ data }: any) => {
    const doc = {
      id: "doc-" + ++seq,
      createdAt: new Date(),
      sha256: null,
      validationStatus: "PENDING",
      validationReasons: null,
      aiProvider: null,
      aiModel: null,
      extracted: null,
      validatedAt: null,
      overrideReason: null,
      overrideBy: null,
      overrideAt: null,
      ...data,
    };
    docs.push(doc);
    return doc;
  });
  patch(dbGlobal.contractDocument, "delete", async ({ where }: any) => {
    const doc = docs.find((d) => matches(d, where));
    docs = docs.filter((d) => d !== doc);
    return doc;
  });
  patch(dbGlobal.auditLog, "create", async ({ data }: any) => {
    audits.push(data);
    return data;
  });
}

describe("anexos opcionais de CPF e RG", () => {
  for (const kind of ["CPF", "RG"] as const) {
    it("envia, visualiza, baixa, substitui e exclui " + kind + " com auditoria", async () => {
      const created = await call("POST", "documents", payload(kind));
      assert.equal(created.status, 201);
      const first = await json(created);
      assert.equal(first.kind, kind);
      assert.equal(first.issuedAt, null);
      assert.equal(first.data, undefined);

      const view = await call("GET", "documents/" + first.id);
      assert.equal(view.status, 200);
      assert.equal(view.headers.get("content-type"), "application/pdf");
      assert.match(view.headers.get("content-disposition") ?? "", /^inline;/);
      assert.equal(await view.text(), "%PDF-1.4 documento");

      const download = await call("GET", "documents/" + first.id + "?download=1");
      assert.equal(download.status, 200);
      assert.match(download.headers.get("content-disposition") ?? "", /^attachment;/);

      const replacement = await call("POST", "documents", payload(kind, "imagem", { fileName: "novo.png", mimeType: "image/png" }));
      assert.equal(replacement.status, 201);
      const second = await json(replacement);
      assert.equal(second.mimeType, "image/png");
      assert.equal(docs.filter((d) => d.kind === kind).length, 1);
      assert.equal((await call("GET", "documents/" + first.id)).status, 404);

      const list = await json(await call("GET", "documents"));
      assert.deepEqual(list.items.map((d: any) => d.kind).sort(), ["ADDRESS_PROOF", kind].sort());
      assert.equal(docs.find((d) => d.id === "proof-existing").fileName, "comprovante.pdf");

      const removed = await call("DELETE", "documents/" + second.id);
      assert.equal(removed.status, 200);
      assert.equal((await call("GET", "documents/" + second.id)).status, 404);
      assert.deepEqual(docs.map((d) => d.id), ["proof-existing"]);

      assert.deepEqual(audits.map((a) => a.action), [
        "contract.document_uploaded",
        "contract.document_uploaded",
        "contract.document_deleted",
      ]);
      for (const entry of audits) {
        assert.equal(entry.employeeId, "admin-1");
        assert.equal(entry.entity, "ContractDocument");
        assert.equal(entry.metadata.contractId, "contract-1");
        assert.equal(entry.metadata.kind, kind);
      }
      assert.equal(audits[2].entityId, second.id);
    });
  }

  it("mantém os tipos de documento independentes e o comprovante existente compatível", async () => {
    assert.equal((await call("POST", "documents", payload("CPF", "jpg", { fileName: "cpf.jpg", mimeType: "image/jpeg" }))).status, 201);
    assert.equal((await call("POST", "documents", payload("RG"))).status, 201);
    const missingDate = await call("POST", "documents", payload(undefined));
    assert.equal(missingDate.status, 422);
    const expired = await call("POST", "documents", payload("ADDRESS_PROOF", "antigo", { issuedAt: "2020-01-01" }));
    assert.equal(expired.status, 422);
    assert.equal((await json(expired)).error.code, "ADDRESS_PROOF_EXPIRED");

    const proof = await call("POST", "documents", payload(undefined, "novo comprovante", { issuedAt: contract.startDate.toISOString().slice(0, 10) }));
    assert.equal(proof.status, 201);
    const saved = await json(proof);
    assert.equal(saved.kind, "ADDRESS_PROOF");
    assert.equal(saved.issuedAt, contract.startDate.toISOString().slice(0, 10));
    assert.deepEqual(docs.map((d) => d.kind).sort(), ["ADDRESS_PROOF", "CPF", "RG"]);

    assert.equal((await call("DELETE", "documents/" + saved.id)).status, 200);
    assert.deepEqual(docs.map((d) => d.kind).sort(), ["CPF", "RG"]);
  });

  it("não chama IA nem exige CPF e RG para gerar os PDFs", async () => {
    env.ADDRESS_PROOF_AI_PROVIDER = "openai";
    docs[0].validationStatus = "APPROVED";
    globalThis.fetch = (async () => {
      externalCalls += 1;
      throw new Error("Chamada externa não permitida.");
    }) as typeof fetch;
    try {
      syncDocuments();
      assert.equal((await call("GET", "pdf")).status, 200);
      assert.equal((await call("GET", "inspection-pdf")).status, 200);

      const created = await call("POST", "documents", payload("CPF", "cpf", {
        issuedAt: "2000-01-01",
        overrideReason: "Não deve ser utilizado",
      }));
      assert.equal(created.status, 201);
      const doc = await json(created);
      assert.equal(doc.issuedAt, null);
      assert.equal(doc.aiProvider, null);
      assert.equal(doc.validatedAt, null);

      const revalidate = await call("POST", "documents/" + doc.id + "/revalidate");
      assert.equal(revalidate.status, 409);
      const override = await call("POST", "documents/" + doc.id + "/override", { reason: "Motivo suficiente para teste" });
      assert.equal(override.status, 409);

      syncDocuments();
      assert.equal((await call("GET", "pdf")).status, 200);
      assert.equal((await call("GET", "inspection-pdf")).status, 200);

      docs = docs.filter((d) => d.kind !== "ADDRESS_PROOF");
      syncDocuments();
      const blocked = await call("GET", "pdf");
      assert.equal(blocked.status, 422);
      assert.equal((await json(blocked)).error.code, "ADDRESS_PROOF_REQUIRED");
      assert.equal(externalCalls, 0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("rejeita arquivos inválidos sem remover o anexo anterior", async () => {
    const first = await json(await call("POST", "documents", payload("CPF")));
    const invalid = [
      payload("CPF", "texto", { mimeType: "text/plain" }),
      payload("CPF", ""),
      payload("CPF", "grande"),
      payload("CNH"),
    ];
    invalid[2].dataBase64 = Buffer.alloc(CONTRACT_DOCUMENT_MAX_BYTES + 1, 1).toString("base64");
    for (const item of invalid) {
      const response = await call("POST", "documents", item);
      assert.equal(response.status, 422);
    }
    assert.equal(docs.find((d) => d.kind === "CPF").id, first.id);
    assert.equal(audits.length, 1);
  });

  it("exige login e não acessa documentos de outro contrato", async () => {
    const doc = await json(await call("POST", "documents", payload("RG")));
    assert.equal((await call("POST", "documents", payload("CPF"), false)).status, 401);
    assert.equal((await call("GET", "documents/" + doc.id, undefined, false)).status, 401);
    assert.equal((await call("DELETE", "documents/" + doc.id, undefined, false)).status, 401);
    assert.equal((await call("GET", "documents/" + doc.id, undefined, true, "contract-2")).status, 404);
    assert.equal((await call("DELETE", "documents/" + doc.id, undefined, true, "contract-2")).status, 404);
    contract.contractType = "STANDARD";
    assert.equal((await call("POST", "documents", payload("CPF"))).status, 400);
  });
});
