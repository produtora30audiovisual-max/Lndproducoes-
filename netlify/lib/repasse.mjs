// Repasse ao parceiro pelo sistema (pedido do Léo, 27/12/2026): "o cliente paga a LND, o sistema segura o valor do parceiro e libera
// depois da entrega aprovada". O parceiro cadastra a própria chave Pix no painel dele (com confirmação); só ele e o admin veem a chave,
// e nos comprovantes ela sai mascarada. O valor do chamado aceito fica segurado; a entrega aprovada no checklist libera o repasse;
// pedido de ajuste segura; chamado recusado, sem resposta ou cancelado não gera repasse (o valor segue o novo parceiro).
// O envio do Pix é DESLIGADO até o admin ligar. Provedores: "simulado" (só em prévia/teste, com REPASSE_SIMULADO=1, nada sai de
// verdade) e "mercadopago" (API Payouts do Mercado Pago, que a LND já usa para receber; só funciona depois que o Mercado Pago liberar
// a API e a assinatura das requisições na conta da LND). Funções puras, menos o envio, que recebe o fetch.

const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
const soDig = s => String(s || "").replace(/\D/g, "");

/* ---------- chave Pix ---------- */
export const PIX_TIPOS = { cpf: "CPF", cnpj: "CNPJ", email: "E-mail", telefone: "Celular", aleatoria: "Chave aleatória" };
const cpfOk = d => { if (!/^\d{11}$/.test(d) || /^(\d)\1+$/.test(d)) return false; const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = s * 10 % 11; return r === 10 ? 0 : r; }; return dv(9) === +d[9] && dv(10) === +d[10]; };
const cnpjOk = d => { if (!/^\d{14}$/.test(d) || /^(\d)\1+$/.test(d)) return false; const dv = n => { const w = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; let s = 0; for (let i = 0; i < n; i++) s += +d[i] * w[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; }; return dv(12) === +d[12] && dv(13) === +d[13]; };
// devolve a chave no formato que o Pix usa (CPF/CNPJ só números, celular +55DDDNÚMERO, e-mail minúsculo, aleatória em minúsculas)
export function normPix(tipo, chave) {
  const c = String(chave || "").trim();
  if (tipo === "cpf") { const d = soDig(c); if (!cpfOk(d)) throw new Error("Confira o CPF da chave Pix."); return d; }
  if (tipo === "cnpj") { const d = soDig(c); if (!cnpjOk(d)) throw new Error("Confira o CNPJ da chave Pix."); return d; }
  if (tipo === "email") { const e = c.toLowerCase(); if (e.length > 77 || !/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]{2,}$/.test(e)) throw new Error("Confira o e-mail da chave Pix."); return e; }
  if (tipo === "telefone") { let d = soDig(c); if (d.length === 10 || d.length === 11) d = "55" + d; if (!/^55\d{10,11}$/.test(d)) throw new Error("Confira o celular da chave Pix, com DDD."); return "+" + d; }
  if (tipo === "aleatoria") { const a = c.toLowerCase(); if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(a)) throw new Error("Confira a chave aleatória: ela tem 32 letras e números, separados por traços."); return a; }
  throw new Error("Escolha o tipo da chave Pix.");
}
// cadastro pelo próprio parceiro: digita duas vezes e confirma que a chave está no nome dele
export function cleanPix(b = {}) {
  if (!Object.hasOwn(PIX_TIPOS, b.tipo)) throw new Error("Escolha o tipo da chave Pix.");
  const chave = normPix(b.tipo, b.chave);
  if (normPix(b.tipo, b.confirma) !== chave) throw new Error("As duas chaves não são iguais. Digite de novo.");
  if (b.titular !== true) throw new Error("Confirme que a chave Pix está no seu nome.");
  return { tipo: b.tipo, chave };
}
// chave mascarada (comprovante, telas): nunca a chave inteira fora do painel do próprio parceiro e da tela do admin
export function mascara(pix) {
  if (!pix?.chave) return "";
  const c = pix.chave, t = pix.tipo;
  if (t === "cpf") return `***.${c.slice(3, 6)}.${c.slice(6, 9)}-**`;
  if (t === "cnpj") return `**.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-**`;
  if (t === "email") { const [u, d] = c.split("@"); return `${u.slice(0, 2)}***@${d}`; }
  if (t === "telefone") return `+55 ** *****-${c.slice(-4)}`;
  return `${c.slice(0, 4)}…${c.slice(-4)}`;
}
export const pixDoParceiro = p => p?.pix?.chave ? { tipo: p.pix.tipo, tipoNome: PIX_TIPOS[p.pix.tipo], masc: mascara(p.pix), em: p.pix.em || null } : null;

/* ---------- situação do repasse de cada chamado ---------- */
export const REP_STATUS = { aguardando_entrega: "Aguardando entrega", aguardando_aprovacao: "Aguardando aprovação", liberado: "Liberado", enviando: "Enviando o Pix", pago: "Pago", falhou: "Falhou", sem_repasse: "Sem repasse" };
export function repStatus(e) {
  if (["oferta", "recusada", "expirada", "cancelada"].includes(e.status) || e.tipo === "teste") return "sem_repasse"; // entrega teste: sem valor, sem repasse (Léo, 28/12/2026)
  if (e.status === "atribuida") return "aguardando_entrega";
  if (e.status === "entregue" || e.status === "ajuste") return "aguardando_aprovacao";
  if (e.status !== "aprovada") return "sem_repasse";
  if (e.pagamento?.situacao === "pago") return "pago";
  if (e.repasse?.status === "enviando") return "enviando";
  if (e.repasse?.status === "falhou") return "falhou";
  return "liberado";
}
// o que o parceiro vê do repasse no painel dele: valor, situação e, depois de pago, a data e a chave mascarada
export function paraParceiroRepasse(e, p) {
  const st = repStatus(e);
  if (st === "sem_repasse") return null;
  return { status: st, statusNome: st === "falhou" ? "Houve um problema no Pix. A LND já foi avisada e vai resolver." : REP_STATUS[st], valor: e.valor,
    ...(st === "pago" ? { pagoEm: e.pagamento?.data || "", chave: e.repasse?.comprovante?.chave || mascara(p?.pix), comprovante: e.repasse?.comprovante?.id || "" } : {}) };
}
// resumo do admin: total segurado (aceito, sem aprovação), liberado a repassar, pagos na semana, falhas e margem realizada
export function resumoRepasses(entregas, agora = Date.now()) {
  const sem = 7 * 864e5, L = entregas.map(e => ({ e, st: repStatus(e) }));
  const soma = f => r2(L.filter(f).reduce((n, x) => n + (Number(x.e.valor) || 0), 0)), conta = f => L.filter(f).length;
  const pagoSemana = x => x.st === "pago" && (x.e.pagamento?.at || 0) >= agora - sem;
  const real = L.filter(x => x.st === "pago" && x.e.conta).map(x => x.e.conta), cli = r2(real.reduce((n, c) => n + c.cliente, 0)), lnd = r2(real.reduce((n, c) => n + c.lnd, 0));
  return { segurado: soma(x => ["aguardando_entrega", "aguardando_aprovacao"].includes(x.st)), seguradoN: conta(x => ["aguardando_entrega", "aguardando_aprovacao"].includes(x.st)),
    liberado: soma(x => ["liberado", "enviando", "falhou"].includes(x.st)), liberadoN: conta(x => ["liberado", "enviando", "falhou"].includes(x.st)),
    semana: soma(pagoSemana), semanaN: conta(pagoSemana), falhas: conta(x => x.st === "falhou"),
    margemRealizada: cli > 0 ? Math.round(lnd / cli * 1000) / 10 : null };
}

/* ---------- configuração (só admin) ---------- */
export const PROVEDORES = { simulado: "Simulado (só prévia, nada sai de verdade)", mercadopago: "Mercado Pago (API Payouts)" };
export const FREQUENCIAS = { liberacao: "Na hora em que a entrega é aprovada", diario: "Uma vez por dia (lote às 10h)", semanal: "Uma vez por semana (lote às 10h)" };
export const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
export const CFG_PADRAO = { ligado: false, provedor: "mercadopago", frequencia: "diario", dia: 5 };
export function cleanCfg(b = {}, old = {}) {
  const o = { ...CFG_PADRAO, ...old };
  if (b.provedor !== undefined) { if (!Object.hasOwn(PROVEDORES, b.provedor)) throw new Error("Escolha o provedor."); o.provedor = b.provedor; }
  if (b.frequencia !== undefined) { if (!Object.hasOwn(FREQUENCIAS, b.frequencia)) throw new Error("Escolha a frequência."); o.frequencia = b.frequencia; }
  if (b.dia !== undefined) { const d = Math.round(Number(b.dia)); if (!(d >= 0 && d <= 6)) throw new Error("Escolha o dia da semana."); o.dia = d; }
  if (b.ligado !== undefined) o.ligado = b.ligado === true;
  return o;
}
// o provedor está pronto? (o ligar no admin só vale com o provedor pronto; sem isso, o envio continua desligado)
export function provedorPronto(provedor, env = {}) {
  if (provedor === "simulado") return env.REPASSE_SIMULADO === "1" ? { ok: true } : { ok: false, motivo: "O modo simulado só existe na prévia. No ar, use o Mercado Pago." };
  if (provedor === "mercadopago") {
    if (!env.MP_ACCESS_TOKEN) return { ok: false, motivo: "Falta a credencial do Mercado Pago no servidor." };
    if (env.MP_PAYOUTS_LIBERADO !== "1") return { ok: false, motivo: "O Mercado Pago ainda não liberou a API de Payouts (Pix de saída) na conta da LND. Depois da liberação, a equipe técnica configura a assinatura das requisições e o envio pode ser ligado." };
    return { ok: true };
  }
  return { ok: false, motivo: "Provedor desconhecido." };
}
// hora de mandar o lote? (cron de 15 em 15 minutos; data e hora de São Paulo)
export function horaDoLote(cfg, { data, hora, diaSemana }) {
  if (!cfg.ligado || cfg.frequencia === "liberacao") return cfg.ligado && cfg.frequencia === "liberacao";
  if (hora < "10:00") return false;
  if (cfg.frequencia === "diario") return cfg.ultimoLote !== data;
  return diaSemana === cfg.dia && cfg.ultimoLote !== data;
}

/* ---------- envio (provedor) ---------- */
// referência única por tentativa (o provedor recusa a mesma referência duas vezes: ninguém recebe em dobro)
export const refDe = (e, n) => `lnd-${e.id}-${n}`.replace(/[^\w-]/g, "").slice(0, 50);
const MP_TIPO = { cpf: "CPF", cnpj: "CNPJ", email: "EMAIL", telefone: "PHONE", aleatoria: "PIX_CODE" };
// corpo do lote na API Payouts do Mercado Pago (POST /v1/payouts), um Pix por chamado liberado
export function corpoMercadoPago(itens, { ref, notificacao = "" }) {
  return { external_reference: ref, description: "Repasse LND Producoes", ...(notificacao ? { config: { notification_url: notificacao } } : {}),
    transactions: itens.map(x => ({ type: "pix", description: ("Repasse " + x.titulo).replace(/[^\w\s-]/g, "").slice(0, 60), external_reference: x.ref, pix: { type: MP_TIPO[x.pix.tipo], chave: x.pix.chave }, amount: { currency: "BRL", value: r2(x.valor) } })) };
}
// estado de cada transação do provedor -> o nosso
export const doMercadoPago = s => s === "success" ? "pago" : ["error", "canceled", "rejected"].includes(s) ? "falhou" : "enviando";
// simulado: nada sai de verdade. Para testar a falha na prévia, a chave de e-mail terminada em @falha.teste falha.
export function simular(itens) { return itens.map(x => ({ ref: x.ref, status: x.pix.tipo === "email" && /@falha\.teste$/.test(x.pix.chave) ? "falhou" : "pago", id: "SIM-" + x.ref.slice(-10), motivo: "Chave recusada (teste de falha da prévia)" })); }
// manda o lote ao Mercado Pago (só quando provedorPronto). Resposta 202: aceito para processar; o resultado vem depois.
export async function enviarMercadoPago(itens, { token, ref, idem, notificacao, fetchFn = fetch }) {
  const r = await fetchFn("https://api.mercadopago.com/v1/payouts", { method: "POST", headers: { authorization: "Bearer " + token, "content-type": "application/json", "x-idempotency-key": idem }, body: JSON.stringify(corpoMercadoPago(itens, { ref, notificacao })) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Mercado Pago recusou o lote (${r.status}): ${String(j.message || j.error || "sem detalhe").slice(0, 160)}`);
  const T = Array.isArray(j.transactions) ? j.transactions : [];
  return { lote: String(j.id || ""), itens: itens.map(x => { const t = T.find(y => y.external_reference === x.ref) || {}; return { ref: x.ref, id: String(t.id || ""), status: doMercadoPago(t.status), motivo: t.status_detail || "" }; }) };
}
export async function consultarMercadoPago(lote, { token, fetchFn = fetch }) {
  const r = await fetchFn(`https://api.mercadopago.com/v1/payouts/${encodeURIComponent(lote)}/transactions?limit=100`, { headers: { authorization: "Bearer " + token } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Mercado Pago não respondeu a consulta (${r.status}).`);
  const T = Array.isArray(j.results) ? j.results : Array.isArray(j.transactions) ? j.transactions : [];
  return T.map(t => ({ ref: t.external_reference, id: String(t.id || ""), status: doMercadoPago(t.status), motivo: t.status_detail || "" }));
}
// comprovante do repasse: chamado, parceiro, valor, data, chave de destino mascarada, provedor e o número da transação
export function comprovante(e, p, { id, provedor, data, agora = Date.now(), modo = "auto", por = "" }) {
  return { id: id || "", chamado: e.titulo, chamadoId: e.id, parceiro: p?.nome || "", valor: e.valor, data, at: agora, chave: mascara(p?.pix) || "", tipoChave: PIX_TIPOS[p?.pix?.tipo] || "", provedor: modo === "manual" ? "Pago por fora (marcado no sistema)" : PROVEDORES[provedor] || provedor, modo, ...(por ? { por } : {}) };
}
