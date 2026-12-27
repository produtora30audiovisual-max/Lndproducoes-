/* PRÉVIA da rede de parceiros automatizada: respostas geradas pelo sistema de verdade, com DADOS DE EXEMPLO (nomes inventados).
   Nada é salvo e nenhum e-mail sai. Botões que mudam algo respondem "ok" e a tela volta a mostrar os mesmos dados. */
(function(){const R=window.PREVIA||{},of=window.fetch;
const ok=j=>new Response(JSON.stringify(j),{status:200,headers:{'content-type':'application/json'}});
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  await new Promise(r=>setTimeout(r,120));
  const k=m+' '+path,kq=k+url.search;let j=R[kq]??R[k];
  if(j!==undefined)return ok(j);
  const P=R['GET parceiros'];
  if(/^parceiro-painel\//.test(path)&&m==='POST'){const g=R['GET '+path];if(body.acao==='kit')return ok({kit:{}});return ok(g||{})}
  if(path==='parceiros/config'&&P)return ok({cfg:P.cfg,padraoTextos:P.padraoTextos});
  if(path==='parceiros/rede/config'&&P){const pub=body.auto?P.rede.naVitrine>=P.rede.min:!!body.publica;return ok({cfg:{manual:body.auto?null:pub,publica:pub,auto:!!body.auto},naVitrine:P.rede.naVitrine})}
  if(/^parceiros\/recrutamento\//.test(path)&&body.status==='enviado'&&P){const x=P.recrut.find(y=>path.endsWith(y.id))||{};return ok({recrut:x,mensagem:String(P.cfg.recrutMsg||'').replace(/\{nome\}/g,(x.nome||'').split(' ')[0]||'tudo bem').replace(/\{link\}/g,'https://producoeslnd.com.br/seja-parceiro/?r='+x.id),abrir:'https://www.instagram.com/'+x.instagram+'/',hoje:(P.recrutHoje||0)+1,limite:P.cfg.recrutLimite})}
  if(m!=='GET')return ok({ok:true,previa:'Na prévia nada é salvo.'});
  return ok({})};
})();
