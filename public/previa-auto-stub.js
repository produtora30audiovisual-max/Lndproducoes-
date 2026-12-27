/* PRÉVIA: respostas de exemplo geradas pelo sistema de verdade em memória (nomes inventados). Nada é salvo e nenhum e-mail sai. */
(function(){const R=window.PREVIA||{};const F=window.fetch;
window.fetch=async(u,o={})=>{u=String(u);if(!u.startsWith('/api/'))return F(u,o);const p=u.slice(5).split('?')[0],m=o.method||'GET';await new Promise(r=>setTimeout(r,120));
 const J=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{'content-type':'application/json'}});
 if(p==='onboarding/ver')return J(R[p]);
 if(m!=='GET'){if(p==='automacoes/rodar')return J({ok:true});if(/^automacoes\/fila\//.test(p))return J({ok:true,status:'feito (prévia)'});if(p==='automacoes/cfg')return J({cfg:JSON.parse(o.body).cfg});if(/^onboarding\/enviar/.test(p))return J({ok:true,data:{data:R.__data||'2027-01-04',hora:'09:00'}});return J({ok:true})}
 if(p==='onboarding/ver'||R[p])return J(R[p]);
 return J({error:'Prévia: sem dados aqui'},404)};})();
