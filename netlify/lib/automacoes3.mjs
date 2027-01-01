// 3 automações aprovadas pelo Léo (31/12/2026), TUDO passando pelo ok dele antes de enviar/responder/postar:
// 1) recuperação de proposta não paga (D+1 WhatsApp pronto, D+3 e-mail, D+6 último aviso) — cada toque vira
//    item na fila "Para você aprovar"; nada sai sozinho, sem desconto automático, para ao pagar/assinar/pausar.
// 2) preço sincronizado com a Gabi: tabela vigente (pacotes + avulsos) é a fonte única; mudança de preço gera
//    diff + texto de atualização pronto para os agentes externos (Meta Business Agent e Direct Instagram).
// 3) pós-entrega: pedido de avaliação, resposta a avaliação e post de prova social só saem com o ok do Léo.
// Funções puras, sem rede e sem banco: quem chama é o api.mjs.

export const brl3 = v => "R$ " + (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: Number(v) % 1 ? 2 : 0, maximumFractionDigits: 2 });
const primeiro = n => String(n || "").trim().split(/\s+/)[0] || "tudo bem";

// ---------- 1) Recuperação de proposta ----------
// Toques: 1 = D+1 WhatsApp (texto pronto, envio assistido), 2 = D+3 e-mail, 3 = D+6 último aviso (e-mail).
export const TOQUES = [
  { n: 1, dia: 1, canal: "whatsapp", rotulo: "D+1 · WhatsApp da Gabi" },
  { n: 2, dia: 3, canal: "email", rotulo: "D+3 · e-mail" },
  { n: 3, dia: 6, canal: "email", rotulo: "D+6 · último aviso" },
];
// Qual toque está devido agora. r: proposta (statusAtual já conferido fora), feitos: toques já aprovados/enviados.
export function toqueDevido(r, agora = Date.now()) {
  if (!r || r.recPausada) return null;
  if (r.pixConf?.status === "conferencia") return null; // pagamento em conferência: ninguém cobra
  const feitos = new Set(r.recToques || []);
  const idadeDias = (agora - (r.criado || agora)) / 864e5;
  for (const t of TOQUES) {
    if (feitos.has(t.n)) continue;
    if (idadeDias < t.dia) return null; // ainda não chegou a hora deste toque
    if (r.validoAte && r.validoAte - agora < 6 * 36e5) return null; // vencendo em menos de 6h: não cobra mais
    return t;
  }
  return null;
}
export function textoRecuperacao(r, toque, { link = "", validade = "" } = {}) {
  const nome = primeiro(r.cliente?.nome), servico = r.item?.base || r.item?.nome || "gravação";
  if (toque.n === 1) return { canal: "whatsapp", texto: `Oi, ${nome}! Aqui é a Gabi, da LND Produções. Vi que tua proposta de ${servico} chegou no e-mail. Ficou alguma dúvida sobre o que está incluído ou sobre a data? Me fala aqui que eu te ajudo. 🎬` };
  if (toque.n === 2) return { canal: "email", assunto: `Tua proposta da LND vale até ${validade}`,
    texto: `${nome}, tua proposta de ${servico} está reservada no valor de ${brl3(r.total)} até ${validade}. No link dá pra ver tudo que está incluído, assinar e pagar: ${link}. Se a data não servir mais, responde este e-mail que a equipe ajusta contigo. — Gabi, LND Produções` };
  return { canal: "email", assunto: `Tua proposta da LND vence amanhã · ${servico}`,
    texto: `Oi, ${nome}! Só passando pra avisar: tua proposta de ${servico} vence amanhã, ${validade}. Depois disso o valor pode mudar. Link pra fechar: ${link}. Quer que eu segure outra data pra ti? — Gabi, LND Produções` };
}
// Funil da recuperação a partir das propostas e dos toques registrados.
export function funilRecuperacao(regs, agora = Date.now()) {
  const enviadas = regs.filter(r => r.status !== "bloqueada" && r.status !== "travada" && r.status !== "equipe");
  const comToque = enviadas.filter(r => (r.recToques || []).length || (r.lembretes || []).length);
  const recuperadas = comToque.filter(r => (r.pagamentos || []).length || ["entrada", "paga"].includes(r.status));
  return {
    propostas: enviadas.length,
    emRecuperacao: enviadas.filter(r => r.status === "enviada" && !r.recPausada && (r.recToques || []).length < 3).length,
    recuperadas: recuperadas.length,
    valorRecuperado: Math.round(recuperadas.reduce((s, r) => s + (Number(r.total) || 0), 0) * 100) / 100,
  };
}

// ---------- 2) Preço sincronizado com a Gabi ----------
// Tabela vigente achatada: nome do serviço -> valor (fixo, por hora de cada opção e edição).
export function tabelaVigente(catalogo = []) {
  const t = {};
  for (const it of catalogo) {
    if (!it || it.handoff) continue;
    if (it.tipo === "fixo" && Number(it.preco) > 0) t[it.nome] = Number(it.preco);
    for (const op of it.opcoes || []) if (Number(op.hora) > 0) t[`${it.nome} ${op.nome} (por hora)`] = Number(op.hora);
    for (const pf of it.profs || []) { const v = Number(pf.hora ?? pf.fixo); if (v > 0) t[`Evento com equipe · ${pf.nome}${pf.hora !== undefined ? " (por hora)" : ""}`] = v; }
    if (Number(it.edicao) > 0) t[`${it.nome} · edição (por vídeo)`] = Number(it.edicao);
  }
  return t;
}
// Valores que a Gabi pode citar: todos os da tabela vigente, sem repetir.
export const valoresPermitidos = catalogo => [...new Set(Object.values(tabelaVigente(catalogo)))].sort((a, b) => a - b);
// Bloco de tabela para o prompt da Gabi do sistema (avulsos inclusos: celular, câmera, drone, edição...).
export function blocoTabelaGabi(catalogo = []) {
  const t = tabelaVigente(catalogo), linhas = Object.entries(t).map(([nome, v]) => `- ${nome}: ${brl3(v)}`);
  if (!linhas.length) return "";
  return ["TABELA VIGENTE DA LND (fonte única: o sistema; vale sobre qualquer documento antigo)",
    ...linhas,
    "Só cite valor que esteja nesta tabela. Valor fora dela: não invente, passe para a equipe. Opções sempre com valor para o cliente escolher; recomende e pergunte, nunca decida por ele."].join("\n");
}
// Diff entre a tabela anterior e a atual: só o que mudou (novo, alterado ou removido).
export function diffPrecos(antes = {}, depois = {}) {
  const out = [];
  for (const [nome, v] of Object.entries(depois)) if (antes[nome] !== v) out.push({ nome, de: antes[nome] ?? null, para: v });
  for (const [nome, v] of Object.entries(antes)) if (!(nome in depois)) out.push({ nome, de: v, para: null });
  return out;
}
// Texto incremental pronto para colar nos agentes externos (Meta Business Agent e Direct Instagram).
export function textoAtualizacaoAgentes(diff = []) {
  if (!diff.length) return "";
  const linhas = diff.map(d => d.para === null
    ? `- ${d.nome}: saiu da tabela (antes ${brl3(d.de)}). Não ofereça mais; se o cliente pedir, passe para a equipe.`
    : `- ${d.nome}: ${brl3(d.para)}${d.de !== null ? ` (antes ${brl3(d.de)})` : " (novo na tabela)"}.`);
  return ["ATUALIZAÇÃO DE PREÇO — vale a partir de agora, substitui qualquer valor anterior:",
    ...linhas,
    "Se o cliente citar o valor antigo, responda com o valor atual, sem discutir a mudança. Só cite valor da tabela vigente; fora dela, passe para a equipe."].join("\n");
}

// ---------- 3) Pós-entrega: avaliação Google + prova social ----------
export const WHATS_LND_TXT = "(21) 97013-1471";
export function textoPedidoAvaliacao({ nome = "", link = "" } = {}) {
  return `Oi, ${primeiro(nome)}! Que bom que o vídeo ficou do teu jeito. 🎬 Se puder deixar uma avaliação rápida da LND no Google, ajuda demais outras empresas a conhecerem nosso trabalho: ${link}. Obrigada! — Gabi, LND Produções`;
}
// Resposta sugerida por nota. NENHUMA sai sozinha: tudo espera o ok do Léo na fila.
export function respostaAvaliacao(r = {}) {
  const nome = primeiro(r.autor), nota = Number(r.nota) || 0;
  if (nota >= 5) return `${nome}, muito obrigada pela avaliação! Foi um prazer gravar com você. Quando precisar de vídeo ou foto de novo, a equipe da LND está por aqui. 🎬`;
  if (nota === 4) return `${nome}, obrigada pela avaliação e pela confiança! Se tiver algo que a gente possa melhorar na próxima gravação, conta pra gente no WhatsApp. Até a próxima! — Equipe LND Produções`;
  return `${nome}, obrigado pelo retorno e desculpa pela experiência. Queremos entender o que aconteceu e resolver. Chama a gente no WhatsApp ${WHATS_LND_TXT} que a equipe te atende em seguida. — LND Produções`;
}
// Prova social só com frase real da avaliação, nota 4-5 e texto; legenda pronta para a fila (publica só com ok).
export function legendaProvaSocial(r = {}) {
  const nota = Number(r.nota) || 0, frase = String(r.texto || "").trim().slice(0, 300);
  if (nota < 4 || frase.length < 10) return "";
  return `Quem gravou com a LND, conta. ${"⭐".repeat(Math.min(5, nota))} “${frase}” — ${String(r.autor || "cliente LND").trim()}. Vídeo recorrente sem montar equipe: você pede, a LND grava, o sistema publica e atende. Você só aprova.`;
}
