import test from "node:test";
import assert from "node:assert/strict";
import { montarCrm, limparLeadManual } from "../netlify/lib/crm.mjs";

test("funil automático: lead/prospecção Novo, proposta Proposta, pago/contrato Fechado, sem duplicar", () => {
  const r = montarCrm({
    leads: [{ id: "1", nome: "Ana", empresa: "Loja Ana", email: "ana@loja.com", status: "novo", origem: "site", at: 10 },
            { id: "2", nome: "Beto", email: "beto@x.com", status: "descartado", at: 11 }],
    prosp: [{ id: "p1", nome: "Móveis Sul", username: "moveissul", cidade: "Bangu", ig: { status: "respondeu", mudou: 20 } }],
    propostas: [{ id: "ORC-1", criado: 30, statusAtual: "enviada", total: 1600, cliente: { nome: "Ana", empresa: "Loja Ana", email: "ana@loja.com" }, item: { nome: "Vídeo avulso" }, recToques: [1] },
                { id: "ORC-2", criado: 40, statusAtual: "paga", total: 5900, cliente: { nome: "Cida", empresa: "Cida Store", email: "cida@x.com" }, item: { nome: "Presença" }, pagamentos: [{ parte: "total" }] },
                { id: "ORC-3", criado: 41, statusAtual: "vencida", total: 100, cliente: { nome: "Duda", email: "duda@x.com" } }],
    contratos: [{ id: "c1", cliente: "Eva", empresa: "Eva Móveis", servico: "Impacto", valor: 8900, status: "ativo", created: 50, pagamentos: { "2027-01": {} } }],
    chamados: [{ cliente: "Cida Store", email: "cida@x.com", data: "2027-01-05", status: "confirmado" }],
  });
  assert.equal(r.contagem.novo, 1); // Ana saiu do Novo (tem proposta), Beto descartado fora
  assert.equal(r.etapas.novo[0].nome, "Móveis Sul");
  assert.equal(r.etapas.novo[0].tag, "RESPONDEU");
  assert.equal(r.contagem.proposta, 1);
  assert.equal(r.etapas.proposta[0].valor, 1600);
  assert.match(r.etapas.proposta[0].historico.join(" "), /Recuperação D\+1/);
  assert.equal(r.contagem.fechado, 2);
  assert.match(r.etapas.fechado.find(c => c.nome === "Cida Store").historico.join(" "), /Chamado/);
  assert.equal(r.valorProposta, 1600);
});

test("lead manual valida nome/contato", () => {
  assert.ok(limparLeadManual({}).erro);
  assert.ok(limparLeadManual({ nome: "Ana", email: "errado" }).erro);
  assert.equal(limparLeadManual({ empresa: "Loja X", whatsapp: "(21) 99999-9999" }).whatsapp, "21999999999");
});
