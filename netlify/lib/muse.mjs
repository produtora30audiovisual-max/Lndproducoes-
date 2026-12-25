// API do Muse (Bloco 4, 25/12): o Muse lê o sistema e entrega conteúdo e prospectos para aprovação.
// Chave Bearer gerada no Painel (só administrador), guardada só como hash, revogável, com escopos separados.
// Nada publica nem dispara sem o ok do Léo: conteúdo e prospecto entram "para aprovar"; a aprovação pelo Muse
// só vale com o escopo "aprovar" e fica no registro com quem aprovou e quando.
import crypto from "node:crypto";

export const ESCOPOS = {
  leitura: { nome: "Leitura", desc: "lê resumo do dia, fila, contas, prospecção, tráfego, agenda, histórico e relatórios" },
  escrita: { nome: "Escrita", desc: "manda conteúdo e prospectos para a fila de aprovação (nada publica nem dispara)" },
  aprovar: { nome: "Aprovar", desc: "registra a aprovação ou rejeição que você deu no chat do Muse, com quem e quando" },
  financeiro: { nome: "Financeiro", desc: "lê o financeiro resumido (recebido, a receber, atrasado)" },
  clientes: { nome: "Memória dos clientes", desc: "lê preferências, tom, histórico e pendências de cada cliente" },
};
export const PREFIXO = "lnd_muse_";
export const geraChave = () => PREFIXO + crypto.randomBytes(24).toString("base64url");
export const hashChave = k => crypto.createHash("sha256").update(String(k || "")).digest("hex");
export const chaveDoPedido = req => { const h = req.headers.get("authorization") || ""; const m = /^Bearer\s+(\S+)$/i.exec(h); return m ? m[1] : ""; };
export const mostraChave = k => String(k || "").slice(0, PREFIXO.length + 4) + "…";
export const limpaEscopos = a => [...new Set([].concat(a || []).map(String).filter(s => ESCOPOS[s]))];

// Eventos que vão para o webhook do Muse (tipo, horário e resumo, sem telefone, e-mail ou valor de cliente)
export const EVENTOS = {
  lead_quente: "Lead quente (contato pelo site, pedido de teste ou Direct que pede a equipe)",
  resposta_prospecto: "Prospecto respondeu",
  post_falhou: "Post que falhou ao publicar",
  fila_vazia: "Fila de posts vazia",
  token_vencendo: "Conexão de rede vencendo em até 7 dias ou pedindo para conectar de novo",
  saldo_anuncio_baixo: "Anúncio sem saldo, sem pagamento ou parado (abaixo de R$ 50 quando a plataforma informa o saldo)",
  pagamento_recebido: "Pagamento recebido",
  pedido_conteudo: "A IA interna falhou e o pedido foi para o Muse gerar",
  conteudo_para_aprovar: "Conteúdo do Muse chegou para aprovar",
};
// Tira o que não precisa ir para fora: telefone, e-mail, CPF/CNPJ e valores em R$
export const limpa = t => String(t || "")
  .replace(/[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/g, "[e-mail]")
  .replace(/\b\d{2,3}\.?\d{3}\.?\d{3}[/-]?\d{0,4}-?\d{2}\b/g, "[documento]")
  .replace(/(?:\+?55[\s.-]?)?\(?\b\d{2}\)?[\s.-]?9?\d{4}[\s.-]?\d{4}\b/g, "[telefone]")
  .replace(/R\$\s?[\d.,]+/g, "[valor]")
  .replace(/\s+/g, " ").trim().slice(0, 240);
// Aviso do sistema -> evento do Muse (ou null)
export function eventoDeAviso(n) {
  const k = n?.kind, t = String(n?.title || "");
  if (k === "lead") return { tipo: "lead_quente", resumo: t };
  if (k === "direct" && /contrata|equipe responder/i.test(t)) return { tipo: "lead_quente", resumo: t };
  if (k === "prospeccao" && /respondeu/i.test(t)) return { tipo: "resposta_prospecto", resumo: t };
  if (k === "fila") return { tipo: "fila_vazia", resumo: t };
  if (k === "venda" && /^(Nova venda|Assinatura renovada)/i.test(t)) return { tipo: "pagamento_recebido", resumo: t.replace(/:.*$/, "") };
  if (k === "financeiro" && /^Recibo enviado/i.test(t)) return { tipo: "pagamento_recebido", resumo: "Pagamento registrado no Financeiro" };
  if (k === "anuncio" && /saldo|sem pagamento|parado/i.test(t)) return { tipo: "saldo_anuncio_baixo", resumo: t };
  return null;
}
export const assina = (segredo, corpo) => "sha256=" + crypto.createHmac("sha256", segredo).update(corpo).digest("hex");

// Conteúdo pronto do Muse (tema, slides/textos, legenda, versões por rede, horário)
const txt = (v, n) => String(v ?? "").replace(/\r/g, "").trim().slice(0, n);
const okUrl = u => /^https:\/\/[^\s]+$/i.test(String(u || "")) ? String(u) : "";
export function leConteudo(b) {
  const tema = txt(b?.tema, 200), legenda = txt(b?.legenda, 2200);
  if (!tema && !legenda) throw new Error("Mande pelo menos o tema ou a legenda.");
  const slides = (Array.isArray(b?.slides) ? b.slides : []).slice(0, 10).map(s => typeof s === "string" ? { texto: txt(s, 600) } : { titulo: txt(s?.titulo, 160), texto: txt(s?.texto, 600) }).filter(s => s.texto || s.titulo);
  const versoes = {};
  if (b?.versoes && typeof b.versoes === "object") for (const [r, v] of Object.entries(b.versoes).slice(0, 12)) {
    if (!v || typeof v !== "object") continue;
    versoes[String(r).slice(0, 20)] = { texto: txt(v.texto ?? v.legenda, 5000), ...(v.titulo ? { titulo: txt(v.titulo, 100) } : {}), ...(v.board ? { board: txt(v.board, 80) } : {}), ...(v.usar === false ? { usar: false } : {}), ...(v.botao ? { botao: v.botao === "whatsapp" ? "whatsapp" : "site" } : {}) };
  }
  const data = /^\d{4}-\d\d-\d\d$/.test(b?.data || "") ? b.data : "", hora = /^\d\d:\d\d$/.test(b?.hora || "") ? b.hora : "";
  const midias = [].concat(b?.midias || b?.mediaUrls || (b?.mediaUrl ? [b.mediaUrl] : [])).map(okUrl).filter(Boolean).slice(0, 10);
  const kind = ["video", "image", "carousel"].includes(b?.formato) ? b.formato : midias.length > 1 ? "carousel" : /\.(mp4|mov|webm)(\?|$)/i.test(midias[0] || "") ? "video" : "image";
  return { tema, slides, legenda, versoes, data, hora, midias, kind, tipo: txt(b?.tipo, 40), cliente: txt(b?.cliente, 40), pedidoId: txt(b?.pedidoId, 40), obs: txt(b?.obs, 600) };
}

// Texto curto para o Atalho da Siri (lido em voz alta): sem nome de cliente, sem valor de cliente
export function textoVoz(d) {
  const n = (x, um, varios) => `${x} ${x === 1 ? um : varios}`;
  const partes = [];
  partes.push(d.fila.hoje ? `Hoje tem ${n(d.fila.hoje, "publicação", "publicações")} na fila` : "Hoje não tem publicação na fila");
  if (d.fila.proxima) partes.push(`a próxima sai ${d.fila.proxima}`);
  if (d.falhas) partes.push(`${n(d.falhas, "post falhou", "posts falharam")} nos últimos 7 dias`);
  partes.push(d.leads ? `${n(d.leads, "lead quente esperando", "leads quentes esperando")}` : "nenhum lead quente esperando");
  if (d.paraAprovar) partes.push(`${n(d.paraAprovar, "item", "itens")} para você aprovar`);
  if (d.anuncios) partes.push(d.anuncios);
  return "Léo, " + partes.join(". ").replace(/^(.)/, c => c.toLowerCase()) + ".";
}
