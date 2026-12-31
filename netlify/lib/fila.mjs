// Fila automática do chamado de parceiro (Léo, 27/12/2026: "do pedido do cliente à entrega, sem o admin preencher formulário").
// Funções puras: recebem as listas já lidas e devolvem quem recebe o chamado, em que ordem e por que os outros ficaram de fora.
// Regras: ativo, perfil completo, contrato assinado, Pix conferido, dia livre na agenda, sem entrega aberta atrasada, sem estar parado.
// Ordem: sem penalidade, mesmo dia e região de outro trabalho aceito (rota), mesma região, nível, nota, menos trabalhos abertos.
// Nada aqui vai para o cliente. O parceiro só recebe o chamado dele (PC.paraParceiroOferta).
import { REGIOES, fazCaptacao, fazEdicao, fazSocial, livrePara, notaMedia, aberta, confirmada, limiteDe, entregueEm, janelaDe, concluidas } from "./parceiros.mjs";

const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
const somaDias = (k, n) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
const num = v => { const n = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };

/* ---------- prazo de aceite em horário comercial ---------- */
// seg a sex, das 09h às 18h em São Paulo, sem os feriados nacionais fixos. Fora disso o relógio do aceite fica parado.
export const COMERCIAL = { ini: 9, fim: 18 };
export const FERIADOS = ["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"];
const SP = -3 * 3600e3; // São Paulo sem horário de verão
const diaSP = t => new Date(t + SP).toISOString().slice(0, 10);
const util = d => { const dw = new Date(d + "T12:00:00Z").getUTCDay(); return dw !== 0 && dw !== 6 && !FERIADOS.includes(d.slice(5)); };
const em = (d, h) => new Date(`${d}T${String(h).padStart(2, "0")}:00:00-03:00`).getTime();
export function expiraComercial(agora, horas, { ini = COMERCIAL.ini, fim = COMERCIAL.fim } = {}) {
  let resta = horas * 3600e3, t = agora;
  for (let i = 0; i < 40 && resta > 0; i++) {
    const d = diaSP(t);
    if (!util(d) || t >= em(d, fim)) { t = em(somaDias(d, 1), 0); continue; }
    if (t < em(d, ini)) t = em(d, ini);
    const cabe = em(d, fim) - t;
    if (resta <= cabe) return t + resta;
    resta -= cabe; t = em(somaDias(d, 1), 0);
  }
  return t;
}

/* ---------- perfil completo (comando 1) ---------- */
export const PERFIL_ITENS = { foto: "colocar a sua foto de perfil", regiao: "marcar as regiões onde você grava", equipamento: "marcar o seu equipamento",
  portfolio: "mandar o link do portfólio ou subir um trabalho", pix: "cadastrar a sua chave Pix (é para onde vai o repasse)", agenda: "marcar na agenda os dias e horários em que você está livre",
  contrato: "assinar o contrato da Rede LND no painel", pixConfere: "usar uma chave Pix no seu nome (CPF, CNPJ do seu MEI, o seu e-mail ou o seu celular do cadastro)" };
// o que falta (lista na ordem do painel). Região e equipamento só para quem grava; o editor trabalha remoto.
export function perfilFaltas(p, { foto = false, hoje, contrato = true, pix = null } = {}) {
  const F = [];
  if (!p) return F;
  if (!foto) F.push("foto");
  if (fazCaptacao(p) && !(p.regioes || []).length) F.push("regiao");
  if (fazCaptacao(p) && !(p.equipamento || []).length) F.push("equipamento");
  if (!p.portfolio && !(p.port || []).some(x => x.status !== "recusado")) F.push("portfolio");
  if (!p.pix?.chave) F.push("pix");
  else if (pix && pix.ok === false && !pix.conferido) F.push("pixConfere");
  if (!Object.keys(p.disp || {}).some(d => d >= hoje)) F.push("agenda");
  if (contrato && p.situacao === "ativo" && !p.contrato?.assinadoEm) F.push("contrato");
  return F;
}
export const faltasTexto = F => F.map(k => PERFIL_ITENS[k]).filter(Boolean);

/* ---------- régua de lembretes do perfil: 24h, 48h e depois a cada 7 dias ---------- */
export function reguaDevida(p, { agora = Date.now(), faltas = [] } = {}) {
  if (!faltas.length || !p || !["teste", "ativo"].includes(p.situacao)) return null;
  const desde = p.ativadoEm || p.criado || agora, R = p.regua || {}, h = (agora - desde) / 3600e3;
  if (h < 24) return null;
  if (h < 48) return R.n24 ? null : { passo: "24h" };
  if (!R.n48) return { passo: "48h" };
  const ult = Math.max(R.n48 || 0, R.ultimo || 0);
  return agora - ult >= 7 * 864e5 ? { passo: "7d" } : null;
}

/* ---------- parado (comando 5) ---------- */
// parado = nem salvou a agenda nem aceitou chamado. 14 dias: e-mail de reativação. 30 dias: sai da fila até salvar a agenda de novo.
export const PARADO = { aviso: 14, fora: 30 };
export function ultimaAtividade(p, entregas) {
  const ac = entregas.filter(e => e.pid === p.id && e.aceitoEm).reduce((n, e) => Math.max(n, e.aceitoEm), 0);
  return Math.max(p.dispEm || 0, ac, p.testeAprovado?.at || 0, p.paradoRef || 0, p.voltouEm || 0);
}
export function parado(p, entregas, agora = Date.now()) {
  if (!p || p.situacao !== "ativo") return null;
  const ult = ultimaAtividade(p, entregas); if (!ult) return { semRef: true };
  const dias = Math.floor((agora - ult) / 864e5);
  return { dias, ult, aviso: dias >= PARADO.aviso, fora: dias >= PARADO.fora };
}

/* ---------- penalidade (comando 7) ---------- */
// não compareceu ou atrasou sem avisar pelo painel: vai para o fim da fila pelo período da regra; reincidência em 90 dias dobra
export function penalAtiva(p, agora = Date.now()) { return (p?.penal || []).find(x => !x.anulada && x.ate > agora) || null; }
export function diasDePenal(p, regra, agora = Date.now()) {
  const reinc = (p?.penal || []).some(x => !x.anulada && agora - x.at <= regra.reincidenciaDias * 864e5);
  return { dias: regra.penalDias * (reinc ? 2 : 1), reincidencia: reinc };
}
// atraso sem aviso: confirmada, passou do limite sem material e o parceiro não avisou pelo painel antes do limite
export function atrasoSemAviso(e, agora = Date.now()) {
  if (!confirmada(e) || e.tipo === "teste" || e.penal || e.naoCompareceu || !aberta(e)) return false;
  const lim = limiteDe(e); if (!lim || agora <= lim || entregueEm(e)) return false;
  return !(e.avisoAtraso && e.avisoAtraso.at <= lim);
}

/* ---------- indisponível (comando 4 da 3ª lista; nome do Léo: "Indisponível") ---------- */
export const emFerias = (p, d) => !!(p?.ferias?.de && p.ferias.ate && d >= p.ferias.de && d <= p.ferias.ate);
export function cleanFerias(b = {}, hoje) {
  if (b.limpar === true) return null;
  const de = isDate(b.de) ? b.de : "", ate = isDate(b.ate) ? b.ate : "";
  if (!de || !ate) throw new Error("Escolha o primeiro e o último dia em que você vai ficar indisponível.");
  if (ate < de) throw new Error("O último dia precisa ser depois do primeiro.");
  if (ate < hoje) throw new Error("Esse período já passou.");
  if (somaDias(de, 90) < ate) throw new Error("Marque no máximo 90 dias indisponível de uma vez.");
  return { de, ate, em: Date.now() };
}
// o parceiro que mais atendeu este cliente (aprovadas): volta a ser o primeiro da fila quando volta a ficar disponível
export function fixoDoCliente(cid, entregas) {
  if (!cid) return "";
  const c = {}; for (const e of entregas) if (e.cid === cid && e.status === "aprovada" && (e.tipo === "captacao" || e.tipo === "edicao")) c[e.pid] = (c[e.pid] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
}

/* ---------- níveis da rede (comando 9) ---------- */
export const NIVEIS = { bronze: "Bronze", prata: "Prata", ouro: "Ouro" };
export const NIVEL_PADRAO = { prataEntregas: 5, prataNota: 8, ouroEntregas: 15, ouroNota: 9, adPrata: 20, adOuro: 40, tetoBronze: 5000, tetoPrata: 10000 }; // teto do trabalho por nível (Léo, 31/12/2026): Bronze até R$ 5.000, Prata até R$ 10.000, Ouro todos
export const NIVEL_ROTULOS = { prataEntregas: "Prata: entregas aprovadas (mínimo)", prataNota: "Prata: nota mínima (0 a 10)", ouroEntregas: "Ouro: entregas aprovadas (mínimo)", ouroNota: "Ouro: nota mínima (0 a 10)",
  adPrata: "Adicional por entrega no Prata (R$)", adOuro: "Adicional por entrega no Ouro (R$)", tetoBronze: "Bronze: trabalho até (R$)", tetoPrata: "Prata: trabalho até (R$) · Ouro pega todos" };
export function cleanNivel(b = {}, old = NIVEL_PADRAO) {
  const o = {}; for (const k of Object.keys(NIVEL_PADRAO)) { const v = b?.[k] !== undefined && b[k] !== "" ? num(b[k]) : (old?.[k] ?? NIVEL_PADRAO[k]); o[k] = /Nota/.test(k) ? Math.min(10, Math.max(0, r2(v))) : /Entregas/.test(k) ? Math.min(500, Math.max(0, Math.round(v))) : /^teto/.test(k) ? Math.min(1000000, Math.max(0, r2(v))) : Math.min(5000, Math.max(0, r2(v))); }
  return o;
}
export function nivelDe(p, entregas, cfg = NIVEL_PADRAO) {
  const n = concluidas(p.id, entregas), nota = notaMedia(p.id, entregas) ?? 0;
  if (n >= cfg.ouroEntregas && nota >= cfg.ouroNota) return "ouro";
  if (n >= cfg.prataEntregas && nota >= cfg.prataNota) return "prata";
  return "bronze";
}
export const adicionalNivel = (nivel, cfg = NIVEL_PADRAO) => nivel === "ouro" ? cfg.adOuro : nivel === "prata" ? cfg.adPrata : 0;
const PESO_NIVEL = { ouro: 2, prata: 1, bronze: 0 };
// filtro automático por valor do trabalho (Léo, 31/12/2026): Ouro pega todos, Prata até o teto, Bronze até o teto menor.
// valor = total do trabalho (cliente: serviço + logística; sem preço do cliente: valor do chamado). Sem valor conhecido, não filtra.
export function tetoNivel(nivel, cfg = NIVEL_PADRAO) { return nivel === "ouro" ? Infinity : nivel === "prata" ? (cfg.tetoPrata ?? 10000) : (cfg.tetoBronze ?? 5000); }
export function podeNivel(nivel, valor, cfg = NIVEL_PADRAO) { const v = Number(valor); return !(v > 0) || v <= tetoNivel(nivel, cfg); }

/* ---------- urgência (comando 7 da 2ª lista) ---------- */
// pedido para hoje ou amanhã: o serviço do cliente sobe pela regra; o parceiro leva a parte dele do adicional. O piso de margem continua valendo (33,3% desde a divisão 2/3).
export const URG_PADRAO = { hoje: 40, amanha: 20, parceiroPct: 50 };
export const URG_ROTULOS = { hoje: "Pedido para hoje: o serviço do cliente sobe (%)", amanha: "Pedido para amanhã: o serviço do cliente sobe (%)", parceiroPct: "Parte do parceiro no adicional de urgência (%)" };
export function cleanUrg(b = {}, old = URG_PADRAO) { const o = {}; for (const k of Object.keys(URG_PADRAO)) { const v = b?.[k] !== undefined && b[k] !== "" ? num(b[k]) : (old?.[k] ?? URG_PADRAO[k]); o[k] = Math.min(k === "parceiroPct" ? 100 : 300, Math.max(0, r2(v))); } return o; }
export function urgencia(data, hoje, cfg = URG_PADRAO) {
  if (!isDate(data) || !isDate(hoje)) return null;
  const pct = data === hoje ? cfg.hoje : data === somaDias(hoje, 1) ? cfg.amanha : 0;
  return pct > 0 ? { pct, nome: data === hoje ? "Urgência (hoje)" : "Urgência (amanhã)" } : null;
}

/* ---------- quem recebe o chamado ---------- */
// ctx: hoje, horasDiaria, excluir (pids já chamados), info[pid] = { faltas, pixOk }, agora, niveis[pid]
export function fila(parceiros, entregas, o, ctx = {}) {
  const { hoje, horasDiaria = 4, excluir = [], info = {}, agora = Date.now(), niveis = {}, fixo = "", valorTrabalho = 0, nivelCfg = NIVEL_PADRAO } = ctx;
  const fora = [], ok = [];
  for (const p of parceiros) {
    if (p.situacao !== "ativo") continue;
    const motivo = (() => {
      if (excluir.includes(p.id)) return "ja";
      if (!podeNivel(niveis[p.id] || "bronze", valorTrabalho, nivelCfg)) return "nivelValor"; // acima do teto do nível: nem entra na cascata
      if (o.categoriaEstrita && o.categoria && p.tipo !== o.categoria) return "tipo"; // vaga de evento: só a categoria pedida (piloto não vira filmmaker)
      if (o.tipo === "edicao" ? !fazEdicao(p) : o.categoria === "socialmedia" ? !fazSocial(p) : !fazCaptacao(p)) return "tipo";
      if ((o.drone || o.droneSo) && !(p.equipamento || []).includes("drone")) return "drone";
      if (!p.pix?.chave) return "pix";
      const F = info[p.id]?.faltas || [];
      if (F.includes("pixConfere")) return "pixConfere";
      if (F.includes("contrato")) return "contrato";
      if (F.filter(k => !["pix", "agenda", "pixConfere", "contrato"].includes(k)).length) return "perfil";
      if (p.paradoFora) return "parado";
      if (emFerias(p, o.data || hoje)) return "ferias";
      if (entregas.some(e => e.pid === p.id && e.tipo !== "teste" && aberta(e) && (() => { const lim = limiteDe(e); return lim && agora > lim && !entregueEm(e); })())) return "atrasada";
      if (!livrePara(p, entregas, o, { hoje, horasDiaria })) return "agenda";
      return "";
    })();
    if (motivo) fora.push({ id: p.id, nome: p.nome, motivo }); else ok.push(p);
  }
  const mesmaRegiao = p => o.tipo === "edicao" || !o.regiao || (p.regioes || []).includes(o.regiao) || (p.regioes || []).includes("todo");
  // rota: já tem trabalho aceito no mesmo dia e na mesma região (a agenda já foi conferida acima, sem bater horário)
  const rota = p => o.tipo !== "edicao" && isDate(o.data) && entregas.some(e => e.pid === p.id && confirmada(e) && e.status !== "aprovada" && e.tipo === "captacao" && e.data === o.data && (!o.regiao || e.regiao === o.regiao));
  const L = ok.map(p => ({ p, pen: penalAtiva(p, agora) ? 1 : 0, fixo: fixo && p.id === fixo ? 1 : 0, cat: o.categoria && p.tipo === o.categoria ? 1 : 0, rota: rota(p) ? 1 : 0, reg: mesmaRegiao(p) ? 1 : 0, niv: PESO_NIVEL[niveis[p.id] || "bronze"] || 0,
    nota: notaMedia(p.id, entregas), abertas: entregas.filter(e => e.pid === p.id && aberta(e)).length }))
    .sort((a, b) => (a.pen - b.pen) || (b.fixo - a.fixo) || (b.cat - a.cat) || (b.rota - a.rota) || (b.reg - a.reg) || (b.niv - a.niv) || ((b.nota ?? -1) - (a.nota ?? -1)) || (a.abertas - b.abertas) || a.p.nome.localeCompare(b.p.nome));
  return { lista: L.map(x => x.p), rota: Object.fromEntries(L.filter(x => x.rota).map(x => [x.p.id, true])), fora };
}
export const MOTIVOS = { ja: "já recebeu este chamado (recusou ou não respondeu)", tipo: "não faz este tipo de trabalho", drone: "sem drone", pix: "sem chave Pix",
  pixConfere: "chave Pix sem conferir o titular", ferias: "indisponível no dia", contrato: "sem o contrato assinado", perfil: "perfil incompleto", parado: "parado há 30 dias ou mais", atrasada: "com entrega aberta atrasada", agenda: "sem o dia e o horário livres na agenda", nivelValor: "acima do teto do nível (Bronze até R$ 5.000, Prata até R$ 10.000, Ouro todos)" };
// texto para o admin quando a fila esgota
export function motivoEsgotou(fora, total) {
  if (!total) return "Ainda não há parceiro ativo na rede.";
  const c = {}; for (const f of fora) (c[f.motivo] ||= []).push(f.nome.split(" ")[0]);
  return "Ninguém na fila: " + Object.entries(c).map(([k, n]) => `${n.length} ${MOTIVOS[k] || k} (${n.slice(0, 4).join(", ")}${n.length > 4 ? "…" : ""})`).join("; ") + ".";
}

/* ---------- reserva (comando 5 da 2ª lista) ---------- */
// o primeiro da fila da mesma região que não é o titular; ele fica de reserva e é chamado na hora se o titular cancelar ou não fizer check-in
export function escolherReserva(parceiros, entregas, e, ctx = {}) {
  const r = fila(parceiros, entregas, { ...e, tipo: e.tipo }, { ...ctx, excluir: [...(ctx.excluir || []), e.pid] });
  const mesma = r.lista.filter(p => !e.regiao || (p.regioes || []).includes(e.regiao) || (p.regioes || []).includes("todo"));
  return mesma[0] || null;
}

/* ---------- check-in (comando 6 da 2ª lista) ---------- */
export const CHECKIN_TOLERANCIA_MIN = 15;
export function checkinAtrasado(e, agora = Date.now()) {
  if (e.tipo !== "captacao" || e.status !== "atribuida" || e.checkin || e.semCheckin || !isDate(e.data) || !/^\d\d:\d\d$/.test(e.hora || "")) return false;
  return agora > new Date(`${e.data}T${e.hora}:00-03:00`).getTime() + CHECKIN_TOLERANCIA_MIN * 60e3;
}
export function podeCheckin(e, agora = Date.now()) {
  if (e.tipo !== "captacao" || e.status !== "atribuida" || e.checkin || !isDate(e.data) || !/^\d\d:\d\d$/.test(e.hora || "")) return false;
  const t = new Date(`${e.data}T${e.hora}:00-03:00`).getTime();
  return agora >= t - 90 * 60e3 && agora <= t + 4 * 3600e3;
}

/* ---------- lembretes da gravação (comando 6) ---------- */
// véspera: a partir das 9h do dia anterior; manhã: a partir das 7h do dia, antes do horário. Cada um sai uma vez.
export function lembretesDevidos(e, agora = Date.now()) {
  if (e.tipo !== "captacao" || e.status !== "atribuida" || !isDate(e.data)) return [];
  const hoje = diaSP(agora), hh = new Date(agora + SP).getUTCHours(), out = [];
  const ini = /^\d\d:\d\d$/.test(e.hora || "") ? new Date(`${e.data}T${e.hora}:00-03:00`).getTime() : em(e.data, 23);
  if (!e.lembreteVespera && hoje === somaDias(e.data, -1) && hh >= 9) out.push("vespera");
  if (!e.lembreteDia && hoje === e.data && hh >= 7 && agora < ini) out.push("dia");
  return out;
}

/* ---------- posição na rede (relatório mensal) ---------- */
export function posicao(pid, parceiros, entregas) {
  const A = parceiros.filter(p => p.situacao === "ativo").map(p => ({ id: p.id, nota: notaMedia(p.id, entregas) ?? -1, n: concluidas(p.id, entregas) }))
    .sort((a, b) => (b.nota - a.nota) || (b.n - a.n));
  const i = A.findIndex(x => x.id === pid);
  return i < 0 ? null : { pos: i + 1, de: A.length };
}
export { REGIOES, janelaDe };
