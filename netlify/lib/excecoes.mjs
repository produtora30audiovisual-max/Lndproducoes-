// Registro de exceção dos chamados, painel de travados e números dos 30 dias (Léo, 27/12/2026: consenso das 3 avaliações,
// Muse, Meta AI e Claude). Funções puras: o registro de cada chamado nasce das entregas que já existem (oferta, recusa, sem
// resposta, check-in, atraso, ajuste, revisão, caso) e das travas e ações gravadas no registro (fila sem ninguém, margem
// abaixo do piso, o que o admin fez e quantos minutos gastou, custo extra). Tudo só para o admin: tem valor e margem.
import * as PC from "./parceiros.mjs";

export const ONDE = { aceite: "Aceite do parceiro", fila: "Sem parceiro livre", piso: "Margem abaixo do piso", checkin: "Não compareceu ou sem check-in",
  desistiu: "Parceiro desistiu", material: "Material atrasado", revisao: "Revisão da LND antes do cliente", refacao: "Refação (ajuste pedido)", caso: "Caso para decidir" };
// ações do admin num chamado: cada uma entra com os minutos estimados aqui (o admin corrige no painel, vira "informado")
export const ACOES = { chamar: "Chamou parceiro na mão", revisar: "Revisou a entrega", naocompareceu: "Marcou que não compareceu", cancelar: "Cancelou",
  caso: "Decidiu o caso", recado: "Mandou recado", outro: "Outro trabalho no chamado" };
export const MIN_PADRAO = { chamar: 5, revisar: 5, naocompareceu: 5, cancelar: 3, caso: 15, recado: 2, outro: 5 };

const real = e => !!e && e.tipo !== "teste" && e.tipo !== "bonus";
// o mesmo chamado do começo ao fim: pedido do painel, orçamento do site ou a cadeia de ofertas
export const chaveDe = x => x?.ped ? "ped:" + x.ped : x?.orc ? "orc:" + x.orc : String(x?.cadeia || x?.id || "");
const t0 = e => e.ofertadoEm || e.criado || 0;
const hm = d => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d.split("-").reverse().slice(0, 2).join("/") : "");
const horaDe = e => /^\d{4}-\d{2}-\d{2}$/.test(e.data || "") ? new Date(`${e.data}T${/^\d\d:\d\d$/.test(e.hora || "") ? e.hora : "09:00"}:00-03:00`).getTime() : 0;
const quem = (por, nomeDe) => { const s = String(por || ""); if (!s || /^sistema/i.test(s)) return { tipo: "sistema", nome: s.includes("reserva") ? "Sistema (reserva)" : "Sistema" }; return { tipo: "admin", nome: s }; };
const r2 = n => Math.round(n * 100) / 100;

/* ---------- registro por chamado ---------- */
// E: entregas; P: parceiros; reg: { [chave]: { titulo, travas:[{tipo,at,texto}], acoes:[...], custos:[...] } }; casos: lista de casos
export function registro(E, P, reg = {}, { casos = [], agora = Date.now() } = {}) {
  const nome = id => P.find(p => p.id === id)?.nome || "Parceiro", G = {};
  for (const e of E) if (real(e) && (e.ofertadoEm || e.ped || e.orc || e.cadeia)) (G[chaveDe(e)] ||= []).push(e);
  for (const k of Object.keys(reg || {})) if ((reg[k]?.travas || []).length || (reg[k]?.acoes || []).length) G[k] ||= [];
  const out = [];
  for (const [k, L0] of Object.entries(G)) {
    const L = L0.slice().sort((a, b) => t0(a) - t0(b)), R = reg[k] || {}, ex = [];
    const depois = at => L.find(e => t0(e) > at); // a próxima oferta do chamado depois de um momento: quem destravou
    const destravou = x => x ? { ...quem(x.por), para: nome(x.pid) } : null;
    // travas gravadas: fila sem ninguém e margem abaixo do piso (vão até a próxima oferta, que é quem destravou)
    for (const t of R.travas || []) { const nx = depois(t.at); ex.push({ onde: t.tipo, texto: t.texto, inicio: t.at, fim: nx ? t0(nx) : null, destravou: destravou(nx) }); }
    const corte = at => { const t = (R.travas || []).map(x => x.at).filter(x => x >= at).sort((a, b) => a - b)[0]; return t; };
    L.forEach((e, i) => {
      const nx = L[i + 1];
      if (["recusada", "expirada"].includes(e.status)) { // caiu para o próximo
        const fimTrava = corte(e.respondidoEm || e.expira || t0(e)), fim = nx ? Math.min(t0(nx), fimTrava || Infinity) : (fimTrava || null);
        ex.push({ onde: "aceite", texto: e.status === "recusada" ? `${nome(e.pid)} recusou${e.motivoRecusa ? " (" + e.motivoRecusa + ")" : ""}` : `${nome(e.pid)} não respondeu no prazo`,
          inicio: t0(e), fim, destravou: nx && (!fimTrava || t0(nx) <= fimTrava) ? destravou(nx) : fimTrava ? { tipo: "sistema", nome: "Sistema" } : null, pid: e.pid, ent: e.id });
      } else if (e.status === "cancelada" && (e.semCheckin || e.naoCompareceu)) {
        const ini = horaDe(e) || e.canceladaEm || t0(e);
        ex.push({ onde: "checkin", texto: e.semCheckin ? `${nome(e.pid)} não fez check-in` : `${nome(e.pid)} não compareceu`, inicio: Math.min(ini, e.canceladaEm || ini), fim: nx ? t0(nx) : null, destravou: destravou(nx), pid: e.pid, ent: e.id });
      } else if (e.status === "cancelada" && /painel|indispon/i.test(e.canceladaPor || "")) {
        ex.push({ onde: "desistiu", texto: `${nome(e.pid)} ${/indispon/i.test(e.canceladaPor) ? "marcou que está indisponível" : "cancelou pelo painel"}`, inicio: e.canceladaEm || t0(e), fim: nx ? t0(nx) : null, destravou: destravou(nx), pid: e.pid, ent: e.id });
      }
      if (!PC.confirmada(e) && e.status !== "cancelada") return;
      const lim = PC.limiteDe(e), ent = PC.entregueEm(e);
      if (e.aceitoEm && lim && PC.diasAtraso(e, agora) > 0) ex.push({ onde: "material", texto: `${nome(e.pid)}: ${PC.diasAtraso(e, agora)} ${PC.diasAtraso(e, agora) === 1 ? "dia" : "dias"} de atraso${e.avisoAtraso ? " (avisou pelo painel)" : ""}`, inicio: lim, fim: ent || (PC.aberta(e) ? null : e.canceladaEm || lim), destravou: ent ? { tipo: "parceiro", nome: nome(e.pid) } : null, pid: e.pid, ent: e.id });
      for (const rv of (e.revisoes || []).filter(r => r.decisao === "ajuste")) {
        const nova = (e.materiais || []).find(m => m.at > rv.at), falhas = PC.CHECK.filter(([c]) => rv.check?.[c] === "falha").map(([, l]) => l);
        ex.push({ onde: "refacao", texto: `Ajuste pedido por ${rv.por || "LND"}${falhas.length ? ": " + falhas.join(", ") : rv.comentario ? ": " + rv.comentario : ""}`, inicio: rv.at, fim: nova ? nova.at : (e.status === "ajuste" ? null : e.atualizado || rv.at), destravou: nova ? { tipo: "parceiro", nome: nome(e.pid) } : null, pid: e.pid, ent: e.id });
      }
      for (const rt of [...(e.retencoes || []), ...(e.retido ? [e.retido] : [])]) ex.push({ onde: "revisao", texto: `Vídeo de ${nome(e.pid)} segurado para revisão: ${rt.motivo || "parceiro em observação"}`, inicio: rt.at, fim: rt.fim || null, destravou: rt.fim ? { tipo: "admin", nome: rt.por || "Admin" } : null, pid: e.pid, ent: e.id });
    });
    for (const c of casos.filter(c => L.some(e => e.id === c.ent))) ex.push({ onde: "caso", texto: `${c.de === "cliente" ? "Cliente reclamou" : "Parceiro contestou a nota"}: ${String(c.motivo || "").slice(0, 120)}`, inicio: c.at, fim: c.decididaEm || null, destravou: c.decididaEm ? { tipo: "admin", nome: c.por || "Admin" } : null, ent: c.ent });
    for (const x of ex) x.parado = Math.max(0, (x.fim || agora) - x.inicio);
    ex.sort((a, b) => a.inicio - b.inicio);
    const ult = L[L.length - 1], ok = L.find(e => e.status === "aprovada"), conf = L.slice().reverse().find(e => PC.confirmada(e) && e.status !== "cancelada");
    const aberta = ex.filter(x => !x.fim), oferta = L.find(e => e.status === "oferta");
    const cancelado = !!ult && ult.status === "cancelada" && !ult.semCheckin && !ult.naoCompareceu && !/painel|indispon/i.test(ult.canceladaPor || "") && !oferta && !conf;
    const status = ok ? "concluido" : cancelado ? "cancelado" : aberta.length && !oferta ? "travado" : "andando";
    // custo de destravar: quanto o chamado subiu do 1º valor oferecido até o aceito (degrau do leilão), mais o custo extra informado
    const pri = L.find(e => e.ofertadoEm && e.valor > 0), fin = conf || ok, auto = pri && fin && fin.valor > pri.valor ? r2(fin.valor - pri.valor) : 0;
    const extra = r2((R.custos || []).reduce((n, c) => n + (Number(c.valor) || 0), 0));
    const acoes = (R.acoes || []).map(a => ({ ...a, nome: ACOES[a.tipo] || a.tipo }));
    out.push({ chave: k, titulo: R.titulo || L[0]?.titulo || "Chamado", cid: L[0]?.cid || R.cid || "", pago: k.startsWith("ped:") || k.startsWith("orc:"), criado: Math.min(...[...L.map(t0), ...(R.travas || []).map(t => t.at)].filter(Boolean), agora),
      status, parceiro: fin ? nome(fin.pid) : oferta ? nome(oferta.pid) : "", data: (fin || L[0] || {}).data || R.data || "", hora: (fin || L[0] || {}).hora || R.hora || "",
      ex, travadoEm: status === "travado" ? aberta.sort((a, b) => a.inicio - b.inicio)[0] : null,
      acoes, minutos: acoes.reduce((n, a) => n + (Number(a.min) || 0), 0), minEstimado: acoes.some(a => a.estimado),
      custo: { auto, extra, total: r2(auto + extra), linhas: [...(auto ? [[`Chamado subiu de ${PC.money(pri.valor)} para ${PC.money(fin.valor)} para alguém aceitar`, auto]] : []), ...(R.custos || []).map(c => [c.nota || "Custo extra", Number(c.valor) || 0])] },
      ofertas: L.filter(e => e.ofertadoEm).length });
  }
  return out.sort((a, b) => (b.status === "travado") - (a.status === "travado") || b.criado - a.criado);
}

/* ---------- onde mais trava (gargalo) ---------- */
export function gargalo(chamados, { dias = 30, agora = Date.now() } = {}) {
  const de = agora - dias * 864e5, M = {};
  for (const c of chamados) for (const x of c.ex) if (x.inicio >= de) { const g = M[x.onde] ||= { onde: x.onde, nome: ONDE[x.onde] || x.onde, vezes: 0, parado: 0, abertas: 0, chamados: new Set() }; g.vezes++; g.parado += x.parado; if (!x.fim) g.abertas++; g.chamados.add(c.titulo); }
  return Object.values(M).map(g => ({ ...g, chamados: [...g.chamados].slice(0, 5), mediaMin: Math.round(g.parado / g.vezes / 60e3), paradoH: Math.round(g.parado / 36e5 * 10) / 10 })).sort((a, b) => b.parado - a.parado || b.vezes - a.vezes);
}

/* ---------- números dos 30 dias (meta do Léo: chamados pagos reais atravessando a cascata inteira) ---------- */
export function numeros(chamados, E, { dias = 30, agora = Date.now() } = {}) {
  const de = agora - dias * 864e5, C = chamados.filter(c => c.criado >= de), K = new Set(C.map(c => c.chave));
  const L = E.filter(e => real(e) && K.has(chaveDe(e)));
  const respondidas = L.filter(e => e.ofertadoEm && ["recusada", "expirada"].includes(e.status) || e.aceitoEm), aceites = L.filter(e => e.aceitoEm), quedas = L.filter(e => ["recusada", "expirada"].includes(e.status));
  const cap = L.filter(e => e.tipo === "captacao" && e.aceitoEm), noshow = cap.filter(e => e.semCheckin || e.naoCompareceu);
  const entregues = L.filter(e => PC.entregueEm(e)), refeitas = entregues.filter(e => (e.revisoes || []).some(r => r.decisao === "ajuste"));
  let cliente = 0, custo = 0, comConta = 0;
  for (const c of C.filter(c => c.status === "concluido")) {
    const ok = L.filter(e => chaveDe(e) === c.chave && e.status === "aprovada"), conta = ok.find(e => e.conta?.cliente > 0)?.conta;
    if (!conta) continue;
    comConta++; cliente += conta.cliente; custo += ok.reduce((n, e) => n + (Number(e.valor) || 0), 0) - (Number(conta.logistica) || 0) + (Number(conta.edicao) || 0) + c.custo.extra; // transporte e alimentação passam direto ao parceiro (divisão 2/3)
  }
  const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : null, min = C.reduce((n, c) => n + c.minutos, 0);
  return { dias, chamados: C.length, pagos: C.filter(c => c.pago).length, concluidos: C.filter(c => c.status === "concluido").length, travados: C.filter(c => c.status === "travado").length,
    minutos: min, minPorChamado: C.length ? Math.round(min / C.length * 10) / 10 : null, minEstimado: C.some(c => c.minEstimado),
    aceite: { pct: pct(aceites.length, respondidas.length), de: respondidas.length, n: aceites.length },
    queda: { pct: pct(quedas.length, L.filter(e => e.ofertadoEm && e.status !== "oferta").length), n: quedas.length, de: L.filter(e => e.ofertadoEm && e.status !== "oferta").length },
    noshow: { pct: pct(noshow.length, cap.length), n: noshow.length, de: cap.length },
    refacao: { pct: pct(refeitas.length, entregues.length), n: refeitas.length, de: entregues.length },
    margem: { pct: cliente ? Math.round((cliente - custo) / cliente * 1000) / 10 : null, chamados: comConta, cliente: r2(cliente), custo: r2(custo) },
    custoDestravar: r2(C.reduce((n, c) => n + c.custo.total, 0)) };
}

/* ---------- trava de qualidade antes do cliente (item 3 do consenso) ---------- */
// Parceiro novo (menos entregas reais aprovadas que o mínimo) ou com nota baixa: o vídeo pronto passa pela revisão do admin antes
// de chegar ao cliente. Parceiro provado segue direto. Os dois números ficam nas Regras da aba Parceiros.
export const QUALIDADE_PADRAO = { minEntregas: 3, notaMin: 8 };
export const QUALIDADE_ROTULOS = { minEntregas: "Entregas aprovadas para ir direto ao cliente", notaMin: "Nota mínima para ir direto ao cliente (0 a 10)" };
export function cleanQualidade(b = {}, old = QUALIDADE_PADRAO) {
  const n = (v, d, a, z) => { const x = Number(String(v ?? "").replace(",", ".")); return v === undefined || v === null || v === "" || !Number.isFinite(x) ? d : Math.min(z, Math.max(a, Math.round(x * 10) / 10)); };
  return { minEntregas: Math.round(n(b.minEntregas, old.minEntregas ?? QUALIDADE_PADRAO.minEntregas, 0, 50)), notaMin: n(b.notaMin, old.notaMin ?? QUALIDADE_PADRAO.notaMin, 0, 10) };
}
export function precisaRevisao(p, E, q = QUALIDADE_PADRAO) {
  if (!p) return { revisa: true, motivo: "parceiro sem cadastro" };
  const feitas = PC.concluidas(p.id, E), nota = PC.notaMedia(p.id, E), M = [];
  if (feitas < q.minEntregas) M.push(`parceiro novo: ${feitas} de ${q.minEntregas} ${q.minEntregas === 1 ? "entrega aprovada" : "entregas aprovadas"}`);
  if (nota != null && nota < q.notaMin) M.push(`nota ${String(nota).replace(".", ",")}, abaixo de ${String(q.notaMin).replace(".", ",")}`);
  if (PC.notaBaixaRepetida(p.id, E)) M.push("notas baixas seguidas");
  return { revisa: M.length > 0, motivo: M.join(" · ") || `provado: ${feitas} ${feitas === 1 ? "entrega aprovada" : "entregas aprovadas"}${nota != null ? ", nota " + String(nota).replace(".", ",") : ""}` };
}

/* ---------- nome no alerta (item 2: nunca só a contagem) ---------- */
export const postNome = p => { const t = String(p?.caption || "").split("\n")[0].trim(); return `"${(t.length > 40 ? t.slice(0, 40).trim() + "…" : t) || "post sem legenda"}" (${hm(p?.date)}${p?.time ? " " + p.time : ""})`; };
export const listaNomes = (L, max = 3) => L.slice(0, max).join(", ") + (L.length > max ? ` e mais ${L.length - max}` : "");
