// Adaptador Zernio API v2 (31/12/2026): o sistema continua chamando z() com as rotas internas
// antigas; aqui cada chamada vira a operação v2 (https://api.zernio.com/v2) e a resposta volta
// no formato que o resto do código já lê (_id, envelopes, ids guardados). Sem isso, trocar só a
// URL quebra posts em silêncio: v2 recusa campo desconhecido, usa id (não _id), cursor (não page),
// platformOptions (não platformSpecificData) e envelopes novos.
// Exceções que ficam na v1 por não terem substituto confirmado na v2 (guia oficial: sem
// x-replaces-v1, manter v1): saldo/billingStatus de conta de anúncio e GAQL do Google Ads.
export const ZERNIO_V2 = "https://api.zernio.com/v2";
export const ZERNIO_V1 = "https://zernio.com/api/v1";

const enc = encodeURIComponent;
const dec = s => { try { return decodeURIComponent(s); } catch { return s; } };
// id composto de comentário/avaliação na v2: {accountId}:{postId}:{commentId} (partes URL-encoded)
export const compId = (...parts) => parts.map(p => enc(String(p))).join(":");
const renameOpts = v => {
  if (Array.isArray(v)) return v.map(renameOpts);
  if (v && typeof v === "object") {
    const o = {};
    for (const [k, x] of Object.entries(v)) o[k === "platformSpecificData" ? "platformOptions" : k] = renameOpts(x);
    return o;
  }
  return v;
};
let seq = 0;
const idemAuto = tag => `lnd-v2-${tag}-${Date.now().toString(36)}-${(++seq).toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// path interno (v1) + método + body -> { base, path, method, body, idem, kind, follow }
// kind diz como normalizar a resposta; follow = seguir pagination.nextCursor juntando data[]
export function zernioReq(path, method = "GET", body = null, headers = {}) {
  const [rawPath, qs = ""] = String(path).split("?");
  const q = new URLSearchParams(qs);
  const seg = rawPath.split("/").filter(Boolean).map(dec);
  const M = String(method || "GET").toUpperCase();
  const B = body && typeof body === "object" ? body : null;
  const out = (p, o = {}) => ({ base: ZERNIO_V2, path: p, method: o.method || M, body: o.body !== undefined ? o.body : B, idem: o.idem || null, kind: o.kind || "raw", follow: !!o.follow });
  const v1 = () => ({ base: ZERNIO_V1, path, method: M, body: B, idem: null, kind: "v1", follow: false });
  const query = (drop = [], add = {}) => {
    const n = new URLSearchParams();
    for (const [k, v] of q) if (!drop.includes(k)) n.set(k, v);
    for (const [k, v] of Object.entries(add)) if (v != null) n.set(k, v);
    const s = n.toString(); return s ? "?" + s : "";
  };

  // ---- posts ----
  if (seg[0] === "posts" && seg.length === 1 && M === "POST")
    return out("/posts", { body: renameOpts(B), kind: "post" });
  if (seg[0] === "posts" && seg.length === 2) {
    if (M === "PUT") return out("/posts/" + enc(seg[1]), { method: "PATCH", body: renameOpts(B), kind: "post" });
    return out("/posts/" + enc(seg[1]), { kind: "post" });
  }
  if (seg[0] === "posts" && seg.length === 3 && seg[2] === "retry")
    return out("/posts/" + enc(seg[1]) + "/retries", { kind: "retry" });

  // ---- mídia ----
  if (rawPath === "/media/presign" && M === "POST")
    return out("/media/uploads", { idem: headers["Idempotency-Key"] || idemAuto("up"), kind: "presign" });
  if (seg[0] === "media" && seg[1] === "presign" && seg[3] === "complete")
    return out("/media/uploads/" + enc(seg[2]) + "/complete", { method: "POST", body: {}, idem: idemAuto("upc"), kind: "raw" });

  // ---- contas / perfis / saúde / pastas do Pinterest ----
  if (rawPath === "/accounts" && M === "GET")
    return out("/accounts" + query([], { limit: q.get("limit") || "100" }), { kind: "accounts", follow: true });
  if (rawPath === "/accounts/health")
    return out("/account-health" + query([], { limit: "100" }), { kind: "health", follow: true });
  if (seg[0] === "accounts" && seg.length === 2) {
    if (M === "DELETE") return out("/accounts/" + enc(seg[1]), { idem: "lnd-del-acc-" + seg[1], kind: "raw" });
    if (M === "PUT") return out("/accounts/" + enc(seg[1]), { method: "PATCH", kind: "raw" });
  }
  if (seg[0] === "accounts" && seg[2] === "pinterest-boards") {
    if (M === "PUT") return out(`/accounts/${enc(seg[1])}/destinations/default`, { method: "PATCH", body: { id: B?.defaultBoardId }, kind: "raw" });
    return out(`/accounts/${enc(seg[1])}/destinations?limit=100`, { kind: "boards", follow: true });
  }
  if (rawPath === "/profiles") {
    if (M === "POST") return out("/profiles", { idem: "lnd-prof-" + (B?.externalId || idemAuto("prof")), kind: "profile" });
    return out("/profiles?limit=100&includeOverLimit=true", { kind: "profiles", follow: true });
  }
  if (seg[0] === "profiles" && seg.length === 2 && M === "DELETE")
    return out("/profiles/" + enc(seg[1]), { idem: "lnd-del-prof-" + seg[1], kind: "raw" });

  // ---- conectar rede / anúncios ----
  if (seg[0] === "connect" && seg.length >= 2) {
    const ads = seg[2] === "ads";
    const plat = ads
      ? ({ facebook: "metaads", googleads: "googleads", tiktok: "tiktokads" }[seg[1]] || seg[1])
      : seg[1];
    // googleads/tiktokads recusam hostedSelection (unknown_field): o seletor deles é pickAdAccounts
    const picker = ads && seg[1] !== "facebook"
      ? { pickAdAccounts: true }
      : { hostedSelection: true, ...(ads ? { postingPlatform: "facebook" } : {}) };
    return out("/connections", { method: "POST", kind: "connect", body: {
      platform: plat, profileId: q.get("profileId"), redirectUrl: q.get("redirect_url") || undefined,
      ...picker,
    } });
  }

  // ---- analytics ----
  if (rawPath === "/analytics")
    return out("/metrics/posts" + query(["page", "sortBy", "order"], { sort: "published-desc", syncStatus: "synced", include: "post" }), { kind: "analytics" });
  if (rawPath === "/analytics/best-time") {
    const to = new Date(), from = new Date(Date.now() - 90 * 864e5), d = x => x.toISOString().slice(0, 10);
    return out("/metrics/posts" + query([], { groupBy: "dayOfWeek,hour", granularity: "total", fromDate: d(from), toDate: d(to), limit: "100" }), { kind: "besttime", follow: true });
  }

  // ---- caixa de entrada ----
  if (rawPath === "/inbox/conversations")
    return out("/conversations" + query(["sortOrder"], { include: "unreadCount" }), { kind: "conversations" });
  if (seg[0] === "inbox" && seg[1] === "conversations" && seg[3] === "messages") {
    if (M === "POST") return out("/messages", { body: { conversationId: seg[2], accountId: B?.accountId, message: B?.message }, kind: "raw" });
    return out(`/conversations/${enc(seg[2])}/messages` + query(["sortOrder"], { sort: "sent-desc" }), { kind: "messages" });
  }
  if (rawPath === "/inbox/comments")
    return out("/comments/posts" + query(), { kind: "raw" });
  if (seg[0] === "inbox" && seg[1] === "comments" && seg.length === 3) {
    if (M === "POST") {
      if (B?.commentId) return out(`/comments/${enc(compId(B.accountId, seg[2], B.commentId))}/replies`, { body: { text: B.message }, kind: "commentCreated" });
      return out("/comments", { body: { accountId: B?.accountId, postId: seg[2], text: B?.message }, kind: "commentCreated" });
    }
    return out("/comments" + query([], { postId: seg[2] }), { kind: "comments" });
  }
  if (seg[0] === "inbox" && seg[1] === "comments" && seg.length === 5) { // {post}/{comment}/hide|like
    const on = M !== "DELETE";
    return out(`/comments/${enc(compId(B?.accountId, seg[2], seg[3]))}`, { method: "PATCH", body: seg[4] === "like" ? { liked: on } : { hidden: on }, kind: "raw" });
  }
  if (rawPath === "/inbox/reviews")
    return out("/reviews" + query([], { include: "summary" }), { kind: "reviews" });
  if (seg[0] === "inbox" && seg[1] === "reviews" && seg[3] === "reply")
    return out(`/reviews/${enc(compId(B?.accountId, seg[2]))}/replies`, { body: { text: String(B?.message || "").slice(0, 4000) }, kind: "raw" });

  // ---- webhook do atendente ----
  if (rawPath === "/webhooks/settings" && M === "POST")
    return out("/webhooks", { idem: "lnd-webhook-dmbot-v2", kind: "webhook" });

  // ---- anúncios ----
  if (rawPath === "/ads/accounts") return v1(); // saldo/billingStatus sem substituto v2 confirmado
  if (rawPath === "/ads/campaigns" && M === "GET")
    return out("/ad-accounts/all/campaigns" + query(["source"]), { kind: "campaigns", follow: true });
  if (seg[0] === "ads" && seg[1] === "campaigns" && seg.length === 3) {
    if (M === "GET") return out("/campaigns/" + enc(seg[2]) + query(), { kind: "campaignLive" });
    if (M === "DELETE") return out("/campaigns/" + enc(seg[2]), { body: null, kind: "deleted" });
    const { platform, accountId, ...rest } = B || {};
    return out("/campaigns/" + enc(seg[2]), { method: "PATCH", body: rest, kind: "raw" });
  }
  if (seg[0] === "ads" && seg[1] === "campaigns" && seg[3] === "status") {
    return out("/campaigns/" + enc(seg[2]), { method: "PATCH", body: { status: B?.status }, kind: "raw" });
  }
  if (seg[0] === "ads" && seg[1] === "ad-sets" && seg.length === 3) {
    const { platform, accountId, ...rest } = B || {};
    return out("/ad-sets/" + enc(seg[2]), { method: "PATCH", body: rest, kind: "raw" });
  }
  if (rawPath === "/ads/insights") {
    if (q.get("query")) return v1(); // GAQL do Google: sem x-replaces-v1 direto
    const after = q.get("after");
    return out("/metrics/platform-queries/meta-ads", { method: "POST", kind: "insights", body: {
      accountId: q.get("accountId"), adAccountId: q.get("objectId"), level: q.get("level"),
      fields: String(q.get("fields") || "").split(",").filter(Boolean),
      fromDate: q.get("fromDate"), toDate: q.get("toDate"),
      timeIncrement: q.get("timeIncrement") === "all_days" ? "all_days" : Number(q.get("timeIncrement")) || 1,
      limit: Math.min(500, Number(q.get("limit")) || 500), ...(after ? { cursor: after } : {}),
    } });
  }
  if (rawPath === "/ads/timeline")
    return out("/metrics/ad-accounts" + query(["accountId"], { connectionId: q.get("accountId"), granularity: "day" }), { kind: "timeline" });
  if (rawPath === "/ads/targeting/search")
    return { base: ZERNIO_V2, path: null, method: M, body: null, idem: null, kind: "targeting", follow: false, targeting: { connectionId: q.get("accountId"), query: query(["accountId"]) } };

  // rota interna desconhecida: v2 com o mesmo caminho (erro aparece, não mascara)
  return out(rawPath + query(), { body: renameOpts(B) });
}

const withId = x => (x && typeof x === "object" && x.id != null && x._id == null ? { ...x, _id: x.id } : x);
const postLegacy = j => {
  if (!j || typeof j !== "object") return j;
  const p = withId(j.post || j);
  if (Array.isArray(p.platforms)) p.platforms = p.platforms.map(x => ({
    ...x,
    accountId: x.accountId?._id || x.accountId?.id || x.accountId,
    error: x.error && typeof x.error === "object" ? (x.error.message || "") : x.error,
    platformSpecificData: x.platformOptions || x.platformSpecificData,
  }));
  if (!p.publishedAt && Array.isArray(p.platforms)) p.publishedAt = p.platforms.find(x => x.publishedAt)?.publishedAt || null;
  return j.post ? { ...j, post: p } : p;
};
const expiresMs = s => {
  const t = String(s || "");
  if (/auto/i.test(t)) return 365 * 864e5;
  const m = t.match(/([\d.]+)\s*(day|hour|minute|second)/i);
  if (!m) return 0;
  return Number(m[1]) * { day: 864e5, hour: 36e5, minute: 6e4, second: 1e3 }[m[2].toLowerCase()];
};

// resposta v2 -> formato que o código já lê
export function zernioRes(kind, j) {
  if (!j || typeof j !== "object") return j;
  switch (kind) {
    case "post": case "retry": return postLegacy(j);
    case "presign": return { ...j, publicUrl: j.url || j.publicUrl, uploadId: j.id };
    case "accounts": return { ...j, accounts: (j.data || j.accounts || []).map(withId) };
    case "profiles": return { ...j, profiles: (j.data || j.profiles || []).map(withId) };
    case "profile": return withId(j.profile || j);
    case "boards": return { ...j, boards: j.data || j.boards || [] };
    case "health": return { ...j, accounts: (j.data || j.accounts || []).map(x => ({ ...x, accountId: x.accountId || x.id, expiresIn: x.expiresIn ?? expiresMs(x.tokenExpiresIn) })) };
    case "connect": return { ...j, alreadyConnected: j.status === "connected", authUrl: j.authUrl || null };
    case "webhook": return { ...j, webhook: withId(j.webhook || j) };
    case "conversations": return { ...j, data: (j.data || []).map(x => ({ ...x, zernioConversationId: x.id, id: x.platformConversationId || x.id, updatedTime: x.updatedTime || x.updatedAt, whatsappUsername: x.whatsappUsername || x.participantUsername || null, instagramProfile: x.instagramProfile || (x.participantUsername ? { username: x.participantUsername } : null) })) };
    case "messages": return { ...j, messages: j.data || j.messages || [] };
    case "comments": {
      const fix = c => ({ ...c, zernioCommentId: c.id, id: c.platformCommentId || c.id, replies: (c.replies || []).map(fix) });
      return { ...j, comments: (j.data || j.comments || []).map(fix) };
    }
    case "commentCreated": return { ...j, data: { commentId: j.platformCommentId || j.id } };
    case "reviews": return { ...j, data: (j.data || []).map(x => ({ ...x, zernioReviewId: x.id, id: x.name || x.id, created: x.created || x.createdAt })) };
    case "analytics": {
      const byPost = new Map();
      for (const r of j.data || []) {
        const key = r.postId || r.externalPostId || r.platformPostId;
        if (!key) continue;
        let p = byPost.get(key);
        if (!p) { p = { _id: r.postId || key, id: r.postId || key, content: r.post?.content || "", publishedAt: r.publishedAt, mediaItems: r.post?.mediaItems || [], thumbnailUrl: r.post?.thumbnailUrl || null, type: r.post?.mediaProductType || r.post?.type || null, postId: r.platformPostId || null, platformPostUrl: r.platformPostUrl || null, platforms: [] }; byPost.set(key, p); }
        p.platforms.push({ platform: r.platform, platformPostUrl: r.platformPostUrl || null, analytics: r.metrics || {} });
      }
      return { ...j, posts: [...byPost.values()] };
    }
    case "besttime": return { slots: (j.data || []).map(r => {
      const n = Number(r.postCount) || 0, m = r.metrics || {};
      const eng = Number(m.engagement) || ["likes", "comments", "shares", "saves"].reduce((s, k) => s + (Number(m[k]) || 0), 0);
      return { day: (Number(r.dayOfWeek) || 1) - 1, hour: Number(r.hour) || 0, post_count: n, avg_engagement: n ? eng / n : 0 };
    }) };
    case "campaigns": return { ...j, campaigns: (j.data || j.campaigns || []).map(x => ({ ...x, _id: x.id, accountId: x.accountId || x.connectionId || x.adAccountId || null, campaignBudget: x.campaignBudget || x.budget || null, platformAdAccountName: x.platformAdAccountName || x.adAccountName || null })) };
    case "campaignLive": return { ...j, campaign: j.campaign || j.platformFields || j };
    case "deleted": return { deleted: true, ...j };
    case "insights": return { ...j, paging: { cursors: { after: j.pagination?.nextCursor || "" }, next: j.pagination?.hasMore ? "1" : null, after: j.pagination?.nextCursor || "" } };
    case "timeline": return { ...j, rows: j.daily || j.rows || j.data || [] };
    default: return j;
  }
}

// erro v2 -> texto/código que as traduções e guardas atuais reconhecem
export function zernioErro(j, status) {
  const e = j?.error && typeof j.error === "object" ? j.error : {};
  const pe = e.details?.platformError || j?.platformError || j?.details?.platformError || {};
  let code = e.code || "";
  if (code === "inbox_required") code = "INBOX_REQUIRED";
  return { code, message: String(e.message || j?.message || ""), platformError: pe, retryable: !!e.retryable, requestId: e.requestId || null, status };
}
