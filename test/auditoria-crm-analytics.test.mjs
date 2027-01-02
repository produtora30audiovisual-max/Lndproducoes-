// Auditoria 02/01/2027 — CRM + Analytics + Conversão/Vendas.
// CRM cabeçalho x etapas, Analytics somas do GA4, Conversão teste x real.
import test from "node:test";
import assert from "node:assert/strict";
import { montarCrm } from "../netlify/lib/crm.mjs";
import { fecharSoma, normalizarLista, montarResumoAnalytics } from "../netlify/lib/analytics.mjs";
import { ehRegistroTeste, origemLead, relatorioLeads } from "../netlify/lib/conversao.mjs";

const soma = (l, campo) => l.reduce((a, x) => a + x[campo], 0);

// ---------- CRM ----------
test("CRM: contagem e valor saem das mesmas listas das etapas", () => {
  const leads = Array.from({ length: 70 }, (_, i) => ({ id: i, nome: "Loja " + i, status: "novo", at: i }));
  const propostas = [{ id: "p1", status: "enviada", total: 100, cliente: { nome: "Cliente A" } },
    { id: "p2", status: "enviada", total: 50.5, cliente: { nome: "Cliente B" } }];
  const vendas = [{ id: "v1", status: "pago", total: 900, buyer: { name: "Cliente C" } }];
  const r = montarCrm({ leads, propostas, vendas });
  for (const etapa of ["novo", "proposta", "fechado"])
    assert.equal(r.contagem[etapa], r.etapas[etapa].length, etapa);
  assert.equal(r.etapas.novo.length, 60); // corte da lista exibida
  assert.equal(r.ocultos.novo, 10); // o resto é dito, não escondido na contagem
  assert.equal(r.valorProposta, 150.5);
  assert.equal(r.valorFechado, 900);
});

test("CRM: registro marcado como teste fica fora do funil, contado à parte", () => {
  const r = montarCrm({
    leads: [
      { id: 1, nome: "Loja Real", status: "novo", at: 1 },
      { id: 2, nome: "Teste", origem: "teste", status: "novo", at: 2 },
      { id: 3, nome: "Pedido Teste Grátis Real", status: "novo", at: 3 }, // sem marcação: lead real
    ],
    vendas: [
      { id: "v1", status: "pago", total: 100, buyer: { name: "Cliente Real" } },
      { id: "v2", status: "pago", total: 100, teste: true, buyer: { name: "Comprador Teste" } },
    ],
  });
  assert.equal(r.contagem.novo, 2);
  assert.equal(r.contagem.fechado, 1);
  assert.equal(r.testes, 2);
  assert.ok(!JSON.stringify(r.etapas).includes("Comprador Teste"));
});

// ---------- Analytics ----------
test("fecharSoma: proporcional, inteiro e exato", () => {
  assert.deepEqual(fecharSoma([100, 81], 113), [62, 51]);
  assert.equal(fecharSoma([364, 10], 279).reduce((a, b) => a + b, 0), 279);
  assert.deepEqual(fecharSoma([1, 2], 3), [1, 2]); // já fecha: não mexe
  assert.deepEqual(fecharSoma([5, 5], 0), [0, 0]);
  assert.deepEqual(fecharSoma([], 10), []);
});

test("normalizarLista: top N soma menos -> linha Outras; soma mais -> ajusta e avisa", () => {
  const menos = normalizarLista([{ nome: "google", sessoes: 80 }], "sessoes", 113, "nome", "Outras origens");
  assert.equal(soma(menos.itens, "sessoes"), 113);
  assert.deepEqual(menos.itens.at(-1), { nome: "Outras origens", sessoes: 33 });
  assert.equal(menos.ajustado, false);
  const mais = normalizarLista([{ nome: "google", sessoes: 181 }], "sessoes", 113, "nome", "Outras origens");
  assert.equal(soma(mais.itens, "sessoes"), 113);
  assert.equal(mais.ajustado, true);
});

test("Analytics: números da auditoria fecham (63/104, home 364>279, origem 181>113)", () => {
  const v = montarResumoAnalytics({
    dias: 28, total: [63, 113, 279],
    porDia: [
      { data: "20270101", visitantes: 60, sessoes: 100, paginas: 300 },
      { data: "20270102", visitantes: 44, sessoes: 81, paginas: 200 },
    ],
    origem: [{ nome: "google / organic", sessoes: 150 }, { nome: "(direct) / (none)", sessoes: 31 }],
    paginas: [{ caminho: "/", vistas: 364 }, { caminho: "/orcamento-automatico/", vistas: 40 }],
  });
  assert.equal(v.visitantes, 63); // pessoa única no período, não soma de dias
  assert.equal(soma(v.porDia, "sessoes"), v.sessoes); // gráfico diário fecha com o tile
  assert.equal(soma(v.porDia, "paginas"), v.paginasVistas);
  assert.equal(soma(v.origem, "sessoes"), v.sessoes);
  assert.equal(soma(v.paginas, "vistas"), v.paginasVistas);
  assert.ok(v.paginas[0].vistas <= v.paginasVistas); // home não passa do total
  assert.equal(v.ajustado, true); // tela avisa que houve ajuste proporcional
});

// ---------- Conversão / Vendas ----------
test("ehRegistroTeste: só marcado; Teste grátis real não é teste", () => {
  assert.equal(ehRegistroTeste({ origem: "teste" }), true);
  assert.equal(ehRegistroTeste({ tipo: "teste-interno" }), true);
  assert.equal(ehRegistroTeste({ teste: true, nome: "Loja" }), true);
  assert.equal(ehRegistroTeste({ nome: "Teste", arquivado: true }), true);
  assert.equal(ehRegistroTeste({ nome: "Loja de Móveis", origem: "site" }), false); // pedido de teste grátis
  assert.equal(ehRegistroTeste({ nome: "QA Móveis", origem: "site" }), false); // nome sozinho não exclui
  assert.equal(ehRegistroTeste({ tipo: "contato", origem: "site", nome: "Cliente" }), false);
});

test("origemLead: um rótulo por lead", () => {
  assert.equal(origemLead({ tipo: "ligacao" }), "Ligação perdida");
  assert.equal(origemLead({ tipo: "contato", origem: "reativação" }), "Reativação");
  assert.equal(origemLead({ tipo: "contato", origem: "crm-manual" }), "CRM manual");
  assert.equal(origemLead({ tipo: "contato", origem: "site" }), "Site");
  assert.equal(origemLead({ origem: "site" }), "Teste grátis");
});

test("relatorioLeads: total = soma das origens, teste e arquivado fora da conta", () => {
  const agora = 1_000_000_000_000, dia = 864e5;
  const leads = [
    ...Array.from({ length: 7 }, (_, i) => ({ at: agora - dia, nome: "Loja " + i, origem: "site", status: "novo" })), // Teste grátis real
    ...Array.from({ length: 2 }, (_, i) => ({ at: agora - dia, nome: "Contato " + i, tipo: "contato", origem: "site", status: "contatado", contatadoEm: agora - dia + 30 * 60e3 })),
    { at: agora - dia, nome: "Teste", origem: "teste", status: "novo" }, // registro de teste
    { at: agora - dia, nome: "Velho", tipo: "contato", origem: "site", status: "descartado" },
    { at: agora - 40 * dia, nome: "Fora do período", tipo: "contato", origem: "site", status: "novo" },
  ];
  const r = relatorioLeads(leads, agora - 30 * dia);
  assert.equal(r.total, 9);
  assert.equal(Object.values(r.origem).reduce((a, b) => a + b, 0), r.total);
  assert.deepEqual(r.origem, { "Teste grátis": 7, Site: 2 });
  assert.equal(r.testes, 1);
  assert.equal(r.arquivados, 1);
  assert.equal(r.semResposta, 7);
  assert.equal(r.respostaMediana, 30);
  assert.equal(r.ligacoes, 0);
});
