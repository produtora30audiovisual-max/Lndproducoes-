// Financeiro da LND: o que entra, o que sai, o que sobra (por mês e por cliente) e o que a LND deve a cada pessoa da equipe.
// Funções puras: recebem as listas já lidas do Netlify Blobs e devolvem os números. Só administrador vê isto.
import * as ORC from "./orcamento.mjs";
import * as PC from "./parceiros.mjs";

const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f]/g, "").trim().slice(0, n);
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
export const money = v => Math.max(0, r2(ORC.num(v)));
export const addMonths = (mes, n) => { let [y, m] = mes.split("-").map(Number); m += n; while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; } return `${y}-${String(m).padStart(2, "0")}`; };
const semAcento = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function nameIn(equipe, name) { // "Ricardo, Gabi e Rafinha" contém "Ricardo"? (sem acento, palavra inteira)
  const eq = " " + semAcento(equipe).replace(/[^a-z0-9]+/g, " ") + " ";
  const full = semAcento(name).replace(/[^a-z0-9]+/g, " ").trim(); if (!full) return false;
  const first = full.split(" ")[0];
  return eq.includes(" " + full + " ") || (first.length >= 3 && eq.includes(" " + first + " "));
}
const dayOf = ts => { if (!ts) return ""; const d = new Date(Number(ts) - 3 * 3600e3); return d.toISOString().slice(0, 10); }; // São Paulo (UTC-3)

/* ---------- despesas ---------- */
export const CATS = { equipe: "Equipe e freelas", ferramentas: "Ferramentas e assinaturas", anuncios: "Anúncios", transporte: "Transporte", alimentacao: "Alimentação",
  equipamento: "Equipamento", impostos: "Impostos e taxas", escritorio: "Aluguel e escritório", outros: "Outros" };
export const CAT_AUTO = { equipe_pag: "Pagamentos da equipe", logistica: "Transporte e alimentação dos avulsos", parceiro_pag: "Pagamentos a parceiros (por entrega)" };
export function cleanDespesa(b, old = {}, hoje) {
  const inicio = isDate(b.inicio) ? b.inicio : (old.inicio || hoje);
  return { id: old.id, created: old.created, desc: txt(b.desc ?? old.desc, 100) || "Despesa", cat: CATS[b.cat] ? b.cat : (old.cat || "outros"),
    valor: b.valor !== undefined ? money(b.valor) : (old.valor || 0), tipo: (b.tipo ?? old.tipo) === "mensal" ? "mensal" : "unica",
    inicio, fim: isDate(b.fim) ? b.fim : (b.fim === "" ? "" : (old.fim || "")), dia: Math.min(28, Math.max(1, parseInt(b.dia ?? old.dia ?? inicio.slice(8, 10), 10) || 10)),
    cid: txt(b.cid ?? old.cid, 40), cliente: txt(b.cliente ?? old.cliente, 100), obs: txt(b.obs ?? old.obs, 600), pagamentos: old.pagamentos || {} };
}
// Mês em que a despesa vence (única) ou se ela vale naquele mês (mensal)
export const venceEm = (d, mes) => d.tipo === "mensal" ? d.inicio.slice(0, 7) <= mes && (!d.fim || d.fim.slice(0, 7) >= mes) : d.inicio.slice(0, 7) === mes;
const vencDia = (d, mes) => d.tipo === "mensal" ? `${mes}-${String(d.dia).padStart(2, "0")}` : d.inicio;

/* ---------- cachê da equipe ---------- */
export const PAY_TIPOS = { diaria: "por diária", video: "por vídeo entregue", fixo: "fixo por mês" };
export const cleanPay = p => PAY_TIPOS[p?.tipo] ? { tipo: p.tipo, valor: money(p.valor) } : { tipo: "", valor: 0 };
const ENTREGUE = ["aprovacao", "agendado", "publicado"];
export const entregueDe = cd => cd.entregue || (ENTREGUE.includes(cd.stage) ? (cd.post?.date || dayOf(cd.updated)) : "");

// Tudo o que uma pessoa fez num mês e o que a LND deve a ela
export function fichaDe(u, mes, { agenda = [], boards = {}, pagEquipe = [], clients = [], hoje }) {
  const nome = Object.fromEntries(clients.map(c => [c.id, c.name]));
  const minhas = agenda.filter(ev => ev.status !== "cancelada" && nameIn(ev.equipe, u.name));
  const doMes = minhas.filter(ev => ev.date.startsWith(mes));
  const realizadas = doMes.filter(ev => ev.status === "realizada");
  const semMarcar = doMes.filter(ev => ev.status !== "realizada" && ev.date < hoje);
  const proximas = minhas.filter(ev => ev.status !== "realizada" && ev.date >= hoje).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5);
  const cards = [];
  for (const [cid, list] of Object.entries(boards)) for (const cd of list || []) if (cd.owner && nameIn(cd.owner, u.name)) cards.push({ ...cd, cid });
  const entregues = cards.filter(cd => entregueDe(cd).startsWith(mes));
  const andamento = cards.filter(cd => !ENTREGUE.includes(cd.stage));
  const atrasadas = andamento.filter(cd => cd.due && cd.due < hoje);
  const pay = cleanPay(u.pay);
  const porCliente = {};
  const soma = (cid, v) => { const k = cid || ""; porCliente[k] = r2((porCliente[k] || 0) + v); };
  let devido = 0;
  if (pay.tipo === "diaria") { devido = realizadas.length * pay.valor; for (const ev of realizadas) soma(ev.cid, pay.valor); }
  else if (pay.tipo === "video") { devido = entregues.length * pay.valor; for (const cd of entregues) soma(cd.cid, pay.valor); }
  else if (pay.tipo === "fixo") { devido = pay.valor; soma("", pay.valor); }
  const pagamentos = pagEquipe.filter(p => p.uid === u.id && p.mes === mes).sort((a, b) => a.data.localeCompare(b.data));
  const pago = r2(pagamentos.reduce((n, p) => n + p.valor, 0));
  const ev = x => ({ id: x.id, date: x.date, time: x.time, title: x.title, cliente: x.cid ? (nome[x.cid] || "") : "interna", status: x.status });
  const cd = x => ({ id: x.id, title: x.title, stage: x.stage, due: x.due || "", cliente: nome[x.cid] || "", entregue: entregueDe(x) });
  return { id: u.id, name: u.name, role: u.role, funcao: u.info?.funcao || "", pay, devido: r2(devido), pago, falta: r2(Math.max(0, devido - pago)), porCliente,
    diarias: realizadas.map(ev), semMarcar: semMarcar.map(ev), proximas: proximas.map(ev),
    entregues: entregues.map(cd), andamento: andamento.map(cd), atrasadas: atrasadas.map(cd), pagamentos };
}

/* ---------- contrato de pagamento único em parcelas (sinal na contratação e saldo na entrega) ---------- */
// sinalPct entre 1 e 99: duas parcelas. Sem sinal: uma parcela só (pagamento único). Cada pagamento grava a parte que pagou;
// pagamento antigo sem parte preenche as parcelas na ordem. As chaves de "pagamentos" começam pelo mês (AAAA-MM ou AAAA-MM~2).
export const PARTES = { sinal: "Sinal na contratação", saldo: "Saldo na entrega", total: "Pagamento único" };
export function parcelasDe(c) {
  if (c.tipo !== "unico") return null;
  const pct = Math.min(100, Math.max(0, Number(c.sinalPct) || 0)), sinal = pct > 0 && pct < 100 ? r2(c.valor * pct / 100) : 0;
  const base = sinal ? [{ parte: "sinal", valor: sinal }, { parte: "saldo", valor: r2(c.valor - sinal) }] : [{ parte: "total", valor: r2(c.valor) }];
  const pags = Object.entries(c.pagamentos || {}).map(([chave, p]) => ({ ...p, chave })).sort((a, b) => a.chave.localeCompare(b.chave));
  let solto = r2(pags.filter(p => !base.some(b => b.parte === p.parte)).reduce((n, p) => n + (Number(p.valor) || 0), 0));
  return base.map(b => {
    const meus = pags.filter(p => p.parte === b.parte), proprio = r2(meus.reduce((n, p) => n + (Number(p.valor) || 0), 0));
    const usa = Math.min(solto, Math.max(0, b.valor - proprio)); solto = r2(solto - usa);
    const pago = r2(proprio + usa);
    return { ...b, nome: PARTES[b.parte], pago, falta: r2(Math.max(0, b.valor - pago)), pags: meus };
  });
}
export const pagsDoMes = (c, k) => Object.entries(c.pagamentos || {}).filter(([chave]) => chave.slice(0, 7) === k).map(([chave, p]) => ({ ...p, chave }));
// Definição única de contrato ativo (auditoria 02/01/2027), igual no Financeiro e na aba Contratos:
// ativo = cobrança ativa E assinada. Ativo sem assinatura é pendência (semAssinatura), não conta como ativo;
// rascunho/emitido/enviado/cancelado da aba Contratos também não. Contrato de equipe assinado não é cobrança.
export const ehTesteReg = x => x?.teste === true || x?.simulacao === true; // registro de teste/simulação nunca entra no dinheiro
export const contratoAtivoAssinado = c => c?.status === "ativo" && c?.assinado === "sim" && !ehTesteReg(c);
export function resumoContratos(contracts = []) {
  const L = (contracts || []).filter(c => !ehTesteReg(c));
  return { total: L.length, ativos: L.filter(c => c.status === "ativo").length,
    ativosAssinados: L.filter(contratoAtivoAssinado).length,
    ativosSemAssinatura: L.filter(c => c.status === "ativo" && c.assinado !== "sim").length,
    encerrados: L.filter(c => c.status !== "ativo").length };
}
// Resumo dos documentos da aba Contratos com a mesma régua: só "assinado" é contrato ativo/assinado.
export function resumoContratosDoc(docs = []) {
  const L = (docs || []).filter(d => !ehTesteReg(d)), n = st => L.filter(d => d.status === st).length;
  return { total: L.length, assinados: n("assinado"), rascunhos: n("rascunho"), emitidos: n("emitido"),
    enviados: n("enviado"), cancelados: n("cancelado"),
    assinadosCliente: L.filter(d => d.status === "assinado" && d.tipo === "cliente").length,
    assinadosEquipe: L.filter(d => d.status === "assinado" && d.tipo === "equipe").length };
}

/* ---------- avulsos aprovados ---------- */
export function avulsoFin(o) {
  const calc = ORC.calcular(o, o.valores), n = o.opcoes.length, i = Math.min(n - 1, Math.max(0, o.fin?.opcao ?? 0)), op = o.opcoes[i];
  const total = calc.opcoes[i]?.total || 0, recebidos = o.fin?.recebidos || [];
  const recebido = r2(recebidos.reduce((s, x) => s + x.valor, 0));
  const logEst = ORC.temCaptacao(op) ? calc.logistica : 0;
  const logistica = o.fin?.custoReal != null ? o.fin.custoReal : logEst;
  const mes = (o.dataGravacao || o.emissao || dayOf(o.created)).slice(0, 7);
  return { id: o.id, projeto: o.projeto, contratante: o.contratante || "", cid: o.cid || "", opcao: i, opcoes: o.opcoes.map((x, j) => ({ titulo: x.titulo, total: calc.opcoes[j]?.total || 0 })),
    total, sinal: calc.opcoes[i]?.sinal || 0, recebido, falta: r2(Math.max(0, total - recebido)), recebidos, logistica: r2(logistica), logisticaEstimada: r2(logEst), custoReal: o.fin?.custoReal ?? null, mes, dataGravacao: o.dataGravacao || "" };
}

/* ---------- resumo do mês ---------- */
export function caixa(mes, D) {
  const { hoje, clients = [], users = [], agenda = [], boards = {}, parceiros = [] } = D;
  // teste/simulação fora de todo número do Financeiro (auditoria 02/01/2027); o dado continua guardado, só não conta
  const semTeste = L => (L || []).filter(x => !ehTesteReg(x));
  const contracts = semTeste(D.contracts), orders = semTeste(D.orders), avulsos = semTeste(D.avulsos),
    despesas = semTeste(D.despesas), pagEquipe = semTeste(D.pagEquipe), parcEntregas = semTeste(D.parcEntregas);
  const cliNome = Object.fromEntries(clients.map(c => [c.id, c.name]));
  const nameOf = c => c.cliente || cliNome[c.cid] || "Cliente";
  const telOf = c => c.telefone || clients.find(x => x.id === c.cid)?.info?.telefone || "";
  const meses = []; for (let i = 5; i >= 0; i--) meses.push(addMonths(mes, -i));
  const aprov = avulsos.filter(o => o.status === "aprovado").map(avulsoFin);
  const equipe = users.filter(u => u.active !== false && (u.role === "admin" || u.role === "equipe")); // acesso "leitura" não é equipe

  // entradas e saídas de um mês qualquer (para o gráfico) e a lista detalhada do mês escolhido
  function mov(k, det) {
    const ent = [], sai = [];
    for (const o of orders) {
      if (o.status !== "pago") continue;
      const ch = o.charges?.length ? o.charges : [{ amount: o.amount, date: o.paidDate || "" }];
      ch.forEach((c, i) => { if (String(c.date || "").startsWith(k)) ent.push({ origem: "venda", ref: `venda:${o.id}:${i}`, fonte: "venda:" + o.id, data: c.date, valor: Number(c.amount) || 0, cid: "", cliente: o.buyer?.company || o.buyer?.name || "Venda online", desc: o.pkgName || "Venda online" }); });
    }
    for (const c of contracts) for (const pg of pagsDoMes(c, k)) ent.push({ origem: "contrato", ref: `contrato:${c.id}:${pg.id || pg.chave}`, chave: pg.chave, fonte: "contrato:" + c.id, mensal: c.tipo === "mensal", data: pg.data, valor: Number(pg.valor) || 0, cid: c.cid || "", cliente: nameOf(c), desc: c.servico + (pg.parte && PARTES[pg.parte] && c.tipo === "unico" ? " · " + PARTES[pg.parte].toLowerCase() : "") });
    for (const a of aprov) for (const r of a.recebidos) if (r.data.startsWith(k)) ent.push({ origem: "avulso", ref: `avulso:${a.id}:${r.id}`, fonte: "avulso:" + a.id, data: r.data, valor: r.valor, cid: a.cid, cliente: a.contratante || a.projeto, desc: a.projeto + (r.parte ? " · " + r.parte : "") });
    for (const d of despesas) { const pg = d.pagamentos?.[k]; if (pg && venceEm(d, k)) sai.push({ origem: "despesa", id: d.id, cat: d.cat, data: pg.data, valor: Number(pg.valor) || 0, cid: d.cid || "", cliente: d.cliente || cliNome[d.cid] || "", desc: d.desc }); }
    for (const p of pagEquipe) if (p.mes === k) sai.push({ origem: "equipe", id: p.id, cat: "equipe_pag", data: p.data, valor: p.valor, cid: "", cliente: "", desc: "Pagamento a " + p.nome });
    for (const x of PC.paraFinanceiro(parcEntregas, parceiros, k, clients).sai) sai.push(x); // Rede de Parceiros: custo interno por entrega
    for (const a of aprov) if (a.mes === k && a.logistica > 0) sai.push({ origem: "logistica", id: a.id, cat: "logistica", data: a.dataGravacao || "", valor: a.logistica, cid: a.cid, cliente: a.contratante || a.projeto, desc: "Transporte e alimentação · " + a.projeto + (a.custoReal == null ? " (estimado)" : "") });
    const e = r2(ent.reduce((s, x) => s + x.valor, 0)), s = r2(sai.reduce((n, x) => n + x.valor, 0));
    return det ? { ent, sai, e, s } : { e, s };
  }
  const M = mov(mes, true);

  // a receber: contratos do mês sem pagamento + avulsos aprovados com saldo
  const pend = [];
  const activeMonthly = contracts.filter(c => c.status === "ativo" && c.tipo === "mensal" && c.inicio.slice(0, 7) <= mes && (!c.fim || c.fim.slice(0, 7) >= mes));
  for (const c of activeMonthly) if (!c.pagamentos?.[mes]) { const venc = `${mes}-${String(c.dia).padStart(2, "0")}`; pend.push({ id: c.id, cliente: nameOf(c), telefone: telOf(c), servico: c.servico, valor: c.valor, venc, mesRef: mes, atrasado: venc < hoje }); }
  // pagamento único: cada parcela que falta (sinal na contratação, saldo na entrega) aparece à parte
  for (const c of contracts) { if (c.status !== "ativo" || c.tipo !== "unico" || c.inicio.slice(0, 7) > mes) continue;
    for (const p of parcelasDe(c)) { if (p.falta <= 0) continue; const venc = p.parte === "saldo" ? (c.fim || "") : c.inicio;
      pend.push({ id: c.id, pid: c.id + ":" + p.parte, parte: p.parte, cliente: nameOf(c), telefone: telOf(c), servico: c.servico + (p.parte !== "total" ? " · " + p.nome.toLowerCase() : ""), valor: p.falta, venc, atrasado: !!venc && venc < hoje }); } }
  const avReceber = aprov.filter(a => a.falta > 0);
  // Vencidos = fonte única do atraso (card "Em atraso" do Financeiro e divergência das Automações leem daqui):
  // mensalidade não paga dos últimos 3 meses até o mês aberto + parcela única vencida. Sem isto, o vencido do mês
  // anterior sumia do Financeiro do mês atual e a automação citava vencido que a tela não mostrava.
  const vencidos = [], vistos = new Set();
  const empurraVencido = x => { const k = (x.pid || x.id) + ":" + x.venc; if (!vistos.has(k)) { vistos.add(k); vencidos.push(x); } };
  for (const c of contracts) {
    if (c.status !== "ativo" || c.tipo !== "mensal") continue;
    for (let i = 2; i >= 0; i--) { const k = addMonths(mes, -i);
      if (c.inicio.slice(0, 7) > k || (c.fim && c.fim.slice(0, 7) < k) || c.pagamentos?.[k]) continue;
      const venc = `${k}-${String(c.dia).padStart(2, "0")}`;
      if (venc < hoje) empurraVencido({ id: c.id, cliente: nameOf(c), telefone: telOf(c), servico: c.servico, valor: c.valor, venc, mesRef: k, atrasado: true }); }
  }
  for (const x of pend) if (x.venc && x.venc < hoje) empurraVencido({ ...x, atrasado: true });
  vencidos.sort((a, b) => a.venc.localeCompare(b.venc));
  const chavePend = x => (x.pid || x.id) + ":" + x.venc;
  const vencidosForaDoMes = vencidos.filter(x => !pend.some(y => chavePend(y) === chavePend(x)));

  // a pagar: despesas do mês sem pagamento + o que falta pagar à equipe
  const despMes = despesas.filter(d => venceEm(d, mes)).map(d => ({ ...d, venc: vencDia(d, mes), pagoMes: !!d.pagamentos?.[mes], valorMes: d.pagamentos?.[mes]?.valor ?? d.valor }));
  const fichas = equipe.map(u => fichaDe(u, mes, { agenda, boards, pagEquipe, clients, hoje }));
  const aPagarDesp = despMes.filter(d => !d.pagoMes).map(d => ({ id: d.id, desc: d.desc, cat: d.cat, valor: d.valor, venc: d.venc, atrasado: d.venc < hoje }));
  const aPagarEq = fichas.filter(f => f.falta > 0).map(f => ({ id: f.id, nome: f.name, valor: f.falta, devido: f.devido, pago: f.pago, pay: f.pay }));
  const aPagarParc = PC.paraFinanceiro(parcEntregas, parceiros, mes, clients).aPagar;

  // saídas por categoria
  const porCat = {};
  for (const x of M.sai) porCat[x.cat] = r2((porCat[x.cat] || 0) + x.valor);
  const cats = Object.entries(porCat).map(([k, v]) => ({ cat: k, nome: CATS[k] || CAT_AUTO[k] || k, valor: v })).sort((a, b) => b.valor - a.valor);

  // lucro por cliente: o que o cliente pagou menos o que ele custou (despesas ligadas a ele, transporte e alimentação dos avulsos e o cachê da equipe nos trabalhos dele)
  const pc = {};
  const keyOf = (cid, nome) => cid ? cid : "n:" + semAcento(nome || "outros");
  const slot = (cid, nome) => { const k = keyOf(cid, nome); return pc[k] || (pc[k] = { key: k, cid: cid || "", cliente: cliNome[cid] || nome || "Sem cliente", receita: 0, custo: 0 }); };
  for (const x of M.ent) slot(x.cid, x.cliente).receita += x.valor;
  for (const x of M.sai) if (x.origem !== "equipe" && (x.cid || x.cliente)) slot(x.cid, x.cliente).custo += x.valor;
  let equipeSemCliente = 0;
  for (const f of fichas) for (const [cid, v] of Object.entries(f.porCliente)) { if (cid) slot(cid, "").custo += v; else equipeSemCliente += v; }
  const porCliente = Object.values(pc).map(x => ({ ...x, receita: r2(x.receita), custo: r2(x.custo), lucro: r2(x.receita - x.custo), semCusto: x.custo <= 0 && x.receita > 0 })).sort((a, b) => b.receita - a.receita || a.cliente.localeCompare(b.cliente));

  const aReceber = r2(pend.reduce((n, x) => n + x.valor, 0) + avReceber.reduce((n, x) => n + x.falta, 0) + vencidosForaDoMes.reduce((n, x) => n + x.valor, 0));
  const contasMesL = despMes.filter(d => d.tipo === "mensal");
  const contasMes = r2(contasMesL.reduce((n, d) => n + (Number(d.valorMes) || 0), 0));
  const contasPagas = r2(contasMesL.filter(d => d.pagoMes).reduce((n, d) => n + (Number(d.valorMes) || 0), 0));
  const fixos = fichas.filter(f => f.pay?.tipo === "fixo");
  const cachesFixos = r2(fixos.reduce((n, f) => n + f.devido, 0));
  const cachesPagos = r2(fixos.reduce((n, f) => n + Math.min(f.pago, f.devido), 0));
  const custoFixo = r2(contasMes + cachesFixos), custoFixoPago = r2(contasPagas + cachesPagos);
  const porCatContas = {};
  for (const d of contasMesL) porCatContas[d.cat || "outros"] = r2((porCatContas[d.cat || "outros"] || 0) + (Number(d.valorMes) || 0));
  const contasPorCat = Object.entries(porCatContas).map(([k, v]) => ({ cat: k, nome: CATS[k] || k, valor: v })).sort((a, b) => b.valor - a.valor);
  const aPagar = r2(aPagarDesp.reduce((n, x) => n + x.valor, 0) + aPagarEq.reduce((n, x) => n + x.valor, 0) + aPagarParc.reduce((n, x) => n + x.valor, 0));
  const subs = orders.filter(o => o.mode === "assinatura" && o.subStatus === "authorized");
  const in30 = (() => { const d = new Date(hoje + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 30); return d.toISOString().slice(0, 10); })();
  return {
    mes, hoje, atual: hoje.slice(0, 7) === mes,
    entrou: M.e, saiu: M.s, custoFixo, contasMes, contasPorCat, cachesFixos, custoFixoPago, sobrou: r2(M.e - M.s), aReceber, aPagar, previsto: r2(M.e + aReceber - M.s - aPagar),
    entradas: M.ent.sort((a, b) => String(b.data).localeCompare(String(a.data))), saidas: M.sai.sort((a, b) => String(b.data).localeCompare(String(a.data))), cats,
    historico: meses.map(k => { const x = k === mes ? M : mov(k); return { mes: k, entrou: x.e, saiu: x.s, valor: x.e }; }),
    porCliente, equipeSemCliente: r2(equipeSemCliente),
    despesas: despMes.sort((a, b) => a.venc.localeCompare(b.venc)), todasDespesas: despesas.length,
    aPagarDesp, aPagarEq, aPagarParc, avulsos: aprov.sort((a, b) => (b.falta > 0) - (a.falta > 0) || b.mes.localeCompare(a.mes)).slice(0, 40), avReceber: avReceber.length,
    // campos que a tela já usava
    mrr: activeMonthly.reduce((n, c) => n + c.valor, 0) + subs.reduce((n, o) => n + Number(o.amount || 0), 0),
    recebidoMes: M.e, atrasado: r2(vencidos.reduce((n, x) => n + x.valor, 0)), vencidos, vencidosN: vencidos.length,
    aPagarParcTotal: r2(aPagarParc.reduce((n, x) => n + x.valor, 0)),
    clientesPagaram: new Set(M.ent.filter(x => x.cid && x.valor > 0).map(x => x.cid)).size,
    pagaramSemCadastro: porCliente.filter(x => x.receita > 0 && !x.cid).length,
    pendentes: pend.sort((a, b) => (a.venc || "9").localeCompare(b.venc || "9")),
    vencendo: contracts.filter(c => c.status === "ativo" && c.fim && c.fim >= hoje && c.fim <= in30).map(c => ({ id: c.id, cliente: nameOf(c), servico: c.servico, fim: c.fim })),
    assinaturas: subs.length, contratosResumo: resumoContratos(contracts),
    contratosAtivos: resumoContratos(contracts).ativosAssinados, // mesma definição da aba Contratos: ativo e assinado
    semAssinatura: resumoContratos(contracts).ativosSemAssinatura,
    contracts: contracts.map(c => ({ ...c, nome: nameOf(c), pagoMes: !!c.pagamentos?.[mes], parcelas: parcelasDe(c) })).sort((a, b) => (a.status === b.status ? a.nome.localeCompare(b.nome) : a.status === "ativo" ? -1 : 1)),
  };
}
