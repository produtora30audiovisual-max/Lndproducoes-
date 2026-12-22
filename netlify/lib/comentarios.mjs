// Respostas automáticas de comentários (por cliente). Só as partes sem rede, para testar sem Zernio nem IA.
// As chamadas ficam em functions/api.mjs (autoReplyStep).
import { achaUrls, achaValores, marca } from "./dmbot.mjs";

// Redes em que a Zernio deixa ler e responder comentários. Pinterest não tem comentários pela API.
export const COM_REDES = ["instagram", "facebook", "tiktok", "youtube", "linkedin", "threads"];
export const COM_NOME = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn", threads: "Threads" };
// Teto de respostas por rede por dia (além do teto geral de 60 por cliente). Fora do Instagram e do Facebook o teto é
// menor e cada post recebe no máximo 3 respostas por rodada: resposta em série é o que os filtros de spam das redes olham.
export const COM_LIM_REDE = { instagram: 30, facebook: 30, tiktok: 15, youtube: 15, linkedin: 10, threads: 15 };
export const COM_POR_POST = { instagram: 6, facebook: 6, tiktok: 3, youtube: 3, linkedin: 3, threads: 3 };
export const COM_LIMITE_DIA = 60;

// Redes ligadas na resposta automática deste cliente: todas, menos as que a equipe desmarcou
export function redesLigadas(autoReply = {}) {
  const r = autoReply?.redes || {};
  return COM_REDES.filter(p => r[p] !== false);
}

// O que fazer quando a Zernio recusa a resposta de um comentário
// pausa: deixa a conta parada por um tempo (ms) para não insistir; refaz: não marca o comentário como visto (tenta na próxima rodada)
export function erroComentario(status, texto, rede) {
  const t = String(texto || "");
  if (status === 429 || /rate.?limit|too many/i.test(t)) return { pausa: 2 * 3600e3, refaz: true, motivo: `a ${COM_NOME[rede] || rede} pediu para ir mais devagar: a resposta automática dessa rede para por 2 h` };
  if (/PLATFORM_LIMITATION/i.test(t) || (rede === "tiktok" && status === 400))
    return { pausa: 24 * 3600e3, motivo: rede === "tiktok" ? "o TikTok só deixa responder comentários quando a conta está conectada pelo app TikTok for Business. Reconecte o TikTok em Contas" : "essa rede não deixa responder comentários por aqui" };
  if (status === 403 || /read.?only/i.test(t)) return { pausa: 24 * 3600e3, motivo: "a conta foi conectada só para leitura. Reconecte essa rede em Contas, com permissão de comentários" };
  if (status === 409 || /parked/i.test(t)) return { pausa: 24 * 3600e3, motivo: "a conta está pausada na Zernio. Reative a conta para voltar a responder" };
  if (status === 422) return { motivo: "a rede não aceitou (post antigo, comentário apagado ou conversa travada)" };
  return { motivo: t.slice(0, 160) || "erro " + status };
}

// Trava depois da IA: comentário é público, então nada de valor, link, telefone fora do combinado nem custo interno.
// Devolve o motivo do bloqueio, ou "" se a resposta pode sair.
export function travaComentario(resposta, { whatsapp = "" } = {}) {
  const r = String(resposta || "");
  if (!r.trim()) return "resposta vazia";
  if (r.length > 300) return "resposta longa demais";
  if (achaValores(r).length || /\bR\$|\d+\s*%|\bdesconto\b|\bgr[aá]tis\b|\bpromo[cç][aã]o\b/i.test(r)) return "resposta citava valor ou promoção (bloqueada)";
  if (achaUrls(r).length || /https?:|wa\.me/i.test(r)) return "resposta tinha link (bloqueada)";
  if (/@[\w.-]+\.[a-z]{2,}/i.test(r)) return "resposta tinha e-mail (bloqueada)";
  const dig = (r.match(/\d[\d\s().-]{7,}\d/g) || []).map(x => x.replace(/\D/g, ""));
  const wa = String(whatsapp || "").replace(/\D/g, "").replace(/^55/, "");
  if (dig.some(d => d.length >= 8 && !(wa && (d.replace(/^55/, "") === wa)))) return "resposta tinha um telefone diferente do WhatsApp oficial (bloqueada)";
  if (/\b(transporte|alimenta[cç][aã]o|uber|combust[ií]vel|mcoferta|cach[eê])\b/i.test(r)) return "resposta citava custo interno (bloqueada)";
  if (/\b(sou (uma )?(pessoa|humana?)|n[aã]o sou (um )?(rob[oô]|bot|ia))\b/i.test(r)) return "resposta dizia ser humana (bloqueada)";
  return "";
}

// Para onde o comentário convida a pessoa: o Direct/inbox onde a atendente responde, ou o WhatsApp escrito por extenso (sem link)
export function convite(rede, { dmRedes = [], wa = "" } = {}) {
  const fmt = d => { d = String(d || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : ""; };
  const w = fmt(wa);
  if (rede === "instagram" && dmRedes.includes("instagram")) return "chamar no Direct" + (w ? ` ou no WhatsApp ${w}` : "");
  if (rede === "facebook" && dmRedes.includes("facebook")) return "mandar mensagem para a página (Messenger)" + (w ? ` ou chamar no WhatsApp ${w}` : "");
  if (w) return `chamar no WhatsApp ${w}`;
  if (rede === "instagram") return "chamar no Direct";
  if (rede === "facebook") return "mandar mensagem para a página";
  return "mandar mensagem para a gente";
}

// Mesma resposta duas vezes no mesmo dia e na mesma rede parece robô de spam: a segunda não sai
export const marcaResposta = t => marca(String(t || "").replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/[!.,]+/g, ""));
