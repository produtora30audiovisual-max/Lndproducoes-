// Contador público do site: clientes atendidos e projetos entregues desde 01/01/2027 (fuso de São Paulo).
// Função pura: recebe as listas já lidas do Netlify Blobs e devolve só números. Nada de nome, e-mail ou valor sai daqui
// para o site; o detalhe (por fonte) só vai para o administrador.
//
// Definições (pedido do Léo, 19/12/2026):
// - Cliente atendido: cliente que pagou a LND ou recebeu um projeto entregue a partir de 01/01/2027. Pagou = pagamento de
//   contrato registrado no Financeiro, recebimento de vídeo avulso ou pedido pago pelo site. Cada cliente conta uma vez.
// - Projeto entregue: cada vídeo ou arte que chegou ao cliente, uma vez só:
//     * pauta do quadro de produção que saiu da edição (Aprovação, Agendado ou Publicado), no dia em que saiu;
//     * post publicado pelo sistema que não veio de uma pauta (arte, carrossel), no dia em que saiu;
//     * vídeo avulso quitado (tudo recebido), no dia do último recebimento.
//   Diária de gravação não conta à parte: ela é a captação de um projeto que já é contado quando é entregue.
// - Fica de fora a própria LND e cliente de teste (nome com "LND" ou "teste"), porque não são clientes.
import * as CX from "./caixa.mjs";

export const DESDE = "2027-01-01";
export const MIN_CLIENTES = 5;   // o site só mostra quando os dois números chegam ao mínimo
export const MIN_PROJETOS = 10;

const semAcento = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
// dia em São Paulo (UTC-3, sem horário de verão desde 2019) de um ISO ou de um timestamp em ms
export const diaSP = v => {
  if (v == null || v === "") return "";
  if (typeof v === "string" && isDay(v)) return v;
  const t = typeof v === "number" ? v : Date.parse(v);
  if (!Number.isFinite(t)) return "";
  return new Date(t - 3 * 3600e3).toISOString().slice(0, 10);
};
export const ehInterno = nome => { const n = " " + semAcento(nome).replace(/[^a-z0-9]+/g, " ") + " "; return / lnd /.test(n) || / teste? /.test(n); };
const PUBLICADO = ["publicada", "ressalva"];

/**
 * D = { clients, contracts, orders, avulsos, boards: {cid: cards[]}, posts: {cid: posts[]} }
 * hoje = "YYYY-MM-DD" (São Paulo). Antes de DESDE tudo dá zero.
 */
export function contar(D, { hoje, desde = DESDE, minClientes = MIN_CLIENTES, minProjetos = MIN_PROJETOS } = {}) {
  const clients = D.clients || [];
  const nome = new Map(clients.map(c => [c.id, c.name || ""]));
  const internoCid = cid => !!cid && ehInterno(nome.get(cid));
  const porEmail = email => { const e = semAcento(email); if (!e) return ""; const L = clients.filter(c => semAcento(c.info?.email) === e); return L.length === 1 ? L[0].id : ""; };
  const vale = d => !!d && d >= desde && (!hoje || d <= hoje);

  const clientes = new Set(), fontesCli = { contrato: new Set(), avulso: new Set(), site: new Set(), entrega: new Set() };
  const marca = (chave, fonte) => { if (!chave) return; clientes.add(chave); fontesCli[fonte].add(chave); };
  const proj = { pautas: 0, posts: 0, avulsos: 0 };

  // pagamentos de contrato
  for (const ct of D.contracts || []) {
    if (internoCid(ct.cid) || (!ct.cid && ehInterno(ct.cliente))) continue;
    const pagou = Object.values(ct.pagamentos || {}).some(pg => vale(pg?.data));
    if (pagou) marca(ct.cid ? "c:" + ct.cid : "n:" + semAcento(ct.cliente), "contrato");
  }
  // pedidos pagos pelo site (Mercado Pago)
  for (const o of D.orders || []) {
    if (o.status !== "pago" || !vale(o.paidDate || diaSP(o.paidAt))) continue;
    const cid = o.cid || porEmail(o.buyer?.email);
    if (internoCid(cid)) continue;
    marca(cid ? "c:" + cid : (o.buyer?.email ? "e:" + semAcento(o.buyer.email) : "o:" + o.id), "site");
  }
  // vídeos avulsos: recebimento em 2027 conta o cliente; quitado em 2027 conta o projeto
  for (const o of D.avulsos || []) {
    if (internoCid(o.cid) || (!o.cid && ehInterno(o.contratante))) continue;
    const rec = (o.fin?.recebidos || []).filter(r => isDay(r.data)).sort((a, b) => a.data.localeCompare(b.data));
    if (!rec.length) continue;
    const chave = o.cid ? "c:" + o.cid : (o.contratante ? "n:" + semAcento(o.contratante) : "a:" + o.id);
    if (rec.some(r => vale(r.data))) marca(chave, "avulso");
    let total = 0; try { total = CX.avulsoFin(o).total; } catch { total = 0; }
    if (total > 0) {
      let soma = 0, quitou = "";
      for (const r of rec) { soma += Number(r.valor) || 0; if (soma + 0.005 >= total) { quitou = r.data; break; } }
      if (vale(quitou)) proj.avulsos++;
    }
  }
  // quadro de produção (pautas) e posts publicados, cliente por cliente
  for (const c of clients) {
    if (ehInterno(c.name)) continue;
    const cards = D.boards?.[c.id] || [], posts = D.posts?.[c.id] || [];
    const diaPost = new Map(posts.map(p => [p.id, p.date]));
    const dePauta = new Set();
    let entregou = false;
    for (const cd of cards) {
      if (cd.postId) dePauta.add(cd.postId);
      const dia = CX.entregueDe(cd.postId && diaPost.get(cd.postId) ? { ...cd, post: { date: diaPost.get(cd.postId) } } : cd);
      if (vale(dia)) { proj.pautas++; entregou = true; }
    }
    for (const p of posts) {
      if (!PUBLICADO.includes(p.status) || dePauta.has(p.id)) continue;
      if (vale(diaSP(p.pubAt) || p.date)) { proj.posts++; entregou = true; }
    }
    if (entregou) marca("c:" + c.id, "entrega");
  }

  const totalCli = clientes.size, totalProj = proj.pautas + proj.posts + proj.avulsos;
  const ativo = !hoje || hoje >= desde;
  return {
    desde, ativo, clientes: ativo ? totalCli : 0, projetos: ativo ? totalProj : 0,
    mostrar: ativo && totalCli >= minClientes && totalProj >= minProjetos,
    minimo: { clientes: minClientes, projetos: minProjetos },
    detalhe: { clientes: Object.fromEntries(Object.entries(fontesCli).map(([k, v]) => [k, v.size])), projetos: proj },
  };
}
// O que o site recebe: só os dois totais, e só quando passaram do mínimo.
export const publico = r => r.mostrar ? { mostrar: true, desde: r.desde, clientes: r.clientes, projetos: r.projetos } : { mostrar: false, desde: r.desde };
