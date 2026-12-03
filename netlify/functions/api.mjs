// API do Sistema de Publicação Automática da LND Produções
// Rotas em /api/*. Dados no Netlify Blobs; publicação nas redes pela Zernio.
// Variáveis de ambiente (Netlify → Project configuration → Environment variables):
//   ZERNIO_API_KEY  chave da API da Zernio
//   SETUP_CODE      código usado uma única vez para criar o primeiro administrador
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { path: "/api/*" };

// Lê variável de ambiente em tempo de execução (Netlify.env) com reserva em process.env
const env = k => { try { const v = globalThis.Netlify?.env?.get(k); if (v) return v.trim(); } catch {} return (process.env[k] || "").trim(); };

const TZ = "America/Sao_Paulo";
const ZERNIO = "https://zernio.com/api/v1";
const SESSION_HOURS = 12;
const MAX_TRIES = 5, LOCK_MIN = 15;
const PLATFORMS = ["instagram", "facebook", "tiktok", "youtube", "linkedin", "threads", "pinterest", "twitter"];

const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });
const getJ = async (k, d) => (await store().get(k, { type: "json" })) ?? d;
const setJ = (k, v) => store().setJSON(k, v);

class HttpError extends Error { constructor(s, m) { super(m); this.status = s; } }
const fail = (s, m) => { throw new HttpError(s, m); };
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
const uid = (n = 10) => crypto.randomBytes(n).toString("base64url").slice(0, n);

// ---------- datas no fuso de São Paulo ----------
function spNow() {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  return { date: `${g("year")}-${g("month")}-${g("day")}`, time: `${g("hour")}:${g("minute")}` };
}
const addDays = (k, n) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

// ---------- sessão e PIN ----------
async function secret() {
  let s = await getJ("secret", null);
  if (!s) { s = { v: crypto.randomBytes(32).toString("hex") }; await setJ("secret", s); }
  return s.v;
}
const hashPin = (pin, salt) => crypto.scryptSync(String(pin), salt, 32).toString("hex");
const checkPin = (pin, u) => {
  const a = Buffer.from(hashPin(pin, u.salt), "hex"), b = Buffer.from(u.pinHash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const validPin = pin => /^\d{4,8}$/.test(String(pin || ""));
async function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = crypto.createHmac("sha256", await secret()).update(body).digest("base64url");
  return body + "." + mac;
}
async function verify(token) {
  if (!token || !token.includes(".")) return null;
  const [body, mac] = token.split(".");
  const good = crypto.createHmac("sha256", await secret()).update(body).digest("base64url");
  if (mac.length !== good.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(good))) return null;
  const p = JSON.parse(Buffer.from(body, "base64url").toString());
  return p.exp > Date.now() ? p : null;
}
const cookie = (v, age) => `lnd_s=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
const readCookie = req => (req.headers.get("cookie") || "").split(/;\s*/).find(c => c.startsWith("lnd_s="))?.slice(6);
const pubUser = u => ({ id: u.id, name: u.name, role: u.role, clients: u.clients || [], lastLogin: u.lastLogin || null, created: u.created || null, info: u.info || {} });

async function currentUser(req) {
  const p = await verify(readCookie(req));
  if (!p) fail(401, "Sessão expirada. Entre de novo.");
  const users = await getJ("users", []);
  const u = users.find(x => x.id === p.uid && x.active !== false);
  if (!u || u.ver !== p.ver) fail(401, "Sessão expirada. Entre de novo.");
  return u;
}
const isAdmin = u => u.role === "admin";
const canClient = (u, cid) => isAdmin(u) || (u.clients || []).includes(cid);
const needAdmin = u => { if (!isAdmin(u)) fail(403, "Só administradores podem fazer isso."); };

// ---------- Zernio ----------
async function z(path, opts = {}) {
  const key = env("ZERNIO_API_KEY");
  if (!key) fail(503, "A chave da Zernio ainda não foi configurada no Netlify.");
  const r = await fetch(ZERNIO + path, { ...opts, headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", ...(opts.headers || {}) } });
  const t = await r.text();
  let j; try { j = t ? JSON.parse(t) : {}; } catch { j = { raw: t.slice(0, 200) }; }
  if (!r.ok && r.status !== 207) fail(r.status === 401 ? 503 : 502, ptZ(String(j.error?.message || j.error || j.message || ""), r.status));
  return j;
}
// Traduz as mensagens da Zernio para avisos em português
const PT = [
  [/payment method.*more than (\d+) accounts?/i, m => `O plano atual permite só ${m[1]} contas conectadas. Para conectar mais, cadastre um cartão e escolha um plano na Zernio (zernio.com → Billing).`],
  [/payment method|upgrade|plan limit|subscription|billing|quota/i, () => "Limite do plano da Zernio atingido. Cadastre um cartão ou aumente o plano em zernio.com → Billing."],
  [/invalid api key|unauthori[sz]ed|api key/i, () => "A chave da Zernio é inválida ou foi apagada. Gere uma nova e atualize ZERNIO_API_KEY no Netlify."],
  [/rate limit|too many requests/i, () => "Muitas solicitações seguidas para a Zernio. Aguarde um minuto e tente de novo."],
  [/token.*expired|reconnect|re-?authori[sz]e|session expired/i, () => "A conexão com uma das redes expirou. Vá em Contas e conecte essa rede de novo."],
  [/(media|file).*(too large|size)/i, () => "Arquivo grande demais para alguma das redes. Envie um arquivo menor."],
  [/(unsupported|invalid).*(format|media|file|type)/i, () => "Formato de mídia não aceito por alguma das redes. Use JPG, PNG, MP4 ou MOV."],
  [/aspect ratio/i, () => "A proporção da mídia não é aceita por alguma das redes (ex.: Reels e TikTok pedem vertical 9:16)."],
  [/duration|too long|too short/i, () => "A duração do vídeo não é aceita por alguma das redes."],
  [/caption|content.*(too long|length)|character/i, () => "A legenda passou do limite de caracteres de alguma das redes."],
  [/not found/i, () => "Item não encontrado na Zernio. Atualize a página e tente de novo."],
  [/already exists|duplicate/i, () => "Esse item já existe na Zernio."],
  [/platform.*disabled|not supported/i, () => "Essa rede está indisponível na Zernio no momento."],
];
function ptZ(msg, status) {
  for (const [re, f] of PT) { const m = msg.match(re); if (m) return f(m); }
  if (status === 401) return "A chave da Zernio é inválida. Atualize ZERNIO_API_KEY no Netlify.";
  if (status >= 500) return "A Zernio está instável agora. Tente de novo em alguns minutos.";
  return "Não foi possível concluir na Zernio" + (msg ? ` (detalhe: ${msg.slice(0, 140)})` : ` (erro ${status})`) + ".";
}
const STATUS = { draft: "agendada", pending_approval: "agendada", scheduled: "agendada", publishing: "agendada", published: "publicada", partial: "ressalva", failed: "falhou", cancelled: "cancelada" };
function applyZ(p, zp) {
  if (!zp) return;
  p.status = STATUS[zp.status] || p.status;
  if (Array.isArray(zp.platforms)) p.platforms = zp.platforms.map(x => ({ platform: x.platform, accountId: x.accountId?._id || x.accountId, status: x.status, error: x.error || x.errorMessage ? ptZ(String(x.error || x.errorMessage), 400) : null, url: x.platformPostUrl || null }));
  if (zp.publishedAt) p.pubAt = zp.publishedAt;
}

// ---------- clientes e posts ----------
const CLIENT_FIELDS = ["razao", "cnpj", "responsavel", "telefone", "email", "cidade", "endereco", "segmento", "plano", "valor", "vencimento", "inicio", "instagram", "site", "obs", "tom", "cta", "hashtags", "evitar"];
const USER_FIELDS = ["funcao", "telefone", "email", "obs"];
const STATUS_CLI = ["ativo", "pausado", "encerrado"];
const cleanInfo = (src, keys) => Object.fromEntries(keys.map(k => [k, String(src?.[k] ?? "").trim().slice(0, ["obs", "endereco", "tom", "evitar"].includes(k) ? 600 : 160)]).filter(([, v]) => v));
const DEFAULT_TYPES = () => [
  { id: "com", name: "Comercial", slots: ["09:00", "12:00", "18:00"] },
  { id: "cmp", name: "Complementar", slots: ["15:00"] },
];
async function getClient(u, cid) {
  if (!canClient(u, cid)) fail(403, "Você não tem acesso a este cliente.");
  const c = (await getJ("clients", [])).find(x => x.id === cid);
  if (!c) fail(404, "Cliente não encontrado.");
  return c;
}
async function saveClient(c) {
  const all = await getJ("clients", []);
  const i = all.findIndex(x => x.id === c.id);
  if (i < 0) all.push(c); else all[i] = c;
  await setJ("clients", all);
}
function nextSlot(posts, type) {
  const now = spNow(), taken = new Set(posts.filter(p => p.status !== "cancelada").map(p => p.date + " " + p.time));
  const slots = [...type.slots].sort();
  for (let i = 0; i < 180; i++) {
    const d = addDays(now.date, i);
    for (const s of slots) {
      if (i === 0 && mins(s) < mins(now.time) + 10) continue;
      if (!taken.has(d + " " + s)) return { date: d, time: s };
    }
  }
  return null;
}
async function activeAccounts(c) {
  if (!c.zernioProfileId) fail(400, "Este cliente ainda não está ligado à Zernio.");
  const j = await z("/accounts?profileId=" + encodeURIComponent(c.zernioProfileId));
  const list = j.accounts || j.data || (Array.isArray(j) ? j : []);
  return list.filter(a => a.isActive !== false).map(a => ({ id: a._id, platform: a.platform, username: a.username || a.displayName || "", displayName: a.displayName || "" }));
}

// ---------- legendas com IA (Claude) ----------
const CAPTION_MODEL = () => env("CAPTION_MODEL") || "claude-sonnet-5-5";
function fallbackCaption(cl, type) {
  const i = cl.info || {};
  const tags = (i.hashtags || "").trim();
  return [`${cl.name}${i.segmento ? " · " + i.segmento : ""}`, i.cta || (i.telefone ? `Fale com a gente: ${i.telefone}` : "Chama a gente no direct."), tags].filter(Boolean).join("\n\n");
}
async function genCaption(cl, type, frame, recent, hint) {
  const key = env("ANTHROPIC_API_KEY");
  if (!key) return null;
  const i = cl.info || {};
  const ctx = [
    `Empresa: ${cl.name}`, i.segmento && `Nicho/segmento: ${i.segmento}`, i.cidade && `Cidade/bairro: ${i.cidade}`,
    i.endereco && `Endereço: ${i.endereco}`, i.instagram && `Instagram: ${i.instagram}`, i.site && `Site: ${i.site}`,
    i.telefone && `WhatsApp/telefone: ${i.telefone}`, i.tom && `Tom de voz desejado: ${i.tom}`, i.cta && `Chamada para ação preferida: ${i.cta}`,
    i.hashtags && `Hashtags fixas da marca (incluir): ${i.hashtags}`, i.evitar && `Evitar: ${i.evitar}`, i.obs && `Observações sobre o cliente: ${i.obs}`,
    `Tipo de conteúdo deste post: ${type.name}`, hint && `Orientação para este post: ${hint}`,
  ].filter(Boolean).join("\n");
  const prev = recent.length ? `\n\nLegendas recentes deste cliente (não repita ganchos nem frases):\n- ${recent.join("\n- ")}` : "";
  const prompt = `Você é o social media da LND Produções escrevendo para o cliente abaixo. Escreva UMA legenda em português do Brasil para este post, que será publicado ao mesmo tempo no Instagram, Facebook, TikTok e outras redes.

${ctx}${prev}

Regras:
- Primeira linha é um gancho curto que faz parar a rolagem, ligado ao que aparece na imagem e ao nicho.
- Depois, 2 a 4 linhas curtas e naturais, no tom do cliente, falando do que está na imagem.
- Termine com uma chamada para ação clara (use a preferida, se houver).
- No fim, 4 a 7 hashtags do nicho e da região (inclua as fixas da marca, se houver).
- No máximo 3 emojis, só se combinarem com o tom.
- Não invente preço, promoção, prazo, medida ou dado que não esteja na imagem ou nas informações acima.
- Até 700 caracteres. Responda só com a legenda, sem aspas e sem comentários.`;
  const content = [];
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(frame || ""));
  if (m) content.push({ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } });
  content.push({ type: "text", text: prompt });
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: CAPTION_MODEL(), max_tokens: 700, messages: [{ role: "user", content }] }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { console.error("Legenda IA:", r.status, j.error?.message); return null; }
    const text = (j.content || []).filter(x => x.type === "text").map(x => x.text).join("").trim();
    return text ? text.slice(0, 2200) : null;
  } catch (err) { console.error("Legenda IA:", err); return null; }
}

// ---------- rotas ----------
async function route(req, parts) {
  const m = req.method;
  const body = ["POST", "PUT", "PATCH"].includes(m) ? await req.json().catch(() => ({})) : {};
  const [a, b, c, d, e] = parts;

  if (a === "bootstrap" && m === "GET") {
    const users = await getJ("users", []);
    return json({ setupNeeded: users.length === 0, setupEnabled: !!env("SETUP_CODE"), zernio: !!env("ZERNIO_API_KEY"), ia: !!env("ANTHROPIC_API_KEY") });
  }

  if (a === "setup" && m === "POST") {
    const users = await getJ("users", []);
    if (users.length) fail(409, "O primeiro acesso já foi feito.");
    if (!env("SETUP_CODE") || String(body.setupCode || "").trim() !== env("SETUP_CODE")) fail(403, "Código de primeiro acesso inválido.");
    const name = String(body.name || "").trim().slice(0, 40);
    if (!name || !validPin(body.pin)) fail(400, "Informe um nome e um PIN de 4 a 8 números.");
    const salt = uid(16);
    const u = { id: uid(), name, role: "admin", clients: [], salt, pinHash: hashPin(body.pin, salt), ver: 1, active: true, created: Date.now(), lastLogin: Date.now() };
    await setJ("users", [u]);
    const tok = await sign({ uid: u.id, ver: u.ver, exp: Date.now() + SESSION_HOURS * 3600e3 });
    return json({ user: pubUser(u) }, 200, { "set-cookie": cookie(tok, SESSION_HOURS * 3600) });
  }

  if (a === "login" && m === "POST") {
    const name = String(body.name || "").trim().toLowerCase();
    const users = await getJ("users", []);
    const u = users.find(x => x.name.toLowerCase() === name && x.active !== false);
    const genericErr = "Usuário ou PIN incorretos.";
    if (!u) { checkPin(String(body.pin || "0000"), { salt: "x", pinHash: "00".repeat(32) }); fail(401, genericErr); }
    const tries = await getJ("tries/" + u.id, { n: 0, until: 0 });
    if (tries.until > Date.now()) fail(429, `Muitas tentativas. Tente de novo em ${Math.ceil((tries.until - Date.now()) / 60000)} min.`);
    if (!validPin(body.pin) || !checkPin(body.pin, u)) {
      tries.n = (tries.n || 0) + 1;
      if (tries.n >= MAX_TRIES) { tries.n = 0; tries.until = Date.now() + LOCK_MIN * 60000; }
      await setJ("tries/" + u.id, tries);
      fail(401, tries.until > Date.now() ? `PIN incorreto. Acesso bloqueado por ${LOCK_MIN} min.` : genericErr);
    }
    await setJ("tries/" + u.id, { n: 0, until: 0 });
    u.lastLogin = Date.now(); await setJ("users", users);
    const tok = await sign({ uid: u.id, ver: u.ver, exp: Date.now() + SESSION_HOURS * 3600e3 });
    return json({ user: pubUser(u) }, 200, { "set-cookie": cookie(tok, SESSION_HOURS * 3600) });
  }

  if (a === "logout" && m === "POST") return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });

  // daqui em diante, só com sessão
  const me = await currentUser(req);

  if (a === "me" && m === "GET") {
    const all = await getJ("clients", []);
    return json({ user: pubUser(me), clients: all.filter(x => canClient(me, x.id) && (isAdmin(me) || x.status !== "encerrado")), platforms: PLATFORMS, zernio: !!env("ZERNIO_API_KEY"), ia: !!env("ANTHROPIC_API_KEY") });
  }

  if (a === "pin" && m === "POST") {
    if (!checkPin(body.current, me)) fail(401, "PIN atual incorreto.");
    if (!validPin(body.next)) fail(400, "O novo PIN precisa ter de 4 a 8 números.");
    const users = await getJ("users", []);
    const u = users.find(x => x.id === me.id);
    u.salt = uid(16); u.pinHash = hashPin(body.next, u.salt); u.ver++;
    await setJ("users", users);
    const tok = await sign({ uid: u.id, ver: u.ver, exp: Date.now() + SESSION_HOURS * 3600e3 });
    return json({ ok: true }, 200, { "set-cookie": cookie(tok, SESSION_HOURS * 3600) });
  }

  if (a === "admin" && b === "overview" && m === "GET") {
    needAdmin(me);
    const now = spNow(), month = now.date.slice(0, 7);
    const clients = await getJ("clients", []);
    const users = (await getJ("users", [])).filter(x => x.active !== false);
    const out = await Promise.all(clients.map(async cl => {
      const posts = (await getJ("posts/" + cl.id, [])).filter(p => p.status !== "cancelada");
      const inM = posts.filter(p => p.date.startsWith(month));
      const cnt = st => inM.filter(p => p.status === st).length;
      let accounts = [], accError = null;
      try { accounts = await activeAccounts(cl); } catch (err) { accError = err.message; }
      const last = posts.filter(p => p.status !== "agendada").sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time))[0];
      const next = posts.filter(p => p.status === "agendada").sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))[0];
      return {
        id: cl.id, name: cl.name, created: cl.created || null, status: cl.status || "ativo", info: cl.info || {},
        accounts: accounts.map(x => ({ id: x.id, platform: x.platform, username: x.username, paused: (cl.paused || []).includes(x.id) })), accError,
        month: { total: inM.length, agendada: cnt("agendada"), publicada: cnt("publicada"), ressalva: cnt("ressalva"), falhou: cnt("falhou") },
        total: posts.length,
        last: last ? { date: last.date, time: last.time, status: last.status } : null,
        next: next ? { date: next.date, time: next.time } : null,
        team: users.filter(u => u.role === "admin" || (u.clients || []).includes(cl.id)).map(u => u.name),
      };
    }));
    return json({ now, clients: out, users: users.map(pubUser) });
  }

  if (a === "users") {
    needAdmin(me);
    const users = await getJ("users", []);
    if (m === "GET" && !b) return json({ users: users.filter(x => x.active !== false).map(pubUser) });
    if (m === "POST" && !b) {
      const name = String(body.name || "").trim().slice(0, 40);
      if (!name || !validPin(body.pin)) fail(400, "Informe um nome e um PIN de 4 a 8 números.");
      if (users.some(x => x.active !== false && x.name.toLowerCase() === name.toLowerCase())) fail(409, "Já existe um usuário com esse nome.");
      const salt = uid(16);
      const u = { id: uid(), name, role: ["admin", "equipe", "cliente"].includes(body.role) ? body.role : "equipe", clients: Array.isArray(body.clients) ? body.clients : [], salt, pinHash: hashPin(body.pin, salt), ver: 1, active: true, created: Date.now(), info: cleanInfo(body.info, USER_FIELDS) };
      users.push(u); await setJ("users", users);
      return json({ user: pubUser(u) });
    }
    const u = users.find(x => x.id === b);
    if (!u) fail(404, "Usuário não encontrado.");
    if (m === "PUT") {
      if (body.role && u.id !== me.id) u.role = ["admin", "equipe", "cliente"].includes(body.role) ? body.role : u.role;
      if (Array.isArray(body.clients)) u.clients = body.clients;
      if (body.info) u.info = cleanInfo(body.info, USER_FIELDS);
      if (body.name) {
        const nn = String(body.name).trim().slice(0, 40);
        if (users.some(x => x.id !== u.id && x.active !== false && x.name.toLowerCase() === nn.toLowerCase())) fail(409, "Já existe um usuário com esse nome.");
        if (nn) u.name = nn;
      }
      if (body.pin) { if (!validPin(body.pin)) fail(400, "PIN de 4 a 8 números."); u.salt = uid(16); u.pinHash = hashPin(body.pin, u.salt); u.ver++; }
      await setJ("users", users);
      return json({ user: pubUser(u) });
    }
    if (m === "DELETE") {
      if (u.id === me.id) fail(400, "Você não pode remover o próprio acesso.");
      u.active = false; u.ver++; await setJ("users", users);
      return json({ ok: true });
    }
  }

  if (a === "clients") {
    if (!b) {
      if (m === "GET") return json({ clients: (await getJ("clients", [])).filter(x => canClient(me, x.id) && (isAdmin(me) || x.status !== "encerrado")) });
      if (m === "POST") {
        needAdmin(me);
        const name = String(body.name || "").trim().slice(0, 60);
        if (!name) fail(400, "Informe o nome do cliente.");
        const id = "c_" + uid(8);
        let zid = null;
        try {
          const zp = await z("/profiles", { method: "POST", body: JSON.stringify({ name, description: "Cliente LND Produções", externalId: id }) });
          zid = zp.profile?._id || zp._id || zp.data?._id;
        } catch (err) {
          // Plano da Zernio sem espaço para novo perfil: reaproveita um perfil ainda não usado por nenhum cliente
          const used = new Set((await getJ("clients", [])).map(x => x.zernioProfileId));
          const pl = await z("/profiles");
          const list = pl.profiles || pl.data || (Array.isArray(pl) ? pl : []);
          const free = list.find(p => !used.has(p._id));
          if (!free) throw err;
          zid = free._id;
        }
        if (!zid) fail(502, "A Zernio não devolveu o perfil criado.");
        const cl = { id, name, zernioProfileId: zid, types: DEFAULT_TYPES(), paused: [], created: Date.now(), status: "ativo", info: cleanInfo(body.info, CLIENT_FIELDS) };
        await saveClient(cl);
        return json({ client: cl });
      }
    }
    const cl = await getClient(me, b);

    if (!c) {
      if (m === "PUT") {
        if (Array.isArray(body.types)) cl.types = body.types.slice(0, 12).map(t => ({ id: String(t.id || "t" + uid(5)).slice(0, 20), name: String(t.name || "Tipo").slice(0, 24), slots: (t.slots || []).filter(s => /^\d\d:\d\d$/.test(s)).slice(0, 24) }));
        if (Array.isArray(body.paused)) cl.paused = body.paused.map(String);
        if (body.name && isAdmin(me)) cl.name = String(body.name).trim().slice(0, 60) || cl.name;
        if (body.info && isAdmin(me)) cl.info = cleanInfo(body.info, CLIENT_FIELDS);
        if (body.status && isAdmin(me) && STATUS_CLI.includes(body.status)) cl.status = body.status;
        await saveClient(cl);
        return json({ client: cl });
      }
    }

    if (c === "accounts" && m === "GET") return json({ accounts: await activeAccounts(cl), paused: cl.paused || [] });

    if (c === "connect" && m === "GET") {
      if (!PLATFORMS.includes(d)) fail(400, "Rede não suportada.");
      const back = new URL(req.url); back.pathname = "/sistema/"; back.search = "?conectado=" + d;
      const j = await z(`/connect/${d}?profileId=${encodeURIComponent(cl.zernioProfileId)}&redirect_url=${encodeURIComponent(back.toString())}`);
      if (!j.authUrl) fail(502, "A Zernio não devolveu o link de conexão.");
      return json({ authUrl: j.authUrl });
    }

    if (c === "presign" && m === "POST") {
      const ct = String(body.contentType || "");
      if (!/^(image\/(jpeg|png|webp)|video\/(mp4|quicktime))$/.test(ct)) fail(400, "Formato não aceito. Use JPG, PNG, WebP, MP4 ou MOV.");
      const j = await z("/media/presign", { method: "POST", body: JSON.stringify({ filename: String(body.filename || "midia").slice(0, 120), contentType: ct }) });
      return json({ uploadUrl: j.uploadUrl, publicUrl: j.publicUrl });
    }

    if (c === "caption" && m === "POST") {
      const type = cl.types.find(t => t.id === body.type) || cl.types[0] || { name: "Post" };
      const recent = (await getJ("posts/" + cl.id, [])).slice(-6).map(p => p.caption.split("\n")[0]).filter(Boolean);
      const cap = await genCaption(cl, type, body.frame, recent, String(body.hint || "").slice(0, 300));
      if (!cap) fail(env("ANTHROPIC_API_KEY") ? 502 : 503, env("ANTHROPIC_API_KEY") ? "Não foi possível gerar a legenda agora. Tente de novo." : "A IA de legendas ainda não foi configurada (ANTHROPIC_API_KEY no Netlify).");
      return json({ caption: cap });
    }

    if (c === "posts") {
      const key = "posts/" + cl.id;
      let posts = await getJ(key, []);
      if (!d && m === "GET") {
        const now = spNow(); let changed = false, n = 0;
        for (const p of posts) {
          if (n >= 15) break;
          const due = (p.date + " " + p.time) <= (now.date + " " + now.time);
          const stale = !p.checked || Date.now() - p.checked > 4 * 60000;
          if (p.zernioPostId && due && stale && (p.status === "agendada" || (p.status === "ressalva" && Date.now() - p.checked < 864e5))) {
            n++;
            try { const j = await z("/posts/" + p.zernioPostId); applyZ(p, j.post || j); } catch { /* tenta na próxima */ }
            p.checked = Date.now(); changed = true;
          }
        }
        if (changed) await setJ(key, posts);
        const month = new URL(req.url).searchParams.get("month");
        const out = posts.filter(p => p.status !== "cancelada" && (!month || p.date.startsWith(month) || month === "all"));
        return json({ posts: out, now });
      }
      if (!d && m === "POST") {
        const type = cl.types.find(t => t.id === body.type) || null;
        if (!type) fail(400, "Tipo de conteúdo inválido.");
        if (!/^https:\/\//.test(String(body.mediaUrl || ""))) fail(400, "Mídia não enviada.");
        const slot = body.publishNow ? spNow() : nextSlot(posts, type);
        if (!slot) fail(409, "Sem horário livre nos próximos 180 dias para este tipo.");
        const accs = (await activeAccounts(cl)).filter(x => !(cl.paused || []).includes(x.id));
        if (!accs.length) fail(400, "Nenhuma conta ativa. Conecte as redes em Contas.");
        const id = uid(12);
        let caption = String(body.caption || "").trim().slice(0, 2200), captionBy = "manual";
        if (!caption) {
          const recent = posts.slice(-6).map(p => (p.caption || "").split("\n")[0]).filter(Boolean);
          caption = await genCaption(cl, type, body.frame, recent, String(body.hint || "").slice(0, 300));
          captionBy = caption ? "ia" : "padrao";
          if (!caption) caption = fallbackCaption(cl, type);
        }
        const payload = {
          title: caption.slice(0, 90) || "Publicação LND",
          content: caption,
          mediaItems: [{ url: body.mediaUrl, type: body.kind === "video" ? "video" : "image" }],
          platforms: accs.map(x => ({ platform: x.platform, accountId: x.id })),
          timezone: TZ,
          externalId: cl.id + ":" + id,
          ...(body.publishNow ? { publishNow: true } : { scheduledFor: `${slot.date}T${slot.time}:00` }),
        };
        const j = await z("/posts", { method: "POST", headers: { "Idempotency-Key": "lnd-" + id }, body: JSON.stringify(payload) });
        const zp = j.post || j;
        const p = { id, type: type.id, date: slot.date, time: slot.time, caption, mediaUrl: body.mediaUrl, kind: body.kind === "video" ? "video" : "image", thumb: typeof body.thumb === "string" && body.thumb.length < 40000 ? body.thumb : null, author: me.name, captionBy, created: Date.now(), status: "agendada", zernioPostId: zp._id || null, platforms: accs.map(x => ({ platform: x.platform, accountId: x.id, status: "pending" })), warnings: j.warnings || [] };
        applyZ(p, zp);
        posts = await getJ(key, []); posts.push(p); await setJ(key, posts);
        return json({ post: p });
      }
      const p = posts.find(x => x.id === d);
      if (!p) fail(404, "Publicação não encontrada.");
      if (!e && m === "DELETE") {
        if (p.status !== "agendada") fail(400, "Só dá para remover publicações agendadas.");
        if (p.zernioPostId) await z("/posts/" + p.zernioPostId, { method: "DELETE" });
        p.status = "cancelada"; await setJ(key, posts);
        return json({ ok: true });
      }
      if (e === "retry" && m === "POST") {
        if (!p.zernioPostId) fail(400, "Publicação sem vínculo na Zernio.");
        const j = await z(`/posts/${p.zernioPostId}/retry`, { method: "POST" });
        applyZ(p, j.post || j); p.checked = 0; if (p.status === "falhou" || p.status === "ressalva") p.status = "agendada";
        await setJ(key, posts);
        return json({ post: p });
      }
    }
  }
  fail(404, "Rota não encontrada.");
}

export default async (req) => {
  try {
    const url = new URL(req.url);
    if (req.method !== "GET" && req.headers.get("origin") && req.headers.get("origin") !== url.origin) fail(403, "Origem não permitida.");
    const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    return await route(req, parts);
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: "Erro interno. Tente de novo." }, 500);
  }
};
