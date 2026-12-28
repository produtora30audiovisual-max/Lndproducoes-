/* PRÉVIA do Pix direto da LND: servidor simulado no navegador com respostas geradas pelo sistema de verdade, DADOS DE EXEMPLO.
   Nada é salvo, nenhum e-mail sai, nenhum Pix é cobrado. ?estado=aceita|conferencia|recusado|pago-saldo */
(function(){const R=window.PREVIA||{},of=window.fetch,falta=window.__FALTA=[],Q=new URLSearchParams(location.search);
const ok=(j,s=200)=>new Response(JSON.stringify(j),{status:s,headers:{'content-type':'application/json'}});
const est=()=>sessionStorage.getItem('previaPix')||Q.get('estado')||'aceita',poe=v=>sessionStorage.setItem('previaPix',v);
if(Q.get('estado'))poe(Q.get('estado'));
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();
  if(path==='orcamento/ver')return ok(R[est()]);
  if(path==='orcamento/pix')return ok(est()==='pago-saldo'?R['pix-saldo']:R['pix-entrada']);
  if(path==='orcamento/comprovante'){await new Promise(r=>setTimeout(r,500));poe('conferencia');return ok({ok:true})}
  if(path==='orcamento/pagar')return ok({error:'Na prévia o Mercado Pago não abre.'},400);
  if(path.startsWith('orcamento/'))return ok({ok:true});
  const k=m+' '+path,ka=k+(Q.get('adm')?'|'+Q.get('adm'):'');let j=R[ka]??R[k];
  if(j===undefined&&m!=='GET')j={ok:true,avisado:true,previa:'Na prévia nada é salvo.'};
  if(j===undefined){falta.push(k);j={}}
  return ok(j)};
})();
