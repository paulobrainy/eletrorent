import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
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

let server: Server;
let base = "";
let cookie = "";
let contract: any;
const restores: (() => void)[] = [];
const hasPdfToText = spawnSync("pdftotext", ["-v"]).error === undefined;

function patch(target: any, key: string, value: any) {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { value, configurable: true, writable: true });
  restores.push(() => {
    if (original) Object.defineProperty(target, key, original);
    else delete target[key];
  });
}

function pdfText(buffer: Buffer): string {
  return execFileSync("pdftotext", ["-layout", "-", "-"], { input: buffer, encoding: "utf8" });
}

before(async () => {
  const { prisma } = await import("../src/lib/prisma");
  const auth = await import("../src/lib/auth");
  const { COOKIE_NAME } = await import("../src/env");
  const db: any = prisma;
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

function get(endpoint: string, id = "contract-1", authenticated = true) {
  return fetch(base + "/api/contracts/" + id + "/" + endpoint, {
    headers: authenticated ? { cookie } : {},
  });
}

describe("PDFs separados do contrato de trabalho", () => {
  it("baixa o termo de vistoria e o contrato em PDFs separados sem alterar o texto assinado", async () => {
    const original = JSON.stringify(contract);
    const inspection = await get("inspection-pdf");
    const rental = await get("pdf");
    assert.equal(inspection.status, 200);
    assert.equal(rental.status, 200);
    assert.match(inspection.headers.get("content-type") ?? "", /application\/pdf/);
    assert.match(inspection.headers.get("content-disposition") ?? "", /attachment; filename="termo-vistoria-7-cliente-teste\.pdf"/);
    const inspectionPdf = Buffer.from(await inspection.arrayBuffer());
    const rentalPdf = Buffer.from(await rental.arrayBuffer());
    assert.equal(inspectionPdf.subarray(0, 5).toString(), "%PDF-");
    assert.equal(rentalPdf.subarray(0, 5).toString(), "%PDF-");
    assert.equal(Number(inspection.headers.get("content-length")), inspectionPdf.length);
    if (hasPdfToText) {
      const inspectionText = pdfText(inspectionPdf);
      const rentalText = pdfText(rentalPdf);
      for (const expected of [
        "ANEXO I: TERMO DE VISTORIA",
        "Cliente Teste",
        "MarcaTeste ScooterX",
        "CHASSI123",
        "31/12/2026",
        "03/01/2027",
        "Pneus e freios",
        "Avarias pré-existentes",
        "RESPONSÁVEL ELETRORENT",
      ]) {
        assert.ok(inspectionText.includes(expected), "faltou no termo: " + expected);
      }
      assert.doesNotMatch(inspectionText, /QUADRO RESUMO/);
      assert.match(rentalText, /QUADRO RESUMO/);
      assert.doesNotMatch(rentalText, /ANEXO I: TERMO DE VISTORIA/);
      assert.doesNotMatch(rentalText, /RESPONSÁVEL ELETRORENT/);
    }
    assert.equal(JSON.stringify(contract), original);
  });

  it("exige login", async () => {
    const response = await get("inspection-pdf", "contract-1", false);
    assert.equal(response.status, 401);
  });

  it("retorna 404 quando o contrato não existe", async () => {
    const response = await get("inspection-pdf", "inexistente");
    assert.equal(response.status, 404);
  });

  it("recusa contrato de passeio", async () => {
    contract.contractType = "STANDARD";
    const response = await get("inspection-pdf");
    assert.equal(response.status, 400);
    const body = (await response.json()) as { error: { code: string } };
    assert.equal(body.error.code, "INVALID_CONTRACT_TYPE");
  });

  it("exige comprovante de endereço, como o PDF do contrato", async () => {
    contract.documents = [];
    const response = await get("inspection-pdf");
    assert.equal(response.status, 422);
    const body = (await response.json()) as { error: { code: string } };
    assert.equal(body.error.code, "ADDRESS_PROOF_REQUIRED");
  });
});
