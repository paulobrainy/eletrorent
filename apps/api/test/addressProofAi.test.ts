import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

process.env.APP_ENV = "development";
process.env.DATABASE_URL ??= "postgresql://user:pass@db.invalido.example:5432/test?schema=dev";
process.env.JWT_SECRET ??= "segredo-de-teste-com-16-caracteres";

type Ai = typeof import("../src/services/addressProofAi");
type Validation = typeof import("../src/services/addressProofValidation");
let ai: Ai;
let validation: Validation;

before(async () => {
  ai = await import("../src/services/addressProofAi");
  validation = await import("../src/services/addressProofValidation");
});

const extraction = {
  isAddressProof: true,
  documentType: "ELECTRICITY",
  holderName: "JOAO C S PEREIRA",
  addressText: "Rua das Flores, 100",
  zipCode: "11700-000",
  issueDate: "2026-12-01",
  dueDate: "2026-12-15",
  referenceMonth: "2026-11",
  confidence: 0.93,
  notes: null,
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const openaiConfig = { provider: "openai" as const, model: "gpt-4o-mini", apiKey: "chave-teste", configured: true };
const geminiConfig = { provider: "gemini" as const, model: "gemini-3.5-flash-lite", apiKey: "chave-teste", configured: true };

describe("adaptador OpenAI", () => {
  it("envia PDF como input_file e lê o JSON estruturado", async () => {
    let captured: { url: string; body: any; auth: string | null } | null = null;
    const fetchImpl = (async (url: any, init: any) => {
      captured = { url: String(url), body: JSON.parse(init.body), auth: new Headers(init.headers).get("authorization") };
      return jsonResponse({ output: [{ content: [{ type: "output_text", text: JSON.stringify(extraction) }] }] });
    }) as typeof fetch;
    const result = await ai.extractAddressProof(
      { mimeType: "application/pdf", dataBase64: "JVBERi0x" },
      { fetchImpl, config: openaiConfig },
    );
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.extracted.holderName, "JOAO C S PEREIRA");
      assert.equal(result.extracted.documentType, "ELECTRICITY");
    }
    assert.ok(captured);
    const call = captured!;
    assert.equal(call.url, "https://api.openai.com/v1/responses");
    assert.equal(call.auth, "Bearer chave-teste");
    const filePart = call.body.input[0].content[1];
    assert.equal(filePart.type, "input_file");
    assert.equal(filePart.file_data, "data:application/pdf;base64,JVBERi0x");
    assert.equal(call.body.text.format.type, "json_schema");
    assert.equal(call.body.text.format.strict, true);
  });

  it("envia imagem como input_image", async () => {
    let part: any = null;
    const fetchImpl = (async (_url: any, init: any) => {
      part = JSON.parse(init.body).input[0].content[1];
      return jsonResponse({ output_text: JSON.stringify(extraction) });
    }) as typeof fetch;
    const result = await ai.extractAddressProof({ mimeType: "image/png", dataBase64: "iVBORw0" }, { fetchImpl, config: openaiConfig });
    assert.equal(result.ok, true);
    assert.equal(part.type, "input_image");
    assert.equal(part.image_url, "data:image/png;base64,iVBORw0");
  });

  it("erro HTTP vira falha (UNAVAILABLE)", async () => {
    const fetchImpl = (async () => jsonResponse({ error: "x" }, 500)) as typeof fetch;
    const result = await ai.extractAddressProof({ mimeType: "image/jpeg", dataBase64: "/9j/" }, { fetchImpl, config: openaiConfig });
    assert.equal(result.ok, false);
  });

  it("JSON inválido vira falha", async () => {
    const fetchImpl = (async () => jsonResponse({ output_text: "isto não é json" })) as typeof fetch;
    const result = await ai.extractAddressProof({ mimeType: "image/jpeg", dataBase64: "/9j/" }, { fetchImpl, config: openaiConfig });
    assert.equal(result.ok, false);
  });

  it("JSON fora do formato vira falha", async () => {
    const fetchImpl = (async () => jsonResponse({ output_text: JSON.stringify({ holderName: "X" }) })) as typeof fetch;
    const result = await ai.extractAddressProof({ mimeType: "image/jpeg", dataBase64: "/9j/" }, { fetchImpl, config: openaiConfig });
    assert.equal(result.ok, false);
  });

  it("timeout vira falha", async () => {
    const fetchImpl = ((_url: any, init: any) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener("abort", () => {
          const error = new Error("aborted");
          error.name = "AbortError";
          reject(error);
        });
      })) as typeof fetch;
    const result = await ai.extractAddressProof(
      { mimeType: "image/jpeg", dataBase64: "/9j/" },
      { fetchImpl, config: openaiConfig, timeoutMs: 20 },
    );
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /demorou/);
  });

  it("sem chave não chama a IA", async () => {
    let called = false;
    const fetchImpl = (async () => {
      called = true;
      return jsonResponse({});
    }) as typeof fetch;
    const result = await ai.extractAddressProof(
      { mimeType: "image/jpeg", dataBase64: "/9j/" },
      { fetchImpl, config: { ...openaiConfig, apiKey: "", configured: false } },
    );
    assert.equal(result.ok, false);
    assert.equal(called, false);
  });
});

describe("adaptador Gemini", () => {
  it("envia inline_data e lê o JSON", async () => {
    let captured: { url: string; body: any; key: string | null } | null = null;
    const fetchImpl = (async (url: any, init: any) => {
      captured = { url: String(url), body: JSON.parse(init.body), key: new Headers(init.headers).get("x-goog-api-key") };
      return jsonResponse({ candidates: [{ content: { parts: [{ text: JSON.stringify(extraction) }] } }] });
    }) as typeof fetch;
    const result = await ai.extractAddressProof(
      { mimeType: "application/pdf", dataBase64: "JVBERi0x" },
      { fetchImpl, config: geminiConfig },
    );
    assert.equal(result.ok, true);
    const call = captured!;
    assert.match(call.url, /models\/gemini-3\.5-flash-lite:generateContent$/);
    assert.equal(call.key, "chave-teste");
    assert.equal(call.body.contents[0].parts[0].inline_data.mime_type, "application/pdf");
    assert.equal(call.body.generationConfig.responseMimeType, "application/json");
  });

  it("erro HTTP vira falha", async () => {
    const fetchImpl = (async () => jsonResponse({}, 429)) as typeof fetch;
    const result = await ai.extractAddressProof({ mimeType: "image/png", dataBase64: "iVBOR" }, { fetchImpl, config: geminiConfig });
    assert.equal(result.ok, false);
  });

  it("JSON inválido vira falha", async () => {
    const fetchImpl = (async () =>
      jsonResponse({ candidates: [{ content: { parts: [{ text: "{quebrado" }] } }] })) as typeof fetch;
    const result = await ai.extractAddressProof({ mimeType: "image/png", dataBase64: "iVBOR" }, { fetchImpl, config: geminiConfig });
    assert.equal(result.ok, false);
  });

  it("timeout vira falha", async () => {
    const fetchImpl = ((_url: any, init: any) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
      })) as typeof fetch;
    const result = await ai.extractAddressProof(
      { mimeType: "image/png", dataBase64: "iVBOR" },
      { fetchImpl, config: geminiConfig, timeoutMs: 20 },
    );
    assert.equal(result.ok, false);
  });
});

describe("análise do comprovante", () => {
  const file = { mimeType: "application/pdf", dataBase64: Buffer.from("arquivo-de-teste").toString("base64") };

  it("aprova e usa cache por sha256 na segunda chamada", async () => {
    validation.clearAddressProofCache();
    let calls = 0;
    const fetchImpl = (async () => {
      calls += 1;
      return jsonResponse({ output_text: JSON.stringify(extraction) });
    }) as typeof fetch;
    const input = { ...file, customerName: "João Carlos Souza Pereira", startDate: "2026-12-30", informedIssuedAt: "2026-12-01" };
    const first = await validation.analyzeAddressProof(input, { fetchImpl, config: openaiConfig });
    const second = await validation.analyzeAddressProof(input, { fetchImpl, config: openaiConfig });
    assert.equal(first.status, "APPROVED");
    assert.equal(first.suggestedIssuedAt, "2026-12-01");
    assert.equal(first.cached, false);
    assert.equal(second.cached, true);
    assert.equal(calls, 1);
  });

  it("registra divergência entre data informada e data lida", async () => {
    validation.clearAddressProofCache();
    const fetchImpl = (async () => jsonResponse({ output_text: JSON.stringify(extraction) })) as typeof fetch;
    const result = await validation.analyzeAddressProof(
      { ...file, customerName: "João Carlos Souza Pereira", startDate: "2026-12-30", informedIssuedAt: "2026-12-20" },
      { fetchImpl, config: openaiConfig },
    );
    assert.equal(result.status, "APPROVED");
    assert.equal(result.dateMismatch, true);
    assert.ok(result.reasons.some((reason) => reason.includes("difere da data lida")));
  });

  it("falha da IA vira UNAVAILABLE e não entra no cache", async () => {
    validation.clearAddressProofCache();
    let calls = 0;
    const fetchImpl = (async () => {
      calls += 1;
      return jsonResponse({}, 503);
    }) as typeof fetch;
    const input = { ...file, customerName: "João Carlos Souza Pereira", startDate: "2026-12-30" };
    const first = await validation.analyzeAddressProof(input, { fetchImpl, config: openaiConfig });
    await validation.analyzeAddressProof(input, { fetchImpl, config: openaiConfig });
    assert.equal(first.status, "UNAVAILABLE");
    assert.equal(calls, 2);
  });

  it("liberação manual exige administrador e motivo com 10 caracteres", async () => {
    const analysis = {
      sha256: "x",
      status: "REJECTED" as const,
      reasons: ["Documento não parece um comprovante de endereço."],
      extracted: null,
      suggestedIssuedAt: null,
      informedIssuedAt: null,
      dateMismatch: false,
      aiProvider: "openai",
      aiModel: "gpt-4o-mini",
      validatedAt: new Date().toISOString(),
      cached: false,
    };
    const admin = { id: "1", name: "Admin", role: "ADMIN" };
    const attendant = { id: "2", name: "Atendente", role: "ATTENDANT" };
    assert.throws(() => validation.resolveAddressProofValidation(analysis, "", admin));
    assert.throws(() => validation.resolveAddressProofValidation(analysis, "motivo suficiente", attendant));
    assert.throws(() => validation.resolveAddressProofValidation(analysis, "curto", admin));
    const ok = validation.resolveAddressProofValidation(analysis, "Conferido com o documento original", admin);
    assert.equal(ok.status, "OVERRIDDEN");
    assert.equal(validation.resolveAddressProofValidation({ ...analysis, status: "APPROVED" }, "", attendant).status, "APPROVED");
  });
});
