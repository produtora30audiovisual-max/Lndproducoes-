/* PRÉVIA do registro de exceção e das travas de qualidade e de contato: respostas geradas pelo sistema de verdade, com DADOS DE EXEMPLO
   (nomes inventados). Nada é salvo e nenhum e-mail sai. Botões que mudam algo respondem "ok" e a tela mostra os mesmos dados. */
(function(){const R=window.PREVIA||{},of=window.fetch;
const ok=j=>new Response(JSON.stringify(j),{status:200,headers:{'content-type':'application/json'}});
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  await new Promise(r=>setTimeout(r,120));
  const k=m+' '+path,kq=k+url.search;let j=R[kq]??R[k];
  if(j!==undefined)return ok(j);
  if(/^parceiro-painel\//.test(path)&&m==='POST'){const g=R['GET '+path];return ok(g?{...g,recadoTirou:/\d{8}|@/.test(body.texto||'')}:{})}
  if(path==='parceiros/registro'&&m==='PUT')return ok(R['GET parceiros/registro']||{});
  if(/^pedidos\/[^/]+\/recado$/.test(path)||path==='orcamento/recado')return ok({ok:true,tirou:/\d{8}|@/.test(body.texto||''),recados:[]});
  if(m!=='GET')return ok({ok:true,previa:'Na prévia nada é salvo.'});
  return ok({})};
})();
