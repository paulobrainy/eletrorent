import assert from "node:assert/strict";
import { it } from "node:test";
import { contractStatusLabel, workContractStatusLabel } from "../src/labels";

it("mapeia todos os status do contrato de trabalho para rótulos amigáveis", () => {
  assert.deepEqual(workContractStatusLabel, {
    DRAFT: "Rascunho",
    AWAITING_SIGNATURE: "Aguardando assinatura",
    ACTIVE: "Em Locação",
    COMPLETED: "Encerrado",
    CANCELLED: "Cancelado",
  });
  assert.deepEqual(Object.keys(workContractStatusLabel), Object.keys(contractStatusLabel));
  assert.equal(contractStatusLabel.ACTIVE, "Em locação");
  assert.equal(contractStatusLabel.COMPLETED, "Devolvida");
});
