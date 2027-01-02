// Auditoria 02/01/2027 — Painel/Hoje/Resultados/Meu plano/Tráfego/Orçamentos/Horários/Site/Tutoriais/legenda
import test from "node:test";
import assert from "node:assert/strict";
import * as PN from "../netlify/lib/painel.mjs";
import * as SITE from "../netlify/lib/site.mjs";
import { numerosMes } from "../netlify/lib/auto.mjs";

test("aviso atrasado some quando já publicou numa rede", () => {
  const corte = "2027-01-02 11:00";
  const base = { status: "agendada", date: "2027-01-02", time: "09:00" };
  assert.equal(PN.postAtrasado({ ...base, platforms: [{ platform: "instagram", status: "pending" }] }, corte), true);
  assert.equal(PN.postAtrasado({ ...base, platforms: [{ platform: "instagram", status: "published", url: "https://x" }] }, corte), false);
  assert.equal(PN.postAtrasado({ ...base, platforms: [{ platform: "tiktok", status: "pending", url: "https://x" }] }, corte), false); // link = publicado
  assert.equal(PN.statusEfetivo({ ...base, platforms: [{ status: "published" }, { status: "pending" }] }), "publicada");
  assert.equal(PN.statusEfetivo({ ...base, platforms: [{ status: "published" }, { status: "failed" }] }), "ressalva");
});

test("Meu plano: contagem derivada da fila real (publicado sem sincronizar conta)", () => {
  const posts = [
    ...Array.from({ length: 8 }, (_, i) => ({ status: "publicada", date: `2027-01-0${(i % 2) + 1}` })),
    { status: "agendada", date: "2027-01-02", platforms: [{ status: "published", url: "https://x" }] },
    { status: "agendada", date: "2027-01-02", story: { accountId: "a", status: "published", url: "https://y" } },
    { status: "agendada", date: "2027-01-03", platforms: [{ status: "pending" }] },
    { status: "publicada", date: "2026-12-31" },
  ];
  assert.equal(PN.publicadasNoMes(posts, "2027-01"), 10);
});

test("engajamento calculado dos mesmos números exibidos", () => {
  // tela: views 10.000, interações 184 -> 1,84% (não 1,74% sobre impressões maiores)
  const m = { views: 10000, impressions: 10575, reach: 9000, likes: 150, comments: 20, shares: 10, saves: 4 };
  assert.equal(PN.baseExibida(m), 10000);
  assert.equal(PN.erExibido(m), 1.84);
  assert.equal(PN.erExibido({ impressions: 1000, likes: 10, comments: 0, shares: 0, saves: 0 }), 1);
});

test("top post sem repetir: dedupe por id/link/legenda, métricas somadas", () => {
  const mk = (id, net, url, views) => ({ id, date: "2027-01-01", caption: "Vídeo novo da loja, vem ver", networks: [net], url, urls: [url], m: { views, impressions: views, reach: views, likes: 1, comments: 0, shares: 0, saves: 0, clicks: 0, follows: 0 } });
  const posts = [mk("1", "instagram", "https://ig/1", 100), mk("2", "tiktok", "https://tt/1", 50), mk("3", "youtube", "https://yt/1", 25), mk("1", "instagram", "https://ig/1", 100),
    { id: "9", date: "2027-01-01", caption: "Outro assunto totalmente diferente aqui", networks: ["instagram"], url: "https://ig/9", urls: ["https://ig/9"], m: { views: 10, impressions: 10, reach: 10, likes: 0, comments: 0, shares: 0, saves: 0, clicks: 0, follows: 0 } }];
  const r = PN.normalizaResultados({ total: posts[0].m, nets: [], posts });
  assert.equal(r.top.length, 2);
  assert.equal(r.top[0].m.views, 275);
  assert.deepEqual(r.top[0].networks.sort(), ["instagram", "tiktok", "youtube"]);
});

test("primeira leitura (cache velho) é normalizada: er, top e legenda", () => {
  const velho = { total: { views: 10000, impressions: 10575, likes: 184, comments: 0, shares: 0, saves: 0 }, er: 1.74, nets: [],
    posts: [{ id: "1", date: "2027-01-07", caption: "IMG_2041.mp4", networks: ["instagram"], url: "https://ig/1", urls: ["https://ig/1"], er: 9,
      m: { views: 100, impressions: 100, reach: 100, likes: 2, comments: 0, shares: 0, saves: 0, clicks: 0, follows: 0 } }] };
  const r = PN.normalizaResultados(velho);
  assert.equal(r.er, 1.84);
  assert.equal(r.posts[0].caption, "");
  assert.equal(r.posts[0].er, 2);
});

test("Tráfego: impressões do topo = soma das campanhas listadas", () => {
  const camps = [{ m: { spend: 100.1, impressions: 6000, reach: 9000, clicks: 60, conversions: 3 } },
    { m: { spend: 50, impressions: 4546, reach: 4000, clicks: 40, conversions: 2 } }];
  const t = PN.totalCampanhas(camps);
  assert.equal(t.impressions, 10546);
  assert.equal(t.spend, 150.1);
  assert.equal(t.reach, 10546); // alcance nunca passa das impressões
});

test("Orçamentos: Evento sem R$0, sem custo/handoff = proposta da equipe", () => {
  const evento = { tipo: "evento", edicao: 200, profs: [{ nome: "Filmmaker", hora: 350 }, { nome: "Storymaker", hora: 175 },
    { nome: "Fotógrafo", hora: 150 }, { nome: "Piloto de Drone", hora: 1000 }, { nome: "Editor", edicao: 200 }] };
  const rot = PN.rotuloOrcamento(evento);
  assert.match(rot, /a partir de R\$ 150,00\/h/);
  assert.match(rot, /Filmmaker R\$ 350,00\/h/);
  assert.match(rot, /edição R\$ 200,00\/vídeo/);
  assert.doesNotMatch(rot, /R\$ 0/);
  assert.equal(PN.rotuloOrcamento({ handoff: "social_videocast" }), "proposta da equipe");
  assert.match(PN.rotuloOrcamento({ tipo: "fixo", preco: 5900, kind: "mensal" }, "sem custo interno cadastrado"), /proposta da equipe/);
  assert.equal(PN.rotuloOrcamento({ tipo: "fixo", preco: 0 }), "proposta da equipe");
  assert.equal(PN.rotuloOrcamento({ tipo: "fixo", preco: 200 }), "R$ 200,00");
});

test("Horários: extras reais da fila fora dos tipos", () => {
  const types = [{ slots: ["09:00", "11:00", "13:00"] }];
  const posts = ["09:00", "12:00", "12:30", "15:00", "18:00", "20:07"].map((time, i) =>
    ({ status: "agendada", date: "2027-01-03", time, id: String(i) }));
  posts.push({ status: "publicada", date: "2027-01-03", time: "07:00" });
  assert.deepEqual(PN.horariosExtras(posts, types, "2027-01-02").map(e => e.hora),
    ["12:00", "12:30", "15:00", "18:00", "20:07"]);
});

test("Site: nenhum card sem preço; preço vazio salvo volta ao vigente; depoimento não inventa", () => {
  for (const [slug, c] of Object.entries(SITE.CARDS_PADRAO)) assert.ok(c.preco.trim(), slug);
  const ef = SITE.cardsEfetivos({ "imagens-com-drone": { preco: "" }, "estrategia-de-marca": { preco: "" } });
  assert.equal(ef["imagens-com-drone"].preco, "R$ 1.000 por hora");
  assert.equal(ef["estrategia-de-marca"].preco, "proposta da equipe");
  assert.equal(SITE.publico({}, { clientes: [], time: [], cases: [], depoimentos: [] }).depoimentos.length, 0);
});

test("Tutoriais: duração 0:00 escondida", () => {
  assert.equal(PN.mmssSeguro(0), "");
  assert.equal(PN.mmssSeguro(null), "");
  assert.equal(PN.mmssSeguro(178.3), "2:58");
});

test("legenda nome de arquivo não vira legenda; quase igual detecta", () => {
  assert.equal(PN.legendaArquivo("video-final.mp4"), true);
  assert.equal(PN.legendaArquivo("IMG_2041.mp4\n#loja"), true);
  assert.equal(PN.legendaArquivo("Vem ver a loja nova"), false);
  assert.equal(PN.legendaLimpa("IMG_2041.mp4"), "(sem legenda)");
  assert.equal(PN.legendaLimpa("IMG_2041.mp4\nVem ver a loja"), "Vem ver a loja");
  assert.equal(PN.legendasParecidas("Vem conhecer a loja nova no Rio hoje", "Vem conhecer a loja nova no Rio hoje!"), true);
  assert.equal(PN.legendasParecidas("Vem conhecer a loja nova no Rio hoje", "Receita de bolo de chocolate caseiro"), false);
});

test("relatório mensal: fallback sem IA só com números do sistema; melhor sem nome de arquivo", () => {
  const N = numerosMes({ total: { views: 1234, reach: 1000 }, posts: [{ networks: ["instagram"] }],
    top: [{ caption: "IMG_1.mp4", m: { views: 500 }, networks: ["instagram"], url: "" }] }, null);
  assert.equal(N.melhor.titulo, "Conteúdo");
  const txt = PN.relatorioFallback(N);
  assert.match(txt, /1 conteúdo publicado/);
  assert.match(txt, /1\.234 visualizações/);
  assert.doesNotMatch(txt, /\.mp4|garant|promet/i);
});

test("dedupe não funde dois posts distintos nas mesmas redes com a mesma legenda", () => {
  const mk = (id, url) => ({ id, date: "2027-01-02", caption: "Mesma legenda nos dois posts do dia", networks: ["instagram", "tiktok"], url, urls: [url],
    m: { views: 10, impressions: 10, reach: 10, likes: 0, comments: 0, shares: 0, saves: 0, clicks: 0, follows: 0 } });
  assert.equal(PN.dedupeTop([mk("1", "https://ig/1"), mk("2", "https://ig/2")]).length, 2);
});
