import test from "node:test"; import assert from "node:assert";
import * as SITE from "../netlify/lib/site.mjs";
const M1="mABCDEFGHIJK", M2="m12345678901", P1="mZZZZZZZZZZZ";
test("cardMidias limpa, limita e ignora slug/mídia inválidos",()=>{
  const o=SITE.limpaCardMidias({"imagens-com-drone":[{m:M1,tipo:"video",poster:P1},{m:"x",tipo:"foto"}], "nada":[{m:M2,tipo:"foto"}]});
  assert.deepEqual(o,{"imagens-com-drone":[{m:M1,tipo:"video",poster:P1}]});
});
test("salvar um card não apaga outro; vazio volta ao original",()=>{
  let c=SITE.limpaConfig({cardMidias:{"imagens-com-drone":[{m:M1,tipo:"video"}]}},{});
  c=SITE.limpaConfig({cardMidias:{"conteudo-em-tempo-real":[{m:M2,tipo:"foto"}]}},c);
  assert.equal(Object.keys(c.cardMidias).length,2);
  c=SITE.limpaConfig({cardMidias:{"imagens-com-drone":[]}},c);
  assert.deepEqual(Object.keys(c.cardMidias),["conteudo-em-tempo-real"]);
});
test("publico expõe urls e midiasConfig protege do apagamento",()=>{
  const cfg={cardMidias:{"imagens-com-drone":[{m:M1,tipo:"video",poster:P1}]}};
  const pub=SITE.publico(cfg,{clientes:[],time:[],depoimentos:[],cases:[]});
  assert.equal(pub.cardMidias["imagens-com-drone"][0].url,"/api/site/midia/"+M1);
  assert.ok(SITE.midiasConfig(cfg).includes(M1)&&SITE.midiasConfig(cfg).includes(P1));
});
test("upload: só foto/vídeo de verdade passa na conferência de tipo",()=>{
  assert.ok(SITE.confereTipo(Buffer.from([0xff,0xd8,0xff,0xe0]),"image/jpeg"));
  const mp4=Buffer.alloc(16); mp4.write("ftyp",4,"latin1");
  assert.ok(SITE.confereTipo(mp4,"video/mp4"));
  assert.equal(SITE.confereTipo(Buffer.from("<html>oi"),"video/mp4"),false);
});
