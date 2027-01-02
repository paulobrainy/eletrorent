import assert from "node:assert/strict";
import { it } from "node:test";
import { contractEmailSchema, parseEmailList } from "../src/index";

it("separa os e-mails em cópia e remove vazios e repetidos", () => {
  assert.deepEqual(parseEmailList(" a@x.com, b@x.com;c@x.com a@x.com, "), ["a@x.com", "b@x.com", "c@x.com"]);
  assert.deepEqual(parseEmailList("  "), []);
});

it("aceita sem cópia e recusa assunto com quebra de linha", () => {
  const base = { to: "a@x.com", subject: "Contrato", message: "Olá" };
  assert.deepEqual(contractEmailSchema.parse(base).cc, []);
  assert.equal(contractEmailSchema.safeParse({ ...base, subject: "a\nBcc: b@x.com" }).success, false);
});
