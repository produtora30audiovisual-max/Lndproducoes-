import test from "node:test";
import assert from "node:assert/strict";
import { guiaEntrada, lembretesGuia, emailGuia, cleanGuiaAuto, estadoGuiaCandidato, decisaoLembrete, itemAprovacao, decidirAprovacao } from "../netlify/lib/guia-candidato.mjs";

const HOJE = "2026-12-30", AGORA = Date.parse("2026-12-30T16:00:00-03:00");
const base = { id: "p1", nome: "Diego Barbosa de Amorim", whatsapp: "21999990000", email: "diego@exemplo.com",
  tipo: "ambos", regioes: ["zona-sul"], bairros: "Rocinha", equipamento: ["audio"], equipObs: "celular e lapela",
  portfolio: "https://instagram.com/exemplo", situacao: "teste", criado: AGORA - 864e5, disp: {},
  pix: { chave: "outro@exemplo.com", tipo: "email", em: AGORA - 3600e3 },
  trilha: { logo: AGORA - 7200e3, legenda: AGORA - 7200e3, audio: AGORA - 7200e3, formato: AGORA - 7200e3 } };
const testeAceito = { id: "e1", pid: "p1", tipo: "teste", titulo: "Entrega teste rede LND", status: "atribuida",
  data: "2026-12-31", hora: "09:00", prazo: "2027-01-03", pauta: "pauta", aceitoEm: AGORA - 3600e3, atualizado: AGORA - 3600e3, materiais: [] };
const ctxDiego = { hoje: HOJE, foto: true, pixConfere: { ok: false, motivo: "o e-mail da chave não é o e-mail do cadastro" },
  trilha: { feitos: 4, total: 4, concluida: true }, contratoAtual: true, linkEntrega: "https://producoeslnd.com.br/parceiro/#t=x" };

test("Diego: trilha e aceite feitos; pendentes contrato, agenda, Pix e material", () => {
  const g = guiaEntrada(base, [testeAceito], ctxDiego);
  const est = Object.fromEntries(g.etapas.map(x => [x.id, x.estado]));
  assert.equal(est.trilha, "concluida"); assert.equal(est.aceite, "concluida");
  assert.equal(est.contrato, "pendente"); assert.equal(est.agenda, "pendente");
  assert.equal(est.pix, "bloqueada"); assert.equal(est.material, "pendente");
  assert.equal(g.teste.prazo, "2027-01-03");
  assert.ok(!JSON.stringify(g).includes("outro@exemplo.com"), "nunca expõe a chave Pix");
});

test("candidato completo e aprovado: 100%", () => {
  const p = { ...base, disp: { "2027-01-05": { ini: "08:00", fim: "18:00" } }, contrato: { assinadoEm: AGORA } };
  const e = { ...testeAceito, status: "aprovada", materiais: [{ url: "https://x", at: AGORA }] };
  const g = guiaEntrada(p, [e], { ...ctxDiego, pixConfere: { ok: true, motivo: "conferida" } });
  assert.equal(g.percentual, 100); assert.equal(g.proxima, null); assert.equal(g.restantes, 0);
});

test("ajuste pedido: material volta a pendente com a próxima ação", () => {
  const p = { ...base, disp: { "2027-01-05": { ini: "08:00", fim: "18:00" } }, contrato: { assinadoEm: AGORA } };
  const e = { ...testeAceito, status: "ajuste", materiais: [{ url: "https://x", at: AGORA }], revisoes: [{ decisao: "ajuste", at: AGORA }] };
  const g = guiaEntrada(p, [e], { ...ctxDiego, pixConfere: { ok: true } });
  assert.equal(g.etapas.find(x => x.id === "material").estado, "pendente");
  assert.match(g.proxima.detalhe, /ajuste/i);
});

test("lembretes: 24h sem avançar, 48h antes e dia do prazo, com chave de duplicidade", () => {
  const parado = { ...base, atualizado: AGORA - 30 * 3600e3, hist: [], pix: { ...base.pix, em: AGORA - 30 * 3600e3 }, trilha: { logo: AGORA - 30 * 3600e3 } };
  const e = { ...testeAceito, aceitoEm: AGORA - 30 * 3600e3, atualizado: AGORA - 30 * 3600e3 };
  const g = guiaEntrada(parado, [e], ctxDiego);
  const l = lembretesGuia(parado, [e], { agora: AGORA, hoje: "2027-01-01", guia: g });
  assert.ok(l.some(x => x.tipo === "parado24" && x.chave.startsWith("parado24:")));
  assert.ok(l.some(x => x.tipo === "prazo48"));
  const l2 = lembretesGuia(parado, [e], { agora: AGORA, hoje: "2027-01-03", guia: g });
  assert.ok(l2.some(x => x.tipo === "prazoDia"));
  const txt = emailGuia(parado, g, l[0], "https://producoeslnd.com.br/parceiro/painel/#p=x");
  assert.match(txt.texto, /Próxima etapa:/); assert.match(txt.texto, /sem valor/);
});

test("fora de teste não tem guia", () => {
  assert.equal(guiaEntrada({ ...base, situacao: "ativo" }, [], ctxDiego), null);
});

test("autonomia: automático envia, aprovação segura, desligado não gera", () => {
  assert.equal(cleanGuiaAuto({}).modo, "automatico"); // padrão: como já estava no ar
  assert.equal(cleanGuiaAuto({ modo: "x" }).modo, "automatico");
  assert.equal(decisaoLembrete("automatico", "ativo"), "enviar");
  assert.equal(decisaoLembrete("aprovacao", "ativo"), "aprovar");
  assert.equal(decisaoLembrete("desligado", "ativo"), "nada");
});

test("autonomia: candidato pausado/cancelado não recebe; retomar/reativar volta", () => {
  for (const estado of ["pausado", "cancelado"]) {
    assert.equal(estadoGuiaCandidato({ guiaAuto: { estado } }), estado);
    assert.equal(decisaoLembrete("automatico", estado), "nada");
    assert.equal(decisaoLembrete("aprovacao", estado), "nada");
  }
  assert.equal(estadoGuiaCandidato({}), "ativo");
  assert.equal(decisaoLembrete("automatico", estadoGuiaCandidato({ guiaAuto: { estado: "ativo" } })), "enviar");
});

test("fila de aprovação: item com candidato, gatilho, etapa, percentual e prazo; decisão não volta", () => {
  const g = guiaEntrada(base, [testeAceito], ctxDiego);
  const item = itemAprovacao(base, g, { tipo: "prazo48", etapa: "material", chave: "prazo48:e1" }, { agora: AGORA });
  assert.equal(item.pid, "p1"); assert.equal(item.gatilho, "48h antes do prazo");
  assert.equal(item.etapaTitulo, "Enviar o material do teste");
  assert.equal(item.percentual, g.percentual); assert.equal(item.prazo, "2027-01-03");
  assert.equal(item.status, "pendente");
  const recusado = decidirAprovacao(item, "recusado", "Leonardo", AGORA + 1000);
  assert.equal(recusado.status, "recusado"); assert.equal(recusado.por, "Leonardo");
  assert.equal(decidirAprovacao(recusado, "aprovado", "Leonardo"), null); // recusado não reenvia nem volta
  const aprovado = decidirAprovacao(item, "aprovado", "Leonardo", AGORA + 2000);
  assert.equal(aprovado.status, "aprovado");
  assert.equal(decidirAprovacao(aprovado, "recusado", "Leonardo"), null);
  // duplicidade: mesmo candidato+gatilho gera o mesmo id (a API guarda um item só por pid+chave)
  assert.equal(itemAprovacao(base, g, { tipo: "prazo48", etapa: "material", chave: "prazo48:e1" }).id, item.id);
});

test("e-mail dos gatilhos novos: entrada, ajuste e vencido", () => {
  const g = guiaEntrada(base, [testeAceito], ctxDiego);
  for (const tipo of ["entrada", "ajuste", "vencido"]) {
    const txt = emailGuia(base, g, { tipo, etapa: "material", chave: tipo + ":e1" }, "https://producoeslnd.com.br/parceiro/painel/#p=x");
    assert.match(txt.texto, /Próxima etapa:/); assert.ok(!txt.texto.includes("outro@exemplo.com"));
  }
});
