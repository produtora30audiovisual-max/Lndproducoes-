import assert from "node:assert";
import { zernioReq, zernioRes, zernioErro } from "../netlify/lib/zernio-v2.mjs";

let n = 0; const ok = (c, m) => { assert(c, m); n++; };

// post: platformSpecificData -> platformOptions, resposta id->_id, erro objeto -> texto
let r = zernioReq("/posts", "POST", { content: "oi", platforms: [{ platform: "pinterest", accountId: "a1", platformSpecificData: { boardId: "b1" } }] });
ok(r.base.endsWith("/v2") && r.path === "/posts" && r.body.platforms[0].platformOptions.boardId === "b1" && !r.body.platforms[0].platformSpecificData, "post req");
let j = zernioRes("post", { id: "p1", status: "scheduled", platforms: [{ platform: "instagram", accountId: "a1", status: "failed", error: { message: "boom" } }] });
ok(j._id === "p1" && j.platforms[0].error === "boom", "post res");
r = zernioReq("/posts/p1", "PUT", { platforms: [{ platform: "pinterest", accountId: "a", platformSpecificData: { boardId: "b" } }] });
ok(r.method === "PATCH" && r.body.platforms[0].platformOptions, "post patch");
r = zernioReq("/posts/p1/retry", "POST", { platforms: [] });
ok(r.path === "/posts/p1/retries", "retry");

// contas/perfis/saúde/pastas
j = zernioRes("accounts", { data: [{ id: "a1", platform: "instagram" }] });
ok(j.accounts[0]._id === "a1", "accounts");
r = zernioReq("/accounts/health?profileId=x"); ok(r.path.startsWith("/account-health"), "health path");
j = zernioRes("health", { data: [{ id: "a1", tokenExpiresIn: "3 days" }] });
ok(j.accounts[0].accountId === "a1" && j.accounts[0].expiresIn === 3 * 864e5, "health res");
r = zernioReq("/profiles", "POST", { name: "X", externalId: "c1" }); ok(r.idem, "profile idem");
r = zernioReq("/accounts/a1/pinterest-boards", "PUT", { defaultBoardId: "b9", defaultBoardName: "Tema" });
ok(r.method === "PATCH" && r.path.endsWith("/destinations/default") && r.body.id === "b9", "board default");
j = zernioRes("boards", { data: [{ id: "b1", name: "Tema" }] }); ok(j.boards.length === 1, "boards");

// mídia
r = zernioReq("/media/presign", "POST", { filename: "v.mp4", contentType: "video/mp4" });
ok(r.path === "/media/uploads" && r.idem, "presign");
j = zernioRes("presign", { id: "u1", uploadUrl: "https://up", url: "https://pub/v.mp4" });
ok(j.publicUrl === "https://pub/v.mp4" && j.uploadId === "u1", "presign res");

// conectar
r = zernioReq("/connect/instagram?profileId=p&redirect_url=https%3A%2F%2Fx");
ok(r.path === "/connections" && r.body.hostedSelection === true && r.body.redirectUrl === "https://x", "connect");
r = zernioReq("/connect/facebook/ads?profileId=p&redirect_url=https%3A%2F%2Fx");
ok(r.body.platform === "metaads" && r.body.postingPlatform === "facebook" && r.body.hostedSelection === true, "connect ads");
r = zernioReq("/connect/googleads/ads?profileId=p&redirect_url=https%3A%2F%2Fx");
ok(r.body.platform === "googleads" && !("hostedSelection" in r.body) && r.body.pickAdAccounts === true, "connect google ads sem hostedSelection");
r = zernioReq("/connect/tiktok/ads?profileId=p&redirect_url=https%3A%2F%2Fx");
ok(r.body.platform === "tiktokads" && !("hostedSelection" in r.body) && r.body.pickAdAccounts === true, "connect tiktok ads sem hostedSelection");
j = zernioRes("connect", { status: "connected", accountIds: ["a"] }); ok(j.alreadyConnected === true, "connect res");

// inbox: ids guardados preservados
r = zernioReq("/inbox/conversations?profileId=p&platform=instagram&sortOrder=desc&limit=50");
ok(r.path.startsWith("/conversations?") && !r.path.includes("sortOrder") && r.path.includes("unreadCount"), "conv list");
j = zernioRes("conversations", { data: [{ id: "z1", platformConversationId: "plat1", updatedAt: "2026-12-31T00:00:00Z" }] });
ok(j.data[0].id === "plat1" && j.data[0].updatedTime, "conv id legado");
r = zernioReq("/inbox/conversations/plat1/messages?accountId=a&limit=20&sortOrder=desc");
ok(r.path.includes("sort=sent-desc"), "msgs sort");
j = zernioRes("messages", { data: [{ id: "m1" }] }); ok(j.messages.length === 1, "msgs envelope");
r = zernioReq("/inbox/conversations/plat1/messages", "POST", { accountId: "a", message: "oi" });
ok(r.path === "/messages" && r.body.conversationId === "plat1", "send msg");
r = zernioReq("/inbox/comments/post1", "POST", { accountId: "a1", message: "oi", commentId: "c1" });
ok(r.path === "/comments/a1%3Apost1%3Ac1/replies" && r.body.text === "oi", "comment reply");
j = zernioRes("comments", { data: [{ id: "a1:post1:c1", platformCommentId: "c1", replies: [] }] });
ok(j.comments[0].id === "c1", "comment id legado");
r = zernioReq("/inbox/comments/post1/c1/hide", "POST", { accountId: "a1" });
ok(r.method === "PATCH" && r.body.hidden === true, "comment hide");
r = zernioReq("/inbox/reviews/accounts%2F1%2Flocations%2F2%2Freviews%2F3/reply", "POST", { accountId: "a1", message: "obrigado" });
ok(r.path.startsWith("/reviews/a1%3Aaccounts") && r.body.text === "obrigado" && !("accountId" in r.body), "review reply");
j = zernioRes("reviews", { data: [{ id: "a1:accounts/1/reviews/3", name: "accounts/1/reviews/3", createdAt: "2026-12-30" }], summary: { averageRating: 5 } });
ok(j.data[0].id === "accounts/1/reviews/3" && j.data[0].created === "2026-12-30", "review id legado");

// webhook
r = zernioReq("/webhooks/settings", "POST", { name: "x", url: "https://x", secret: "s", events: ["message.received"] });
ok(r.path === "/webhooks" && r.idem, "webhook");
j = zernioRes("webhook", { id: "w1" }); ok(j.webhook._id === "w1", "webhook res");

// analytics agrupa por post
r = zernioReq("/analytics?profileId=p&fromDate=2026-12-01&toDate=2026-12-31&limit=100&page=1&sortBy=date&order=desc");
ok(r.path.startsWith("/metrics/posts?") && !r.path.includes("page=") && r.path.includes("include=post"), "analytics req");
j = zernioRes("analytics", { data: [
  { postId: "p1", platform: "instagram", platformPostId: "ig1", platformPostUrl: "https://ig/1", publishedAt: "2026-12-30", metrics: { views: 10 }, post: { content: "oi" } },
  { postId: "p1", platform: "tiktok", platformPostId: "tt1", publishedAt: "2026-12-30", metrics: { views: 5 }, post: { content: "oi" } },
] });
ok(j.posts.length === 1 && j.posts[0]._id === "p1" && j.posts[0].platforms.length === 2 && j.posts[0].platforms[0].analytics.views === 10, "analytics agrupa");
j = zernioRes("besttime", { data: [{ dayOfWeek: 1, hour: 15, postCount: 4, metrics: { likes: 40 } }] });
ok(j.slots[0].day === 0 && j.slots[0].avg_engagement === 10, "besttime");

// ads
r = zernioReq("/ads/accounts?accountId=a&inScopeOnly=true"); ok(r.base.includes("/v1"), "ads accounts fica v1 (saldo)");
r = zernioReq("/ads/insights?accountId=a&adAccountId=123&query=SELECT%20x"); ok(r.base.includes("/v1"), "gaql fica v1");
r = zernioReq("/ads/insights?accountId=a&objectId=act_1&level=campaign&fields=campaign_id,spend&fromDate=2026-12-01&toDate=2026-12-31&timeIncrement=all_days&limit=500");
ok(r.path === "/metrics/platform-queries/meta-ads" && r.body.adAccountId === "act_1" && Array.isArray(r.body.fields), "insights meta");
r = zernioReq("/ads/campaigns?profileId=p&fromDate=2026-12-01&toDate=2026-12-31&source=all&limit=100&status=not_deleted");
ok(r.path.startsWith("/ad-accounts/all/campaigns?") && !r.path.includes("source="), "campaigns list");
r = zernioReq("/ads/campaigns/c1/status", "PUT", { status: "paused", platform: "facebook", accountId: "a" });
ok(r.method === "PATCH" && r.path === "/campaigns/c1" && !("platform" in r.body), "campaign status");
r = zernioReq("/ads/timeline?accountId=a&fromDate=2026-12-01&toDate=2026-12-31");
ok(r.path.includes("connectionId=a") && r.path.includes("granularity=day"), "timeline");
j = zernioRes("timeline", { daily: [{ date: "2026-12-30", spend: 1 }] }); ok(j.rows.length === 1, "timeline res");

// erro v2
const e = zernioErro({ error: { code: "inbox_required", message: "x", details: { platformError: { message: "y" } } } }, 403);
ok(e.code === "INBOX_REQUIRED" && e.platformError.message === "y", "erro");

console.log(`zernio-v2: ${n} testes ok`);
