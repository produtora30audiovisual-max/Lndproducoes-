import test from "node:test"; import assert from "node:assert";
import { podeNivel, tetoNivel, cleanNivel, NIVEL_PADRAO } from "../netlify/lib/fila.mjs";
test("tetos",()=>{assert.equal(tetoNivel("bronze"),5000);assert.equal(tetoNivel("prata"),10000);assert.equal(tetoNivel("ouro"),Infinity);});
test("filtro",()=>{assert.ok(podeNivel("bronze",5000));assert.ok(!podeNivel("bronze",5000.01));assert.ok(podeNivel("prata",10000));assert.ok(!podeNivel("prata",10001));assert.ok(podeNivel("ouro",999999));assert.ok(podeNivel("bronze",0));});
test("config editável",()=>{const c=cleanNivel({tetoBronze:6000},NIVEL_PADRAO);assert.equal(c.tetoBronze,6000);assert.equal(c.tetoPrata,10000);});
