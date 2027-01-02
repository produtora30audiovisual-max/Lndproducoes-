// Automações da LND (27/12/2026): o que antes dependia de alguém lembrar passa a rodar sozinho.
// Aqui fica só a lógica pura (regras, prazos, textos dos e-mails); quem lê e grava os dados é o api.mjs (bloco "Automações").
// Regras que valem para tudo: preço só do catálogo, nunca prometer resultado, WhatsApp oficial único (21) 97013-1471,
// 8 redes sem X, parceiro nunca vê preço de cliente, cliente nunca vê cachê nem margem. Nada publica sem aprovação,
// a não ser a aprovação automática do item 2, que só roda com a regra ligada E o cliente marcado com a cláusula no contrato.
import { layout } from "./avisos.mjs";
import { legendaLimpa } from "./painel.mjs";

export const WHATS = "(21) 97013-1471";
export const WHATS_DIG = "5521970131471";
const PRIMEIRO = s => String(s || "").trim().split(/\s+/)[0] || "";
const ola = c => c ? `Olá, ${PRIMEIRO(c)}!` : "Olá!";
export const dataBr = d => d ? String(d).slice(0, 10).split("-").reverse().join("/") : "";
export const diaMes = d => d ? String(d).slice(5, 10).split("-").reverse().join("/") : "";
const num = n => (Number(n) || 0).toLocaleString("pt-BR");
export const NOME_REDE = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn", threads: "Threads", pinterest: "Pinterest", googlebusiness: "Google Meu Negócio" };
export const REDES_8 = ["instagram", "facebook", "tiktok", "youtube", "linkedin", "threads", "pinterest", "googlebusiness"]; // sem X

// ---------- configurações (aba Automações). O que vai para o cliente e não mexe em publicação começa ligado;
// o que publica sozinho ou pausa a publicação começa DESLIGADO até o Léo confirmar o texto do contrato. ----------
export const CFG_PADRAO = () => ({
  onboarding: { ligado: true, lembreteHoras: 48, maxLembretes: 2 },
  aprovacao: { lembrete: true, horas: 48, autoAprovar: false, dias: 5 },
  renovacao: { ligado: true, dias: 7 },
  cobranca: { regua: true, passos: [-3, 0, 3, 7, 12], pausar: true, pausaDias: 15 },
  relatorio: { numeros: true },
  avaliacao: { ligado: true, intervaloDias: 90 },
  reviews: { ligado: false, positivasSozinho: true, notaMinima: 4 },
  datas: { ligado: true, diasAntes: 10, parabens: true },
  ...CFG_CONTEUDO(), ...CFG_VENDAS(), ...CFG_FIN(),
});
const int = (v, d, min, max) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= min && n <= max ? n : d; };
const bool = (v, d) => typeof v === "boolean" ? v : d;
export function cleanCfg(c0 = {}, prev = {}) {
  const P = CFG_PADRAO(), out = {};
  for (const k of Object.keys(P)) out[k] = { ...P[k], ...(prev[k] || {}), ...(c0[k] || {}) };
  const o = out;
  o.onboarding = { ligado: bool(o.onboarding.ligado, true), lembreteHoras: int(o.onboarding.lembreteHoras, 48, 12, 168), maxLembretes: int(o.onboarding.maxLembretes, 2, 1, 5) };
  o.aprovacao = { lembrete: bool(o.aprovacao.lembrete, true), horas: int(o.aprovacao.horas, 48, 12, 120), autoAprovar: bool(o.aprovacao.autoAprovar, false), dias: int(o.aprovacao.dias, 5, 3, 15) };
  o.renovacao = { ligado: bool(o.renovacao.ligado, true), dias: int(o.renovacao.dias, 7, 3, 20) };
  const passos = [...new Set((Array.isArray(o.cobranca.passos) ? o.cobranca.passos : String(o.cobranca.passos || "").split(/[,;\s]+/)).map(Number).filter(n => Number.isInteger(n) && n >= -7 && n <= 60))].sort((a, b) => a - b).slice(0, 6);
  o.cobranca = { regua: bool(o.cobranca.regua, true), passos: passos.length ? passos : [-3, 0, 3, 7, 12], pausar: bool(o.cobranca.pausar, true), pausaDias: int(o.cobranca.pausaDias, 15, 5, 60) };
  o.relatorio = { numeros: bool(o.relatorio.numeros, true) };
  o.avaliacao = { ligado: bool(o.avaliacao.ligado, true), intervaloDias: int(o.avaliacao.intervaloDias, 90, 30, 365) };
  o.reviews = { ligado: bool(o.reviews.ligado, false), positivasSozinho: bool(o.reviews.positivasSozinho, true), notaMinima: int(o.reviews.notaMinima, 4, 4, 5) };
  o.datas = { ligado: bool(o.datas.ligado, true), diasAntes: int(o.datas.diasAntes, 10, 3, 30), parabens: bool(o.datas.parabens, true) };
  // demais seções: só os campos conhecidos, com o tipo do padrão (número dentro de 0 a 1000, sim/não)
  for (const k of Object.keys(P)) if (!["onboarding", "aprovacao", "renovacao", "cobranca", "relatorio", "avaliacao", "reviews", "datas"].includes(k))
    o[k] = Object.fromEntries(Object.entries(P[k]).map(([f, d]) => [f, typeof d === "boolean" ? bool(o[k][f], d) : int(o[k][f], d, 0, 1000)]));
  o.anuncios.piso = Math.max(1, o.anuncios.piso); o.das.dia = Math.min(28, Math.max(1, o.das.dia)); o.pauta.dia = Math.min(28, Math.max(1, o.pauta.dia));
  o.followup.toques = Math.min(3, Math.max(1, o.followup.toques)); o.followup.porDia = Math.min(3, Math.max(1, o.followup.porDia)); o.radar.porDia = Math.min(5, o.radar.porDia); o.radar.buscas = Math.min(5, Math.max(1, o.radar.buscas));
  return o;
}

// ---------- 1. Onboarding ----------
// Briefing pelo formulário: o que o cliente responde vai direto para a ficha (tom, cta, hashtags, evitar, estilo) e para as datas do item 6.
export const ONB_CAMPOS = [
  { k: "publico", t: "Quem é o seu cliente ideal?", d: "Idade, onde mora, o que procura.", max: 600 },
  { k: "diferencial", t: "Por que escolhem a sua empresa e não a concorrente?", max: 600 },
  { k: "tom", t: "Como a sua marca fala?", d: "Ex.: próxima e bem-humorada, séria e técnica.", max: 300 },
  { k: "cta", t: "O que você quer que as pessoas façam depois de ver o vídeo?", d: "Ex.: chamar no WhatsApp, visitar a loja.", max: 200 },
  { k: "evitar", t: "O que nunca pode aparecer ou ser dito?", max: 400 },
  { k: "concorrentes", t: "Concorrentes ou perfis que você admira (@ do Instagram)", d: "Separe por vírgula. A LND acompanha esses perfis.", max: 400 },
  { k: "produtos", t: "Produtos ou serviços que mais quer vender agora", max: 500 },
  { k: "hashtags", t: "Hashtags que você já usa (se tiver)", max: 300 },
];
export const ONB_ACESSOS = ["instagram", "facebook", "tiktok", "youtube", "linkedin", "threads", "pinterest", "googlebusiness"];
const corOk = c => /^#[0-9a-f]{6}$/i.test(String(c || "").trim());
const turnoOk = t => ["manha", "tarde"].includes(t);
export const TURNO = { manha: "manhã (9h)", tarde: "tarde (14h)" };
export const TURNO_HORA = { manha: "09:00", tarde: "14:00" };
// Limpa o que o cliente mandou no formulário. hoje: AAAA-MM-DD (as datas da 1ª gravação têm que ser futuras, até 45 dias)
export function cleanOnb(b = {}, hoje) {
  const r = {}, txt = (v, m) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, m);
  for (const c of ONB_CAMPOS) r[c.k] = txt(b[c.k], c.max);
  r.cores = (Array.isArray(b.cores) ? b.cores : []).map(x => String(x).trim().toLowerCase()).filter(corOk).slice(0, 4);
  r.acessos = (Array.isArray(b.acessos) ? b.acessos : []).filter(x => ONB_ACESSOS.includes(x));
  r.semRede = (Array.isArray(b.semRede) ? b.semRede : []).filter(x => ONB_ACESSOS.includes(x));
  const okData = d => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && d > hoje && d <= addDias(hoje, 45);
  r.datasGravacao = (Array.isArray(b.datasGravacao) ? b.datasGravacao : []).map(x => ({ data: String(x?.data || ""), turno: String(x?.turno || "") })).filter(x => okData(x.data) && turnoOk(x.turno)).slice(0, 3);
  r.local = txt(b.local, 200);
  r.aniversarioEmpresa = /^\d{4}-\d{2}-\d{2}$/.test(b.aniversarioEmpresa || "") ? b.aniversarioEmpresa : "";
  r.aniversarioDono = /^\d{2}-\d{2}$/.test(b.aniversarioDono || "") ? b.aniversarioDono : ""; // só dia e mês (MM-DD), sem ano
  r.datasNicho = txt(b.datasNicho, 300);
  return r;
}
export function onbFalta(r) { // o que falta para o briefing contar como completo
  const f = [];
  if (!r) return ["formulário"];
  if (!r.logoId) f.push("logo");
  if (!r.cores?.length) f.push("cores");
  if (!r.publico || !r.tom || !r.cta) f.push("briefing");
  if (!r.datasGravacao?.length) f.push("datas da 1ª gravação");
  return f;
}
// Da resposta do formulário para a ficha do cliente: só preenche o que está vazio (nunca apaga o que a equipe já escreveu)
export function onbParaFicha(r, info = {}) {
  const set = {}, vazio = k => !String(info[k] || "").trim();
  if (r.tom && vazio("tom")) set.tom = r.tom;
  if (r.cta && vazio("cta")) set.cta = r.cta;
  if (r.hashtags && vazio("hashtags")) set.hashtags = r.hashtags;
  if (r.evitar && vazio("evitar")) set.evitar = r.evitar;
  const estilo = [r.publico && "Público: " + r.publico, r.diferencial && "Diferencial: " + r.diferencial, r.produtos && "Foco de vendas: " + r.produtos, r.cores?.length && "Cores da marca: " + r.cores.join(", ")].filter(Boolean).join("\n");
  if (estilo && vazio("estilo")) set.estilo = estilo.slice(0, 1500);
  return set;
}
export function onbEmail(d) { // { contato, empresa, link, logo, lembrete (0, 1, 2...), horas }
  const p = d.lembrete
    ? [`O formulário de boas-vindas da ${d.empresa || "sua empresa"} ainda está esperando você. São uns 5 minutos.`, "Com ele a gente recebe a logo, as cores, as redes e o briefing, e já marca a primeira gravação. Sem isso a LND não consegue começar."]
    : [`Que bom ter a ${d.empresa || "sua empresa"} com a LND!`, "Para começar, falta só o formulário de boas-vindas: a logo, as cores da marca, quais redes a gente vai cuidar, um briefing rápido e as melhores datas para a primeira gravação. São uns 5 minutos.", "Assim que você mandar, a equipe confirma a data da gravação."];
  return { subject: d.lembrete ? "Lembrete: falta o formulário de boas-vindas · LND Produções" : "Boas-vindas à LND: vamos começar · LND Produções",
    ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Preencher o formulário", link: d.link, rodapeAviso: `Dúvida? Chame a LND no WhatsApp ${WHATS}. Este link é da sua empresa.`, logo: d.logo }) };
}
export function onbRecebido(d) { // { contato, empresa, datas:[{data,turno}], link, logo }
  const p = [`Recebemos o formulário da ${d.empresa || "sua empresa"}. Obrigado!`,
    d.datas?.length ? `A primeira gravação ficou pré-marcada para *${dataBr(d.datas[0].data)}, ${TURNO[d.datas[0].turno]}*. A equipe confirma com você em até 1 dia útil.` : "A equipe vai falar com você para marcar a primeira gravação.",
    "Falta conectar as redes no sistema? É só entrar no Sistema LND, na tela Contas."];
  return { subject: "Recebemos o seu formulário · LND Produções", ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Abrir o Sistema LND", link: d.link, rodapeAviso: `WhatsApp da LND: ${WHATS}.`, logo: d.logo }) };
}

// ---------- 2. Aprovação com prazo ----------
// Esperando desde: quando o aviso de aprovação saiu (ou quando entrou em aprovação, se o cliente não tem e-mail)
export const esperaDesde = p => p.approval?.avisadoAt || p.aprovSince || null;
export function aprovEstado(desde, agora, cfg) { // "nada" | "lembrete" | "auto"
  if (!desde) return "nada";
  const h = (agora - desde) / 36e5;
  if (cfg.autoAprovar && h >= cfg.dias * 24) return "auto";
  if (cfg.lembrete && h >= cfg.horas) return "lembrete";
  return "nada";
}
export const autoEm = (desde, cfg) => desde ? new Date(desde + cfg.dias * 864e5).toISOString().slice(0, 10) : "";
export function aprovLembrete(d) { // { contato, empresa, n, horas, autoData ("" quando a regra está desligada), link, logo }
  const p = [`${d.n === 1 ? "Tem 1 conteúdo" : `Tem ${d.n} conteúdos`} da ${d.empresa || "sua empresa"} esperando o seu ok há mais de ${d.horas} horas.`,
    "É só tocar no botão para ver e aprovar, ou pedir um ajuste. Dá para pedir ajuste a qualquer momento antes da aprovação.",
    d.autoData ? `Pela regra do contrato, o que não tiver resposta até *${dataBr(d.autoData)}* é aprovado automaticamente e entra na fila de publicação. Tudo fica registrado.` : ""];
  return { subject: `Lembrete: ${d.n === 1 ? "1 conteúdo espera" : d.n + " conteúdos esperam"} o seu ok · LND Produções`, ...layout({ ola: ola(d.contato), paragrafos: p.filter(Boolean), botao: "Ver e aprovar", link: d.link, rodapeAviso: "Este link é da sua empresa. Quem tiver o link consegue aprovar os conteúdos.", logo: d.logo }) };
}
export function aprovAutoFeito(d) { // { contato, empresa, itens:[{titulo, quando}], dias, link, logo }
  const p = [`Pela regra do contrato, ${d.itens.length === 1 ? "1 conteúdo que esperava" : d.itens.length + " conteúdos que esperavam"} o seu ok há ${d.dias} dias ${d.itens.length === 1 ? "foi aprovado" : "foram aprovados"} automaticamente:`,
    d.itens.map(x => `• ${x.titulo}${x.quando ? " (sai " + x.quando + ")" : ""}`).join("\n"),
    "Se quiser mudar alguma coisa antes de sair, fale com a LND pelo WhatsApp que a gente segura."];
  return { subject: "Conteúdos aprovados pela regra do contrato · LND Produções", ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Falar com a LND", link: d.link, rodapeAviso: "", logo: d.logo }) };
}

// ---------- 3. Renovação e cobrança ----------
export function renovacao(d) { // { contato, empresa, plano, fim, numeros:{views, posts, porRede:[[rede,n]], melhor}, link, logo }
  const N = d.numeros || {};
  const p = [`O seu ${d.plano || "plano"} com a LND vai até ${dataBr(d.fim)}.`,
    N.posts ? `Neste período a LND publicou *${num(N.posts)} ${N.posts === 1 ? "conteúdo" : "conteúdos"}*${N.views ? ` e os seus conteúdos somaram *${num(N.views)} visualizações*` : ""}.` : "",
    N.porRede?.length ? "Por rede: " + N.porRede.map(([r, n]) => `${NOME_REDE[r] || r} ${n}`).join(", ") + "." : "",
    N.melhor?.titulo ? `O que mais rendeu: "${N.melhor.titulo}"${N.melhor.views ? ` (${num(N.melhor.views)} visualizações)` : ""}.` : "",
    "Para seguir sem pausa, renove pelo botão. Os valores são os da tabela da LND."];
  return { subject: `Seu plano vai até ${dataBr(d.fim)}: renove para seguir · LND Produções`, ...layout({ ola: ola(d.contato), paragrafos: p.filter(Boolean), botao: "Renovar o plano", link: d.link, rodapeAviso: `Dúvida? WhatsApp da LND: ${WHATS}.`, logo: d.logo }) };
}
// Régua: passos em dias depois do vencimento (0 = no dia). Devolve o passo de hoje ou null (cada passo sai 1 vez por parcela)
export function passoDaRegua(venc, hoje, passos, enviados = []) {
  const dias = Math.round((Date.parse(hoje + "T12:00:00Z") - Date.parse(venc + "T12:00:00Z")) / 864e5);
  const devidos = passos.filter(p => (p < 0 ? p === dias : dias >= 0 && p <= dias) && !enviados.includes(p)); // passo negativo: aviso antes do vencimento, só no dia exato
  return devidos.length ? { passo: devidos[devidos.length - 1], dias } : null; // atrasou várias etapas (ex.: régua ligada agora): manda só a mais recente
}
export const diasAtraso = (venc, hoje) => Math.round((Date.parse(hoje + "T12:00:00Z") - Date.parse(venc + "T12:00:00Z")) / 864e5);
export function pausaAviso(d) { // { contato, empresa, servico, venc, link, logo }
  const p = [`O pagamento de *${d.servico}* venceu em ${dataBr(d.venc)} e ainda não aparece para a gente.`,
    "Como combinado no contrato, a publicação dos conteúdos ficou pausada até o pagamento ser regularizado. Nada se perde: os conteúdos ficam guardados e voltam para a fila assim que o pagamento aparecer.",
    "Se já pagou, mande o comprovante pelo WhatsApp que a gente libera na hora."];
  return { subject: "Publicação pausada: pagamento em aberto · LND Produções", ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Mandar o comprovante no WhatsApp", link: d.link, rodapeAviso: "", logo: d.logo }) };
}
export function pausaFim(d) { // { contato, empresa, n, link, logo }
  const p = ["Pagamento recebido, obrigado!", `A publicação da ${d.empresa || "sua empresa"} voltou${d.n ? ` e ${d.n === 1 ? "1 conteúdo voltou" : d.n + " conteúdos voltaram"} para a fila` : ""}.`];
  return { subject: "Publicação liberada · LND Produções", ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Abrir o Sistema LND", link: d.link, rodapeAviso: "", logo: d.logo }) };
}

// ---------- 4. Relatório mensal: números calculados pelo sistema (sem IA), junto do texto ----------
// r: saída de results(cl, 30); proximo: { mes, limite, agendadas, diarias[], pautas[] }
export function numerosMes(r, proximo) {
  const porRede = {};
  for (const p of r?.posts || []) if (!p.story) for (const n of p.networks || []) if (n !== "twitter") porRede[n] = (porRede[n] || 0) + 1;
  const reach = p => p.m?.views || p.m?.impressions || p.m?.reach || 0;
  const top = (r?.top || [])[0];
  return {
    views: Number(r?.total?.views) || 0, alcance: Number(r?.total?.reach) || 0, posts: (r?.posts || []).filter(p => !p.story).length,
    porRede: Object.entries(porRede).sort((a, b) => b[1] - a[1]),
    melhor: top ? { titulo: legendaLimpa(top.caption, "Conteúdo").split("\n")[0].slice(0, 90), views: reach(top), url: top.url || "", redes: top.networks || [] } : null,
    proximo: proximo ? { mes: proximo.mes, agendadas: proximo.agendadas || 0, limite: proximo.limite || 0, diarias: (proximo.diarias || []).slice(0, 4), pautas: (proximo.pautas || []).slice(0, 5) } : null,
  };
}
export function numerosTexto(N) { // bloco que entra no começo do relatório (e-mail e Meu plano)
  if (!N) return "";
  const L = [`*Os números do mês*`, `Visualizações: ${num(N.views)}${N.alcance ? " · alcance " + num(N.alcance) : ""}`, `Conteúdos publicados: ${num(N.posts)}`];
  if (N.porRede.length) L.push("Por rede: " + N.porRede.map(([r, n]) => `${NOME_REDE[r] || r} ${n}`).join(" · "));
  if (N.melhor) L.push(`Melhor conteúdo: "${N.melhor.titulo}"${N.melhor.views ? " · " + num(N.melhor.views) + " visualizações" : ""}${N.melhor.url ? " · " + N.melhor.url : ""}`);
  if (N.proximo) {
    const P = N.proximo, x = [`*Próximo mês (${P.mes})*`, `${P.agendadas} ${P.agendadas === 1 ? "conteúdo já agendado" : "conteúdos já agendados"}${P.limite ? " de " + P.limite + " do plano" : ""}`];
    if (P.diarias.length) x.push("Gravações: " + P.diarias.join("; "));
    if (P.pautas.length) x.push("Em produção: " + P.pautas.join("; "));
    return L.join("\n") + "\n\n" + x.join("\n");
  }
  return L.join("\n");
}

// ---------- 5. Avaliação no Google ----------
export function pedeAvaliacao(d) { // { contato, empresa, motivo: "aprovacao"|"mes", link, logo }
  const p = [d.motivo === "mes" ? `O mês da ${d.empresa || "sua empresa"} com a LND foi bom, e a gente queria muito saber a sua opinião.` : "Obrigado por aprovar o conteúdo!",
    "Se puder, conte como está sendo numa avaliação no Google. Leva um minuto e ajuda outras empresas a conhecer a LND."];
  return { subject: `Como está sendo com a LND?${d.empresa ? " · " + d.empresa : ""}`, ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Avaliar a LND no Google", link: d.link, rodapeAviso: "", logo: d.logo }) };
}
// Avaliação do Google Meu Negócio do cliente: o que vai sozinho, o que vai para aprovação e o que é crise
// Positiva (nota >= mínima, sem palavra de reclamação): resposta sai sozinha se ligado. Negativa ou com reclamação: aprovação do admin.
const RECLAMA = /(golpe|fraude|procon|reclame aqui|processo|advogad|nunca mais|péssim|pessim|horr[íi]vel|lixo|absurd|desrespeit|engana|roubo|calote|não entregou|nao entregou|atras|defeit|quebr|devolu|reembols)/i;
export function classificaReview(r, notaMinima = 4) {
  const nota = Number(r.nota ?? r.rating) || 0, txt = String(r.texto ?? r.text ?? "");
  if (nota && nota <= 2) return "crise";
  if (RECLAMA.test(txt)) return nota >= notaMinima ? "aprovar" : "crise";
  return nota >= notaMinima ? "positiva" : "aprovar";
}
export function promptReview(cl, r) {
  const i = cl.info || {};
  return `Você responde avaliações do Google em nome da empresa "${cl.name}"${i.segmento ? " (" + i.segmento + ")" : ""}.
Tom da marca: ${i.tom || "próximo, educado e profissional"}.
Regras: português do Brasil, 1 a 3 frases, agradeça pelo nome se houver, sem prometer resultado, sem preço, sem link, sem telefone, sem desconto, sem hashtag, sem emoji em excesso. Se for crítica, peça desculpas, sem discutir, e convide para conversar no atendimento da empresa.
Avaliação (${r.nota || "?"} estrelas) de ${r.autor || "cliente"}: "${String(r.texto || "(sem texto)").slice(0, 1200)}"
Responda só com o texto da resposta.`;
}
export const limpaResposta = t => String(t || "").replace(/https?:\/\/\S+/g, "").replace(/\(?\d{2}\)?\s?9?\d{4}-?\d{4}/g, "").replace(/R\$\s?[\d.,]+/g, "").replace(/[ \t]+([.,!?;:])/g, "$1").replace(/[ \t]{2,}/g, " ").replace(/\s+\n/g, "\n").trim().slice(0, 1200);

// ---------- 6. Aniversário e datas do cliente ----------
// Datas comerciais que valem para todo mundo + datas por segmento (palavra no campo Segmento do cliente). MM-DD.
const DATAS_GERAIS = [["03-08", "Dia da Mulher"], ["03-15", "Dia do Consumidor"], ["09-15", "Dia do Cliente"], ["12-25", "Natal"], ["01-01", "Ano Novo"]];
const DATAS_SEGMENTO = [
  [/m[óo]ve|decora|casa|colch/i, [["03-21", "Dia da Arquitetura e Decoração (fim de março)"], ["07-15", "Dia do Homem (lar)"]]],
  [/advoga|jur[íi]d|direito|contrato/i, [["08-11", "Dia do Advogado"], ["05-01", "Dia do Trabalhador"]]],
  [/im[óo]v|corretor|imobili/i, [["08-27", "Dia do Corretor de Imóveis"]]],
  [/restaur|bar\b|lanch|comida|pizza|hamburg|caf[ée]/i, [["05-13", "Dia do Chef de Cozinha (maio)"], ["07-10", "Dia da Pizza"]]],
  [/sa[úu]de|cl[íi]nic|odont|dent|m[ée]dic|est[ée]tic/i, [["04-07", "Dia Mundial da Saúde"], ["10-25", "Dia do Dentista"]]],
  [/academ|fitness|esport|treino/i, [["09-01", "Dia do Profissional de Educação Física"]]],
  [/beleza|sal[ãa]o|cabel|barbear|maqui/i, [["09-14", "Dia do Cabeleireiro"]]],
  [/pet|veterin/i, [["10-04", "Dia dos Animais"]]],
  [/escola|curso|educa/i, [["10-15", "Dia do Professor"]]],
];
const pad = n => String(n).padStart(2, "0");
export function addDias(k, n) { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
const nDomingo = (ano, mes, n) => { const d = new Date(Date.UTC(ano, mes - 1, 1, 12)); while (d.getUTCDay() !== 0) d.setUTCDate(d.getUTCDate() + 1); d.setUTCDate(d.getUTCDate() + 7 * (n - 1)); return d.toISOString().slice(5, 10); };
const blackFriday = ano => { const d = new Date(Date.UTC(ano, 10, 30, 12)); while (d.getUTCDay() !== 5) d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(5, 10); };
// Datas dos próximos `janela` dias. info: ficha do cliente (aniversarioEmpresa AAAA-MM-DD, aniversarioDono MM-DD, datasNicho "DD/MM nome; ...", segmento)
export function proximasDatas(info = {}, hoje, janela = 10) {
  const ano = +hoje.slice(0, 4), out = [];
  const add = (mmdd, tipo, nome) => { for (const a of [ano, ano + 1]) { const d = `${a}-${mmdd}`; if (d >= hoje && d <= addDias(hoje, janela)) out.push({ data: d, tipo, nome }); } };
  for (const [d, n] of DATAS_GERAIS) add(d, "comercial", n);
  for (const a of [ano, ano + 1]) { const x = [[nDomingo(a, 5, 2), "Dia das Mães"], [nDomingo(a, 8, 2), "Dia dos Pais"], [blackFriday(a), "Black Friday"]]; for (const [d, n] of x) { const k = `${a}-${d}`; if (k >= hoje && k <= addDias(hoje, janela)) out.push({ data: k, tipo: "comercial", nome: n }); } }
  for (const [re, L] of DATAS_SEGMENTO) if (re.test(info.segmento || "")) for (const [d, n] of L) add(d, "nicho", n);
  if (/^\d{4}-\d{2}-\d{2}$/.test(info.aniversarioEmpresa || "")) { const anos = d => +d.slice(0, 4) - +info.aniversarioEmpresa.slice(0, 4); for (const a of [ano, ano + 1]) { const d = `${a}-${info.aniversarioEmpresa.slice(5)}`; if (d >= hoje && d <= addDias(hoje, janela) && anos(d) > 0) out.push({ data: d, tipo: "empresa", nome: `Aniversário da empresa (${anos(d)} ${anos(d) === 1 ? "ano" : "anos"})` }); } }
  if (/^\d{2}-\d{2}$/.test(info.aniversarioDono || "")) add(info.aniversarioDono, "dono", "Aniversário do dono");
  for (const m of String(info.datasNicho || "").matchAll(/(\d{1,2})\/(\d{1,2})\s*([^;\n,]*)/g)) { const d = +m[1], mm = +m[2]; if (d >= 1 && d <= 31 && mm >= 1 && mm <= 12) add(`${pad(mm)}-${pad(d)}`, "nicho", (m[3] || "Data do nicho").trim().slice(0, 60) || "Data do nicho"); }
  const vistos = new Set();
  return out.filter(x => { const k = x.data + x.nome; if (vistos.has(k)) return false; vistos.add(k); return true; }).sort((a, b) => a.data.localeCompare(b.data));
}
export function promptDatas(cl, datas) {
  const i = cl.info || {};
  return `Você é roteirista da LND Produções. Sugira 1 ideia de vídeo curto (Reels) para cada data abaixo, para a empresa "${cl.name}"${i.segmento ? " (" + i.segmento + ")" : ""}.
Tom: ${i.tom || "próximo e profissional"}. Chamada: ${i.cta || "chamar no WhatsApp"}. Evitar: ${i.evitar || "nada informado"}.
Regras: sem preço, sem prometer resultado, sem citar concorrente. Cada ideia em 2 linhas: título curto e o que gravar.
Datas:
${datas.map(d => `- ${dataBr(d.data)}: ${d.nome}`).join("\n")}
Responda em JSON: [{"data":"AAAA-MM-DD","titulo":"...","roteiro":"..."}]`;
}
export function parabens(d) { // { contato, empresa, tipo: "empresa"|"dono", anos, link, logo }
  const p = d.tipo === "dono" ? [`Hoje é o seu aniversário, e a equipe da LND não podia deixar passar. Parabéns!`, "Que o novo ano venha com muita saúde e muitas conquistas, para você e para a " + (d.empresa || "sua empresa") + "."]
    : [`Hoje a ${d.empresa || "sua empresa"} faz ${d.anos ? d.anos + " " + (d.anos === 1 ? "ano" : "anos") : "aniversário"}. Parabéns de toda a equipe da LND!`, "É um orgulho contar essa história junto com vocês."];
  return { subject: d.tipo === "dono" ? "Feliz aniversário! · LND Produções" : `Parabéns pelos ${d.anos ? d.anos + " anos" : "anos"} da ${d.empresa || "empresa"} · LND Produções`, ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Falar com a LND", link: d.link, rodapeAviso: "", logo: d.logo }) };
}
export const parseJsonLista = t => { try { const m = String(t || "").match(/\[[\s\S]*\]/); const a = m ? JSON.parse(m[0]) : []; return Array.isArray(a) ? a : []; } catch { return []; } };

// =================== Conteúdo ===================
export const CFG_CONTEUDO = () => ({
  pauta: { ligado: true, dia: 22, maxPautas: 12 },
  reaproveitar: { ligado: true },
  tokens: { ligado: true, pausarRede: true },
  horario: { ligado: true, aplicar: true, minPosts: 3 },
  capa: { ligado: false },
  radar: { ligado: true, porDia: 2, buscas: 3 },
  crise: { ligado: true, negativos: 3, horas: 2 },
});
// Horário ideal: a Zernio devolve, por rede, a média de engajamento de cada dia da semana e hora (UTC). São Paulo = UTC-3.
// Um post sai em todas as redes ao mesmo tempo (é um post só na Zernio), então o horário usado é o que soma melhor nas redes do cliente;
// o melhor de cada rede aparece na tela para a equipe.
export const utcParaSp = h => (h + 21) % 24;
export function melhoresHoras(slotsPorRede, minPosts = 3, n = 3) {
  const porHora = {}, porRede = {};
  for (const [rede, slots] of Object.entries(slotsPorRede || {})) {
    const hr = {};
    for (const s of slots || []) { if ((s.post_count || 0) < 1) continue; const h = utcParaSp(Number(s.hour)); hr[h] = hr[h] || { eng: 0, n: 0 }; hr[h].eng += (Number(s.avg_engagement) || 0) * s.post_count; hr[h].n += s.post_count; }
    const lista = Object.entries(hr).filter(([, v]) => v.n >= minPosts).map(([h, v]) => ({ h: +h, media: v.eng / v.n, n: v.n })).sort((a, b) => b.media - a.media);
    porRede[rede] = lista.slice(0, 3).map(x => ({ hora: String(x.h).padStart(2, "0") + ":00", media: Math.round(x.media * 10) / 10, posts: x.n }));
    const top = lista[0]?.media || 1;
    for (const x of lista) { porHora[x.h] = porHora[x.h] || { score: 0, redes: 0 }; porHora[x.h].score += x.media / top; porHora[x.h].redes++; } // cada rede pesa igual
  }
  const geral = Object.entries(porHora).filter(([h]) => +h >= 7 && +h <= 22).sort((a, b) => b[1].score - a[1].score).slice(0, n).map(([h]) => String(h).padStart(2, "0") + ":00").sort();
  return { geral, porRede };
}
// Troca os horários de um tipo de post pelos melhores, mantendo a mesma quantidade de horários do tipo
export function novosSlots(atuais, geral) {
  const n = Math.max(1, (atuais || []).length);
  if (geral.length < n) return null;
  const novo = geral.slice(0, n).sort();
  return JSON.stringify(novo) === JSON.stringify([...(atuais || [])].sort()) ? null : novo;
}
// Token vigiado: avisos 7, 3 e 1 dia antes. A Zernio renova sozinha os acessos curtos; os longos (ex.: Meta 60 dias) pedem reconexão.
export function avisoToken(expiraEm, agora, platform = "", saude = null) {
  if (!expiraEm) return null;
  if (platform && validadeConta({ ...(saude || {}), tokenExpiresAt: expiraEm }, platform, agora).renovaSozinho) return null; // acesso curto que renova sozinho não gera aviso
  const dias = (Date.parse(expiraEm) - agora) / 864e5;
  if (dias <= 0) return { marco: 0, dias: 0 };
  for (const m of [1, 3, 7]) if (dias <= m) return { marco: m, dias: Math.ceil(dias) };
  return null;
}
// Crise nos comentários: reclamação forte em volume
export const RECLAMA_RE = RECLAMA;
export const negativo = t => RECLAMA.test(String(t || ""));
// Pauta do mês
export function promptPauta(cl, D) {
  const i = cl.info || {};
  return `Você é o estrategista de conteúdo da LND Produções. Monte a pauta de ${D.mes} para a empresa "${cl.name}"${i.segmento ? " (" + i.segmento + ")" : ""}.
Plano: ${D.limite ? D.limite + " vídeos no mês" : "sem cota definida"}. Monte ${D.n} pautas.
Tom: ${i.tom || "próximo e profissional"}. Chamada: ${i.cta || "chamar no WhatsApp"}. Evitar: ${i.evitar || "nada informado"}.
O que mais rendeu nos últimos 30 dias:
${D.top.map(p => `- ${p.views} views · ${p.redes} · ${p.titulo}`).join("\n") || "- sem dados"}
O que rendeu pouco:
${D.low.map(p => `- ${p.views} views · ${p.titulo}`).join("\n") || "- sem dados"}
${D.concorrentes ? "Concorrentes acompanhados: " + D.concorrentes + "\n" : ""}${D.radar.length ? "Radar da semana (concorrentes e tendências):\n" + D.radar.map(r => "- " + r).join("\n") + "\n" : ""}Datas do mês: ${D.datas.map(d => dataBr(d.data) + " " + d.nome).join("; ") || "nenhuma"}
Regras: sem preço, nunca prometer resultado, nunca citar nem criticar concorrente pelo nome, pautas gravaveis em uma diária, misture formatos (bastidor, produto, depoimento, dica, tendência).
Responda só em JSON: [{"titulo":"...","formato":"...","porque":"uma frase com o dado que justifica","data":"AAAA-MM-DD ou vazio"}]`;
}
// Reaproveitamento: a partir de um conteúdo aprovado, as versões que entram na fila de aprovação
export function promptReaproveitar(cl, legenda) {
  return `Você é roteirista da LND Produções. A partir deste conteúdo aprovado da empresa "${cl.name}", prepare as versões derivadas.
Legenda aprovada: "${String(legenda || "").slice(0, 1500)}"
Regras: sem preço, sem prometer resultado, sem link, sem telefone além de ${WHATS}, sem X/Twitter.
Responda só em JSON: {"carrossel":["slide 1 (capa, até 8 palavras)","slide 2",...até 7],"corte":"o trecho de até 15 segundos que mais prende e por quê","capa":"texto curto para a foto de capa (até 6 palavras)","google":"texto para o Google Meu Negócio, até 600 caracteres, com a chamada para o WhatsApp"}`;
}
export const parseJsonObj = t => { try { const m = String(t || "").match(/\{[\s\S]*\}/); const o = m ? JSON.parse(m[0]) : null; return o && typeof o === "object" ? o : null; } catch { return null; } };
// Radar (concorrentes e tendências): pesquisa na web pela IA, uma vez por semana por cliente
export function promptRadar(cl, concorrentes) {
  const i = cl.info || {};
  return `Pesquise na web, em português, para a empresa "${cl.name}"${i.segmento ? " (" + i.segmento + ")" : ""}${i.cidade ? " em " + i.cidade : ""}.
1) Concorrentes: ${concorrentes || "os principais do mesmo segmento e cidade"}. Procure ofertas, lançamentos ou posts que tiveram muita repercussão nos últimos 7 dias.
2) Tendências: formatos, áudios ou assuntos subindo agora nas redes para esse nicho no Brasil.
Só conte o que encontrou em fontes da última semana, com a fonte. Não invente número. Se não achar nada novo, devolva lista vazia.
Responda só em JSON: [{"tipo":"concorrente" ou "tendencia","titulo":"até 80 caracteres","resumo":"2 frases","fonte":"link","sugestao":"ideia de conteúdo de resposta, sem citar o concorrente pelo nome"}]`;
}
// Teste de capa: as redes não deixam mostrar duas capas no mesmo post pela API. O sistema alterna o estilo da capa entre os vídeos
// do cliente (A, B, A, B...) e compara as visualizações médias de cada estilo depois de pelo menos 4 vídeos de cada.
export const CAPA_ESTILOS = { A: "Rosto + até 4 palavras grandes", B: "Produto ou cena + pergunta curta" };
export function capaResultado(itens, min = 4) {
  const g = { A: [], B: [] };
  for (const x of itens) if (g[x.estilo]) g[x.estilo].push(Number(x.views) || 0);
  const med = a => a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : 0;
  const r = { A: { n: g.A.length, media: med(g.A) }, B: { n: g.B.length, media: med(g.B) } };
  r.vencedor = r.A.n >= min && r.B.n >= min ? (r.A.media >= r.B.media * 1.15 ? "A" : r.B.media >= r.A.media * 1.15 ? "B" : "empate") : "";
  return r;
}

// =================== Vendas ===================
export const CFG_VENDAS = () => ({
  followup: { ligado: true, dias: 3, toques: 3, porDia: 3 },
  proposta: { ligado: true, horas: 48, diaLembrete2: 5 },
  reativacao: { ligado: true, intervaloDias: 90 },
  upsell: { ligado: true, uso: 90, risco: 40 },
});
export const FOLLOWUP = [
  { assunto: "Re: {empresa} e a LND", msg: "Oi, {nome}! Aqui é a Gabi, da LND Produções.\n\nPassando para retomar a nossa conversa. Ficou alguma dúvida sobre como a LND pode cuidar dos vídeos {da_empresa}?\n\nSe preferir, é só responder este e-mail ou chamar no WhatsApp (21) 97013-1471.\n\nGabi · LND Produções" },
  { assunto: "Uma ideia para {empresa}", msg: "Oi, {nome}! Gabi de novo.\n\nSeparei uma ideia que costuma funcionar bem no seu segmento: vídeos curtos de bastidor, mostrando quem faz e como faz. Se quiser, a gente monta a primeira pauta junto, sem compromisso.\n\nÉ só responder aqui ou chamar no WhatsApp (21) 97013-1471.\n\nGabi · LND Produções" },
  { assunto: "Posso encerrar por aqui?", msg: "Oi, {nome}! Para não encher a sua caixa, este é o meu último e-mail sobre isso.\n\nQuando fizer sentido falar de vídeo para {empresa}, a LND está no WhatsApp (21) 97013-1471 e em producoeslnd.com.br.\n\nObrigada pela conversa!\nGabi · LND Produções" },
];
// No Direct: mensagem curta, para a Gabi mandar (a Meta não deixa mensagem automática depois de 24h)
export const FOLLOWUP_DM = [
  "Oi, {nome}! Aqui é a Gabi, da LND Produções. Passando para retomar a nossa conversa: ficou alguma dúvida sobre os vídeos {da_empresa}?",
  "Oi, {nome}! Separei uma ideia de vídeo de bastidor que costuma funcionar bem no seu segmento. Quer que eu mande a pauta, sem compromisso?",
  "Oi, {nome}! Para não te incomodar, essa é a minha última mensagem sobre isso. Quando quiser falar de vídeo, é só chamar aqui ou no WhatsApp (21) 97013-1471.",
];
export function proxToque(x, agora, cfg) { // x: prospecto com em.status "respondeu"
  const fu = x.fu || {};
  if (fu.parou || (fu.n || 0) >= Math.min(cfg.toques, FOLLOWUP.length)) return null;
  const base = fu.ult || x.em?.mudou || x.em?.respondeuEm || 0;
  return base && agora - base >= cfg.dias * 864e5 ? (fu.n || 0) : null;
}
export function lembreteProposta(d) { // { contato, item, validade, link, logo, segundo }
  const p = [d.segundo ? `A sua proposta de *${d.item}* vale até ${d.validade}. Depois disso o valor e a data podem mudar.` : `A sua proposta de *${d.item}* está pronta e esperando você.`,
    "No link você confere tudo, assina o contrato e paga na mesma página. Leva uns 2 minutos.", "Ficou alguma dúvida? Responda este e-mail ou chame a LND no WhatsApp " + WHATS + "."];
  return { subject: d.segundo ? `Sua proposta vence em breve · ${d.item} · LND Produções` : `Sua proposta está esperando · ${d.item} · LND Produções`, ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Ver a proposta", link: d.link, rodapeAviso: "Este link é seu: ele substitui o do e-mail anterior.", logo: d.logo }) };
}
export function promptReativ(prova) {
  return `Escreva o primeiro e-mail de uma campanha de reativação da LND Produções (produtora de vídeo e foto no Rio de Janeiro), assinado pela Gabi.
Para: clientes antigos e contatos que não fecharam. Use {nome} e {empresa} como marcadores.
Prova nova para citar (só isto, sem inventar número): ${prova || "a LND passou a cuidar das 8 redes com publicação automática e relatório mensal"}.
Regras: até 120 palavras, tom próximo, sem preço, sem prometer resultado, termine convidando a responder o e-mail ou chamar no WhatsApp ${WHATS}.
Responda só em JSON: {"assunto":"até 60 caracteres","msg":"texto com \\n entre parágrafos"}`;
}
export function upsell(d) { // { contato, empresa, plano, usados, limite, proximo:{nome, preco}, link, logo }
  const p = [`Neste mês a ${d.empresa || "sua empresa"} já usou *${d.usados} de ${d.limite}* conteúdos do ${d.plano || "plano"}${d.extras ? ` e pediu ${d.extras} ${d.extras === 1 ? "gravação extra" : "gravações extras"}` : ""}.`,
    d.proximo ? `Se fizer sentido ter mais conteúdo todo mês, o próximo plano é o *${d.proximo.nome}*${d.proximo.preco ? ", por " + d.proximo.preco + " ao mês, pela tabela da LND" : ""}.` : "Se fizer sentido ter mais conteúdo todo mês, a LND tem planos maiores.",
    "Sem pressa: é só responder este e-mail ou chamar no WhatsApp " + WHATS + " que a gente conversa."];
  return { subject: `Você está usando tudo do seu plano · LND Produções`, ...layout({ ola: ola(d.contato), paragrafos: p, botao: "Ver os planos", link: d.link, rodapeAviso: "", logo: d.logo }) };
}
export function riscoCancelamento(m) { // m: { usados, limite, dia, diasSemAprovar, ajustes }
  const motivos = [];
  if (m.limite && m.dia >= 20 && m.usados / m.limite * 100 < m.risco) motivos.push(`usou ${m.usados} de ${m.limite} conteúdos até o dia ${m.dia}`);
  if (m.diasSemAprovar >= 10) motivos.push(`não aprova nada há ${m.diasSemAprovar} dias`);
  if (m.ajustes >= 4) motivos.push(`pediu ${m.ajustes} ajustes nos últimos 30 dias`);
  return motivos;
}

// =================== Financeiro e operação ===================
export const CFG_FIN = () => ({
  nota: { ligado: true },
  das: { ligado: true, dia: 20 },
  fechamento: { ligado: true },
  anuncios: { ligado: true, piso: 50 },
  saude: { ligado: true },
  roteiro: { ligado: true },
});
export const PGMEI = "https://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/pgmei.app/Identificacao";
export function divergencias(C, Cant, hoje) { // C: CX.caixa do mês fechado; Cant: do mês anterior
  const out = [];
  const venc = Array.isArray(C.vencidos) ? C.vencidos : (C.pendentes || []).filter(x => x.venc && x.venc < hoje); // mesma lista do card "Em atraso" do Financeiro (caixa.mjs)
  if (venc.length) out.push(`${venc.length} ${venc.length === 1 ? "pagamento vencido" : "pagamentos vencidos"} ainda em aberto`);
  const semCli = (C.entradas || []).filter(x => !x.cid && !x.cliente);
  if (semCli.length) out.push(`${semCli.length} ${semCli.length === 1 ? "entrada sem cliente" : "entradas sem cliente"}`);
  const e = Number(C.entrou) || 0, ea = Number(Cant?.entrou) || 0;
  if (ea > 0 && Math.abs(e - ea) / ea > 0.5) out.push(`entradas ${e > ea ? "subiram" : "caíram"} mais de 50% em relação ao mês anterior`);
  return out;
}

/* ---------- validade da conta e Google nos posts (02/01/2027) ---------- */
// Redes com acesso curto que a Zernio renova sozinha (refresh token): a data que o provedor devolve
// é a do acesso atual (horas/1 dia), não um vencimento para o Léo agir. Mostrar "vale até hoje"
// logo depois de reconectar é alarme falso. Meta/LinkedIn dão acesso longo (~60 dias): aí a data vale.
export const REDES_RENOVA_SOZINHO = ["googlebusiness", "youtube", "tiktok", "pinterest"];
const REDES_ACESSO_LONGO = ["instagram", "facebook", "threads", "linkedin"];
// saude: { tokenValid, needsReconnect, tokenExpiresAt, expiresIn } da Zernio /accounts/health.
// Devolve o que a tela e os avisos devem usar: estado, se renova sozinho, a data exibível
// (null quando não há data real de vencimento) e se cabe aviso de vencimento.
export function validadeConta(saude = {}, platform = "", agora = Date.now()) {
  const exp = saude.tokenExpiresAt ? Date.parse(saude.tokenExpiresAt) : null;
  const expOk = exp && Number.isFinite(exp) ? exp : null;
  const dias = expOk ? (expOk - agora) / 864e5 : null;
  if (saude.tokenValid === false)
    return { estado: "reconectar", renovaSozinho: false, expiraExibido: null, venceEmDias: dias, aviso: null };
  const curto = REDES_RENOVA_SOZINHO.includes(platform) || (!REDES_ACESSO_LONGO.includes(platform) && Number(saude.expiresIn) > 0 && Number(saude.expiresIn) < 3 * 864e5);
  // acesso curto válido (mesmo com a data de hoje ou já passada no papel): renova sozinho, sem data falsa
  if (curto && (dias === null || dias < 2))
    return { estado: "renova", renovaSozinho: true, expiraExibido: null, venceEmDias: null, aviso: null };
  // needsReconnect sozinho na v2 também acende por permissão/anúncio, com o token válido: atenção, não "reconecte"
  if (saude.needsReconnect && dias !== null && dias > 7)
    return { estado: "atencao", renovaSozinho: curto, expiraExibido: curto ? null : saude.tokenExpiresAt, venceEmDias: curto ? null : dias, aviso: null };
  if (dias !== null && dias <= 0)
    return { estado: "vencida", renovaSozinho: false, expiraExibido: saude.tokenExpiresAt, venceEmDias: dias, aviso: { marco: 0, dias: 0 } };
  const aviso = dias === null ? null : dias <= 1 ? { marco: 1, dias: Math.ceil(dias) } : dias <= 3 ? { marco: 3, dias: Math.ceil(dias) } : dias <= 7 ? { marco: 7, dias: Math.ceil(dias) } : null;
  return { estado: aviso ? "vence" : "ok", renovaSozinho: curto, expiraExibido: curto && dias !== null && dias < 2 ? null : (saude.tokenExpiresAt || null), venceEmDias: dias, aviso };
}
// Texto do Google a partir da legenda aprovada: sem hashtags, até 1.500 caracteres.
export const textoGoogle = t => String(t || "").replace(/(^|\s)#[^\s#]+/g, "$1").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 1500);
const urlHttps = u => /^https:\/\//.test(String(u || "")) ? String(u) : "";
// Destino Google Meu Negócio de um post: entra por padrão (foto E vídeo), sem depender de versão
// gerada; só fica fora se a aprovação marcou "não sai" (usar === false) ou se não há mídia.
// media: mídia do post principal no Google. extra: segundo post só no Google com a outra mídia
// (vídeo com capa = vídeo no principal + foto da capa; carrossel com vídeo = foto + vídeo),
// para o Google receber foto e vídeo sem duplicar o post das outras redes.
export function googleDestino(p = {}, vs = null) {
  const v = vs && typeof vs === "object" ? vs.googlebusiness : null;
  if (v && v.usar === false) return { entra: false, motivo: "fora por escolha na aprovação", media: null, extra: null, texto: "" };
  const texto = (v?.texto && String(v.texto).trim()) || textoGoogle(p.caption);
  const media = Array.isArray(p.media) ? p.media : [], tipos = Array.isArray(p.mediaTipos) ? p.mediaTipos : [];
  const capa = urlHttps(p.capa) || (urlHttps(p.thumb) && !/\.(mp4|mov)(\?|$)/i.test(p.thumb) ? urlHttps(p.thumb) : "");
  if (media.length > 1) { // carrossel: o Google recebe 1 foto (1ª imagem ou capa) e, havendo vídeo, o vídeo em post próprio
    const iFoto = tipos.findIndex(t => t === "image"), iVideo = tipos.findIndex(t => t === "video");
    const foto = (iFoto >= 0 && urlHttps(media[iFoto])) || capa;
    const video = iVideo >= 0 ? urlHttps(media[iVideo]) : "";
    if (foto) return { entra: true, motivo: "", media: [{ url: foto, type: "image" }], extra: video ? { url: video, type: "video" } : null, texto };
    if (video) return { entra: true, motivo: "", media: [{ url: video, type: "video" }], extra: null, texto };
    return { entra: false, motivo: "sem mídia para o Google", media: null, extra: null, texto };
  }
  const url = urlHttps(p.mediaUrl);
  if (!url) return { entra: false, motivo: "sem mídia para o Google", media: null, extra: null, texto };
  if (p.kind === "video") return { entra: true, motivo: "", media: [{ url, type: "video" }], extra: capa ? { url: capa, type: "image" } : null, texto };
  return { entra: true, motivo: "", media: [{ url, type: "image" }], extra: null, texto };
}
// Resultados por rede: toda rede conectada das 8 aparece, mesmo zerada (o Google sumia da tela
// quando não tinha métrica no período). X nunca entra.
export function resultadosPorRede(byNet = {}, conectadas = [], zero = () => ({})) {
  const out = {};
  for (const r of conectadas || []) if (REDES_8.includes(r)) out[r] = byNet[r] || zero();
  for (const [r, m] of Object.entries(byNet || {})) if (r !== "twitter" && !(r in out)) out[r] = m;
  if (!Object.keys(out).length) for (const r of REDES_8) out[r] = zero();
  return Object.entries(out).map(([platform, m]) => ({ platform, m }))
    .sort((a, b) => ((b.m.views || 0) + (b.m.impressions || 0)) - ((a.m.views || 0) + (a.m.impressions || 0)) || REDES_8.indexOf(a.platform) - REDES_8.indexOf(b.platform));
}
