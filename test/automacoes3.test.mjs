import { test } from "node:test";
import assert from "node:assert/strict";
import * as A3 from "../netlify/lib/automacoes3.mjs";

const DIA = 864e5, agora = Date.now();
const prop = (idadeDias, extra = {}) => ({ id: "ORC-1", status: "enviada", criado: agora - idadeDias * DIA, validoAte: agora + (7 - idadeDias) * DIA, total: 1600, cliente: { nome: "Maria Silva", email: "m@x.com", whatsapp: "21999999999" }, item: { base: "Vídeo avulso" }, ...extra });

test("recuperação: sequência D+1/D+3/D+6, um toque por vez", () => {
  assert.equal(A3.toqueDevido(prop(0.5), agora), null);
  assert.equal(A3.toqueDevido(prop(1.2), agora).n, 1);
  assert.equal(A3.toqueDevido(prop(3.2, { recToques: [1] }), agora).n, 2);
  assert.equal(A3.toqueDevido(prop(6.2, { recToques: [1, 2] }), agora).n, 3);
  assert.equal(A3.toqueDevido(prop(6.2, { recToques: [1, 2, 3] }), agora), null);
});
test("recuperação: pausa e pagamento em conferência param a sequência", () => {
  assert.equal(A3.toqueDevido(prop(3, { recPausada: true }), agora), null);
  assert.equal(A3.toqueDevido(prop(3, { pixConf: { status: "conferencia" } }), agora), null);
});
test("recuperação: textos sem desconto e com link/validade", () => {
  const t1 = A3.textoRecuperacao(prop(1), A3.TOQUES[0]);
  assert.match(t1.texto, /Gabi/); assert.doesNotMatch(t1.texto, /desconto|%/i);
  const t2 = A3.textoRecuperacao(prop(3), A3.TOQUES[1], { link: "https://x/y", validade: "07/01/2027" });
  assert.match(t2.texto, /R\$ 1\.600/); assert.match(t2.texto, /https:\/\/x\/y/);
});
test("funil de recuperação conta recuperada só com pagamento", () => {
  const f = A3.funilRecuperacao([prop(2), prop(4, { recToques: [1], status: "paga", pagamentos: [{}] }), prop(1, { status: "travada" })], agora);
  assert.equal(f.propostas, 2); assert.equal(f.recuperadas, 1); assert.equal(f.valorRecuperado, 1600);
});

const catalogo = [
  { nome: "Vídeo avulso", tipo: "hora", opcoes: [{ nome: "com celular", hora: 175 }, { nome: "com câmera", hora: 350 }], edicao: 200 },
  { nome: "Piloto de Drone", tipo: "hora", opcoes: [{ nome: "com drone", hora: 1000 }], edicao: 200 },
  { nome: "LND Presença", tipo: "fixo", preco: 5900 },
  { nome: "Social Media Completo", handoff: "social_videocast" },
];
test("tabela vigente inclui avulsos e exclui handoff", () => {
  const t = A3.tabelaVigente(catalogo);
  assert.equal(t["Vídeo avulso com câmera (por hora)"], 350);
  assert.equal(t["Piloto de Drone com drone (por hora)"], 1000);
  assert.equal(t["LND Presença"], 5900);
  assert.ok(!Object.keys(t).some(k => k.includes("Social Media Completo")));
  assert.deepEqual(A3.valoresPermitidos(catalogo), [175, 200, 350, 1000, 5900]);
});
test("bloco da Gabi cita a tabela e proíbe inventar", () => {
  const b = A3.blocoTabelaGabi(catalogo);
  assert.match(b, /R\$ 350/); assert.match(b, /não invente/i);
});
test("diff de preço e texto para agentes externos", () => {
  const antes = { "Vídeo avulso com câmera (por hora)": 250, "Antigo": 100 };
  const depois = { "Vídeo avulso com câmera (por hora)": 350 };
  const d = A3.diffPrecos(antes, depois);
  assert.equal(d.length, 2);
  const txt = A3.textoAtualizacaoAgentes(d);
  assert.match(txt, /R\$ 350 \(antes R\$ 250\)/); assert.match(txt, /saiu da tabela/);
  assert.equal(A3.diffPrecos(depois, depois).length, 0);
});

test("pós-entrega: resposta por nota e prova social só com frase real", () => {
  assert.match(A3.respostaAvaliacao({ autor: "João", nota: 5 }), /muito obrigada/);
  assert.match(A3.respostaAvaliacao({ autor: "João", nota: 2 }), /\(21\) 97013-1471/);
  assert.equal(A3.legendaProvaSocial({ autor: "João", nota: 5, texto: "" }), "");
  assert.equal(A3.legendaProvaSocial({ autor: "João", nota: 3, texto: "texto longo o bastante aqui" }), "");
  assert.match(A3.legendaProvaSocial({ autor: "João", nota: 5, texto: "Equipe pontual e vídeo lindo" }), /Equipe pontual/);
  assert.match(A3.textoPedidoAvaliacao({ nome: "Maria", link: "https://g.co/x" }), /https:\/\/g\.co\/x/);
});
