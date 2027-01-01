// Blog manual: /api/blog (público, lista), /api/blog/admin (só administrador: criar/editar/excluir),
// /blog/m/<slug>/ (página do artigo) e /sitemap-blog.xml. Dados no Netlify Blobs, mesma sessão do sistema.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import { cleanPost, publicPost, renderArtigo, renderSitemap, slugify } from "../lib/blog.mjs";

export const config = { path: ["/api/blog", "/api/blog/*", "/blog/m/*", "/sitemap-blog.xml"] };

const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });
const getJ = async (k, d) => (await store().get(k, { type: "json" })) ?? d;
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const fail = (s, m) => { throw Object.assign(new Error(m), { status: s }); };
async function mutPosts(fn) {
  const st = store();
  for (let i = 0; i < 6; i++) {
    const cur = await st.getWithMetadata("blog-posts", { type: "json" });
    const arr = cur?.data ?? [];
    const out = fn(arr);
    const r = await st.setJSON("blog-posts", arr, cur?.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (!r || r.modified !== false) return out;
    await new Promise(res => setTimeout(res, 40 + Math.random() * 160));
  }
  fail(409, "Outra pessoa salvou ao mesmo tempo. Tente de novo.");
}
async function needAdmin(req) {
  const token = (req.headers.get("cookie") || "").split(/;\s*/).find(c => c.startsWith("lnd_s="))?.slice(6);
  if (!token || !token.includes(".")) fail(401, "Sessão expirada. Entre de novo.");
  const [body, mac] = token.split(".");
  const secret = (await getJ("secret", null))?.v;
  if (!secret) fail(401, "Sessão expirada. Entre de novo.");
  const good = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  if (mac.length !== good.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(good))) fail(401, "Sessão expirada. Entre de novo.");
  const p = JSON.parse(Buffer.from(body, "base64url").toString());
  if (!(p.exp > Date.now())) fail(401, "Sessão expirada. Entre de novo.");
  const u = (await getJ("users", [])).find(x => x.id === p.uid && x.active !== false);
  if (!u || u.ver !== p.ver) fail(401, "Sessão expirada. Entre de novo.");
  if (u.role !== "admin") fail(403, "Só o administrador posta no blog.");
  return u;
}
const hojeSP = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
async function saveImagem(id, dataUrl) {
  if (!dataUrl) return false;
  const m = String(dataUrl).match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) fail(400, "Imagem inválida. Use JPG, PNG ou WebP.");
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > 900_000) fail(400, "Imagem grande demais. Use uma foto menor.");
  await store().set("blog-img/" + id, buf, { metadata: { tipo: m[1] } });
  return true;
}

export default async req => {
  try {
    const url = new URL(req.url), path = url.pathname.replace(/\/$/, "") || "/", m = req.method;
    const posts = await getJ("blog-posts", []);
    if (path === "/sitemap-blog.xml") return new Response(renderSitemap(posts), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300" } });
    if (path.startsWith("/blog/m/")) {
      const slug = decodeURIComponent(path.slice(8));
      const p = posts.find(x => x.slug === slug);
      if (!p) return new Response("Artigo não encontrado. Volte pro blog: https://producoeslnd.com.br/blog/", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
      return new Response(renderArtigo(p), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" } });
    }
    if (path.startsWith("/api/blog/img/")) {
      const id = path.slice(14);
      const got = await store().getWithMetadata("blog-img/" + id, { type: "arrayBuffer" });
      if (!got?.data) return new Response("não achei", { status: 404 });
      return new Response(got.data, { headers: { "content-type": got.metadata?.tipo || "image/jpeg", "cache-control": "public, max-age=86400" } });
    }
    if (path === "/api/blog" && m === "GET") return json({ posts: posts.map(publicPost) });
    // daqui pra baixo: só administrador
    const me = await needAdmin(req);
    if (path === "/api/blog/admin" && m === "GET") return json({ posts });
    const body = m === "DELETE" ? {} : await req.json().catch(() => ({}));
    if (path === "/api/blog/admin" && m === "POST") {
      const clean = cleanPost(body);
      const id = crypto.randomBytes(8).toString("base64url").slice(0, 10);
      const imagem = await saveImagem(id, body.imagem);
      const post = await mutPosts(arr => {
        let slug = `${hojeSP()}-${slugify(clean.titulo)}`, n = 2;
        while (arr.some(x => x.slug === slug)) slug = `${hojeSP()}-${slugify(clean.titulo)}-${n++}`;
        const p = { id, slug, ...clean, imagem, data: hojeSP(), criado: Date.now(), por: me.name };
        arr.unshift(p); return p;
      });
      return json({ ok: true, post, url: `/blog/m/${post.slug}/` });
    }
    const idm = path.match(/^\/api\/blog\/admin\/([\w-]+)$/);
    if (idm && m === "PUT") {
      const id = idm[1];
      if (!posts.some(x => x.id === id)) fail(404, "Artigo não encontrado.");
      const imagemNova = body.imagem ? await saveImagem(id, body.imagem) : false;
      const post = await mutPosts(arr => {
        const p = arr.find(x => x.id === id); if (!p) fail(404, "Artigo não encontrado.");
        Object.assign(p, cleanPost(body, p), { editado: Date.now() });
        if (imagemNova) p.imagem = true;
        return p;
      });
      return json({ ok: true, post, url: `/blog/m/${post.slug}/` });
    }
    if (idm && m === "DELETE") {
      const id = idm[1];
      await mutPosts(arr => { const i = arr.findIndex(x => x.id === id); if (i < 0) fail(404, "Artigo não encontrado."); arr.splice(i, 1); });
      await store().delete("blog-img/" + id).catch(() => {});
      return json({ ok: true });
    }
    fail(404, "Rota não encontrada.");
  } catch (e) {
    return json({ error: e.message || "Erro no blog." }, e.status || 500);
  }
};
