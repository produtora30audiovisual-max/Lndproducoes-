import test from "node:test";
import assert from "node:assert/strict";
import { decisaoExclusao, emailExclusao, registroAuditoria } from "../netlify/lib/candidato-vencido.mjs";

const p = (x = {}) => ({ id: "p1", nome: "Leticia Santos", email: "l@exemplo.com", situacao: "fora", ...x });
const e = (x = {}) => ({ id: "e1", pid: "p1", tipo: "teste", status: "ajuste", prazo: "2026-12-31", atualizado: 1, ...x });
const HOJE = "2027-01-02";

test("ajuste não reenviado até prazo final: exclui (Leticia entra)", () => {
  const d = decisaoExclusao(p(), [e()], { hoje: HOJE });
  assert.equal(d.excluir, true); assert.match(d.motivo, /ajuste/);
  assert.match(emailExclusao(p(), d).texto, /seja-parceiro/);
  assert.equal(registroAuditoria(p(), d, 123).excluidoEm, 123);
});
test("sem aceite/material vencido e teste cancelado: exclui", () => {
  assert.equal(decisaoExclusao(p({ situacao: "teste" }), [e({ status: "oferta" })], { hoje: HOJE }).excluir, true);
  assert.equal(decisaoExclusao(p(), [e({ status: "cancelada" })], { hoje: HOJE }).excluir, true);
});
test("proteções: prazo futuro, em avaliação, aprovado, ativo, entrega real, pagamento, pausa", () => {
  assert.equal(decisaoExclusao(p(), [e({ prazo: "2027-01-02" })], { hoje: HOJE }).excluir, false);
  assert.equal(decisaoExclusao(p(), [e({ status: "entregue" })], { hoje: HOJE }).excluir, false);
  assert.equal(decisaoExclusao(p({ testeAprovado: 1 }), [e()], { hoje: HOJE }).excluir, false);
  assert.equal(decisaoExclusao(p({ situacao: "ativo" }), [e()], { hoje: HOJE }).excluir, false);
  assert.equal(decisaoExclusao(p(), [e(), { id: "e2", pid: "p1", tipo: "captacao", status: "atribuida" }], { hoje: HOJE }).excluir, false);
  assert.equal(decisaoExclusao(p(), [e({ pagamento: { situacao: "liberado" } })], { hoje: HOJE }).excluir, false);
  assert.equal(decisaoExclusao(p({ guiaAuto: { estado: "pausado" } }), [e()], { hoje: HOJE }).excluir, false);
  assert.equal(decisaoExclusao(p(), [e()], { hoje: HOJE, modo: "aprovacao" }).excluir, false);
});
