// Leva de melhorias da operação (dez/2026): contas puras, sem gravar nada nem chamar serviço de fora.
// Quem grava e manda e-mail é o api.mjs. Cada função aqui pode ser testada sozinha.

const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
const semAcento = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const addDias = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
export const brDia = d => d ? d.split("-").reverse().slice(0, 2).join("/") : "";

/* ---------- 1. comentário no vídeo com o tempo marcado ---------- */
// O cliente escreve "[0:12] tira essa parte" (o botão "Marcar este momento" põe o tempo). Vira lista de marcas para a equipe pular no vídeo.
export const fmtTempo = s => { s = Math.max(0, Math.floor(Number(s) || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`; };
export function marcasDe(nota) {
  const out = [];
  for (const linha of String(nota || "").split(/\n/)) {
    const m = linha.match(/^\s*\[?(\d{1,2}):(\d{2})(?::(\d{2}))?\]?\s*[-–—:]?\s*(.*)$/);
    if (!m) continue;
    const t = m[3] !== undefined ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : (+m[1]) * 60 + (+m[2]);
    if (+m[2] > 59 || (m[3] !== undefined && +m[3] > 59)) continue;
    out.push({ t, texto: m[4].trim().slice(0, 300) });
    if (out.length >= 30) break;
  }
  return out;
}

/* ---------- 7. roteiro e checklist da diária ---------- */
// Quebra o roteiro do card em takes. O roteiro da IA usa "TAKE 1 ...". Sem TAKE, cada parágrafo vira um item.
export function takesDe(script) {
  const t = String(script || "").replace(/\r/g, "").trim();
  if (!t) return [];
  const partes = t.split(/\n(?=\s*[*#_]*\s*take\s*\d+)/i).map(x => x.trim()).filter(Boolean);
  const lista = partes.length > 1 || /^\s*[*#_]*\s*take\s*\d+/i.test(t) ? partes.filter(p => /^\s*[*#_]*\s*take\s*\d+/i.test(p)) : t.split(/\n{2,}/).map(x => x.trim()).filter(Boolean);
  return lista.slice(0, 30).map((x, i) => { const linhas = x.split("\n"); return { n: i + 1, titulo: linhas[0].replace(/[*#_]/g, "").trim().slice(0, 140), texto: linhas.slice(1).join("\n").trim().slice(0, 1200) }; });
}
// O que levar: o campo Equipamento (separado por vírgula ou "e") e a lista "Levar" (uma coisa por linha)
export function itensLevar(ev) {
  const eq = String(ev.equipamento || "").split(/\s*(?:,|;|\n|\s+e\s+)\s*/).map(x => x.trim()).filter(Boolean);
  const lv = String(ev.levar || "").split(/\n/).map(x => x.replace(/^[-•*\s]+/, "").trim()).filter(Boolean);
  const vistos = new Set(), out = [];
  for (const x of [...eq, ...lv]) { const k = semAcento(x); if (!vistos.has(k)) { vistos.add(k); out.push(x.slice(0, 120)); } }
  return out.slice(0, 40);
}

/* ---------- 8. prazo de edição ---------- */
export const ANTES_DA_APROVACAO = ["pauta", "roteiro", "captacao", "edicao"];
// Cards com prazo que ainda não chegaram na aprovação: atrasados, de hoje e de amanhã
export function prazosDe(cards, hoje) {
  const amanha = addDias(hoje, 1), out = [];
  for (const cd of cards || []) {
    if (!cd.due || !ANTES_DA_APROVACAO.includes(cd.stage)) continue;
    const sit = cd.due < hoje ? "atrasado" : cd.due === hoje ? "hoje" : cd.due === amanha ? "amanha" : null;
    if (sit) out.push({ id: cd.id, title: cd.title, owner: cd.owner || "", due: cd.due, stage: cd.stage, sit, dias: sit === "atrasado" ? Math.round((Date.parse(hoje) - Date.parse(cd.due)) / 864e5) : 0 });
  }
  return out.sort((a, b) => a.due.localeCompare(b.due));
}

/* ---------- 10. avisos do dia por pessoa ---------- */
// nameIn: a mesma regra da agenda (primeiro nome ou nome inteiro, sem acento)
export function nameIn(txt, name) {
  const eq = " " + semAcento(txt).replace(/[^a-z0-9]+/g, " ") + " ";
  const full = semAcento(name).replace(/[^a-z0-9]+/g, " ").trim(); if (!full) return false;
  const first = full.split(" ")[0];
  return eq.includes(" " + full + " ") || (first.length >= 3 && eq.includes(" " + first + " "));
}
const STG_NOME = { pauta: "Pauta", roteiro: "Roteiro", captacao: "Captação", edicao: "Edição" };
// u: usuário; dados: { hoje, agenda, clientes:[{id,name,cards,posts}] } já filtrados pelo que a pessoa acessa
export function diaDe(u, { hoje, agenda = [], clientes = [] }) {
  const blocos = []; let n = 0;
  const nome = c => c.name;
  const dias = agenda.filter(ev => ev.date === hoje && ev.status !== "cancelada" && nameIn(ev.equipe, u.name)).sort((a, b) => a.time.localeCompare(b.time));
  if (dias.length) { n += dias.length; blocos.push("*Gravação hoje*\n" + dias.map(ev => `• ${ev.time} · ${ev.title}${ev.cliente ? " · " + ev.cliente : ""}${ev.local ? " · " + ev.local : ""}`).join("\n")); }
  const prazos = [];
  for (const c of clientes) for (const p of prazosDe(c.cards, hoje)) if (p.owner && nameIn(p.owner, u.name)) prazos.push({ ...p, cliente: nome(c) });
  if (prazos.length) {
    n += prazos.length;
    const t = p => p.sit === "atrasado" ? `atrasado ${p.dias} ${p.dias === 1 ? "dia" : "dias"} (era ${brDia(p.due)})` : p.sit === "hoje" ? "vence hoje" : "vence amanhã";
    blocos.push("*Seus prazos*\n" + prazos.map(p => `• ${p.cliente}: ${p.title} · ${STG_NOME[p.stage] || p.stage} · ${t(p)}`).join("\n"));
  }
  if (u.role !== "cliente") {
    const aj = [], ap = [];
    for (const c of clientes) {
      const a1 = (c.posts || []).filter(p => p.status === "ajuste").length, a2 = (c.posts || []).filter(p => p.status === "aprovacao").length;
      if (a1) aj.push(`• ${nome(c)}: ${a1} ${a1 === 1 ? "post" : "posts"}`); if (a2) ap.push(`• ${nome(c)}: ${a2}`);
    }
    if (aj.length) { n += aj.length; blocos.push("*Ajustes pedidos pelo cliente*\n" + aj.join("\n")); }
    if (ap.length && u.role === "admin") blocos.push("*Esperando aprovação do cliente*\n" + ap.join("\n"));
  }
  return { n, blocos };
}

/* ---------- 5. cobrança automática ---------- */
// pendentes: lista do Financeiro (CX.caixa().pendentes) do mês atual e do anterior. Lembra no dia do vencimento e 3 dias depois, no máximo 2 vezes por parcela.
export function cobrancasDoDia(pendentes, hoje, log = {}) {
  const out = [], vistos = new Set();
  for (const p of pendentes || []) {
    if (!p.venc || !(p.valor > 0)) continue;
    const k = (p.pid || p.id) + "|" + p.venc;
    if (vistos.has(k)) continue; vistos.add(k);
    const feitos = log[k] || [];
    if (feitos.length >= 2 || feitos.includes(hoje)) continue;
    const venceHoje = p.venc === hoje, atrasado3 = p.venc < hoje && p.venc >= addDias(hoje, -30) && addDias(p.venc, 3) <= hoje;
    if (!feitos.length && (venceHoje || atrasado3)) out.push({ ...p, chave: k, atrasado: !venceHoje });
    else if (feitos.length === 1 && atrasado3 && feitos[0] <= addDias(hoje, -3)) out.push({ ...p, chave: k, atrasado: true });
  }
  return out;
}

/* ---------- 4. pesquisa de satisfação ---------- */
export function resumoPesquisas(lista, desde) {
  const L = (lista || []).filter(x => !desde || x.at >= desde);
  const prom = L.filter(x => x.nota >= 9).length, detr = L.filter(x => x.nota <= 6).length;
  return { total: L.length, media: L.length ? r2(L.reduce((n, x) => n + x.nota, 0) / L.length) : null, nps: L.length ? Math.round((prom - detr) / L.length * 100) : null, promotores: prom, detratores: detr };
}

/* ---------- 2. o que vem por aí (cliente) ---------- */
export function porVir(posts, cards, eventos, hoje, dias = 30) {
  const ate = addDias(hoje, dias), out = [];
  for (const p of posts || []) if (["agendada", "aprovacao", "ajuste"].includes(p.status) && p.date >= hoje && p.date <= ate)
    out.push({ tipo: "post", date: p.date, time: p.time, titulo: String(p.cardTitle || String(p.caption || "").split("\n")[0] || "Publicação").slice(0, 90), status: p.status, kind: p.kind || "image", thumb: p.thumb || null });
  for (const e of eventos || []) if (e.status !== "cancelada" && e.date >= hoje && e.date <= ate) out.push({ tipo: "gravacao", date: e.date, time: e.time, titulo: e.title, local: e.local || "", recado: e.recado || "" });
  for (const cd of cards || []) if (cd.due && ANTES_DA_APROVACAO.includes(cd.stage) && cd.due >= hoje && cd.due <= ate) out.push({ tipo: "producao", date: cd.due, time: "", titulo: cd.title, stage: cd.stage });
  return out.sort((a, b) => (a.date + (a.time || "99")).localeCompare(b.date + (b.time || "99"))).slice(0, 60);
}
