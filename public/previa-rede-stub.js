/* PRÉVIA: o servidor é simulado no navegador com respostas geradas pelo sistema de verdade, com DADOS DE EXEMPLO (nomes e fotos inventados).
   Nada aqui vai ao ar e nada é salvo. */
(function(){const R=window.PREVIA||{},of=window.fetch;
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  const k=m+' '+path;let j;
  if(path==='parceiros/rede/config'&&m==='PUT'){j={cfg:{publica:body.publica===true},naVitrine:3};const P=R['GET parceiros'];if(P&&P.rede)P.rede.cfg=j.cfg}
  else if(/^parceiros\/[^/]+\/port\/[^/]+$/.test(path)&&m==='POST'){const P=R['GET parceiros'],id=path.split('/')[3];if(P&&P.rede)P.rede.pendentes=P.rede.pendentes.filter(x=>x.id!==id);j={port:[]}}
  else j=R[k+url.search]??R[k+'|acao:'+body.acao+'|id:'+body.id]??R[k+'|acao:'+body.acao]??R[k];
  if(j===undefined&&m!=='GET')j={ok:true,previa:'Na prévia nada é salvo.'};
  if(j===undefined)j={};
  const st=j&&j.__status||200;
  return new Response(JSON.stringify(j),{status:st,headers:{'content-type':'application/json'}})};
})();
