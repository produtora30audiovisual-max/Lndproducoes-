// Auditoria 02/01/2027 — Parceiros + Financeiro/Contratos: um número, uma fonte.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as PC from "../netlify/lib/parceiros.mjs";
import * as CX from "../netlify/lib/caixa.mjs";
import * as AU from "../netlify/lib/auto.mjs";

const parceiros = [
  { id: "p1", nome: "A", situacao: "ativo" }, { id: "p2", nome: "B", situacao: "ativo" },
  { id: "p3", nome: "C", situacao: "ativo" }, { id: "p4", nome: "D", situacao: "teste" },
  { id: "p5", nome: "E", situacao: "teste" }, { id: "p6", nome: "F", situacao: "fora" },
];
const entregas = [
  { id: "e1", pid: "p1", tipo: "captacao", titulo: "Real", status: "aprovada", valor: 300, pagamento: { situacao: "a_pagar" } },
  { id: "e2", pid: "p4", tipo: "teste", titulo: "Teste com valor legado", status: "aprovada", valor: 300, pagamento: { situacao: "a_pagar" } },
  { id: "e3", pid: "p1", tipo: "edicao", titulo: "Pagto cancelado", status: "aprovada", valor: 100, pagamento: { situacao: "cancelado" } },
  { id: "e4", pid: "p1", tipo: "edicao", titulo: "Já pago", status: "aprovada", valor: 100, pagamento: { situacao: "pago", data: "2027-01-02" } },
  { id: "e5", pid: "p2", tipo: "captacao", titulo: "Cancelada", status: "cancelada", valor: 100, pagamento: { situacao: "a_pagar" } },
  { id: "e6", pid: "p4", tipo: "teste", titulo: "Teste p/ revisar", status: "entregue", valor: 0 },
];

test("cabeçalho da rede soma a mesma lista (inclui fora da rede)", () => {
  const r = PC.resumoRede(parceiros, entregas);
  assert.equal(r.total, 6);
  assert.equal(r.ativos + r.emTeste + r.pausados + r.fora + r.banidos, r.total);
  assert.deepEqual([r.ativos, r.emTeste, r.fora], [3, 2, 1]);
  assert.equal(r.revisar, 1); assert.equal(r.revisarTeste, 1); assert.equal(r.revisarReais, 0);
});

test("a pagar: um cálculo só, sem teste/cancelado/pago", () => {
  assert.deepEqual(PC.listaAPagar(entregas).map(e => e.id), ["e1"]);
  assert.equal(PC.totalAPagar(entregas), 300);
  assert.equal(PC.resumoRede(parceiros, entregas).aPagar, 300);
  const fin = PC.paraFinanceiro(entregas, parceiros, "2027-01", []);
  assert.equal(fin.totalAPagar, 300);
  assert.deepEqual(fin.aPagar.map(x => x.id), ["e1"]);
  assert.equal(PC.resumo(parceiros[0], entregas).aPagar, 300);
  // resumo do parceiro em teste não conta entrega teste como real
  const rt = PC.resumo(parceiros[3], entregas);
  assert.equal(rt.entregas, 0); assert.equal(rt.entregasTeste, 2); assert.equal(rt.aprovadas, 0);
});

const D = {
  hoje: "2027-01-02",
  clients: [{ id: "c1", name: "Cliente Um", info: {} }],
  contracts: [
    { id: "ct1", cid: "c1", cliente: "Cliente Um", servico: "Plano", valor: 1000, tipo: "mensal", inicio: "2026-11-05", fim: "", dia: 5, status: "ativo", assinado: "sim",
      pagamentos: { "2026-11": { valor: 1000, data: "2026-11-05" } } }, // dez vencido, jan a vencer
    { id: "ct2", cid: "c1", cliente: "Cliente Um", servico: "Extra", valor: 500, tipo: "mensal", inicio: "2027-01-01", fim: "", dia: 1, status: "ativo", assinado: "nao", pagamentos: {} },
    { id: "ct3", cid: "c1", cliente: "Teste", servico: "Simulação", valor: 9999, tipo: "mensal", inicio: "2026-11-01", fim: "", dia: 1, status: "ativo", assinado: "sim", teste: true, pagamentos: {} },
  ],
  orders: [{ id: "o1", status: "pago", amount: 777, paidDate: "2027-01-02", teste: true, buyer: { name: "Teste" } }],
  avulsos: [], despesas: [], pagEquipe: [], users: [], agenda: [], boards: {},
  parceiros, parcEntregas: entregas,
};

test("financeiro: contratos ativos = ativo e assinado; teste fora; vencido do mês anterior aparece", () => {
  const F = CX.caixa("2027-01", D);
  assert.equal(F.contratosAtivos, 1);
  assert.equal(F.semAssinatura, 1);
  assert.deepEqual(F.contratosResumo, { total: 2, ativos: 2, ativosAssinados: 1, ativosSemAssinatura: 1, encerrados: 0 });
  assert.equal(F.entrou, 0); // venda de teste não entra
  // vencidos: dez/2026 do ct1 + jan/2027 do ct2 (dia 1 < hoje)
  assert.deepEqual(F.vencidos.map(x => x.id + ":" + x.venc), ["ct1:2026-12-05", "ct2:2027-01-01"]);
  assert.equal(F.atrasado, 1500);
  // a receber: jan ct1 (1000) + jan ct2 (500) + dez vencido fora do mês (1000), sem duplicar
  assert.equal(F.aReceber, 2500);
  assert.equal(F.aPagarParcTotal, 300);
  assert.equal(F.clientesPagaram, 0);
  // automação cita exatamente a lista do card Em atraso
  const div = AU.divergencias(F, null, "2027-01-02");
  assert.ok(div.some(x => x.startsWith("2 pagamentos vencidos")), div.join("; "));
});

test("resumo de documentos de contrato: só assinado conta", () => {
  const docs = [
    ...Array.from({ length: 3 }, (_, i) => ({ id: "a" + i, tipo: "cliente", status: "assinado" })),
    { id: "a3", tipo: "equipe", status: "assinado" },
    { id: "r1", tipo: "cliente", status: "rascunho" }, { id: "r2", tipo: "equipe", status: "rascunho" },
    { id: "x1", tipo: "cliente", status: "cancelado" }, { id: "x2", tipo: "equipe", status: "cancelado" },
  ];
  const r = CX.resumoContratosDoc(docs);
  assert.deepEqual([r.total, r.assinados, r.rascunhos, r.cancelados, r.assinadosCliente, r.assinadosEquipe], [8, 4, 2, 2, 3, 1]);
});

test("tela: loading do Financeiro sem número parcial e cabeçalho derivado", () => {
  const html = readFileSync(new URL("../public/sistema/index.html", import.meta.url), "utf8");
  assert.ok(html.includes("S.finMes=ds.finmes;S.fin=null;render()"), "troca de mês limpa antes de buscar");
  assert.ok(html.includes("sem número parcial"), "vFin só mostra payload completo do mês pedido");
  assert.ok(html.includes("Em atraso (${F.vencidos.length})"), "card de atraso da fonte única");
  assert.ok(html.includes("fora da rede aguardando exclusão"), "cabeçalho rotula fora da rede");
  assert.ok(html.includes("e.aPagar??"), "lista a pagar usa flag do servidor");
});
