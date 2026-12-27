// REC, o assistente da LND (Bloco 5, 25/12). Só administrador.
// Regras do Léo: chama de Léo, direto e rápido, nunca inventa número, preço, prazo ou resultado.
// Sem dado, diz que não tem e onde buscar. Ação só depois da confirmação na tela.

export const ACOES = {
  aprovar_prospecto: "Aprovar prospecto",
  rejeitar_prospecto: "Rejeitar prospecto",
  aprovar_post: "Aprovar post",
  pausar_campanha: "Pausar campanha",
  retomar_campanha: "Retomar campanha",
  diaria_feita: "Marcar diária como feita",
};
const n = (x, um, varios) => `${x} ${x === 1 ? um : varios}`;
const brl = v => "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dia = d => d ? d.split("-").reverse().slice(0, 2).join("/") : "";
export const comercial = (date, time, dow) => dow >= 1 && dow <= 5 && time >= "09:00" && time < "18:00";

// Resumo do dia em até 5 linhas (fonte em cada uma)
export function resumo(D) {
  const L = [];
  const f = D.fila;
  L.push(f.hoje.total ? `Fila: ${n(f.hoje.total, "publicação", "publicações")} hoje (${f.hoje.saiu} já ${f.hoje.saiu === 1 ? "saiu" : "saíram"})${f.proxima ? `, a próxima ${f.proxima.date === D.agora.date ? "às " + f.proxima.time : "em " + dia(f.proxima.date) + " às " + f.proxima.time} (${f.proxima.cliente})` : ""}. Fonte: Calendário.`
    : `Fila: nada agendado para hoje${f.proxima ? `; a próxima é ${dia(f.proxima.date)} às ${f.proxima.time} (${f.proxima.cliente})` : ""}. Fonte: Calendário.`);
  L.push(`Leads: ${n(D.leads.novos.length, "contato novo", "contatos novos")} do site e ${n(D.leads.direct, "conversa", "conversas")} do Direct pedindo a equipe (24 h). Fonte: Vendas e Caixa de entrada.`);
  L.push(`Prospecção: ${D.prosp.paraAprovar} para aprovar, ${D.prosp.enviadosHoje} ${D.prosp.enviadosHoje === 1 ? "enviado" : "enviados"} hoje, ${n(D.prosp.respostas, "resposta", "respostas")} esperando. Fonte: Prospecção.`);
  if (D.ads) L.push(D.ads.gasto != null ? `Anúncios da LND: ${brl(D.ads.gasto)} nos últimos 30 dias, ${n(D.ads.resultados, "resultado", "resultados")}. Fonte: Tráfego.` : `Anúncios: ${D.ads.erro ? "não consegui ler agora (" + D.ads.erro + ")" : "sem campanha com gasto nos últimos 30 dias"}. Fonte: Tráfego.`);
  const g = D.agenda[0];
  L.push(g ? `Agenda: próxima gravação ${g.date === D.agora.date ? "hoje" : dia(g.date)} às ${g.time}, ${g.title}${g.cliente ? " (" + g.cliente + ")" : ""}. Fonte: Agenda.` : "Agenda: nenhuma gravação nos próximos 14 dias. Fonte: Agenda.");
  return L.slice(0, 5);
}

// Alertas: fila vazia, post falhou, conexão vencendo, anúncio sem saldo/parado, lead quente esperando há mais de 1 h no horário comercial
export function alertas(D) {
  const A = [];
  for (const c of D.clientes) {
    if (c.filaVazia) A.push({ tipo: "fila_vazia", nivel: 1, view: "cal", cid: c.id, texto: `${c.nome}: fila vazia nos próximos 3 dias.` });
    for (const p of c.falhas) A.push({ tipo: "post_falhou", nivel: 1, view: "hist", cid: c.id, texto: `${c.nome}: post ${p.legenda ? `"${p.legenda}" ` : ""}de ${dia(p.data)} às ${p.hora} ${p.status === "falhou" ? "falhou" : "saiu com falha em parte das redes"}.` });
    for (const p of c.atrasadas) A.push({ tipo: "post_atrasado", nivel: 1, view: "cal", cid: c.id, texto: `${c.nome}: post ${p.legenda ? `"${p.legenda}" ` : ""}de ${dia(p.data)} às ${p.hora} passou do horário${p.redes.length ? " (" + p.redes.join(", ") + " pendente)" : ""}.` });
  }
  for (const t of D.tokens) A.push({ tipo: "token_vencendo", nivel: t.reconectar ? 1 : 2, view: "acc", cid: t.cid, texto: `${t.cliente}: ${t.rede} ${t.reconectar ? "pede para conectar de novo" : "vence em até 7 dias"}.` });
  for (const x of D.anuncios) A.push({ tipo: "saldo_anuncio", nivel: 1, view: "ads", cid: x.cid, texto: x.texto });
  const parados = D.leads.novos.filter(l => l.esperaMin >= 60);
  if (parados.length && D.agora.comercial) A.push({ tipo: "lead_esperando", nivel: 1, view: "sales", texto: `${n(parados.length, "lead quente esperando", "leads quentes esperando")} há mais de 1 hora: ${parados.slice(0, 3).map(l => l.nome).join(", ")}.` });
  return A.sort((a, b) => a.nivel - b.nivel);
}

// Sem IA (ou com a IA fora): responde com os números pela palavra da pergunta
export function semIa(msg, D, R) {
  const t = String(msg || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const has = (...w) => w.some(x => t.includes(x));
  const L = [];
  if (has("fila", "post", "public", "agend", "hoje", "amanha")) {
    L.push(R[0]);
    if (D.fila.amanha != null) L.push(`Amanhã: ${n(D.fila.amanha, "publicação", "publicações")} na fila. Fonte: Calendário.`);
    const fal = D.clientes.flatMap(c => c.falhas.map(p => `${c.nome} ${dia(p.data)} ${p.hora}`));
    L.push(fal.length ? `Falhas (7 dias): ${fal.join("; ")}. Fonte: Histórico.` : "Nenhuma falha nos últimos 7 dias. Fonte: Histórico.");
  }
  if (has("lead", "direct", "comentario", "contato", "cliente novo")) L.push(R[1]);
  if (has("prospec", "loja", "aprovar")) L.push(R[2]);
  if (has("trafego", "anuncio", "campanha", "gasto", "saldo")) L.push(R.find(x => x.startsWith("Anúncios")) || "Anúncios: não tenho os números agora. Veja em Tráfego.");
  if (has("financ", "receb", "receber", "dinheiro", "caixa", "faturamento")) L.push(D.fin ? `Financeiro de ${D.fin.mes}: recebido ${brl(D.fin.recebido)}, a receber ${brl(D.fin.aReceber)}${D.fin.atrasado ? `, atrasado ${brl(D.fin.atrasado)}` : ""}. Fonte: Financeiro.` : "Financeiro: não consegui ler agora. Veja em Financeiro.");
  if (has("agenda", "gravac", "diaria", "captac")) L.push(D.agenda.length ? `Gravações: ${D.agenda.slice(0, 4).map(g => `${dia(g.date)} ${g.time} ${g.title}${g.cliente ? " (" + g.cliente + ")" : ""}`).join("; ")}. Fonte: Agenda.` : "Nenhuma gravação nos próximos 14 dias. Fonte: Agenda.");
  if (has("conta", "token", "conex", "rede")) L.push(D.tokens.length ? `Conexões que pedem atenção: ${D.tokens.map(x => `${x.cliente} ${x.rede}${x.reconectar ? " (reconectar)" : " (vence em 7 dias)"}`).join("; ")}. Fonte: Contas.` : "Todas as contas conectadas estão com acesso bom. Fonte: Contas.");
  return L.length ? L.join("\n") : "Léo, sem a IA agora eu só respondo com os números: pergunte sobre fila, leads, prospecção, anúncios, financeiro, agenda ou contas.";
}

export function prompt(D, R, A, hist, msg) {
  return `Você é o REC, o assistente da LND Produções (produtora de vídeo do Rio de Janeiro). Fala com o Leonardo, dono da LND: chame de Léo.
Jeito: calmo, elegante e preciso, com humor seco na medida certa e respeito de mordomo digital. Frases curtas e diretas, em português do Brasil. Nada de robô caricato nem de locutor de rádio. No máximo 4 frases curtas ou uma lista curta.
Regras que não quebram:
- Use SÓ os dados do JSON abaixo. Nunca invente número, preço, prazo, nome ou resultado. Se o dado não estiver aqui, diga que não tem e em qual aba do sistema buscar.
- Toda resposta com número diz a fonte (a aba do sistema) no fim, como "Fonte: Calendário".
- Nunca prometa resultado. Para serviços da LND, nunca use a palavra "produto".
- Você não executa nada sozinho. Se o Léo pedir uma ação da lista, proponha a ação e diga que ela espera a confirmação dele na tela.
Ações possíveis: ${Object.entries(ACOES).map(([k, v]) => `${k} (${v})`).join(", ")}.
Para aprovar_prospecto e rejeitar_prospecto use "ids" com os ids de "prospeccao.paraAprovarLista". Para aprovar_post use "cid" e "pid" de "postsParaAprovar". Para pausar_campanha e retomar_campanha use "cid" e "campanha" (o id) de "campanhas". Para diaria_feita use "id" de "agendaSemMarcar".
Responda APENAS com JSON válido: {"texto":"...","acao":null} ou {"texto":"...","acao":{"tipo":"...", ...campos}}.

Resumo do dia já calculado:
${R.join("\n")}
Alertas: ${A.length ? A.map(a => a.texto).join(" | ") : "nenhum"}

Dados (JSON):
${JSON.stringify(D.paraIa)}

Conversa até aqui:
${hist.map(h => (h.de === "leo" ? "Léo: " : "REC: ") + String(h.texto).slice(0, 600)).join("\n") || "(começo)"}
Léo: ${String(msg).slice(0, 800)}`;
}

// A ação que a IA propôs só vale se apontar para algo que existe nos dados de agora
export function validaAcao(a, D) {
  if (!a || typeof a !== "object" || !ACOES[a.tipo]) return null;
  const P = D.paraIa;
  if (a.tipo === "aprovar_prospecto" || a.tipo === "rejeitar_prospecto") {
    const ok = new Set(P.prospeccao.paraAprovarLista.map(x => x.id));
    const ids = [].concat(a.ids || a.id || []).map(String).filter(id => ok.has(id)).slice(0, 25);
    if (!ids.length) return null;
    return { tipo: a.tipo, ids, rotulo: `${ACOES[a.tipo]}: ${ids.map(id => P.prospeccao.paraAprovarLista.find(x => x.id === id).nome).join(", ")}` };
  }
  if (a.tipo === "aprovar_post") {
    const p = P.postsParaAprovar.find(x => x.cid === a.cid && x.pid === a.pid); if (!p) return null;
    return { tipo: a.tipo, cid: p.cid, pid: p.pid, rotulo: `${ACOES[a.tipo]}: ${p.cliente}, ${dia(p.data)} às ${p.hora}` };
  }
  if (a.tipo === "pausar_campanha" || a.tipo === "retomar_campanha") {
    const c = P.campanhas.find(x => x.cid === a.cid && x.id === String(a.campanha || a.id || "")); if (!c) return null;
    if (a.tipo === "pausar_campanha" ? c.status !== "active" : c.status !== "paused") return null;
    return { tipo: a.tipo, cid: c.cid, campanha: c.id, rotulo: `${ACOES[a.tipo]}: ${c.nome} (${c.cliente})` };
  }
  if (a.tipo === "diaria_feita") {
    const g = P.agendaSemMarcar.find(x => x.id === a.id); if (!g) return null;
    return { tipo: a.tipo, id: g.id, rotulo: `${ACOES[a.tipo]}: ${g.title} de ${dia(g.date)}` };
  }
  return null;
}
export function leJson(t) { try { const s = String(t || ""); return JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); } catch { return null; } }
