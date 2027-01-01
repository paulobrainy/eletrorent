import assert from "node:assert/strict";
import { it } from "node:test";
import { formatPhone, isValidPhone, maskPhone, normalizePastedPhone } from "../src/phone";

it("formata o telefone progressivamente durante a digitação", () => {
  const expected = [
    "",
    "(1",
    "(11",
    "(11) 9",
    "(11) 91",
    "(11) 912",
    "(11) 9123",
    "(11) 9123-4",
    "(11) 9123-45",
    "(11) 9123-456",
    "(11) 9123-4567",
    "(11) 91234-5678",
  ];
  const digits = "11912345678";
  let value = "";
  assert.equal(maskPhone(""), "");
  for (let i = 0; i < digits.length; i += 1) {
    value = maskPhone(value + digits[i]);
    assert.equal(value, expected[i + 1]);
  }
});

it("formata celular e telefone fixo e limita a 11 dígitos", () => {
  assert.equal(maskPhone("1148635501"), "(11) 4863-5501");
  assert.equal(maskPhone("(11) 91234-5678"), "(11) 91234-5678");
  assert.equal(maskPhone("11912345678999"), "(11) 91234-5678");
  assert.equal(maskPhone("abc"), "");
  assert.equal(maskPhone("tel: 11abc4863-5501"), "(11) 4863-5501");
  assert.equal(isValidPhone(maskPhone("11912345678")), true);
  assert.equal(isValidPhone(maskPhone("1148635501")), true);
});

it("apaga o telefone sem deixar separadores e sem travar", () => {
  let value = maskPhone("11912345678");
  const seen: string[] = [];
  while (value) {
    value = maskPhone(value.slice(0, -1));
    seen.push(value);
    assert.ok(seen.length <= 11);
  }
  assert.equal(seen[0], "(11) 9123-4567");
  assert.equal(seen[seen.length - 1], "");
});

it("aceita telefone colado com código do país e preserva o DDD 55", () => {
  assert.equal(maskPhone("+55 (11) 91234-5678"), "(11) 91234-5678");
  assert.equal(normalizePastedPhone("5511912345678"), "11912345678");
  assert.equal(normalizePastedPhone("551148635501"), "1148635501");
  assert.equal(maskPhone("55991234567"), "(55) 99123-4567");
  assert.equal(normalizePastedPhone("(55) 3222-1234"), "5532221234");
});

it("exibe telefones já cadastrados no formato com máscara", () => {
  assert.equal(formatPhone("11912345678"), "(11) 91234-5678");
  assert.equal(formatPhone("1148635501"), "(11) 4863-5501");
  assert.equal(formatPhone("(11) 4863-5501"), "(11) 4863-5501");
  assert.equal(formatPhone(""), "");
});
