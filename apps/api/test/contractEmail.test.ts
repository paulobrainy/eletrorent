import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";

process.env.APP_ENV = "development";
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "postgresql://user:pass@db.invalido.example:5432/test?schema=dev";
process.env.JWT_SECRET = "segredo-de-teste-com-16-caracteres";
process.env.ADDRESS_PROOF_AI_PROVIDER = "";
process.env.WHATSAPP_TOKEN = "";
process.env.RESEND_API_KEY = "";
process.env.EMAIL_FROM = "";

let server: Server;
let base = "";
let cookie = "";
let env: any;
let contract: any;
let bikeStatus: string[];
let messages: any[];
let audit: any[];
let sent: { url: string; auth: string; body: any }[];
let providerStatus = 200;
const realFetch = globalThis.fetch;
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
  const db: any = (await import("../src/lib/prisma")).prisma;
  const auth = await import("../src/lib/auth");
  const envModule = await import("../src/env");
  env = envModule.env;
  const employee = { id: "admin-1", name: "Admin", email: "admin@example.com", role: "ATTENDANT" as const, active: true };
  patch(db, "$transaction", async (fn: any) => fn(db));
  patch(db.employee, "findUnique", async () => employee);
  patch(db.contract, "findUnique", async ({ where }: any) => (where.id === contract.id ? contract : null));
  patch(db.contract, "findUniqueOrThrow", async () => ({ ...contract, messages }));
  patch(db.contract, "findMany", async () => []);
  patch(db.contract, "updateMany", async ({ where, data }: any) => {
    if (!where.status.in.includes(contract.status)) return { count: 0 };
    contract = { ...contract, ...data };
    return { count: 1 };
  });
  patch(db.motorcycle, "updateMany", async ({ data }: any) => {
    bikeStatus.push(data.status);
    return { count: 1 };
  });
  patch(db.outboundMessage, "create", async ({ data }: any) => {
    const row = { id: "m" + messages.length, providerId: null, error: null, createdAt: new Date(), ...data };
    messages.push(row);
    return row;
  });
  patch(db.auditLog, "create", async ({ data }: any) => {
    audit.push(data);
    return data;
  });
  patch(db.storeProfile, "upsert", async () => ({
    legalName: "EletroRent Ltda",
    tradeName: "EletroRent",
    cnpj: "11222333000181",
    address: "Rua Teste, 100",
    city: "Praia Grande/SP",
    phone: "13999999999",
    email: "loja@example.com",
  }));
  cookie = envModule.COOKIE_NAME + "=" + auth.signToken(employee);
  globalThis.fetch = (async (url: any, init: any) => {
    if (String(url).startsWith(base + "/")) return realFetch(url, init);
    assert.equal(String(url), "https://api.resend.com/emails");
    sent.push({ url: String(url), auth: init.headers.Authorization, body: JSON.parse(init.body) });
    return new Response(JSON.stringify(providerStatus === 200 ? { id: "email-1" } : { message: "domínio não validado" }), { status: providerStatus });
  }) as typeof fetch;
  const { createApp } = await import("../src/app");
  server = createApp().listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  base = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
});

beforeEach(() => {
  const now = new Date("2027-01-02T12:00:00Z");
  const bike = { id: "bike-1", code: "M1", brand: "Marca", model: "X", year: 2026, color: "Preta", plate: null, chassis: "C1", assetValueCents: 800000, maxWeightKg: 120 };
  contract = {
    id: "contract-1", number: 7, contractType: "MONTHLY", status: "DRAFT",
    customer: { id: "c1", name: "Cliente Teste", cpf: "", phone: "13999999999", email: "cliente@example.com", rg: "123", birthDate: null, cnh: null, cnhExpiry: null, createdAt: now, updatedAt: now },
    lesseeName: "", lesseeCpf: "", motorcycleId: bike.id, motorcycle: bike, items: [{ motorcycleId: bike.id, motorcycle: bike }],
    documents: [{ id: "d1", kind: "ADDRESS_PROOF", validationStatus: "PENDING", createdAt: now, issuedAt: now }],
    charges: [], messages: [], signature: null, createdBy: { id: "admin-1", name: "Admin" },
    startDate: new Date("2027-01-03T00:00:00Z"), expectedEndDate: new Date("2027-04-03T00:00:00Z"),
    billingMode: "DAILY", packageName: "Delivery", startTime: "", endTime: "", dailyRateCents: 30000, depositCents: 40000, discountCents: 0,
    planNameSnapshot: "Delivery", planBillingCycle: "WEEKLY", planPriceCents: 30000, planBatteriesCount: 1, createdAt: now, termsSnapshot: null, publicToken: null,
  };
  bikeStatus = [];
  messages = [];
  audit = [];
  sent = [];
  providerStatus = 200;
  env.RESEND_API_KEY = "chave-teste";
  env.EMAIL_FROM = "EletroRent <contratos@example.com>";
});

after(async () => {
  globalThis.fetch = realFetch;
  if (server) await new Promise<void>((resolve) => server.close(() => resolve()));
  while (restores.length) restores.pop()!();
});

async function post(path: string, body?: unknown, authenticated = true) {
  const response = await realFetch(base + "/api/contracts/contract-1/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(authenticated ? { cookie } : {}) },
    body: JSON.stringify(body ?? {}),
  });
  return { status: response.status, body: (await response.json()) as any };
}

const email = { to: "outro@example.com", cc: ["copia@example.com"], subject: "Seu contrato", message: "Olá,\n\nSegue o contrato." };

describe("envio do contrato mensal por e-mail", () => {
  it("envia destinatário, cópia, assunto, mensagem e só o PDF do contrato", async () => {
    const result = await post("email", email);
    assert.equal(result.status, 200);
    assert.equal(result.body.delivery.status, "SENT");
    assert.equal(sent.length, 1);
    const { body, auth } = sent[0];
    assert.equal(auth, "Bearer chave-teste");
    assert.deepEqual(body.to, ["outro@example.com"]);
    assert.deepEqual(body.cc, ["copia@example.com"]);
    assert.equal(body.subject, "Seu contrato");
    assert.equal(body.text, "Olá,\n\nSegue o contrato.");
    assert.equal(body.reply_to, "loja@example.com");
    assert.equal(body.attachments.length, 1);
    assert.equal(body.attachments[0].filename, "contrato-locacao-mensal-7-cliente-teste.pdf");
    assert.equal(Buffer.from(body.attachments[0].content, "base64").subarray(0, 5).toString(), "%PDF-");
    assert.equal(messages[0].channel, "email");
    assert.equal(result.body.contract.messages.length, 1);
    assert.equal(result.body.contract.status, "DRAFT");
    assert.deepEqual(audit[0].metadata, { status: "SENT", to: email.to, cc: email.cc, subject: email.subject });
  });

  it("não marca como enviado sem configuração nem quando o serviço recusa", async () => {
    env.RESEND_API_KEY = "";
    assert.equal((await post("email", email)).body.delivery.status, "NOT_CONFIGURED");
    assert.equal(sent.length, 0);
    env.RESEND_API_KEY = "chave-teste";
    providerStatus = 403;
    const refused = await post("email", email);
    assert.equal(refused.body.delivery.status, "FAILED");
    assert.match(refused.body.delivery.error, /domínio não validado/);
  });

  it("recusa campos inválidos, contrato de lazer, contrato encerrado e acesso sem login", async () => {
    const invalid = await post("email", { to: "x", cc: ["y"], subject: "", message: "" });
    assert.equal(invalid.status, 422);
    assert.deepEqual(Object.keys(invalid.body.error.fields).sort(), ["cc.0", "message", "subject", "to"]);
    assert.equal((await post("email", email, false)).status, 401);
    contract.status = "CANCELLED";
    assert.equal((await post("email", email)).status, 409);
    contract.status = "DRAFT";
    contract.contractType = "STANDARD";
    assert.equal((await post("email", email)).status, 400);
    assert.equal(sent.length, 0);
  });
});

describe("início do contrato mensal", () => {
  it("coloca em locação, loca a moto e congela o texto, uma vez só", async () => {
    const result = await post("start");
    assert.equal(result.status, 200);
    assert.equal(result.body.status, "ACTIVE");
    assert.equal(result.body.signingUrl, null);
    assert.equal(result.body.signedAt, null);
    assert.ok(result.body.termsSnapshot && result.body.contentHash);
    assert.equal(result.body.lesseeName, "Cliente Teste");
    assert.deepEqual(bikeStatus, ["RENTED"]);
    assert.equal(audit[0].action, "contract.started");
    assert.equal((await post("start")).status, 409);
    assert.deepEqual(bikeStatus, ["RENTED"]);
  });

  it("não gera link na mensal e não inicia contrato de lazer", async () => {
    assert.equal((await post("issue")).status, 409);
    assert.equal(contract.publicToken, null);
    contract.contractType = "STANDARD";
    assert.equal((await post("start")).status, 409);
    assert.equal(contract.status, "DRAFT");
  });
});
