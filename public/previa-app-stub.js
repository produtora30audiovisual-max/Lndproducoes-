/* PRÉVIA dos apps LND: servidor simulado no navegador com respostas geradas pelo sistema de verdade, DADOS DE EXEMPLO. Nada é salvo.
   ?rastreio=1 mostra o cliente com o profissional a caminho; ?gps=1 simula o GPS do celular do parceiro. */
(function(){const R=window.PREVIA||{},of=window.fetch,falta=window.__FALTA=[],Q=new URLSearchParams(location.search);
const ok=(j,s=200)=>new Response(JSON.stringify(j),{status:s,headers:{'content-type':'application/json'}});
window.__POSTS=[];
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  if(m==='POST')window.__POSTS.push(body.acao||path);
  if(path==='app-cliente/entrar'){if(/^x/.test(body.t||''))return ok({error:'Este link do app não vale mais. Peça um novo à LND no WhatsApp (21) 97013-1471.'},404);sessionStorage.setItem('previaEntrou','1');return ok({user:R['GET me'].user})}
  if(R['GET me']&&path==='me'&&!sessionStorage.getItem('previaEntrou'))return ok({error:'Sessão expirada. Entre de novo.'},401);
  if(path==='logout'){sessionStorage.removeItem('previaEntrou');return ok({ok:true})}
  const k=m+' '+path,kq=k+url.search;let j=R[k+'#'+(body.acao||'')]??R[k+'#'+(Q.get('rastreio')||'0')]??R[kq]??R[k];
  if(j===undefined&&m!=='GET')j={ok:true,previa:'Na prévia nada é salvo.'};
  if(j===undefined){falta.push(kq);j={}}
  return ok(j)};
if(Q.get('gps')==='1'){let n=0;const pos=()=>({coords:{latitude:-22.8836-0.002*n,longitude:-43.4625-0.006*n,accuracy:12},timestamp:Date.now()});
  Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(ok){setTimeout(()=>ok(pos()),300)},watchPosition(ok){const t=setInterval(()=>{n++;ok(pos())},3000);ok(pos());return t},clearWatch(t){clearInterval(t)}}});}
})();
