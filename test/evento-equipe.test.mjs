import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as OA from "../netlify/lib/orcauto.mjs";

const pagina = readFileSync(new URL("../public/orcamento-automatico/index.html", import.meta.url), "utf8");
const it = OA.catalogo({}, [], null).find(x => x.id === "svc:evento-equipe");
const cfg = OA.cleanConfig({}, {});
const equipe = { filmmaker: 1, storymaker: 1, fotografo: 1, piloto_drone: 1, editor: 1 };
const sel = data => ({ horas: 4, videos: 4, tipoEvento: "Casamento", equipe, data });

test("pagina do orcamento automatico tem a opcao visivel Evento com equipe completa", () => {
  assert.match(pagina, /<option value=0 data-tipo=evento[^>]*>Evento com equipe<\/option>/);
  for (const [prof, hora] of [["filmmaker", 350], ["storymaker", 175], ["fotografo", 150], ["piloto_drone", 1000]])
    assert.match(pagina, new RegExp(`data-prof=${prof}[^>]*data-hora=${hora}`));
  assert.match(pagina, /Editor — vídeos editados \(R\$ 200\/vídeo, uma vez só\)/);
  assert.match(pagina, /Horas do evento/);
  assert.match(pagina, /\['svc:evento-equipe'\]/);
  // MAP alinhado com as opcoes do select (inserir opcao nao pode deslocar os outros servicos)
  const opcoes = (pagina.match(/<option value=/g) || []).length;
  const map = pagina.match(/const MAP=\[(.*)\];/)[1].split("],").length;
  assert.equal(map, opcoes);
  // envio pelo fluxo existente, com equipe/tipo/videos
  assert.match(pagina, /\/api\/orcamento\/solicitar/);
  assert.match(pagina, /tipoEvento:window\.__evento\.tipoEvento,equipe:window\.__evento\.equipe/);
});

test("simulacao conhecida: 4h, 1 de cada presencial + 4 videos = servico R$ 7.500", () => {
  const c = OA.calcular(it, sel("2027-01-04"), cfg); // segunda
  assert.equal(c.servico, 7500);
  assert.equal(c.total, 7500);
  assert.deepEqual(c.pagamento, { forma: "sinal", agora: 3750, depois: 3750 }); // 50/50
  assert.deepEqual(c.item.equipe.map(x => x.categoria), ["filmmaker", "storymaker", "fotografo", "piloto_drone", "editor"]);
});

test("sabado +50% e domingo dobro so no servico; logistica invisivel no total", () => {
  const logi = { transporte: 400, alimentacao: 320.4, total: 720.4 };
  const sab = OA.calcular(it, sel("2027-01-02"), cfg, 0, logi);
  assert.equal(sab.servico, 11250);
  assert.equal(sab.total, 11250 + 720.4);
  const dom = OA.calcular(it, sel("2027-01-03"), cfg, 0, logi);
  assert.equal(dom.servico, 15000);
  assert.equal(dom.total, 15000 + 720.4);
  const seg = OA.calcular(it, sel("2027-01-04"), cfg, 0, logi);
  assert.equal(seg.total, 8220.4);
  assert.equal(seg.divisao.parceiro, 5720.4);
  assert.equal(seg.divisao.lnd, 2500);
  // cliente so ve o total: nada de logistica/divisao na vista do cliente
  const vista = OA.paraCliente({ id: "ORC-T", status: "enviada", criado: 0, cliente: { nome: "A B", empresa: "E", email: "a@b.com" }, item: seg.item, subtotal: seg.subtotal, total: seg.total, pagamento: seg.pagamento });
  assert.equal(vista.total, 8220.4);
  assert.equal("logistica" in vista, false);
  assert.equal("divisao" in vista, false);
});

test("evento exige profissional presencial e a solicitacao carrega a equipe", () => {
  assert.throws(() => OA.calcular(it, { horas: 4, videos: 4, equipe: { editor: 1 }, data: "2027-01-04" }, cfg), /presencial/);
  const s = OA.cleanSolicitacao({ item: "svc:evento-equipe", tipoEvento: "Casamento", equipe, horas: 4, videos: 4, edicao: true, nome: "Cliente Teste", empresa: "Empresa Teste", email: "c@e.com", whatsapp: "(21) 90000-0000", data: "2027-01-04", local: "Rua Teste, 1, Rio", aceite: true });
  assert.equal(s.item, "svc:evento-equipe");
  assert.deepEqual(s.equipe, equipe);
  assert.equal(s.horas, 4);
  assert.equal(s.videos, 4);
});
