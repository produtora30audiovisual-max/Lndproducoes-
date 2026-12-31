import test from 'node:test'; import assert from 'node:assert';
import * as ORC from '../netlify/lib/orcamento.mjs';
import * as OA from '../netlify/lib/orcauto.mjs';
import * as PD from '../netlify/lib/pedidos.mjs';
const valores={origem:'Madureira, Rio de Janeiro, RJ',tarifa:{base:5,km:2.5,min:0.4,minimo:8,mult:1},bigMac:40,refeicoes:0,pessoasPorCarro:1};
test('rota zerada cobra transporte minimo ida e volta e alimentacao',()=>{
 const l=OA.logistica({ida:{km:0,min:0},volta:{km:0,min:0}},valores,{pessoas:1});
 assert.equal(l.transporte,16); assert.equal(l.alimentacao,40); assert.equal(l.total,56);
});
test('calcular orcamento manual nunca zera logistica presencial',()=>{
 const c=ORC.calcular({ida:{km:0,min:0},volta:{km:0,min:0},carros:0,pessoas:1,refeicoes:0,diarias:1,opcoes:[{tipo:'captacao',servico:350}],incluirLogistica:true,sinalPct:50},{tarifa:valores.tarifa,bigMac:40,arredondar:0});
 assert.equal(c.transporte,16); assert.equal(c.alimentacao,40); assert.equal(c.opcoes[0].total,406);
});
test('proposta automatica soma logistica invisivel no total',()=>{
 const it={id:'svc:produto',nome:'Vídeo avulso',desc:'',grupo:'gravacao',cat:'video',kind:'avulso',tipo:'hora',opcoes:[{id:'celular',nome:'com celular',hora:175}],edicao:200,qtd:true};
 const c=OA.calcular(it,{modo:'celular',horas:2,videos:1,edicao:false,data:'2027-01-04'},OA.cleanConfig({}),0,{transporte:16,alimentacao:40,total:56});
 assert.equal(c.servico,350); assert.equal(c.total,406); assert.equal(c.divisao.logistica,56);
 assert.throws(()=>OA.calcular(it,{modo:'celular',horas:2,videos:1,edicao:false,data:'2027-01-04'},OA.cleanConfig({}),0,{transporte:0,alimentacao:40,total:40}));
});
test('pedido gravacao fora e dentro do plano cobra logistica so no total',()=>{
 const cfg=PD.cleanConfig({}), cl={id:'c1',info:{plano:'',quota:{video:0,foto:0}}};
 const base={tipo:'produto',data:'2027-01-04',hora:'10:00',local:'Rua Teste 123, Madureira',modo:'celular',horas:2,edicao:false,aceito:true,valorAceito:550};
 const fora=PD.cleanPedido(base,{cl,hoje:'2026-12-31',cfg,logistica:{transporte:16,alimentacao:40}});
 assert.equal(fora.foraPlano.preco,606);
 const cli=PD.paraCliente({...fora,id:'p1'},{atual:'recebido'});
 assert.equal(cli.foraPlano.preco,606); assert.equal(JSON.stringify(cli).includes('transporte'),false);
});
