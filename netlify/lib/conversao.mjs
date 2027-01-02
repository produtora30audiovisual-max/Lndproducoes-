// Bloco 7, camada de conversão: nenhum lead perdido, avaliação no Google e reativação da base.
// O sistema não tem um canal oficial de WhatsApp para mandar mensagem sozinho (a Bird saiu) e não fica sabendo
// de ligação perdida (as ligações não passam por ele). Por isso:
//  - WhatsApp é sempre mensagem pronta: a equipe toca no botão, o WhatsApp abre com o texto e a pessoa da equipe manda.
//  - Ligação perdida é registrada pela equipe (atalho no celular) e já abre o WhatsApp com a mensagem da Gabi.
//  - O que sai sozinho é só e-mail (Resend), com descadastro, limite por dia e horário comercial, e tudo começa desligado.
// Regras da LND: WhatsApp oficial (21) 97013-1471, site producoeslnd.com.br, nenhum preço fora do catálogo,
// nenhuma promessa de resultado, e serviço nunca é chamado de "produto".

export const LND_WHATS = "5521970131471";
export const LND_WHATS_TXT = "(21) 97013-1471";
export const SITE = "producoeslnd.com.br";

const PRIMEIRO = s => String(s || "").trim().split(/\s+/)[0] || "";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const soDigitos = s => String(s || "").replace(/\D/g, "");
// Número brasileiro para o wa.me: 10 ou 11 dígitos ganham o 55 na frente
export function waNum(t) {
  let d = soDigitos(t).replace(/^0+/, "");
  if (d.length === 10 || d.length === 11) d = "55" + d;
  return d.length >= 12 && d.length <= 13 ? d : "";
}
export const waLink = (num, texto) => { const n = waNum(num); return n ? `https://wa.me/${n}?text=${encodeURIComponent(texto)}` : ""; };

// Mensagens da Gabi (a equipe manda pelo WhatsApp oficial). Sem preço, sem promessa.
export function msgGabi(tipo, nome) {
  const oi = PRIMEIRO(nome) ? `Oi, ${PRIMEIRO(nome)}!` : "Oi!";
  if (tipo === "ligacao") return `${oi} Aqui é a Gabi, da LND Produções. Vi que você ligou e não consegui atender na hora. Como posso te ajudar?`;
  if (tipo === "contato") return `${oi} Aqui é a Gabi, da LND Produções. Recebi sua mensagem pelo site e quero entender melhor o seu projeto. Podemos conversar por aqui?`;
  if (tipo === "reativ") return `${oi} Aqui é a Gabi, da LND Produções. Faz um tempo que a gente não conversa e lembrei de você. Como estão os vídeos e as fotos por aí? Se quiser, a gente monta uma ideia de conteúdo juntos.`;
  return `${oi} Aqui é a Gabi, da LND Produções. Recebi seu pedido de teste grátis da Publicação Automática. Vamos liberar seu acesso?`;
}

// ---------- reativação da base ----------
export const LIM = { diaPadrao: 20, diaMax: 40, base: 3000, intervaloMin: 8 };
export const PASSOS_PADRAO = [
  { dia: 0, assunto: "Faz tempo, {nome}", msg: "Oi, {nome}! Aqui é a Gabi, da LND Produções.\n\nFaz um tempo que a gente não conversa e queria saber como andam os vídeos e as fotos {da_empresa}.\n\nSe estiver pensando em gravar algo novo, para as redes, um evento ou o site, é só responder este e-mail ou chamar no WhatsApp (21) 97013-1471.\n\nAbraço,\nGabi · LND Produções" },
  { dia: 7, assunto: "Uma ideia de conteúdo {para_empresa}", msg: "Oi, {nome}! Gabi de novo, da LND.\n\nUma ideia que funciona bem para quem já gravou com a gente: mostrar os bastidores do dia a dia, em vídeos curtos, com o nome do bairro ou da cidade na primeira frase, para quem procura por perto encontrar.\n\nSe quiser, a gente pensa a pauta junto com você, sem compromisso. É só responder aqui ou chamar no WhatsApp (21) 97013-1471.\n\nGabi · LND Produções" },
  { dia: 14, assunto: "Último e-mail desta conversa", msg: "Oi, {nome}! Para não lotar a sua caixa, este é o último e-mail desta conversa.\n\nQuando precisar de vídeo ou foto, a LND está em producoeslnd.com.br e no WhatsApp (21) 97013-1471.\n\nObrigada por ter feito parte da história da LND.\n\nGabi · LND Produções" },
];
// Troca {nome}, {empresa}, {da_empresa}, {para_empresa}
export function preenche(t, c) {
  const n = PRIMEIRO(c.nome) || "tudo bem", e = String(c.empresa || "").trim();
  return String(t || "").replace(/\{nome\}/g, n).replace(/\{empresa\}/g, e || "sua marca")
    .replace(/\{da_empresa\}/g, e ? "da " + e : "da sua marca").replace(/\{para_empresa\}/g, e ? "para a " + e : "para a sua marca");
}
// Confere os textos: sem preço, sem promessa de resultado, sem "produto", com o WhatsApp oficial
export function confereTexto(t) {
  const s = String(t || ""), prob = [];
  if (/R\$\s?\d|\b\d+[.,]?\d*\s?(reais|mil)\b/i.test(s)) prob.push("tem preço (preço só do catálogo)");
  if (/\bgaranti|\bcerteza de (vender|resultado)|\bvai (vender|bombar|viralizar)|\bresultado garantido|\bdobr(ar|a) (as )?vendas/i.test(s)) prob.push("promete resultado");
  if (/\bprodutos?\b/i.test(s)) prob.push('usa a palavra "produto" (a LND vende serviço)');
  const fones = s.match(/\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}/g) || [];
  if (fones.some(f => !/97013[-\s]?1471/.test(f))) prob.push("tem outro telefone (só o WhatsApp oficial (21) 97013-1471)");
  return prob;
}
export function montaReativ({ assunto, msg, contato, descad }) {
  const corpo = preenche(msg, contato), subject = preenche(assunto, contato).slice(0, 150);
  const rodape = `--\nLND Produções · produtora de vídeo e foto · Rio de Janeiro/RJ\n${SITE} · WhatsApp ${LND_WHATS_TXT}\n\nVocê recebeu este e-mail porque já trabalhou ou conversou com a LND Produções. Não quer mais receber? Descadastre aqui: ${descad}`;
  const text = `${corpo}\n\n${rodape}`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1a1a1a;max-width:600px">${esc(corpo).replace(/\n/g, "<br>")}
<p style="margin-top:28px;padding-top:12px;border-top:1px solid #ddd;font-size:12px;line-height:1.5;color:#666">LND Produções · produtora de vídeo e foto · Rio de Janeiro/RJ<br><a href="https://${SITE}" style="color:#666">${SITE}</a> · <a href="https://wa.me/${LND_WHATS}" style="color:#666">WhatsApp ${LND_WHATS_TXT}</a><br><br>Você recebeu este e-mail porque já trabalhou ou conversou com a LND Produções. Não quer mais receber? <a href="${esc(descad)}" style="color:#666">Descadastre aqui</a>.</p></div>`;
  return { subject, text, html, headers: { "List-Unsubscribe": `<${descad}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
}
const normEmail = e => String(e || "").trim().toLowerCase();
const emailOk = e => /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(normEmail(e));
const normCol = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
const COLS = { nome: ["nome", "cliente", "contato", "name"], empresa: ["empresa", "marca", "loja", "company"], email: ["email", "mail"], whatsapp: ["whatsapp", "telefone", "celular", "fone", "phone", "zap"], segmento: ["segmento", "ramo", "tipo", "categoria", "nicho"], ultimo: ["ultimoservico", "ultimo", "ultimocontato", "data", "ultimavez"] };
// Data do último serviço: aceita 2025-03-10, 10/03/2025 ou 03/2025
export function dataIso(s) {
  const t = String(s || "").trim(); let m;
  if ((m = t.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/))) return `${m[1]}-${m[2]}-${m[3] || "01"}`;
  if ((m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  if ((m = t.match(/^(\d{1,2})\/(\d{4})$/))) return `${m[2]}-${m[1].padStart(2, "0")}-01`;
  return "";
}
// Planilha colada (CSV, com ; ou , ou tab) vira contatos { nome, empresa, email, whatsapp, segmento, ultimo }
export function leBase(linhas) {
  if (!linhas.length) return { contatos: [], erros: ["A planilha está vazia."] };
  const cab = linhas[0].map(normCol), idx = {};
  for (const [k, nomes] of Object.entries(COLS)) { const i = cab.findIndex(c => nomes.some(n => c === n || c.startsWith(n))); if (i >= 0) idx[k] = i; }
  if (idx.email === undefined && idx.whatsapp === undefined) return { contatos: [], erros: ["Não achei a coluna de e-mail nem a de WhatsApp na primeira linha."] };
  const contatos = [], erros = [];
  linhas.slice(1).forEach((r, i) => {
    const g = k => idx[k] === undefined ? "" : String(r[idx[k]] || "").trim();
    const email = normEmail(g("email")), wa = waNum(g("whatsapp"));
    if (!emailOk(email) && !wa) { if (r.some(x => String(x || "").trim())) erros.push(`Linha ${i + 2}: sem e-mail válido nem WhatsApp.`); return; }
    contatos.push({ nome: g("nome").slice(0, 80), empresa: g("empresa").slice(0, 100), email: emailOk(email) ? email : "", whatsapp: wa, segmento: g("segmento").slice(0, 60), ultimo: dataIso(g("ultimo")) });
  });
  return { contatos, erros: erros.slice(0, 20) };
}
// Separa colunas por ; , ou tab (o que aparecer mais na primeira linha), com aspas
export function csv(txt) {
  const t = String(txt || "").replace(/^\uFEFF/, ""), l0 = t.split(/\r?\n/)[0] || "";
  const sep = [";", "\t", ","].map(s => [s, l0.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const out = []; let row = [], cel = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cel += '"'; i++; } else q = false; } else cel += ch; continue; }
    if (ch === '"') q = true; else if (ch === sep) { row.push(cel); cel = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; row.push(cel); cel = ""; if (row.some(x => x.trim())) out.push(row); row = []; }
    else cel += ch;
  }
  row.push(cel); if (row.some(x => x.trim())) out.push(row);
  return out;
}
// Quem entra numa campanha: segmento (vazio = todos) e último serviço há pelo menos N meses (sem data = entra)
export function noSegmento(c, segmento, meses, hoje) {
  if (segmento && normCol(c.segmento) !== normCol(segmento)) return false;
  if (meses > 0 && c.ultimo) { const d = new Date(hoje + "T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() - meses); if (c.ultimo > d.toISOString().slice(0, 10)) return false; }
  return true;
}
// Próximo e-mail da campanha para um contato: { passo, quando } ou null
export function proximoEmail(c, passos, inicio) {
  const r = c.reativ || {};
  if (!c.email || ["respondeu", "parou", "descadastrado", "bounce", "erro"].includes(r.status)) return null;
  const n = (r.enviados || []).length;
  if (n >= passos.length) return null;
  const base = n === 0 ? inicio : r.enviados[0];
  return { passo: n, quando: base + passos[n].dia * 864e5 };
}

// ---------- avaliações no Google ----------
// Resposta sugerida para uma avaliação: sai na tela para o Léo editar e aprovar; nada vai para o Google sem o toque dele
export function sugereResposta(rv) {
  const n = PRIMEIRO(rv?.reviewer?.name || rv?.autor || ""), oi = n ? `${n}, ` : "", nota = Number(rv?.rating || 0), txt = String(rv?.text || "").trim();
  if (nota >= 4 || (!nota && txt)) return `${oi}muito obrigada pela avaliação! Foi um prazer trabalhar com você${txt ? " e ler o seu comentário" : ""}. Quando precisar de vídeo ou foto de novo, a equipe da LND está por aqui.`;
  if (nota === 3) return `${oi}obrigada pela avaliação. Queremos entender o que poderia ter sido melhor. Se puder, chama a gente no WhatsApp (21) 97013-1471 para conversarmos.`;
  if (nota > 0) return `${oi}sentimos muito pela sua experiência. Queremos entender o que aconteceu e resolver com você. Por favor, fale com a gente no WhatsApp (21) 97013-1471.`;
  return `${oi}obrigada por avaliar a LND Produções!`;
}

// ---------- registro de teste x registro real (auditoria 02/01/2027) ----------
// "Teste grátis" é lead real (pedido da Publicação Automática, entra sem tipo pelo
// formulário /teste): NÃO é registro de teste e continua contando como lead.
// Registro de teste é só o que está marcado como teste: flag teste/isTest/test,
// origem ou tipo explicitamente de teste interno/auditoria (nunca "teste-gratis"),
// ou nome/empresa/e-mail evidentemente de teste (mesma régua da tela de Revisão)
// combinado com marcação (arquivado, descartado ou origem/tipo de teste).
// Nome de teste sozinho não exclui ninguém: pode ser cliente de verdade.
const TESTE_NOME = /\b(test[e]?s?|demo|exemplo|fake|teste\d*|audit(oria)?|xxx+|asdf)\b/i;
const normMarca = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[\s_]+/g, "-");
const MARCA_TESTE = new Set(["teste", "test", "teste-interno", "test-interno", "interno", "auditoria", "qa-interno", "registro-de-teste"]);
export function ehRegistroTeste(x = {}) {
  if (!x || typeof x !== "object") return false;
  if (x.teste === true || x.isTest === true || x.test === true || x.interno === true) return true;
  const marca = MARCA_TESTE.has(normMarca(x.origem)) || MARCA_TESTE.has(normMarca(x.tipo));
  if (marca) return true;
  const nomeTeste = TESTE_NOME.test([x.nome, x.empresa, x.email, x.cliente, x.buyer?.name, x.buyer?.company, x.buyer?.email].filter(Boolean).join(" "));
  return nomeTeste && !!(x.arquivado || x.status === "descartado" || x.status === "cancelado");
}
// Origem exibida do lead: um rótulo por lead, para a soma das origens fechar com o total.
export function origemLead(l = {}) {
  if (l.tipo === "ligacao") return "Ligação perdida";
  if (l.origem === "reativação") return "Reativação";
  if (l.origem === "crm-manual") return "CRM manual";
  if (l.origem === "orcamento-site") return "Orçamento site";
  if (l.tipo === "contato") return "Site";
  return "Teste grátis";
}
// Relatório de leads do período, só com registro real: total = soma das origens,
// semResposta/mediana/ligações do mesmo conjunto. Teste e arquivado/descartado
// ficam fora da conta e voltam contados à parte (nada é apagado).
export function relatorioLeads(leads = [], desde = 0) {
  const periodo = (leads || []).filter(l => (l.at || 0) >= desde);
  const testes = periodo.filter(l => ehRegistroTeste(l)).length;
  const reais = periodo.filter(l => !ehRegistroTeste(l) && !l.arquivado && l.status !== "descartado");
  const arquivados = periodo.length - testes - reais.length;
  const origem = {};
  for (const l of reais) { const k = origemLead(l); origem[k] = (origem[k] || 0) + 1; }
  const resp = reais.filter(l => l.contatadoEm).map(l => (l.contatadoEm - l.at) / 60e3).sort((a, b) => a - b);
  return {
    total: reais.length, origem,
    semResposta: reais.filter(l => l.status === "novo").length,
    respostaMediana: resp.length ? Math.round(resp[Math.floor(resp.length / 2)]) : null,
    ligacoes: reais.filter(l => l.tipo === "ligacao").length,
    testes, arquivados,
  };
}
