import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import { Prisma } from "@prisma/client";

process.env.NODE_ENV = "test";
process.env.APP_ENV = "development";
process.env.DATABASE_URL = "postgresql://user:pass@db.invalido.example:5432/test?schema=dev";
process.env.JWT_SECRET = "segredo-de-teste-com-16-caracteres";
process.env.ADDRESS_PROOF_AI_PROVIDER = "";

type AnyFn = (...args: any[]) => any;
let db: any;
let server: Server;
let baseUrl: string;
let signToken: typeof import("../src/lib/auth").signToken;
let cookieName: string;
const restores: (() => void)[] = [];

type State = {
  bikes: any[];
  contracts: any[];
  items: any[];
  audit: any[];
};
let state: State;
let role: "ADMIN" | "GERENTE" | "ATTENDANT";
let beforeDelete: (() => void) | null;
let deleteError: Error | null;
let updateError: Error | null;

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

function bike(overrides: Record<string, unknown> = {}) {
  return {
    id: "bike-1",
    code: "M1",
    brand: "Teste",
    model: "Modelo",
    year: 2025,
    color: "Preto",
    plate: "ABC1D23",
    chassis: "CHASSI1",
    assetValueCents: 1000000,
    maxWeightKg: 150,
    status: "AVAILABLE",
    notes: null,
    ...overrides,
  };
}

function payload(overrides: Record<string, unknown> = {}) {
  const { id: _id, ...data } = bike();
  return { ...data, notes: "", ...overrides };
}

function prismaError(code: string, meta?: Record<string, unknown>) {
  return new Prisma.PrismaClientKnownRequestError("Erro simulado", { code, clientVersion: "6.19.3", meta });
}

async function request(method: string, path: string, body?: unknown, authenticated = true) {
  const headers: Record<string, string> = {};
  if (authenticated) {
    const token = signToken({ id: "employee-1", name: "Funcionário", email: "f@example.com", role });
    headers.cookie = cookieName + "=" + token;
  }
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(baseUrl + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: (await response.json()) as any };
}

before(async () => {
  const express = (await import("express")).default;
  const cookieParser = (await import("cookie-parser")).default;
  const envModule = await import("../src/env");
  cookieName = envModule.COOKIE_NAME;
  db = (await import("../src/lib/prisma")).prisma;
  signToken = (await import("../src/lib/auth")).signToken;
  const routes = (await import("../src/routes/motorcycles")).default;
  const { errorHandler } = await import("../src/lib/middleware");

  patch(db, "$connect", async () => { throw new Error("Acesso a banco não permitido no teste."); });
  patch(db.employee, "findUnique", async () => ({
    id: "employee-1", name: "Funcionário", email: "f@example.com", role, active: true,
  }));
  patch(db.motorcycle, "findUnique", async ({ where }: any) => {
    const found = state.bikes.find((item) => item.id === where.id);
    return found ? { ...found } : null;
  });
  patch(db.motorcycle, "findMany", async ({ where }: any) =>
    state.bikes.filter((item) =>
      item.id !== where.id.not &&
      where.OR.some((condition: any) => Object.entries(condition).some(([key, value]) => item[key] === value)),
    ),
  );
  patch(db.motorcycle, "update", async ({ where, data }: any) => {
    if (updateError) throw updateError;
    const found = state.bikes.find((item) => item.id === where.id && item.status === where.status);
    if (!found) throw prismaError("P2025");
    Object.assign(found, data);
    return { ...found };
  });
  patch(db.contract, "count", async ({ where }: any) =>
    state.contracts.filter((item) => item.motorcycleId === where.motorcycleId).length,
  );
  patch(db.contractItem, "count", async ({ where }: any) =>
    state.items.filter((item) => item.motorcycleId === where.motorcycleId).length,
  );
  patch(db.motorcycle, "deleteMany", async ({ where }: any) => {
    beforeDelete?.();
    if (deleteError) throw deleteError;
    const matches = state.bikes.filter((item) =>
      item.id === where.id &&
      !where.status.notIn.includes(item.status) &&
      !state.contracts.some((contract) => contract.motorcycleId === item.id) &&
      !state.items.some((contractItem) => contractItem.motorcycleId === item.id),
    );
    state.bikes = state.bikes.filter((item) => !matches.includes(item));
    return { count: matches.length };
  });
  patch(db.auditLog, "create", async ({ data }: any) => {
    state.audit.push(data);
    return data;
  });
  patch(db, "$transaction", async (fn: AnyFn) => {
    const snapshot = structuredClone(state);
    try {
      return await fn(db);
    } catch (err) {
      // Preserva alterações concorrentes simuladas para conferir a resposta.
      if (!beforeDelete) state = snapshot;
      throw err;
    }
  });

  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/api/motorcycles", routes);
  app.use(errorHandler);
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  baseUrl = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
});

beforeEach(() => {
  role = "ADMIN";
  beforeDelete = null;
  deleteError = null;
  updateError = null;
  state = { bikes: [bike()], contracts: [], items: [], audit: [] };
});

after(async () => {
  if (server) {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
  while (restores.length) restores.pop()!();
});

function assertBlocked(response: { status: number; body: any }) {
  assert.equal(response.status, 409);
  assert.equal(response.body.error.code, "IN_USE");
  assert.match(response.body.error.message, /Inativa pela edição/);
  assert.equal(state.bikes.some((item) => item.id === "bike-1"), true);
  assert.deepEqual(state.audit, []);
}

describe("Exclusão de motos", () => {
  it("gerente exclui moto sem contratos", async () => {
    role = "GERENTE";
    const response = await request("DELETE", "/api/motorcycles/bike-1");
    assert.equal(response.status, 200);
    assert.equal(state.bikes.length, 0);
    assert.equal(state.audit.length, 1);
  });

  for (const status of ["AVAILABLE", "MAINTENANCE", "INACTIVE"]) {
    it("administrador exclui moto " + status + " sem contratos e registra auditoria", async () => {
      state.bikes = [bike({ status }), bike({ id: "bike-2", code: "M2" })];
      const response = await request("DELETE", "/api/motorcycles/bike-1");
      assert.equal(response.status, 200);
      assert.deepEqual(response.body, { ok: true });
      assert.deepEqual(state.bikes.map((item) => item.id), ["bike-2"]);
      assert.deepEqual(state.audit, [{
        employeeId: "employee-1",
        action: "motorcycle.deleted",
        entity: "Motorcycle",
        entityId: "bike-1",
      }]);
    });
  }

  for (const status of ["RENTED", "RESERVED"]) {
    it("bloqueia exclusão de moto " + status, async () => {
      state.bikes[0].status = status;
      assertBlocked(await request("DELETE", "/api/motorcycles/bike-1"));
    });
  }

  for (const status of ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE", "COMPLETED", "CANCELLED"]) {
    it("bloqueia exclusão de moto com contrato " + status, async () => {
      state.contracts.push({ id: "contract-1", motorcycleId: "bike-1", status });
      assertBlocked(await request("DELETE", "/api/motorcycles/bike-1"));
    });
  }

  it("bloqueia exclusão quando somente um item de contrato referencia a moto", async () => {
    state.contracts.push({ id: "contract-1", motorcycleId: "bike-2", status: "COMPLETED" });
    state.items.push({ id: "item-1", contractId: "contract-1", motorcycleId: "bike-1" });
    assertBlocked(await request("DELETE", "/api/motorcycles/bike-1"));
  });

  for (const denied of ["ATTENDANT"] as const) {
    it("nega exclusão para " + denied, async () => {
      role = denied;
      const response = await request("DELETE", "/api/motorcycles/bike-1");
      assert.equal(response.status, 403);
      assert.equal(response.body.error.code, "FORBIDDEN");
      assert.equal(state.bikes.length, 1);
      assert.deepEqual(state.audit, []);
    });
  }

  it("nega exclusão sem login", async () => {
    const response = await request("DELETE", "/api/motorcycles/bike-1", undefined, false);
    assert.equal(response.status, 401);
    assert.equal(state.bikes.length, 1);
  });

  it("retorna 404 para moto inexistente", async () => {
    const response = await request("DELETE", "/api/motorcycles/inexistente");
    assert.equal(response.status, 404);
    assert.deepEqual(state.audit, []);
  });

  it("bloqueia quando a moto é reservada durante a exclusão", async () => {
    beforeDelete = () => {
      state.bikes[0].status = "RESERVED";
      state.contracts.push({ id: "contract-1", motorcycleId: "bike-1", status: "DRAFT" });
    };
    assertBlocked(await request("DELETE", "/api/motorcycles/bike-1"));
  });

  it("converte violação de chave estrangeira em 409 sem registrar auditoria", async () => {
    deleteError = prismaError("P2003");
    assertBlocked(await request("DELETE", "/api/motorcycles/bike-1"));
  });
});

describe("Edição de motos", () => {
  it("atualiza os dados e marca a moto como inativa", async () => {
    role = "ATTENDANT";
    const response = await request("PATCH", "/api/motorcycles/bike-1", payload({ code: "m3", plate: "xyz1234", color: "Azul", status: "INACTIVE" }));
    assert.equal(response.status, 200);
    assert.equal(state.bikes[0].code, "M3");
    assert.equal(state.bikes[0].plate, "XYZ1234");
    assert.equal(state.bikes[0].color, "Azul");
    assert.equal(state.bikes[0].status, "INACTIVE");
    assert.equal(state.audit[0].action, "motorcycle.updated");
  });

  it("permite salvar a própria moto mantendo código, placa e chassi", async () => {
    const response = await request("PATCH", "/api/motorcycles/bike-1", payload());
    assert.equal(response.status, 200);
  });

  it("preserva o status de moto locada quando o status é omitido", async () => {
    state.bikes[0].status = "RENTED";
    const response = await request("PATCH", "/api/motorcycles/bike-1", payload({ status: undefined, color: "Azul" }));
    assert.equal(response.status, 200);
    assert.equal(state.bikes[0].status, "RENTED");
    const denied = await request("PATCH", "/api/motorcycles/bike-1", payload({ status: "INACTIVE" }));
    assert.equal(denied.status, 409);
  });

  for (const [field, value, message] of [
    ["code", "m2", "Já existe uma motocicleta com este código."],
    ["plate", "xyz1234", "Já existe uma motocicleta com esta placa."],
    ["chassis", "chassi2", "Já existe uma motocicleta com este chassi."],
  ]) {
    it("retorna mensagem amigável para duplicidade de " + field, async () => {
      state.bikes.push(bike({ id: "bike-2", code: "M2", plate: "XYZ1234", chassis: "CHASSI2" }));
      const response = await request("PATCH", "/api/motorcycles/bike-1", payload({ [field]: value }));
      assert.equal(response.status, 409);
      assert.equal(response.body.error.message, message);
      assert.equal(response.body.error.fields[field], message);
      assert.equal(state.bikes[0].code, "M1");
      assert.deepEqual(state.audit, []);
    });
  }

  it("trata duplicidade detectada pelo banco", async () => {
    updateError = prismaError("P2002", { target: ["plate"] });
    const response = await request("PATCH", "/api/motorcycles/bike-1", payload());
    assert.equal(response.status, 409);
    assert.equal(response.body.error.message, "Já existe uma motocicleta com esta placa.");
  });

  it("rejeita dados inválidos", async () => {
    const response = await request("PATCH", "/api/motorcycles/bike-1", payload({ code: "", status: "RENTED" }));
    assert.equal(response.status, 422);
    assert.equal(state.bikes[0].code, "M1");
  });
});
