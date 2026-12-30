import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  checkAddressProofDate,
  decideAddressProof,
  matchHolderName,
  referenceMonthEndIso,
  type AddressProofExtraction,
} from "../src/addressProof";

describe("matchHolderName", () => {
  it("aprova nome completo igual", () => {
    assert.equal(matchHolderName("João Carlos Souza Pereira", "João Carlos Souza Pereira").matched, true);
  });

  it("aprova ignorando acentos, caixa e partículas", () => {
    assert.equal(matchHolderName("João Carlos de Souza Pereira", "JOAO CARLOS DA SOUZA PEREIRA").matched, true);
    assert.equal(matchHolderName("MARIA DA SILVA", "maria silva").matched, true);
  });

  it("aprova nomes do meio abreviados", () => {
    assert.equal(matchHolderName("João Carlos Souza Pereira", "JOAO C S PEREIRA").matched, true);
    assert.equal(matchHolderName("João Carlos Souza Pereira", "João C. Souza Pereira").matched, true);
  });

  it("reprova sobrenome diferente", () => {
    assert.equal(matchHolderName("João Carlos Souza Pereira", "João Carlos Souza Almeida").matched, false);
  });

  it("reprova só o primeiro nome", () => {
    assert.equal(matchHolderName("João Carlos Souza Pereira", "João").matched, false);
  });

  it("reprova primeiro nome abreviado", () => {
    assert.equal(matchHolderName("João Carlos Souza Pereira", "J. C. S. Pereira").matched, false);
  });

  it("reprova titular vazio", () => {
    assert.equal(matchHolderName("João Pereira", null).matched, false);
    assert.equal(matchHolderName("João Pereira", "").matched, false);
  });

  it("reprova quando menos de 60% dos nomes aparecem", () => {
    // primeiro e último batem, mas 2 de 5 = 40%
    assert.equal(matchHolderName("Ana Paula Lima Costa Souza", "Ana Souza").matched, false);
  });
});

describe("checkAddressProofDate", () => {
  const start = "2026-12-30";

  it("aprova emissão dentro de 3 meses", () => {
    const result = checkAddressProofDate({ issueDate: "2026-11-10", dueDate: null, referenceMonth: null }, start);
    assert.equal(result.ok, true);
    assert.equal(result.source, "issueDate");
  });

  it("aprova emissão exatamente 3 meses antes", () => {
    assert.equal(checkAddressProofDate({ issueDate: "2026-09-30", dueDate: null, referenceMonth: null }, start).ok, true);
  });

  it("reprova emissão fora de 3 meses", () => {
    const result = checkAddressProofDate({ issueDate: "2026-09-29", dueDate: null, referenceMonth: null }, start);
    assert.equal(result.ok, false);
    assert.match(result.reason ?? "", /fora dos últimos 3 meses/);
  });

  it("reprova emissão depois do início", () => {
    assert.equal(checkAddressProofDate({ issueDate: "2027-01-02", dueDate: null, referenceMonth: null }, start).ok, false);
  });

  it("usa o vencimento quando não há emissão, com tolerância de 31 dias", () => {
    const ok = checkAddressProofDate({ issueDate: null, dueDate: "2027-01-20", referenceMonth: null }, start);
    assert.equal(ok.ok, true);
    assert.equal(ok.source, "dueDate");
    const late = checkAddressProofDate({ issueDate: null, dueDate: "2027-02-15", referenceMonth: null }, start);
    assert.equal(late.ok, false);
  });

  it("usa o último dia do mês de referência quando não há emissão nem vencimento", () => {
    const result = checkAddressProofDate({ issueDate: null, dueDate: null, referenceMonth: "2026-11" }, start);
    assert.equal(result.ok, true);
    assert.equal(result.source, "referenceMonth");
    assert.equal(result.dateUsed, "2026-11-30");
    const old = checkAddressProofDate({ issueDate: null, dueDate: null, referenceMonth: "2026-08" }, start);
    assert.equal(old.ok, false);
  });

  it("aceita mês de referência por extenso", () => {
    assert.equal(referenceMonthEndIso("novembro/2026"), "2026-11-30");
    assert.equal(referenceMonthEndIso("02/2028"), "2028-02-29");
  });

  it("reprova quando não há data legível", () => {
    const result = checkAddressProofDate({ issueDate: null, dueDate: null, referenceMonth: null }, start);
    assert.equal(result.ok, false);
    assert.match(result.reason ?? "", /Não foi possível ler a data/);
  });
});

describe("decideAddressProof", () => {
  const base: AddressProofExtraction = {
    isAddressProof: true,
    documentType: "ELECTRICITY",
    documentTypeText: "ELECTRICITY",
    holderName: "JOAO C S PEREIRA",
    addressText: "Rua A, 10",
    zipCode: "11700-000",
    issueDate: "2026-12-01",
    dueDate: null,
    referenceMonth: null,
    confidence: 0.9,
    notes: null,
  };

  it("aprova quando tipo, nome e data passam", () => {
    assert.equal(decideAddressProof(base, "João Carlos Souza Pereira", "2026-12-30").status, "APPROVED");
  });

  it("reprova documento que não é comprovante de endereço", () => {
    const result = decideAddressProof({ ...base, isAddressProof: false }, "João Carlos Souza Pereira", "2026-12-30");
    assert.equal(result.status, "REJECTED");
    assert.ok(result.reasons.includes("Documento não parece um comprovante de endereço."));
  });

  it("reprova tipo não aceito", () => {
    const result = decideAddressProof({ ...base, documentType: "OTHER" }, "João Carlos Souza Pereira", "2026-12-30");
    assert.equal(result.status, "REJECTED");
  });

  it("lista o motivo de nome diferente", () => {
    const result = decideAddressProof({ ...base, holderName: "MARIA OLIVEIRA" }, "João Carlos Souza Pereira", "2026-12-30");
    assert.equal(result.status, "REJECTED");
    assert.ok(result.reasons.some((reason) => reason.includes("não corresponde ao cliente cadastrado")));
  });
});
