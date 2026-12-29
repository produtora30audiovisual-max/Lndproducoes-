// Arquivos no card da Produção (26/12): MATERIAL BRUTO e VÍDEO PRONTO andam dentro do card, de quem grava até a aprovação.
// Funções puras: regras de tipo, tamanho, permissão, histórico e o que cada perfil pode ver.
// Os arquivos ficam no Netlify Blobs (store "lnd-arquivos"), em pedaços de PARTE bytes (cabe no limite de 6 MB da função).

import crypto from "node:crypto";

export const PARTE = 3_500_000;                  // cada pedaço que sobe e que o navegador baixa (mesmo tamanho provado na aba Site)
export const MAX_ARQ = 5 * 1024 ** 3;            // 5 GB por arquivo
export const MAX_POR_AREA = 60;                  // arquivos por área em cada card
export const LIMITE_PADRAO_GB = 10;              // GB por mês que passam pelo sistema (subida + baixa), o admin muda
export const LINK_HORAS = 12;                    // validade do link de baixar ou assistir
export const AREAS = { bruto: "Material bruto", pronto: "Vídeo pronto" };

const EXT = {
  video: ["mp4", "mov", "m4v", "mts", "m2ts", "mxf", "avi", "mkv", "braw", "r3d", "crm", "insv", "360", "lrf"],
  foto: ["jpg", "jpeg", "png", "heic", "heif", "webp", "tif", "tiff", "dng", "cr2", "cr3", "nef", "arw", "raf", "orf", "rw2"],
  audio: ["wav", "mp3", "m4a", "aac", "aif", "aiff", "flac"]
};
const EXT_PRONTO = ["mp4", "mov", "m4v", "jpg", "jpeg", "png"];
const MIME = { mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav" };

export const extDe = nome => (String(nome || "").toLowerCase().match(/\.([a-z0-9]{2,5})$/) || [])[1] || "";
export const tipoDe = nome => { const e = extDe(nome); return Object.keys(EXT).find(k => EXT[k].includes(e)) || null; };
export const mimeDe = nome => MIME[extDe(nome)] || "application/octet-stream";
// assistir no navegador: só o que o navegador toca (o resto é só baixar)
export const tocaNoNavegador = nome => ["mp4", "m4v", "mov", "jpg", "jpeg", "png", "webp", "mp3", "m4a", "wav"].includes(extDe(nome));

const limpaNome = s => String(s || "").normalize("NFC").replace(/[\u0000-\u001f\u007f/\\<>:"|?*]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
export const gb = n => (n / 1024 ** 3).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " GB";
export const tamTxt = n => n >= 1024 ** 3 ? gb(n) : n >= 1024 ** 2 ? Math.round(n / 1024 ** 2) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";

// 1º passo do envio: nome, tamanho e data do arquivo. Devolve o que vale ou erro em português.
export function cleanInicio(b, area) {
  if (!AREAS[area]) throw new Error("Área inválida.");
  const nome = limpaNome(b?.nome), tamanho = Number(b?.tamanho), mod = Number(b?.mod) || 0;
  if (!nome || !extDe(nome)) throw new Error("O arquivo precisa ter nome com extensão (ex.: video.mp4).");
  if (!(Number.isInteger(tamanho) && tamanho > 0)) throw new Error("Tamanho do arquivo inválido.");
  if (tamanho > MAX_ARQ) throw new Error(`"${nome}" tem ${tamTxt(tamanho)}. O limite é ${gb(MAX_ARQ)} por arquivo. Exporte menor ou divida o arquivo.`);
  const tipo = tipoDe(nome);
  if (area === "pronto" && !EXT_PRONTO.includes(extDe(nome))) throw new Error("Vídeo pronto aceita MP4, MOV ou M4V (e foto JPG ou PNG).");
  if (!tipo) throw new Error(`"${nome}" não é vídeo, foto nem áudio que o sistema aceite.`);
  return { nome, tamanho, mod, tipo, partes: Math.ceil(tamanho / PARTE) };
}
// id do envio: o mesmo arquivo, da mesma pessoa, no mesmo card, sempre cai no mesmo id (é isso que deixa retomar)
export const idEnvio = (cid, card, area, ini, quemKey) => "f" + crypto.createHash("sha256").update([cid, card, area, ini.nome, ini.tamanho, ini.mod, quemKey].join("|")).digest("base64url").slice(0, 22);
export const isId = s => /^f[\w-]{22}$/.test(String(s || ""));

// conferência leve do 1º pedaço: o arquivo não pode ser página da web nem programa disfarçado
export function confereInicio(buf) {
  const h = buf.subarray(0, 64).toString("latin1").toLowerCase().trimStart();
  if (h.startsWith("<!doctype") || h.startsWith("<html") || h.startsWith("<script") || h.startsWith("<svg")) return false;
  if (buf[0] === 0x4d && buf[1] === 0x5a) return false; // .exe
  if (buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) return false; // ELF
  return true;
}

// link assinado para baixar ou assistir (sem login: quem recebeu o link pode abrir até vencer)
export const assina = (segredo, fid, exp, modo) => crypto.createHmac("sha256", segredo).update(`arq|${fid}|${exp}|${modo}`).digest("base64url").slice(0, 32);
export function confereLink(segredo, fid, exp, modo, sig) {
  if (!isId(fid) || !/^\d{10,13}$/.test(String(exp)) || !["b", "v"].includes(modo) || Number(exp) < Date.now()) return false;
  const want = assina(segredo, fid, exp, modo);
  return typeof sig === "string" && sig.length === want.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}

// referência do arquivo guardada no card
export const refDe = (meta, quem) => ({ id: meta.fid, nome: meta.nome, tamanho: meta.tamanho, tipo: meta.tipo, por: quem.nome, porTipo: quem.tipo, quem: quem.key, at: Date.now() });

// histórico do card: subiu bruto, baixou, subiu pronto, aprovou, pediu ajuste (com quem e quando)
export const HIST = { bruto: "Subiu material bruto", baixou: "Baixou", pronto: "Subiu vídeo pronto", aprovou: "Aprovou", ajuste: "Pediu ajuste", apagou: "Apagou arquivo", liberou: "Liberou para o cliente" };
export function hist(cd, acao, por, txt = "") {
  cd.hist = [...(cd.hist || []), { at: Date.now(), acao, por: String(por || "").slice(0, 60), txt: String(txt || "").slice(0, 600) }].slice(-150);
  return cd;
}

// O que cada perfil recebe do card (a trava é aqui no servidor; a tela só mostra o que veio)
// pode: { subirBruto, subirPronto, baixarBruto, baixarPronto, apagar, decidir, verHist }
export function podeEquipe(admin) { return { subirBruto: true, subirPronto: true, baixarBruto: true, baixarPronto: true, apagar: !!admin, decidir: !!admin, verHist: true }; }
export const PODE_LEITOR = { subirBruto: false, subirPronto: false, baixarBruto: false, baixarPronto: false, apagar: false, decidir: false, verHist: true };
export const podeCliente = cd => ({ subirBruto: false, subirPronto: false, baixarBruto: false, baixarPronto: cd.stage === "aprovacao", apagar: false, decidir: cd.stage === "aprovacao" && !!(cd.arq?.pronto || []).length, verHist: false });
// parceiro: editor baixa o bruto e sobe o pronto; captação só sobe o bruto
export const podeParceiro = tipoEntrega => tipoEntrega === "edicao"
  ? { subirBruto: false, subirPronto: true, baixarBruto: true, baixarPronto: true, apagar: false, decidir: false, verHist: false }
  : tipoEntrega === "captacao" ? { subirBruto: true, subirPronto: true, /* quem grava e edita entrega o vídeo editado */ baixarBruto: false, baixarPronto: false, apagar: false, decidir: false, verHist: false }
  : { subirBruto: false, subirPronto: false, baixarBruto: false, baixarPronto: false, apagar: false, decidir: false, verHist: false };

const semQuem = ({ por, porTipo, quem, ...x }) => x;
// Vista dos arquivos para a tela. "minhas": chaves de quem pode ver o nome de quem subiu (equipe e admin).
export function vista(cd, pode, { equipe = false, quemKey = "" } = {}) {
  const A = cd.arq || {}, ver = (L, baixa) => (L || []).map(f => ({ ...(equipe ? f : semQuem(f)), baixar: !!baixa }));
  const out = { pode, aprov: cd.aprov ? (equipe ? cd.aprov : { status: cd.aprov.status, nota: cd.aprov.status === "ajuste" ? cd.aprov.nota : "" }) : null, stage: cd.stage };
  // bruto: quem baixa vê tudo; quem só sobe (captação) vê só o que ele mesmo mandou; cliente nunca vê
  if (pode.baixarBruto) out.bruto = ver(A.bruto, true);
  else if (pode.subirBruto) out.bruto = ver((A.bruto || []).filter(f => f.quem === quemKey), false);
  if (pode.baixarPronto || pode.subirPronto) out.pronto = ver(A.pronto, pode.baixarPronto);
  // trava de qualidade: o vídeo do parceiro segurado para a revisão da LND aparece para a equipe e para quem subiu; o cliente nunca vê
  const ret = (A.retido || []).filter(f => equipe || (pode.subirPronto && f.quem === quemKey));
  if (ret.length && (equipe || pode.subirPronto)) out.retido = ver(ret, equipe ? pode.baixarPronto : true).map(({ retido, ...f }) => f);
  if (pode.verHist && equipe) out.hist = (cd.hist || []).slice(-60).reverse();
  return out;
}

// Pedido de ajuste do cliente ou do admin: volta para Edição com o comentário visível para o editor
export function decidir(cd, decisao, nota, por) {
  if (!["aprovar", "ajuste"].includes(decisao)) throw new Error("Escolha aprovar ou pedir ajuste.");
  if (!(cd.arq?.pronto || []).length) throw new Error("Este card ainda não tem vídeo pronto.");
  if (cd.stage !== "aprovacao") throw new Error("Este vídeo não está esperando aprovação.");
  const n = String(nota || "").replace(/\r/g, "").trim().slice(0, 1500);
  if (decisao === "ajuste" && n.length < 3) throw new Error("Conte o que precisa ajustar.");
  cd.aprov = { status: decisao === "aprovar" ? "aprovado" : "ajuste", nota: n, por: String(por || "").slice(0, 60), at: Date.now() };
  if (decisao === "ajuste") cd.stage = "edicao";
  hist(cd, decisao === "aprovar" ? "aprovou" : "ajuste", por, n);
  cd.updated = Date.now();
  return cd;
}

// mês corrente (São Paulo) para o uso de arquivos
export const mesDe = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).format(d).slice(0, 7);
export const limiteBytes = cfg => Math.max(1, Math.min(2000, Number(cfg?.limiteGB) || LIMITE_PADRAO_GB)) * 1024 ** 3;
