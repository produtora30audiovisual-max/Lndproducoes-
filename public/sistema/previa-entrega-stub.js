/* PRÉVIA do fluxo de entrega do vídeo editado: respostas geradas pelo sistema de verdade, DADOS DE EXEMPLO. Nada é salvo.
   ?estado=0 bruto aprovado · 1 vídeo entregue, aguardando o cliente · 2 cliente pediu ajuste · 3 cliente aprovou (Publicado) */
(function(){const R=window.PREVIA||{},of=window.fetch,falta=window.__FALTA=[],Q=new URLSearchParams(location.search),E=Q.get('estado')||'0';
const ok=(j,s=200)=>new Response(JSON.stringify(j),{status:s,headers:{'content-type':'application/json'}});
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  if(path==='logout')return ok({ok:true});
  if(/\/arquivos\/link\//.test(path))return ok({url:new URL('./previa-video-exemplo.mp4',location.href).href});
  const k=m+' '+path;let j=R[k+'#'+(body.decisao||'_')]??R[k+'#'+E]??R[k+url.search]??R[k];
  if(j===undefined&&m!=='GET')j={ok:true,previa:'Na prévia nada é salvo.'};
  if(j===undefined){falta.push(k+url.search);j={}}
  return ok(j)};
})();
