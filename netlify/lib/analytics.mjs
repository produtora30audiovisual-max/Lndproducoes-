// Google Analytics (GA4) direto no sistema: só leitura, só administrador (trava na rota).
// Credencial: conta de serviço Google com acesso Leitor à propriedade.
// Env Netlify: GA4_PROPERTY_ID (padrão 420060105), GA4_SERVICE_ACCOUNT_JSON (JSON inteiro)
// ou GA4_CLIENT_EMAIL + GA4_PRIVATE_KEY. Sem credencial: configurado=false, sem número inventado.
import crypto from "node:crypto";
const env = k => { try { const v = globalThis.Netlify?.env?.get(k); if (v) return v.trim(); } catch {} return (process.env[k] || "").trim(); };
export const GA4_PROPERTY = () => env("GA4_PROPERTY_ID") || "420060105";
function cred() {
  const raw = env("GA4_SERVICE_ACCOUNT_JSON");
  if (raw) { for (const s of [raw, (() => { try { return Buffer.from(raw, "base64").toString("utf8"); } catch { return ""; } })()]) {
    try { const j = JSON.parse(s); if (j.client_email && j.private_key) return { email: j.client_email, key: String(j.private_key).replace(/\\n/g, "\n") }; } catch {} } }
  const email = env("GA4_CLIENT_EMAIL"), key = env("GA4_PRIVATE_KEY").replace(/\\n/g, "\n");
  return email && key ? { email, key } : null;
}
export const gaConfigurado = () => !!cred();
let tokCache = { t: "", exp: 0 };
async function token() {
  if (tokCache.t && tokCache.exp > Date.now() + 60000) return tokCache.t;
  const c = cred(); if (!c) throw new Error("sem credencial");
  const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const unsigned = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({ iss: c.email, scope: "https://www.googleapis.com/auth/analytics.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const sig = crypto.createSign("RSA-SHA256").update(unsigned).sign(c.key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: unsigned + "." + sig }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error("Google recusou a credencial do Analytics (" + r.status + "). Confira se a conta de serviço é Leitora da propriedade.");
  tokCache = { t: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return tokCache.t;
}
async function ga(path, body) {
  const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY()}:${path}`, {
    method: "POST", headers: { authorization: "Bearer " + await token(), "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(r.status === 403
    ? "Credencial chegou no sistema, mas a conta de serviço ainda não é Leitora da propriedade " + GA4_PROPERTY() + " no Google Analytics."
    : (j.error?.message || ("Analytics respondeu " + r.status)));
  return j;
}
const num = v => Number(v || 0) || 0;
const rows = j => (j.rows || []).map(r => ({ d: (r.dimensionValues || []).map(x => x.value), m: (r.metricValues || []).map(x => num(x.value)) }));
let cache = { k: "", at: 0, v: null };
export async function analyticsResumo(dias) {
  const d = [1, 7, 28, 90].includes(Number(dias)) ? Number(dias) : 28;
  if (!gaConfigurado()) return { configurado: false, propriedade: GA4_PROPERTY(), medicao: "G-813GD784TP" };
  const ck = d + ":" + GA4_PROPERTY();
  if (cache.k === ck && Date.now() - cache.at < 10 * 60e3) return cache.v;
  const range = [{ startDate: d === 1 ? "today" : `${d - 1}daysAgo`, endDate: "today" }];
  const prev = [{ startDate: `${2 * d - 1}daysAgo`, endDate: `${d}daysAgo` }];
  const [rt, tot, totPrev, porDia, eventos, origem, paginas] = await Promise.all([
    ga("runRealtimeReport", { metrics: [{ name: "activeUsers" }] }).catch(() => null),
    ga("runReport", { dateRanges: range, metrics: [{ name: "totalUsers" }, { name: "sessions" }, { name: "screenPageViews" }] }),
    ga("runReport", { dateRanges: prev, metrics: [{ name: "totalUsers" }, { name: "sessions" }, { name: "screenPageViews" }] }).catch(() => null),
    ga("runReport", { dateRanges: range, dimensions: [{ name: "date" }], metrics: [{ name: "totalUsers" }, { name: "screenPageViews" }], orderBys: [{ dimension: { dimensionName: "date" } }] }),
    ga("runReport", { dateRanges: range, dimensions: [{ name: "eventName" }], metrics: [{ name: "eventCount" }],
      dimensionFilter: { filter: { fieldName: "eventName", inListFilter: { values: ["clique_whatsapp", "pedido_orcamento", "solicitar_gravacao"] } } } }),
    ga("runReport", { dateRanges: range, dimensions: [{ name: "sessionSourceMedium" }], metrics: [{ name: "sessions" }], orderBys: [{ metric: { metricName: "sessions" }, desc: true }], limit: 8 }),
    ga("runReport", { dateRanges: range, dimensions: [{ name: "pagePath" }], metrics: [{ name: "screenPageViews" }], orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }], limit: 10 }),
  ]);
  const t = rows(tot)[0]?.m || [0, 0, 0], p = totPrev ? (rows(totPrev)[0]?.m || [0, 0, 0]) : null;
  const ev = Object.fromEntries(rows(eventos).map(r => [r.d[0], r.m[0]]));
  const v = { configurado: true, dias: d, propriedade: GA4_PROPERTY(),
    agora: rt ? (rows(rt)[0]?.m[0] || 0) : null,
    visitantes: t[0], sessoes: t[1], paginasVistas: t[2],
    anterior: p ? { visitantes: p[0], sessoes: p[1], paginasVistas: p[2] } : null,
    porDia: rows(porDia).map(r => ({ data: r.d[0], visitantes: r.m[0], paginas: r.m[1] })),
    conversoes: { whatsapp: ev.clique_whatsapp || 0, orcamento: ev.pedido_orcamento || 0, gravacao: ev.solicitar_gravacao || 0 },
    origem: rows(origem).map(r => ({ nome: r.d[0], sessoes: r.m[0] })),
    paginas: rows(paginas).map(r => ({ caminho: r.d[0], vistas: r.m[0] })) };
  cache = { k: ck, at: Date.now(), v };
  return v;
}
