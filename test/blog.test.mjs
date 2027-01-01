import assert from "node:assert";
import { cleanPost, publicPost, renderArtigo, slugify } from "../netlify/lib/blog.mjs";

assert.equal(slugify("Inspeção de Telhado!"), "inspecao-de-telhado");
const clean = cleanPost({ titulo: "Teste <b>", categoria: "Drone", texto: "Primeiro parágrafo com texto suficiente pra passar.\n\n## Subtítulo\n\nSegundo parágrafo." });
assert.equal(clean.categoria, "Drone");
assert.throws(() => cleanPost({ titulo: "Oi", texto: "curto" }));
const p = { id: "abc", slug: "2027-01-01-teste", data: "2027-01-01", imagem: true, ...clean };
assert.equal(publicPost(p).url, "/blog/m/2027-01-01-teste/");
const html = renderArtigo(p);
assert.ok(html.includes("/orcamento-automatico/"), "link de orçamento");
assert.ok(html.includes("wa.me/5521970131471"), "whatsapp oficial");
assert.ok(!html.includes("Teste <b>"), "título escapado");
assert.ok(html.includes("<h2>Subtítulo</h2>"));
console.log("blog ok");
