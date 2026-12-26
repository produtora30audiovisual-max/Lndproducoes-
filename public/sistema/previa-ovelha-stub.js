/* PRÉVIA da ovelhinha arrastável: servidor simulado no navegador, DADOS DE EXEMPLO. Nada é salvo no sistema. */
(function(){
const hoje=new Date(Date.now()-3*3600e3).toISOString().slice(0,10);
const ME={user:{id:'u1',name:'Léo',role:'admin',clients:['c1']},clients:[{id:'c1',name:'Cliente Exemplo',status:'ativo',types:[{id:'com',name:'Comercial',slots:['12:30']}],paused:[],info:{}}],zernio:true,ia:true};
const R={'me':ME,'notif':{items:[],unread:0,seen:Date.now(),salvos:0},
 'rec/estado':{resumo:['Fila de hoje em dia (exemplo).','Nenhum lead esperando (exemplo).'],alertas:[{nivel:1,texto:'Alerta de exemplo para a bolinha vermelha',view:'',cid:''}]},
 'hoje':{clientes:[],posts:[],agenda:[],tarefas:[]},'ajuda':{usadas:0,limite:30}};
const F=window.fetch;window.fetch=async(u,o={})=>{u=String(u);if(!u.startsWith('/api/'))return F(u,o);const p=u.slice(5).split('?')[0];await new Promise(r=>setTimeout(r,120));
 const j=R[p]||(p.startsWith('clients/')?{posts:[],now:{date:hoje,time:'08:00'},quota:{plano:'Plano 15',usados:4,limite:15}}:{});return new Response(JSON.stringify(j),{status:200,headers:{'content-type':'application/json'}})};
window.recPreviaZerar=()=>{localStorage.removeItem('recPos');location.reload()};
})();
/* só para o teste automático: ?parado tira a flutuação (o robô de teste não consegue pegar algo em movimento) */
if(/[?&]parado/.test(location.search))document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.rec-fab{animation:none!important}';document.head.appendChild(s)});
