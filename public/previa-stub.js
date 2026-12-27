/* PRÉVIA: o servidor é simulado no navegador com respostas geradas pelo sistema de verdade, com DADOS DE EXEMPLO (nomes inventados).
   Nada aqui vai ao ar, nada é salvo, nenhum Pix sai e nada é cobrado. */
(function(){const R=window.PREVIA||{},of=window.fetch;
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  const k=m+' '+path,kq=k+url.search,kb=k+'|'+(body.ped||'')+'|'+(body.pid||'');
  let j=R[kq]??R[kb]??R[k];
  if(j===undefined&&m!=='GET')j={ok:true,previa:'Na prévia nada é salvo.'};
  if(j===undefined)j=/^(notif|clients\/[^/]+\/portal)$/.test(path)?{}:{};
  if(j&&j.__erro)return new Response(JSON.stringify({error:j.__erro}),{status:409,headers:{'content-type':'application/json'}});
  return new Response(JSON.stringify(j),{status:200,headers:{'content-type':'application/json'}})};
})();
