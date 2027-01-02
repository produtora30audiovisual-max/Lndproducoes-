// Auditoria 02/01/2027: direct/conferência, validade de tokens e Google Meu Negócio nos posts.
import test from "node:test";
import assert from "node:assert/strict";
import * as DM from "../netlify/lib/dmbot.mjs";
import * as AU from "../netlify/lib/auto.mjs";

const AGORA = Date.parse("2027-01-02T14:00:00-03:00");
const emHoras = h => new Date(AGORA + h * 3600e3).toISOString();
const emDias = d => emHoras(d * 24);

/* ---------- direct: timeout, retry com backoff, erro não permanente ---------- */

test("conferência usa timeout menor por chamada", () => {
  assert.ok(DM.CONF.listaMs <= 8000 && DM.CONF.conversaMs <= 8000 && DM.CONF.envioMs <= 10000);
  assert.ok(DM.CONF.orcamentoMs < 12 * 60e3, "varredura não pode travar por 12 min");
});

test("backoff cresce e tem teto", () => {
  assert.equal(DM.esperaRetry(0), 800);
  assert.equal(DM.esperaRetry(1), 1600);
  assert.equal(DM.esperaRetry(2), 3200);
  assert.equal(DM.esperaRetry(9), DM.CONF.esperaMaxMs);
});

test("retry só em erro passageiro, com espera entre tentativas", async () => {
  let n = 0; const esperas = [];
  const r = await DM.comRetry(() => { n++; if (n < 3) { const e = new Error("A Zernio demorou para responder."); e.zTimeout = true; throw e; } return "ok"; },
    { sleep: async ms => esperas.push(ms), jitter: () => 0 });
  assert.equal(r, "ok"); assert.equal(n, 3); assert.deepEqual(esperas, [800, 1600]);

  let m = 0;
  await assert.rejects(DM.comRetry(() => { m++; const e = new Error("pedido inválido"); e.status = 400; throw e; }, { sleep: async () => {} }), /inválido/);
  assert.equal(m, 1, "erro definitivo não repete");
});

test("conferência boa sem novidade marca a última ok e limpa o erro de 14 h", () => {
  const erro = DM.estadoConferencia({}, { ok: false, erro: "timeout na lista" }, AGORA - 14 * 3600e3);
  assert.equal(erro.ok, false); assert.equal(erro.falhas, 1);
  const ok = DM.estadoConferencia(erro, { ok: true, conversas: 0 }, AGORA);
  assert.equal(ok.ok, true); assert.equal(ok.ultimaOk, AGORA); assert.equal(ok.erro, null); assert.equal(ok.falhas, 0); assert.equal(ok.proximaEm, 0);
});

test("erro agenda nova tentativa com backoff e guarda a última ok", () => {
  const ok = DM.estadoConferencia({}, { ok: true, conversas: 5 }, AGORA - 3600e3);
  const e1 = DM.estadoConferencia(ok, { ok: false, erro: "timeout" }, AGORA);
  assert.equal(e1.ultimaOk, AGORA - 3600e3);
  assert.equal(e1.proximaEm, AGORA + 2 * 60e3);
  assert.equal(DM.deveConferir(e1, AGORA + 60e3), false);
  assert.equal(DM.deveConferir(e1, AGORA + 2 * 60e3), true);
  const e2 = DM.estadoConferencia(e1, { ok: false, erro: "timeout" }, AGORA + 2 * 60e3);
  assert.equal(e2.proximaEm, AGORA + 2 * 60e3 + 4 * 60e3, "backoff dobra");
  let est = e2;
  for (let i = 0; i < 6; i++) est = DM.estadoConferencia(est, { ok: false, erro: "x" }, AGORA);
  assert.ok(est.proximaEm - AGORA <= 30 * 60e3, "teto de 30 min: erro nunca é permanente");
});

test("erro passageiro não marca a conversa como vista", () => {
  assert.equal(DM.resultadoTransitorio("erro leitura"), true);
  assert.equal(DM.resultadoTransitorio("erro ia"), true);
  assert.equal(DM.resultadoTransitorio("respondido"), false);
  assert.equal(DM.resultadoTransitorio("já respondida"), false);
});

test("não lidas em todos os formatos da Zernio", () => {
  assert.equal(DM.naoLidas({ unreadCount: 3 }), 3);
  assert.equal(DM.naoLidas({ unread: 2 }), 2);
  assert.equal(DM.naoLidas({ unread_count: 4 }), 4);
  assert.equal(DM.naoLidas({ isUnread: true }), 1);
  assert.equal(DM.naoLidas({ read: false }), 1);
  assert.equal(DM.naoLidas({ lastMessage: { direction: "incoming", isRead: false } }), 1);
  assert.equal(DM.naoLidas({ unreadCount: 0 }), 0);
  assert.equal(DM.naoLidas({}), 0);
  const c = DM.normalizaConversa({ id: "1", platform: "instagram", accountId: "a", participantName: "Loja", lastMessage: { message: "oi" }, updatedTime: "2027-01-02T10:00:00Z", unread: 2 });
  assert.equal(c.unread, 2); assert.equal(c.last, "oi"); assert.equal(c.name, "Loja");
});

/* ---------- tokens/contas: validade exibida sem alarme falso ---------- */

test("YouTube/Google/TikTok reconectados não mostram vencendo hoje", () => {
  for (const rede of ["youtube", "googlebusiness", "tiktok"]) {
    const v = AU.validadeConta({ tokenValid: true, needsReconnect: false, tokenExpiresAt: emHoras(5) }, rede, AGORA);
    assert.equal(v.estado, "renova", rede);
    assert.equal(v.renovaSozinho, true, rede);
    assert.equal(v.expiraExibido, null, rede + ": sem data falsa");
    assert.equal(v.aviso, null, rede);
    assert.equal(AU.avisoToken(emHoras(5), AGORA, rede, { tokenValid: true }), null, rede + ": sem aviso");
  }
  // data já passada no papel, token válido: continua renova sozinho
  assert.equal(AU.validadeConta({ tokenValid: true, tokenExpiresAt: emHoras(-2) }, "youtube", AGORA).estado, "renova");
  // sem data do provedor: conexão ok sem inventar validade
  const semData = AU.validadeConta({ tokenValid: true }, "googlebusiness", AGORA);
  assert.equal(semData.expiraExibido, null); assert.equal(semData.renovaSozinho, true);
});

test("acesso longo (Meta/LinkedIn) mostra a data real e avisa", () => {
  const longe = AU.validadeConta({ tokenValid: true, tokenExpiresAt: emDias(45) }, "instagram", AGORA);
  assert.equal(longe.estado, "ok"); assert.equal(longe.expiraExibido, emDias(45)); assert.equal(longe.aviso, null);
  const perto = AU.validadeConta({ tokenValid: true, tokenExpiresAt: emDias(2) }, "facebook", AGORA);
  assert.equal(perto.estado, "vence"); assert.equal(perto.expiraExibido, emDias(2)); assert.deepEqual(perto.aviso, { marco: 3, dias: 2 });
  assert.equal(AU.validadeConta({ tokenValid: true, tokenExpiresAt: emDias(-1) }, "linkedin", AGORA).estado, "vencida");
});

test("token inválido é reconectar; needsReconnect sozinho é só atenção", () => {
  assert.equal(AU.validadeConta({ tokenValid: false, needsReconnect: true, tokenExpiresAt: emDias(30) }, "youtube", AGORA).estado, "reconectar");
  const at = AU.validadeConta({ tokenValid: true, needsReconnect: true, tokenExpiresAt: emDias(40) }, "instagram", AGORA);
  assert.equal(at.estado, "atencao"); assert.equal(at.aviso, null);
});

/* ---------- Google Meu Negócio: destino padrão, foto E vídeo, 8 redes sem X ---------- */

test("8 redes sem X, com Google", () => {
  assert.deepEqual(AU.REDES_8, ["instagram", "facebook", "tiktok", "youtube", "linkedin", "threads", "pinterest", "googlebusiness"]);
  assert.ok(!AU.REDES_8.includes("twitter"));
});

test("post de vídeo entra no Google com vídeo e foto da capa", () => {
  const d = AU.googleDestino({ kind: "video", mediaUrl: "https://x/v.mp4", capa: "https://x/capa.jpg", caption: "Bastidor #lnd" }, null);
  assert.equal(d.entra, true);
  assert.deepEqual(d.media, [{ url: "https://x/v.mp4", type: "video" }]);
  assert.deepEqual(d.extra, { url: "https://x/capa.jpg", type: "image" });
  assert.equal(d.texto, "Bastidor");
});

test("post de foto entra no Google com a foto, mesmo sem versão gerada", () => {
  const d = AU.googleDestino({ kind: "image", mediaUrl: "https://x/f.jpg", caption: "Loja aberta #moveis" }, { instagram: { texto: "oi" } });
  assert.equal(d.entra, true);
  assert.deepEqual(d.media, [{ url: "https://x/f.jpg", type: "image" }]);
  assert.equal(d.extra, null);
  assert.equal(d.texto, "Loja aberta");
});

test("versão do Google manda no texto; usar:false é a única saída", () => {
  const p = { kind: "image", mediaUrl: "https://x/f.jpg", caption: "legenda" };
  assert.equal(AU.googleDestino(p, { googlebusiness: { texto: "Texto do Google", usar: true } }).texto, "Texto do Google");
  assert.equal(AU.googleDestino(p, { googlebusiness: { texto: "x", usar: false } }).entra, false);
});

test("carrossel entra no Google com foto e vídeo", () => {
  const d = AU.googleDestino({ kind: "carousel", media: ["https://x/1.mp4", "https://x/2.mp4"], mediaTipos: ["video", "video"], capa: "https://x/capa.jpg", caption: "Carrossel" }, null);
  assert.equal(d.entra, true);
  assert.deepEqual(d.media, [{ url: "https://x/capa.jpg", type: "image" }]);
  assert.deepEqual(d.extra, { url: "https://x/1.mp4", type: "video" });
  const misto = AU.googleDestino({ kind: "carousel", media: ["https://x/f.jpg", "https://x/v.mp4"], mediaTipos: ["image", "video"], caption: "Misto" }, null);
  assert.deepEqual(misto.media, [{ url: "https://x/f.jpg", type: "image" }]);
  assert.deepEqual(misto.extra, { url: "https://x/v.mp4", type: "video" });
  assert.equal(AU.googleDestino({ kind: "image", mediaUrl: "", caption: "sem mídia" }, null).entra, false);
});

test("resultados por rede incluem o Google zerado e nunca o X", () => {
  const zero = () => ({ views: 0, impressions: 0 });
  const nets = AU.resultadosPorRede({ instagram: { views: 100, impressions: 100 }, twitter: { views: 999, impressions: 999 } },
    ["instagram", "googlebusiness", "youtube"], zero);
  const redes = nets.map(n => n.platform);
  assert.ok(redes.includes("googlebusiness"), "Google aparece mesmo zerado");
  assert.ok(redes.includes("youtube"));
  assert.ok(!redes.includes("twitter"), "sem X");
  assert.equal(nets.find(n => n.platform === "googlebusiness").m.views, 0);
  assert.equal(nets[0].platform, "instagram", "ordenado por visualizações");
  // sem lista de conectadas: as 8 aparecem
  assert.equal(AU.resultadosPorRede({}, [], zero).length, 8);
});
