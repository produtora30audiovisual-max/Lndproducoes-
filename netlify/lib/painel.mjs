// Painel/Hoje/Resultados/Meu plano/Tráfego/Horários (auditoria 02/01/2027): lógica pura das correções.
// Regra central: número exibido e número calculado saem da mesma base; post que já saiu numa rede
// não é "atrasado" nem some da contagem só porque o status gravado ainda não sincronizou.

const num = v => Number(v) || 0;

/* ---------- status efetivo do post ---------- */
export const redePublicou = x => !!x && !/fail|error/.test(x.status || "") && (x.status === "published" || !!x.url);
export const redesDoPost = p => [...(p?.platforms || []), ...(p?.story?.accountId ? [{ platform: "instagram", story: true, status: p.story.status, url: p.story.url }] : [])];
export const jaPublicou = p => ["publicada", "ressalva"].includes(p?.status) || redesDoPost(p).some(redePublicou);
export function statusEfetivo(p) {
  const st = p?.status || "";
  if (!["agendada", "ressalva", "falhou"].includes(st)) return st;
  const rs = redesDoPost(p), pub = rs.filter(redePublicou).length;
  if (!pub) return st;
  const pendente = rs.some(x => !redePublicou(x) && !/fail|error/.test(x.status || ""));
  const falha = rs.some(x => /fail|error/.test(x.status || ""));
  if (pub === rs.length) return "publicada";
  return falha && !pendente ? "ressalva" : "publicada"; // já saiu; o resto ainda está a caminho
}
// Atrasado = passou do corte, continua agendado e nenhuma rede publicou.
export const postAtrasado = (p, corte) => p?.status === "agendada" && !jaPublicou(p) && (p.date + " " + p.time) < corte;
export const publicadasNoMes = (posts, mes) => (posts || []).filter(p => jaPublicou(p) && String(p.date || "").startsWith(mes)).length;

/* ---------- legenda que é nome de arquivo ---------- */
const EXT = /\.(mp4|mov|m4v|jpe?g|png|webp|heic|gif)$/i;
export function legendaArquivo(t) {
  const linha = String(t || "").split("\n").map(s => s.trim()).find(Boolean) || "";
  if (!linha) return false;
  return EXT.test(linha) || /^(img|vid|dsc|pxl|mvi|gopr|whatsapp (image|video))[\s_-]*\d/i.test(linha)
    || /^[0-9a-f]{6,}[\s_-]+[0-9a-f]{3,}/i.test(linha)
    || (/^\S+$/.test(linha) && EXT.test(linha.replace(/[?#].*$/, "")));
}
// Tira as linhas que são nome de arquivo; sobrando nada, devolve o fallback (nunca o nome do arquivo).
export function legendaLimpa(t, fallback = "(sem legenda)") {
  const linhas = String(t || "").split("\n").filter(l => { const x = l.trim(); return x && !legendaArquivo(x); });
  return linhas.join("\n").trim() || fallback;
}
const normLeg = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9# ]+/g, " ").replace(/\s+/g, " ").trim();
// Quase igual: mesmos tokens (Jaccard >= 0,8), ignorando acento/pontuação. Legenda curta não conta.
export function legendasParecidas(a, b) {
  const A = normLeg(a), B = normLeg(b);
  if (A.length < 20 || B.length < 20) return false;
  if (A === B) return true;
  const ta = new Set(A.split(" ").filter(w => w.length > 2)), tb = new Set(B.split(" ").filter(w => w.length > 2));
  if (!ta.size || !tb.size) return false;
  const inter = [...ta].filter(w => tb.has(w)).length;
  return inter / new Set([...ta, ...tb]).size >= 0.8;
}

/* ---------- Resultados: engajamento da mesma base exibida ---------- */
// A tela mostra visualizações (views, ou impressões, ou alcance) e interações; o % é interações/base exibida.
export const baseExibida = m => num(m?.views) || num(m?.impressions) || num(m?.reach);
export function erExibido(m) {
  const base = baseExibida(m);
  if (!base) return 0;
  const inter = num(m.likes) + num(m.comments) + num(m.shares) + num(m.saves);
  return Math.min(100, Math.round((inter / base) * 10000) / 100);
}
const MKEYS = ["impressions", "reach", "views", "likes", "comments", "shares", "saves", "clicks", "follows"];
const normUrl = u => String(u || "").replace(/^https?:\/\/(www\.|m\.)?/i, "").replace(/[?#].*$/, "").replace(/\/+$/, "").toLowerCase();
// A Zernio lista um item por rede: o mesmo post repete no top. Junta por id, link ou data+legenda,
// somando as métricas e unindo as redes (o total geral não muda: ele já somava cada rede).
export function dedupeTop(posts) {
  const grupos = [], porChave = new Map();
  for (const p of posts || []) {
    const cap = normLeg(legendaLimpa(p.caption, ""));
    const chaves = [p.id && "id:" + p.id, p.zid && "id:" + p.zid, ...(p.urls || [p.url]).filter(Boolean).map(u => "url:" + normUrl(u))].filter(Boolean);
    let g = chaves.map(k => porChave.get(k)).find(Boolean);
    // mesma legenda no mesmo dia só junta se as redes não se repetem (um item por rede);
    // dois posts distintos nas mesmas redes continuam separados
    const chaveCap = cap.length >= 20 ? `cap:${p.date}|${cap}` : null;
    if (!g && chaveCap) { const cand = porChave.get(chaveCap);
      if (cand && !(p.networks || []).some(n => cand.networks.includes(n))) g = cand; }
    if (chaveCap && (!porChave.has(chaveCap) || g)) chaves.push(chaveCap);
    if (!g) {
      g = { ...p, caption: legendaLimpa(p.caption, ""), networks: [...new Set(p.networks || [])], urls: [...(p.urls || [])], m: { ...Object.fromEntries(MKEYS.map(k => [k, 0])) }, story: !!p.story, _n: 0 };
      grupos.push(g);
    }
    for (const k of chaves) porChave.set(k, g);
    for (const k of MKEYS) g.m[k] += num(p.m?.[k]);
    g.networks = [...new Set([...g.networks, ...(p.networks || [])])];
    g.urls = [...new Set([...g.urls, ...(p.urls || []), ...(p.url ? [p.url] : [])])];
    if (!g.url && p.url) g.url = p.url;
    if (!g.thumb && p.thumb) g.thumb = p.thumb;
    if (!g.video && p.video) g.video = p.video;
    g.story = g._n === 0 ? !!p.story : g.story && !!p.story;
    g._n++;
  }
  for (const g of grupos) { g.er = erExibido(g.m); delete g._n; }
  return grupos;
}
// Corrige também o resultado guardado em cache (primeira leitura): er, top sem repetir, legenda limpa.
export function normalizaResultados(r) {
  if (!r || typeof r !== "object") return r;
  const posts = (r.posts || []).map(p => ({ ...p, caption: legendaLimpa(p.caption, ""), er: erExibido(p.m || {}) }));
  const juntos = dedupeTop(posts.length ? posts : [...(r.top || []), ...(r.topEr || [])]);
  const alcance = p => baseExibida(p.m);
  return { ...r, posts, er: erExibido(r.total || {}),
    nets: (r.nets || []).map(n => ({ ...n, er: erExibido(n.m || {}) })),
    top: [...juntos].sort((a, b) => alcance(b) - alcance(a)).slice(0, 5),
    topEr: juntos.filter(p => !p.story && baseExibida(p.m) >= 50).sort((a, b) => b.er - a.er).slice(0, 5),
    low: juntos.filter(p => alcance(p) > 0).sort((a, b) => alcance(a) - alcance(b)).slice(0, 3) };
}

/* ---------- Tráfego: total do topo = soma das campanhas listadas ---------- */
export function totalCampanhas(camps) {
  const t = { spend: 0, impressions: 0, reach: 0, clicks: 0, conversions: 0 };
  for (const cp of camps || []) for (const k of Object.keys(t)) t[k] += num(cp.m?.[k]);
  t.spend = Math.round(t.spend * 100) / 100;
  if (t.reach > t.impressions) t.reach = t.impressions;
  return t;
}

/* ---------- Horários: extras reais da fila fora dos tipos ---------- */
export function horariosExtras(posts, types, hoje) {
  const slots = new Set((types || []).flatMap(t => t.slots || []));
  const por = {};
  for (const p of posts || []) {
    if (!["agendada", "aprovacao", "ajuste"].includes(p.status) || jaPublicou(p)) continue;
    if (hoje && p.date < hoje) continue;
    if (!/^\d{2}:\d{2}$/.test(p.time || "") || slots.has(p.time)) continue;
    const e = por[p.time] || (por[p.time] = { hora: p.time, n: 0, datas: [] });
    e.n++; if (e.datas.length < 3 && !e.datas.includes(p.date)) e.datas.push(p.date);
  }
  return Object.values(por).sort((a, b) => a.hora.localeCompare(b.hora));
}

/* ---------- Orçamentos: rótulo de preço nunca vazio nem R$ 0 ---------- */
const brl = n => "R$ " + num(n).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function rotuloOrcamento(it, trava = "") {
  if (!it) return "proposta da equipe";
  if (it.handoff) return "proposta da equipe";
  if (it.tipo === "evento") {
    const horas = (it.profs || []).filter(pf => num(pf.hora) > 0);
    const menor = horas.length ? Math.min(...horas.map(pf => num(pf.hora))) : 0;
    const comp = horas.map(pf => `${pf.nome} ${brl(pf.hora)}/h`).join(" · ");
    return `${menor ? "a partir de " + brl(menor) + "/h por profissional" : "monte a equipe"}${comp ? " (" + comp + ")" : ""}${it.edicao ? " · edição " + brl(it.edicao) + "/vídeo" : ""}`;
  }
  if (/sem custo/i.test(trava)) return "proposta da equipe (sem custo interno cadastrado)";
  if (it.tipo === "hora") {
    const ops = (it.opcoes || []).filter(o => num(o.hora) > 0);
    return ops.length ? ops.map(o => `${o.nome} ${brl(o.hora)}/h`).join(" · ") : "proposta da equipe";
  }
  return num(it.preco) > 0 ? brl(it.preco) + (it.kind === "mensal" ? "/mês" : "") : "proposta da equipe";
}

/* ---------- Tutoriais: duração só quando existe ---------- */
export const mmssSeguro = t => { const s = Number(t); return Number.isFinite(s) && s > 0 ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : ""; };

/* ---------- Relatório mensal sem IA (fallback do timeout) ---------- */
// Só números calculados pelo sistema (AU.numerosMes): nada inventado, sem promessa de resultado.
export function relatorioFallback(N) {
  if (!N) return "";
  const L = ["*Resumo do período*"];
  L.push(N.posts ? `Foram ${N.posts} ${N.posts === 1 ? "conteúdo publicado" : "conteúdos publicados"}${N.views ? `, com ${num(N.views).toLocaleString("pt-BR")} visualizações` : ""}${N.alcance ? ` e alcance de ${num(N.alcance).toLocaleString("pt-BR")} pessoas` : ""}.` : "Ainda não há conteúdos publicados com resultados neste período.");
  if (N.melhor?.titulo) L.push(`O conteúdo que mais rendeu foi "${legendaLimpa(N.melhor.titulo, "conteúdo")}"${N.melhor.views ? `, com ${num(N.melhor.views).toLocaleString("pt-BR")} visualizações` : ""}. É esse formato que a LND vai repetir e variar no próximo mês.`);
  L.push("*Próximos passos*", "Manter a constância de publicação, repetir o que rendeu melhor e ajustar o que rendeu pouco. Qualquer dúvida, fale com a LND no WhatsApp (21) 97013-1471.");
  return L.join("\n");
}
