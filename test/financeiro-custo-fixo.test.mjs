import test from "node:test"; import assert from "node:assert/strict";
import { caixa } from "../netlify/lib/caixa.mjs";
import { paraFinanceiro } from "../netlify/lib/parceiros.mjs";
test("custo fixo soma contas mensais e cache fixo, ignora avulsa e diaria", () => {
 const F = caixa("2027-01", { hoje:"2027-01-01", despesas:[
  {id:"1",desc:"Claude",cat:"ferramentas",valor:129,tipo:"mensal",inicio:"2026-12-01",dia:5,pagamentos:{}},
  {id:"2",desc:"Zernio",cat:"ferramentas",valor:45,tipo:"mensal",inicio:"2026-12-01",dia:5,pagamentos:{"2027-01":{data:"2027-01-01",valor:45}}},
  {id:"3",desc:"Avulsa",cat:"outros",valor:999,tipo:"unica",inicio:"2027-01-02",dia:2,pagamentos:{}}],
  users:[{id:"g",name:"Gabi",role:"equipe",pay:{tipo:"fixo",valor:2000}},{id:"r",name:"Ricardo",role:"equipe",pay:{tipo:"diaria",valor:500}}]});
 assert.equal(F.contasMes,174); assert.equal(F.cachesFixos,2000); assert.equal(F.custoFixo,2174); assert.equal(F.custoFixoPago,45);
});
test("entrega cancelada nao entra no a pagar", () => {
 const r = paraFinanceiro([{id:"e",pid:"p",status:"aprovada",tipo:"captacao",titulo:"AfterMovie",valor:300,cancelada:{motivo:"teste"},pagamento:{situacao:"cancelado"},aprovadaEm:Date.UTC(2026,11,29)}],[{id:"p",nome:"Leonardo Peixoto"}],"2027-01");
 assert.equal(r.aPagar.length,0); assert.equal(r.sai.length,0);
});
