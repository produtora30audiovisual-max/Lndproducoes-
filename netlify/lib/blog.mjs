// Blog manual da LND (01/01/2027): artigo postado pelo administrador no sistema,
// aparece em /blog/ e ganha página própria em /blog/m/<slug>/ com link de orçamento.
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const slugify = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "artigo";
export const resumoDe = texto => {
  const t = String(texto || "").replace(/\s+/g, " ").trim();
  return t.length <= 180 ? t : t.slice(0, 177).replace(/\s+\S*$/, "") + "…";
};
export function cleanPost(body, existing = {}) {
  const titulo = String(body?.titulo ?? existing.titulo ?? "").trim().slice(0, 140);
  const categoria = String(body?.categoria ?? existing.categoria ?? "").trim().slice(0, 40) || "Bastidor";
  const texto = String(body?.texto ?? existing.texto ?? "").trim().slice(0, 30000);
  if (titulo.length < 4) throw Object.assign(new Error("Dê um título pro artigo."), { status: 400 });
  if (texto.length < 40) throw Object.assign(new Error("Escreva o texto do artigo (pelo menos um parágrafo)."), { status: 400 });
  return { titulo, categoria, texto, resumo: resumoDe(texto) };
}
export const publicPost = p => ({
  id: p.id, titulo: p.titulo, categoria: p.categoria, resumo: p.resumo,
  url: `/blog/m/${p.slug}/`, data: p.data, imagem: p.imagem ? `/api/blog/img/${p.id}` : "/assets/og/lnd-compartilhar-18172020b3.jpg",
});
const paragrafos = texto => String(texto).split(/\n{2,}/).map(b => b.trim()).filter(Boolean).map(b => {
  if (/^#{1,3}\s/.test(b)) return `<h2>${esc(b.replace(/^#{1,3}\s*/, ""))}</h2>`;
  return `<p>${esc(b).replace(/\n/g, "<br>")}</p>`;
}).join("\n");
export function renderArtigo(p) {
  const url = `https://producoeslnd.com.br/blog/m/${p.slug}/`;
  const img = p.imagem ? `https://producoeslnd.com.br/api/blog/img/${p.id}` : "https://producoeslnd.com.br/assets/og/lnd-compartilhar-18172020b3.jpg";
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: p.titulo, description: p.resumo, image: img, datePublished: p.data, mainEntityOfPage: url, author: { "@type": "Organization", name: "LND Produções" }, publisher: { "@type": "Organization", name: "LND Produções" } };
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.titulo)} | Blog LND Produções</title><meta name="description" content="${esc(p.resumo)}">
<link rel="canonical" href="${url}"><meta property="og:title" content="${esc(p.titulo)}"><meta property="og:description" content="${esc(p.resumo)}">
<meta property="og:type" content="article"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}">
<meta name="theme-color" content="#050505"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
<style>@font-face{font-family:'Anton';src:url(/assets/fontes/anton-latin-400-normal-b9eeea0804.woff2) format('woff2');font-display:swap}@font-face{font-family:'Inter';src:url(/assets/fontes/inter-latin-wght-normal-1795f65060.woff2) format('woff2');font-display:swap}
*{box-sizing:border-box}body{margin:0;background:#050505;color:#f7f5f2;font-family:Inter,system-ui,sans-serif}header{display:flex;justify-content:space-between;align-items:center;padding:18px 5vw;border-bottom:1px solid #262021}.logo{font-family:Anton;font-size:22px;color:#f7f5f2;text-decoration:none}.logo b{color:#fc0101}nav a{color:#f7f5f2;font-weight:700;text-decoration:none;margin-left:18px}
main{max-width:820px;margin:auto;padding:48px 5vw 70px}.cat{color:#fc0101;font-weight:900;text-transform:uppercase;letter-spacing:.14em;font-size:13px}h1{font-family:Anton;font-weight:400;text-transform:uppercase;line-height:1.02;font-size:clamp(36px,6vw,64px);margin:10px 0}.data{color:#c9c2bd}img.hero{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:16px;margin:26px 0}article p{font-size:19px;line-height:1.75;color:#e8e2dc}article h2{font-family:Anton;font-weight:400;text-transform:uppercase;font-size:30px;margin:36px 0 8px}
.cta{background:#fc0101;border-radius:18px;padding:34px;color:#fff;margin-top:48px}.cta h2{font-family:Anton;font-weight:400;text-transform:uppercase;font-size:clamp(28px,4vw,44px);margin:0 0 10px}.cta a{display:inline-block;background:#050505;color:#fff;padding:15px 28px;border-radius:999px;font-weight:900;text-decoration:none;text-transform:uppercase;margin:8px 10px 0 0}
footer{padding:26px 5vw;border-top:1px solid #262021;color:#c9c2bd}</style></head><body>
<header><a class="logo" href="/">LND<b>.</b> PRODUÇÕES</a><nav><a href="/blog/">Blog</a><a href="/orcamento-automatico/">Orçamento</a><a href="https://wa.me/5521970131471">WhatsApp</a></nav></header>
<main><p class="cat">${esc(p.categoria)}</p><h1>${esc(p.titulo)}</h1><p class="data">${esc(p.data.split("-").reverse().join("/"))} · LND Produções</p>
<img class="hero" src="${esc(img)}" alt="${esc(p.titulo)}">
<article>${paragrafos(p.texto)}</article>
<section class="cta"><h2>Quer aparecer todo dia?</h2><p>Monte seu orçamento automático com preço na frente, ou chama a LND no WhatsApp (21) 97013-1471.</p><a href="/orcamento-automatico/">Montar orçamento automático</a><a href="https://wa.me/5521970131471">Chamar no WhatsApp</a></section>
</main><footer>LND Produções · Madureira, Rio de Janeiro · <a href="/blog/" style="color:#fc0101">Voltar pro blog</a></footer></body></html>`;
}
export const renderSitemap = posts => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${posts.map(p => `<url><loc>https://producoeslnd.com.br/blog/m/${p.slug}/</loc><lastmod>${p.data}</lastmod></url>`).join("")}</urlset>`;
