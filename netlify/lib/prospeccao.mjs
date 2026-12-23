// Prospecção da LND (só o acesso administrativo da LND usa): importação da lista pronta do Muse, validação,
// bloqueios, horário da fila, e-mail com descadastro e conferência da assinatura do webhook da Resend.
// Aqui ficam só as partes sem rede. As chamadas (Blobs, Resend, Zernio) ficam em functions/api.mjs.
import crypto from "node:crypto";

export const CANAIS = ["instagram", "email"];
export const LIM = {
  igDia: 5,            // primeiras mensagens de Instagram por dia (envio assistido: a equipe manda no app)
  emDia: 3,            // e-mails por dia: fixo em 3 (Léo, 22/12: "sempre com 3 por dia, só trocar quando eu pedir")
  igIntervaloMin: 15,  // minutos entre um Direct e outro
  emIntervaloMin: 20,  // minutos entre um e-mail e outro (mais um sorteio de até 15)
  porImportacao: 200,
};
// Aquecimento do e-mail: começa com pouco e só sobe se não houver bounce nem spam
export const limiteEmail = (diasEnvio, max) => Math.min(Math.max(1, max || LIM.emDia), LIM.emDia);

// Lista de bloqueio fixa (pedido do Léo, 22/12): nunca prospectar. Clientes atuais da LND entram sozinhos (api.mjs).
export const BLOQUEIO_FIXO = { dominios: ["estrelamoveis.com.br"], usuarios: ["castelodosmoveis", "estrela.cafe.taquara"] };
export const WA_LND = "21970131471"; // WhatsApp oficial único da LND

// Provedores de e-mail gratuitos: o endereço pode ser pessoal, então pede aprovação um a um
const GRATIS = new Set(["gmail.com", "googlemail.com", "hotmail.com", "hotmail.com.br", "outlook.com", "outlook.com.br", "live.com", "msn.com", "yahoo.com", "yahoo.com.br", "ymail.com", "bol.com.br", "uol.com.br", "terra.com.br", "ig.com.br", "icloud.com", "me.com", "proton.me", "protonmail.com", "globo.com", "globomail.com", "zoho.com", "aol.com"]);
export const emailGratis = e => GRATIS.has(dominio(e));

export const semAc = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const normUser = s => String(s || "").trim().replace(/^@+/, "").toLowerCase();
export const userOk = u => /^[a-z0-9._]{1,30}$/.test(u) && !/^\.|\.$|\.\./.test(u);
export const normEmail = s => String(s || "").trim().toLowerCase();
export const emailOk = s => /^[^@\s<>,;"']+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(String(s || "").trim());
export const dominio = e => normEmail(e).split("@")[1] || "";
export const normNome = s => semAc(s).replace(/[^a-z0-9]+/g, " ").trim();
// Domínio de um site (https://www.loja.com.br/x → loja.com.br)
export const dominioSite = s => { const t = String(s || "").trim(); if (!t) return ""; try { return new URL(/^https?:\/\//i.test(t) ? t : "https://" + t).hostname.toLowerCase().replace(/^www\./, ""); } catch { return ""; } };
// Usuário do Instagram a partir do link do perfil (só instagram.com)
export function perfilUser(url) {
  const t = String(url || "").trim();
  try { const u = new URL(t); if (!/^(www\.)?instagram\.com$/i.test(u.hostname)) return ""; const p = u.pathname.split("/").filter(Boolean); return p.length === 1 ? normUser(p[0]) : ""; } catch { return ""; }
}
// Usuário do Instagram escrito no cadastro de um cliente (@loja, loja ou o link do perfil)
export const igDeCadastro = s => { const t = String(s || "").trim(); if (!t) return ""; if (/instagram\.com/i.test(t)) return perfilUser(/^https?:/i.test(t) ? t : "https://" + t.replace(/^\/+/, "")); const u = normUser(t.split(/[\s/?#]/)[0]); return userOk(u) ? u : ""; };
export const linkPerfil = u => `https://www.instagram.com/${u}/`;

const limpa = (v, n) => String(v ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, n);

// Alertas de conteúdo: a mensagem vem pronta de fora, então o sistema confere as regras que não mudam
// Recusa da Resend que é problema da configuração do envio (chave ou domínio do remetente), não da loja
export const erroConfigEnvio = m => /not authorized to send|api key is invalid|invalid api key|domain is not verified|verify a domain|restricted_api_key|missing api key/i.test(String(m || ""));
export function alertasTexto(t, canal) {
  const x = String(t || ""), s = semAc(x), A = [];
  if (/r\$\s*\d|\d+\s*(reais|mil reais)|\bpor\s+\d+[.,]?\d*\s*(\/|por)\s*mes/i.test(x)) A.push("fala de preço (preço só do catálogo oficial, e não na 1ª mensagem)");
  if (/\d+\s*%|\bgarant|\bresultado(s)? (certo|garantido)|\bdobrar\b|\btriplicar\b|\bvai vender mais\b|\bmais vendas garantid/.test(s)) A.push("promessa de resultado");
  if (/\bem\s+(ate\s+)?\d+\s*(h|horas?|dias?(\s+uteis)?|semanas?)\b|\bprazo\b/.test(s)) A.push("fala de prazo");
  if (/\bsalario|\bcache\b|\bcaches\b/.test(s)) A.push("fala de salário ou cachê");
  const fones = (x.match(/(\+?55\s*)?\(?\d{2}\)?\s*9?\d{4}[-.\s]?\d{4}/g) || []).map(f => f.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""));
  if (fones.some(f => f !== WA_LND)) A.push("telefone diferente do WhatsApp oficial (21) 97013-1471");
  const urls = x.match(/https?:\/\/[^\s)>\]]+|\bwww\.[^\s)>\]]+/gi) || [];
  if (urls.some(u => !/(^|\/\/|\.)(producoeslnd\.com\.br|wa\.me\/5521970131471|instagram\.com\/lndproducoes\.rj)/i.test(u))) A.push("link de fora da LND");
  if (canal === "email" && (x.match(/\?/g) || []).length !== 1) A.push("o e-mail precisa ter uma única pergunta");
  if (canal === "email" && !/\?\s*$/.test(x.split(/\n\s*\n/).filter(p => p.trim()).slice(-1)[0] || "")) A.push("a pergunta precisa ficar no final do e-mail");
  return A;
}

// Valida um item da lista do Muse. Devolve os dados limpos ou o motivo para pular.
export function validaItem(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { erro: "item não é um objeto" };
  const canais = [...new Set((Array.isArray(raw.canais) ? raw.canais : [raw.canais]).map(c => semAc(c).trim()).filter(Boolean))];
  if (!canais.length) return { erro: "sem canais" };
  const ruins = canais.filter(c => !CANAIS.includes(c));
  if (ruins.length) return { erro: "canal desconhecido: " + ruins.join(", ") };
  const nome = limpa(raw.nome, 100);
  if (nome.length < 2) return { erro: "sem nome" };
  const d = { nome, segmento: limpa(raw.segmento, 80), cidade: limpa(raw.cidade, 80), seguidores: Math.max(0, Math.round(Number(raw.seguidores) || 0)), canais: [] }, alertas = {};
  const erros = [];
  if (canais.includes("instagram")) {
    const u = normUser(raw.username), pu = perfilUser(raw.perfil), msg = limpa(raw.mensagem_instagram, 1000);
    if (!u || !userOk(u)) erros.push("instagram: username inválido");
    else if (!pu) erros.push("instagram: link do perfil inválido");
    else if (pu !== u) erros.push(`instagram: o link do perfil é de @${pu}, não de @${u}`);
    else if (msg.length < 10) erros.push("instagram: sem mensagem pronta");
    else { d.username = u; d.perfil = linkPerfil(u); d.ig = { msg }; d.canais.push("instagram"); alertas.instagram = alertasTexto(msg, "instagram"); }
  }
  if (canais.includes("email")) {
    const e = normEmail(raw.email_comercial), fonte = limpa(raw.fonte_email, 160), ass = limpa(raw.assunto_email, 120).replace(/\n/g, " "), msg = limpa(raw.mensagem_email, 3000);
    if (!emailOk(e)) erros.push("e-mail: endereço inválido");
    else if (fonte.length < 4) erros.push("e-mail: falta a fonte do e-mail (site oficial ou perfil comercial público)");
    else if (/compra|lista|base de dados|scrap|vazad|leak/i.test(semAc(fonte))) erros.push("e-mail: fonte não aceita (só site oficial ou perfil comercial público)");
    else if (ass.length < 3) erros.push("e-mail: sem assunto");
    else if (msg.length < 20) erros.push("e-mail: sem mensagem pronta");
    else {
      d.email = e; d.fonteEmail = fonte; d.em = { assunto: ass, msg }; d.canais.push("email");
      const A = [...alertasTexto(ass, "assunto"), ...alertasTexto(msg, "email")];
      if (emailGratis(e)) A.unshift("e-mail de provedor gratuito (confira se é o comercial da loja, não o pessoal)");
      alertas.email = [...new Set(A)];
    }
  }
  return { d, erros, alertas };
}

// Horário da fila: segunda a sexta, das 09:00 às 18:00 de São Paulo
export function spAgora(t = Date.now()) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(new Date(t));
  const g = k => p.find(x => x.type === k).value;
  return { data: `${g("year")}-${g("month")}-${g("day")}`, min: Number(g("hour")) * 60 + Number(g("minute")), dia: g("weekday") };
}
export function janela(t = Date.now()) {
  const a = spAgora(t);
  if (a.dia === "Sat" || a.dia === "Sun") return { aberta: false, motivo: "fim de semana: a fila espera até segunda às 09:00" };
  if (a.min < 9 * 60) return { aberta: false, motivo: "antes das 09:00: a fila espera" };
  if (a.min >= 18 * 60) return { aberta: false, motivo: "depois das 18:00: a fila espera até o próximo dia útil" };
  return { aberta: true, motivo: "" };
}

// Pedido para parar numa resposta (e-mail ou anotação): entra na supressão
export const pedeParar = t => /\b(parar|pare|para de|remov|descadastr|nao quero|nao tenho interesse|sem interesse|sair da lista|nao me mande|nao envie|unsubscribe|stop|spam)\b/.test(semAc(t));

// Token do link de descadastro: o próprio e-mail assinado com a chave do sistema (não precisa guardar nada)
export const tokDescad = (email, chave) => crypto.createHmac("sha256", chave).update("prosp-descad:" + normEmail(email)).digest("base64url").slice(0, 32);
export const linkDescad = (base, email, chave) => `${base}/api/prospeccao/descadastro?e=${Buffer.from(normEmail(email)).toString("base64url")}&t=${tokDescad(email, chave)}`;
export function leDescad(e, t, chave) {
  let email = ""; try { email = Buffer.from(String(e || ""), "base64url").toString("utf8"); } catch { return ""; }
  if (!emailOk(email)) return "";
  const want = tokDescad(email, chave), got = String(t || "");
  return got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want)) ? normEmail(email) : "";
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// E-mail de prospecção: a mensagem exata do Muse, mais a identificação da LND e o descadastro
export function montaEmail({ assunto, msg, fonte, descad }) {
  const rodape = `--\nLND Produções · produtora de vídeo e foto · Rio de Janeiro/RJ\nproducoeslnd.com.br · WhatsApp (21) 97013-1471 · Instagram @lndproducoes.rj\n\nVocê recebeu este e-mail porque o endereço aparece como contato comercial público da sua empresa (${fonte}). Não quer mais receber? Descadastre aqui: ${descad}`;
  const text = `${msg}\n\n${rodape}`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1a1a1a;max-width:600px">${esc(msg).replace(/\n/g, "<br>")}
<p style="margin-top:28px;padding-top:12px;border-top:1px solid #ddd;font-size:12px;line-height:1.5;color:#666">LND Produções · produtora de vídeo e foto · Rio de Janeiro/RJ<br><a href="https://producoeslnd.com.br" style="color:#666">producoeslnd.com.br</a> · <a href="https://wa.me/5521970131471" style="color:#666">WhatsApp (21) 97013-1471</a> · <a href="https://www.instagram.com/lndproducoes.rj/" style="color:#666">Instagram @lndproducoes.rj</a><br><br>Você recebeu este e-mail porque o endereço aparece como contato comercial público da sua empresa (${esc(fonte)}). Não quer mais receber? <a href="${esc(descad)}" style="color:#666">Descadastre aqui</a>.</p></div>`;
  return { subject: assunto, text, html, headers: { "List-Unsubscribe": `<${descad}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
}

// Assinatura do webhook da Resend (Svix): svix-id, svix-timestamp e svix-signature; segredo "whsec_..."
export function svixOk(raw, h, segredo) {
  const id = h("svix-id"), ts = h("svix-timestamp"), sig = h("svix-signature");
  if (!id || !ts || !sig || !segredo) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 600) return false;
  let key; try { key = Buffer.from(String(segredo).replace(/^whsec_/, ""), "base64"); } catch { return false; }
  const want = crypto.createHmac("sha256", key).update(`${id}.${ts}.${raw}`).digest("base64");
  return String(sig).split(" ").some(p => { const v = p.split(",")[1] || ""; return v.length === want.length && crypto.timingSafeEqual(Buffer.from(v), Buffer.from(want)); });
}

// Planilha "Prospecção LND" (Google Sheets, exportada em CSV): uma loja por linha, primeira linha com os nomes das colunas
export function csvLinhas(txt) {
  const out = []; let row = [], cel = "", q = false;
  const t = String(txt || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cel += '"'; i++; } else q = false; } else cel += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ",") { row.push(cel); cel = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; row.push(cel); out.push(row); row = []; cel = ""; }
    else cel += ch;
  }
  if (cel !== "" || row.length) { row.push(cel); out.push(row); }
  return out;
}
const COLS = ["nome", "username", "perfil", "canais", "mensagem_instagram", "email_comercial", "fonte_email", "assunto_email", "mensagem_email", "segmento", "cidade", "seguidores"];
export function planilhaItens(txt) {
  const L = csvLinhas(txt);
  if (!L.length) return [];
  const cab = L[0].map(c => String(c).trim().toLowerCase());
  return L.slice(1).filter(r => r.some(c => String(c).trim())).slice(0, 500).map(r => {
    const o = {};
    cab.forEach((c, i) => { if (COLS.includes(c)) o[c] = String(r[i] ?? "").trim(); });
    o.canais = String(o.canais || "").toLowerCase().split(/[\s,;\/|]+/).map(x => x.replace(/[^a-z-]/g, "")).map(x => x === "e-mail" ? "email" : x).filter(Boolean);
    if (o.seguidores !== undefined) o.seguidores = parseInt(String(o.seguidores).replace(/\D/g, ""), 10) || 0;
    return o;
  });
}
// a linha inteira: se alguém corrigir uma linha pulada, ela é lida de novo (repetidos continuam barrados pela base)
export const linhaHash = o => crypto.createHash("sha256").update(JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]))).digest("hex").slice(0, 24);
