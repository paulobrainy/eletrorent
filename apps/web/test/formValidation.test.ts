import assert from "node:assert/strict";
import { it } from "node:test";
import { isValidationApiError, validationMessage } from "../src/lib/formValidation";

const labels = [
  { name: "name", label: "Nome completo" },
  { name: "email", label: "E-mail" },
  { name: "zipCode", label: "CEP" },
  { name: "addressProof", label: "Arquivo do comprovante" },
  { name: "motorcycleIds", label: "Motocicleta disponível" },
];

it("informa o nome do único campo inválido", () => {
  assert.equal(validationMessage({ email: "E-mail inválido" }, labels), "Verifique o campo: E-mail.");
});

it("lista vários campos na ordem em que aparecem no formulário", () => {
  assert.equal(
    validationMessage({ zipCode: "CEP inválido", email: "E-mail inválido" }, labels),
    "Verifique os campos: E-mail, CEP.",
  );
});

it("usa rótulos para erros de campos aninhados ou não exibidos", () => {
  assert.equal(
    validationMessage({ "motorcycleIds.0": "Inválida", "motorcycleIds.1": "Inválida" }, labels),
    "Verifique o campo: Motocicleta disponível.",
  );
  assert.equal(
    validationMessage({ "addressProof.issuedAt": "Data inválida" }, labels),
    "Verifique o campo: Arquivo do comprovante.",
  );
  assert.equal(validationMessage({ customerId: "Informe o cliente" }), "Verifique o campo: Cliente.");
  assert.equal(validationMessage({}), "Verifique os campos.");
  assert.equal(validationMessage({ email: "" }, labels), "Verifique os campos.");
});

it("diferencia erros de validação da API de outros erros", () => {
  assert.equal(isValidationApiError({ code: "VALIDATION", message: "Verifique os campos.", fields: { email: "Inválido" } }), true);
  assert.equal(isValidationApiError({ message: "Verifique os campos.", fields: { cpf: "Inválido" } }), true);
  assert.equal(isValidationApiError({ code: "CONFLICT", message: "CPF já cadastrado.", fields: { cpf: "Duplicado" } }), false);
  assert.equal(isValidationApiError({ code: "VALIDATION", message: "Verifique os campos." }), false);
});
