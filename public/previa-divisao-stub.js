/* PRÉVIA: o servidor é simulado no navegador com respostas geradas pelo sistema de verdade, com DADOS DE EXEMPLO (nomes inventados).
   Nada aqui vai ao ar, nada é salvo, nenhum e-mail sai, nenhum Pix sai e nada é cobrado. */
(function(){const R=window.PREVIA||{},of=window.fetch,falta=window.__FALTA=[];
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  const k=m+' '+path,kq=k+url.search,kb=k+'|'+(body.ped||'')+'|'+(body.pid||'');
  const kt=k+'?tipo='+(url.searchParams.get('tipo')||'');let j=R[kq]??R[kb]??R[kt]??R[k];
  if(j===undefined&&m!=='GET')j={ok:true,previa:'Na prévia nada é salvo.'};
  if(j===undefined){falta.push(kq);j={}}
  return new Response(JSON.stringify(j),{status:200,headers:{'content-type':'application/json'}})};
})();
