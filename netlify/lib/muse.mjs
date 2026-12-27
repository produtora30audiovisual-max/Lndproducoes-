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
// Versões por rede do Muse (25/12): aceita o nome da rede como o Muse escrever (x, google, youtube shorts...),
// o texto direto ("instagram": "texto") ou em objeto ({ texto | legenda | conteudo, titulo }), e também uma lista
// ([{ rede, texto }]). Diz quais foram salvas e quais não, e por quê. Nada some em silêncio.
const REDE_NOME = { instagram: "instagram", ig: "instagram", insta: "instagram", tiktok: "tiktok", tik_tok: "tiktok",
  youtube: "youtube", yt: "youtube", youtubeshorts: "youtube", youtube_shorts: "youtube", shorts: "youtube",
  threads: "threads", facebook: "facebook", fb: "facebook", linkedin: "linkedin", pinterest: "pinterest",
  googlebusiness: "googlebusiness", google: "googlebusiness", gmn: "googlebusiness", googlemeunegocio: "googlebusiness", google_meu_negocio: "googlebusiness", meunegocio: "googlebusiness", gbp: "googlebusiness", googlemybusiness: "googlebusiness",
  twitter: "twitter", x: "twitter" };
export const redeDoMuse = r => REDE_NOME[String(r || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\s.-]+/g, "_").replace(/^_|_$/g, "")] || REDE_NOME[String(r || "").toLowerCase().replace(/[^a-z]/g, "")] || "";
export function leVersoes(b) {
  let src = b?.versoes ?? b?.versoesPorRede ?? b?.versions ?? null;
  const versoes = {}, versoesSalvas = [], versoesIgnoradas = [];
  if (src == null) return { versoes, versoesSalvas, versoesIgnoradas };
  if (Array.isArray(src)) src = Object.fromEntries(src.map((v, i) => [v?.rede ?? v?.redeSocial ?? v?.plataforma ?? v?.platform ?? ("item " + (i + 1)), v]));
  if (typeof src !== "object") { versoesIgnoradas.push({ rede: "versoes", motivo: 'o campo "versoes" precisa ser um objeto por rede, ex.: { "instagram": { "texto": "..." } }' }); return { versoes, versoesSalvas, versoesIgnoradas }; }
  for (const [r0, v] of Object.entries(src).slice(0, 20)) {
    const r = redeDoMuse(r0);
    if (!r) { versoesIgnoradas.push({ rede: String(r0).slice(0, 30), motivo: "rede não reconhecida (use instagram, tiktok, youtube, threads, facebook, linkedin, pinterest, google ou x)" }); continue; }
    const o = typeof v === "string" ? { texto: v } : v && typeof v === "object" ? v : null;
    const texto = o ? txt(o.texto ?? o.legenda ?? o.conteudo ?? o.content ?? o.text ?? o.caption ?? o.descricao, 5000) : "";
    if (!texto) { versoesIgnoradas.push({ rede: String(r0).slice(0, 30), motivo: 'sem texto (mande o texto direto ou em "texto")' }); continue; }
    if (versoes[r]) { versoesIgnoradas.push({ rede: String(r0).slice(0, 30), motivo: "repetida: já veio uma versão para " + r }); continue; }
    const tit = o.titulo ?? o.title;
    versoes[r] = { texto, ...(tit ? { titulo: txt(tit, 100) } : {}), ...(o.board || o.pasta ? { board: txt(o.board || o.pasta, 80) } : {}), ...(o.usar === false ? { usar: false } : {}), ...(o.botao ? { botao: o.botao === "whatsapp" ? "whatsapp" : "site" } : {}), doMuse: true };
    versoesSalvas.push(r);
  }
  return { versoes, versoesSalvas, versoesIgnoradas };
}
// (26/12, pedido do Léo) post de foto sempre leva a versão do Google Meu Negócio, quando o cliente tem o Google conectado:
// sem ela o post não sai no Google. Vídeo não entra (o Google não aceita vídeo).
export const faltaGoogle = (kind, versoes) => ["image", "carousel"].includes(kind) && !versoes?.googlebusiness;
export const MSG_FALTA_GOOGLE = 'Faltou a versão do Google Meu Negócio. Post de foto precisa de "google": { "texto": "post curto, sem hashtags", "botao": "site" ou "whatsapp" } dentro de "versoes" (até 1.500 caracteres). Se o post não combina com o Google, mande o texto mesmo assim com "usar": false. Nada foi salvo: mande de novo com a versão do Google.';
export function leConteudo(b) {
  const tema = txt(b?.tema, 200), legenda = txt(b?.legenda, 2200);
  if (!tema && !legenda) throw new Error("Mande pelo menos o tema ou a legenda.");
  const slides = (Array.isArray(b?.slides) ? b.slides : []).slice(0, 10).map(s => typeof s === "string" ? { texto: txt(s, 600) } : { titulo: txt(s?.titulo, 160), texto: txt(s?.texto, 600) }).filter(s => s.texto || s.titulo);
  const { versoes, versoesSalvas, versoesIgnoradas } = leVersoes(b);
  const data = /^\d{4}-\d\d-\d\d$/.test(b?.data || "") ? b.data : "", hora = /^\d\d:\d\d$/.test(b?.hora || "") ? b.hora : "";
  // as mídias são lidas e conferidas à parte (leMidias, confereLink e kindDe), antes de salvar
  const midias = [], kind = "image";
  return { tema, slides, legenda, versoes, versoesSalvas, versoesIgnoradas, data, hora, midias, kind, tipo: txt(b?.tipo, 40), cliente: txt(b?.cliente, 40), pedidoId: txt(b?.pedidoId, 40), obs: txt(b?.obs, 600) };
}

// ---------- Mídias do conteúdo do Muse (25/12): imagem e vídeo junto com tema e legenda ----------
// Aceita, em "midias" (ou "imagens"), na ordem dos slides:
//   { "nome": "slide-1.jpg", "tipo": "image/jpeg", "base64": "..." }  (também data:image/jpeg;base64,...)
//   { "url": "https://...", "tipo": "video/mp4" }  ou só "https://..."  (arquivo já enviado, por exemplo pelo POST /api/muse/midias)
// Nada é descartado em silêncio: mídia fora da regra devolve erro dizendo qual e por quê.
export const MIDIA_LIM = { arquivos: 10, imagem: 8 * 1024 * 1024, video: 100 * 1024 * 1024 };
export const MIDIA_TIPOS = { "image/jpeg": "JPG", "image/png": "PNG", "video/mp4": "MP4" };
const MB = n => (n / 1024 / 1024).toFixed(1).replace(".", ",") + " MB";
const extDe = t => ({ "image/jpeg": "jpg", "image/png": "png", "video/mp4": "mp4" })[t] || "bin";
const normTipo = t => { const x = String(t || "").trim().toLowerCase().split(";")[0]; return x === "image/jpg" || x === "jpg" || x === "jpeg" ? "image/jpeg" : x === "png" ? "image/png" : x === "mp4" ? "video/mp4" : x; };
// Tipo de verdade, pelos primeiros bytes do arquivo (não pelo nome nem pelo tipo declarado)
export function tipoReal(buf) {
  if (!buf || buf.length < 4) return null;
  if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return "image/jpeg";
  if (buf.length >= 8 && [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A].every((v, i) => buf[i] === v)) return "image/png";
  if (buf.length >= 12 && buf.toString("latin1", 4, 8) === "ftyp") return buf.toString("latin1", 8, 12) === "qt  " ? "video/quicktime" : "video/mp4";
  if (buf.length >= 12 && buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  if (buf.toString("latin1", 0, 3) === "GIF") return "image/gif";
  return null;
}
const nomeTipo = t => MIDIA_TIPOS[t] || t || "formato desconhecido";
// Confere tipo real, tipo declarado e tamanho. Devolve a mensagem de erro (ou "").
export function confereArquivo({ n, nome, tipoDeclarado }, real, bytes) {
  const q = `Mídia ${n} (${nome})`;
  if (!real || !MIDIA_TIPOS[real]) return `${q}: o arquivo não é JPG, PNG nem MP4 de verdade${real ? ` (é ${nomeTipo(real)})` : ""}. Aceito: image/jpeg, image/png e video/mp4.`;
  if (tipoDeclarado && tipoDeclarado !== real) return `${q}: veio declarada como ${tipoDeclarado}, mas o arquivo é ${real}. Corrija o "tipo" ou o arquivo.`;
  const lim = real.startsWith("video/") ? MIDIA_LIM.video : MIDIA_LIM.imagem;
  if (bytes != null && bytes > lim) return `${q}: tem ${MB(bytes)} e o limite é ${real.startsWith("video/") ? "100 MB por vídeo" : "8 MB por imagem"}.`;
  if (bytes === 0) return `${q}: o arquivo está vazio.`;
  return "";
}
export function leMidias(b) {
  const lista = [b?.midias, b?.imagens, b?.mediaUrls].find(x => Array.isArray(x) && x.length) || (b?.mediaUrl ? [b.mediaUrl] : []);
  if (lista.length > MIDIA_LIM.arquivos) throw new Error(`Vieram ${lista.length} mídias e o limite é ${MIDIA_LIM.arquivos} por conteúdo. Nada foi salvo.`);
  const itens = [], vistos = new Map();
  lista.forEach((m, i) => {
    const n = i + 1;
    let url = "", b64 = "", nome = "", tipo = "";
    if (typeof m === "string") { if (/^https:\/\//i.test(m)) url = m; else b64 = m; }
    else if (m && typeof m === "object") {
      url = String(m.url || m.link || "");
      b64 = String(m.base64 || m.dados || m.conteudo || m.content || m.data || m.arquivo || "");
      nome = String(m.nome || m.name || m.filename || m.arquivoNome || "");
      tipo = String(m.tipo || m.type || m.mime || m.mimeType || m.contentType || "");
    } else throw new Error(`Mídia ${n}: formato não reconhecido. Mande { "nome", "tipo", "base64" } ou { "url" }. Nada foi salvo.`);
    const du = /^data:([^;,]+);base64,/i.exec(b64);
    if (du) { if (!tipo) tipo = du[1]; b64 = b64.slice(du[0].length); }
    const tipoDeclarado = tipo ? normTipo(tipo) : "";
    nome = (nome.replace(/[^\w.\- ]+/g, "").trim().slice(0, 80)) || `midia-${n}.${extDe(tipoDeclarado)}`;
    const q = `Mídia ${n} (${nome})`;
    if (url) {
      if (!/^https:\/\/[^\s<>"]+$/i.test(url)) throw new Error(`${q}: o link precisa começar com https:// e não pode ter espaço. Nada foi salvo.`);
      itens.push({ n, nome, tipoDeclarado, url: url.slice(0, 1000) }); return;
    }
    const limpo = b64.replace(/\s+/g, "");
    if (!limpo) throw new Error(`${q}: sem conteúdo. Mande o arquivo em "base64" ou o link em "url". Nada foi salvo.`);
    if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(limpo)) throw new Error(`${q}: o base64 está quebrado (tem caractere que não é de base64). Nada foi salvo.`);
    const buf = Buffer.from(limpo.replace(/-/g, "+").replace(/_/g, "/"), "base64");
    const real = tipoReal(buf), erro = confereArquivo({ n, nome, tipoDeclarado }, real, buf.length);
    if (erro) throw new Error(erro + " Nada foi salvo.");
    const h = crypto.createHash("sha256").update(buf).digest("hex");
    if (vistos.has(h)) throw new Error(`${q}: é o mesmo arquivo da mídia ${vistos.get(h)}. Mande cada slide uma vez. Nada foi salvo.`);
    vistos.set(h, n);
    if (nome.startsWith("midia-") && !tipoDeclarado) nome = `midia-${n}.${extDe(real)}`;
    itens.push({ n, nome, tipo: real, bytes: buf.length, buf });
  });
  return itens;
}
// Link de arquivo já enviado: lê só o começo (Range) para conferir o tipo real e o tamanho
export async function confereLink(m, fetchFn, ms = 8000) {
  const q = `Mídia ${m.n} (${m.nome})`;
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms);
  let r, buf;
  try {
    r = await fetchFn(m.url, { headers: { Range: "bytes=0-63" }, signal: ctl.signal, redirect: "follow" });
    if (!r.ok) throw new Error(`o link respondeu ${r.status}`);
    const rd = r.body?.getReader ? r.body.getReader() : null;
    if (rd) { const { value } = await rd.read(); buf = Buffer.from(value || []); try { await rd.cancel(); } catch {} }
    else buf = Buffer.from(await r.arrayBuffer()).subarray(0, 64);
  } catch (err) { throw new Error(`${q}: não consegui abrir o link (${ctl.signal.aborted ? "demorou demais" : err.message}). Nada foi salvo.`); }
  finally { clearTimeout(tm); }
  const cr = /\/(\d+)\s*$/.exec(r.headers.get("content-range") || ""), cl = Number(r.headers.get("content-length"));
  const bytes = cr ? Number(cr[1]) : r.status === 200 && cl > 0 ? cl : null;
  const real = tipoReal(buf), erro = confereArquivo(m, real, bytes);
  if (erro) throw new Error(erro + " Nada foi salvo.");
  return { tipo: real, bytes, aviso: bytes == null ? `${q}: o link não informou o tamanho, então não deu para conferir o limite.` : "" };
}
// Formato do post pelas mídias conferidas. Carrossel de vídeos (27/12, padrão oficial da LND): até 10 MP4
// (ou misturado com JPG/PNG), na ordem dos slides. Um vídeo sozinho continua sendo post de vídeo.
export function kindDe(itens) {
  if (!itens.length) return "image";
  const vid = itens.filter(m => m.tipo === "video/mp4").length;
  return itens.length > 1 ? "carousel" : vid ? "video" : "image";
}
export const temVideo = itens => (itens || []).some(m => String(m?.tipo || "").startsWith("video/"));
// Capa do carrossel de vídeos: imagem (JPG ou PNG) do 1º slide. Vai para as redes que não aceitam carrossel de vídeo
// (Facebook, LinkedIn, X, TikTok, Pinterest e Google Meu Negócio), cada uma com a versão dela.
// Aceita em "capa": { "nome", "tipo", "base64" }, { "url" } ou o link direto. Se o 1º slide já é imagem, ela é a capa.
export function leCapa(b) {
  const c = b?.capa ?? b?.cover ?? b?.thumbnail ?? null;
  if (c == null || c === "") return null;
  if (typeof c !== "string" && (typeof c !== "object" || Array.isArray(c))) throw new Error('Capa: formato não reconhecido. Mande { "nome", "tipo", "base64" } ou { "url" }. Nada foi salvo.');
  let m; try { [m] = leMidias({ midias: [typeof c === "string" ? c : { nome: "capa.jpg", ...c }] }); } catch (err) { throw new Error(String(err.message).replace(/^Mídia 1 /, "Capa ")); }
  m.nome = /^midia-1\./.test(m.nome) ? "capa." + extDe(m.tipo || m.tipoDeclarado || "image/jpeg") : m.nome;
  if (!m.url && !String(m.tipo).startsWith("image/")) throw new Error(`Capa (${m.nome}): precisa ser imagem JPG ou PNG, não vídeo. Nada foi salvo.`);
  m.capa = true;
  return m;
}
export const MSG_FALTA_CAPA = 'Carrossel que começa com vídeo precisa da capa do 1º slide em "capa": { "nome": "capa.jpg", "tipo": "image/jpeg", "base64": "..." } ou { "url": "https://..." } (JPG ou PNG, até 8 MB). Ela vai para as redes que não aceitam carrossel de vídeo (Facebook, LinkedIn, X, TikTok, Pinterest e Google Meu Negócio). Nada foi salvo.';
export const extDaMidia = extDe;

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
