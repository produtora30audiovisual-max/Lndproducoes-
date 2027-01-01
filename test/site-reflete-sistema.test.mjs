import test from "node:test";
import assert from "node:assert/strict";
import * as PD from "../netlify/lib/pedidos.mjs";

const cfgV9 = { ver: 9, servicos: [
  { id: "produto", nome: "Vídeo avulso", desc: "curta", cat: "video", cobranca: "hora", ativo: true, itemNome: "Vídeo avulso por hora", itemDesc: "R$ 175 celular ou R$ 250 câmera", opcoes: [{ id: "celular", nome: "com celular", hora: 175 }, { id: "camera", nome: "com câmera", hora: 250 }], edicao: 200, qtd: true },
  { id: "aftermovie", nome: "AfterMovie", desc: "Vídeo do seu evento com os melhores momentos.", cat: "video", cobranca: "hora", aPartir: true, ativo: true, itemNome: "AfterMovie por hora", itemDesc: "a partir de R$ 250 por hora com câmera", opcoes: [{ id: "celular", nome: "com celular", hora: 175 }, { id: "camera", nome: "com câmera", hora: 250 }], edicao: 200, qtd: true },
]};

test("v10 corrige câmera guardada 250 para 350 sem perder edição", () => {
  const cfg = PD.cleanConfig({}, cfgV9);
  assert.equal(cfg.ver, 10);
  for (const s of cfg.servicos.filter(s => ["produto","aftermovie"].includes(s.id))) {
    assert.equal(s.opcoes.find(o => o.id === "camera").hora, 350);
    assert.ok(!/R\$\s*250/.test(s.itemDesc));
  }
});

test("card do site reflete descrição e valores editados no sistema", () => {
  const cfg = PD.cleanConfig({}, cfgV9);
  const cards = PD.publicoSite(cfg, [], {
    "svc:aftermovie": { descricao: "Descrição editada pelo Léo", opcoes: { camera: 400 } },
  });
  const am = cards.find(c => c.id === "aftermovie");
  assert.equal(am.desc, "Descrição editada pelo Léo");
  assert.equal(am.preco.opcoes.find(o => o.nome === "com câmera").hora, 400);
  const av = cards.find(c => c.id === "produto");
  assert.equal(av.preco.opcoes.find(o => o.nome === "com câmera").hora, 350);
});
