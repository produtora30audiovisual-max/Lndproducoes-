/* PRÉVIA da Rede de Parceiros: o servidor é simulado no navegador, com DADOS DE EXEMPLO (nomes inventados).
   As regras são as mesmas do sistema (mesmo arquivo de regras, copiado). Nada aqui vai ao ar, nada é enviado e nada é cobrado. */
(function(){
const LIB=new URL((window.PC_LIB||'./previa-pc-lib.mjs'),location.href).href,BASE=window.PC_BASE||{};
const PARC_PAGE=new URL(window.PC_PARC_PAGE||'../parceiro/previa.html',location.href).href;
const KEY='lnd-previa-parceiros-v1';
const WHATS='(21) 97013-1471';
const day=n=>new Date(Date.now()-3*3600e3+n*864e5).toISOString().slice(0,10);
const rid=p=>p+Math.random().toString(36).slice(2,10);
const tk=()=>Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b%64]).join('');
function seed(){const t=Date.now();
  const P=[{id:'pc1',nome:'Bruno Exemplo',whatsapp:'(21) 90000-0001',email:'bruno@exemplo.com',tipo:'videomaker',regioes:['zona-oeste','barra'],bairros:'Campo Grande, Recreio',equipamento:['camera','drone','audio'],equipObs:'Câmera mirrorless, drone pequeno, lapela',portfolio:'https://exemplo.com/bruno',situacao:'ativo',obs:'Prefere diárias de manhã.',testeAprovado:{at:t-9*864e5},criado:t-12*864e5},
   {id:'pc2',nome:'Carla Exemplo',whatsapp:'(21) 90000-0002',email:'',tipo:'editor',regioes:['todo'],bairros:'',equipamento:[],equipObs:'',portfolio:'',situacao:'ativo',obs:'',testeAprovado:{at:t-20*864e5},criado:t-25*864e5},
   {id:'pc3',nome:'Diego Exemplo',whatsapp:'(21) 90000-0003',email:'diego@exemplo.com',tipo:'ambos',regioes:['zona-sul'],bairros:'Botafogo',equipamento:['camera','luz'],equipObs:'',portfolio:'https://exemplo.com/diego',situacao:'teste',obs:'Veio da candidatura do site.',testeAprovado:null,criado:t-2*864e5}];
  const rv=(n,dec='aprovar',c={logo:'ok',legenda:'ok',audio:'ok',formato:'ok'})=>({at:t-n*864e5,por:'Léo',decisao:dec,check:c,nota:null,comentario:''});
  const E=[{id:'pe1',pid:'pc1',tipo:'teste',titulo:'Teste de entrada',pauta:'Grave 3 takes de um produto em casa, com luz natural.',valor:50,valorTabela:50,linhas:[['Teste de entrada',50]],descontoTeste:0,opcoes:{tipo:'teste'},data:'',prazo:day(-10),status:'aprovada',revisoes:[{...rv(9),check:{logo:'na',legenda:'na',audio:'ok',formato:'ok'},nota:10}],pagamento:{situacao:'pago',data:day(-8)},materiais:[{url:'https://exemplo.com/material-teste',at:t-9.5*864e5}],tk:tk(),aprovadaEm:t-9*864e5,criado:t-11*864e5,atualizado:t-8*864e5,cid:''},
   {id:'pe2',pid:'pc2',tipo:'edicao',titulo:'Reel da mesa de jantar',pauta:'Reel da mesa de jantar · Loja Exemplo Móveis\n\nRoteiro:\nCorte rápido com a mesa posta.',valor:100,valorTabela:100,linhas:[['Edição vídeo padrão',100]],descontoTeste:0,opcoes:{tipo:'edicao'},data:'',prazo:day(1),status:'entregue',revisoes:[],materiais:[{url:'https://exemplo.com/reel-mesa-v1',at:t-3600e3}],notaParceiro:'Mandei com e sem trilha.',tk:tk(),criado:t-2*864e5,atualizado:t-3600e3,cid:'est',card:'k2'},
   {id:'pe3',pid:'pc2',tipo:'edicao',titulo:'Reel do lançamento',pauta:'Editar o reel do lançamento.',valor:140,valorTabela:140,linhas:[['Edição vídeo padrão',100],['Motion / legenda animada',40]],descontoTeste:0,opcoes:{tipo:'edicao',motion:true},data:'',prazo:day(-2),status:'aprovada',revisoes:[{...rv(2),nota:10}],pagamento:{situacao:'a_pagar'},materiais:[{url:'https://exemplo.com/reel-lancamento',at:t-3*864e5}],tk:tk(),aprovadaEm:t-2*864e5,criado:t-5*864e5,atualizado:t-2*864e5,cid:'est'}];
  return {P,E,cfg:{}}}
const load=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.P)return x}catch(e){}const s=seed();localStorage.setItem(KEY,JSON.stringify(s));return s};
const save=s=>localStorage.setItem(KEY,JSON.stringify(s));
window.pcPreviaZerar=()=>{localStorage.removeItem(KEY);location.reload()};
const J=(j,s=200)=>new Response(JSON.stringify(j),{status:s,headers:{'content-type':'application/json'}});
const fail=(s,m)=>{throw Object.assign(new Error(m),{status:s})};
let PCm=null;const lib=async()=>PCm||(PCm=await import(LIB));
async function rota(path,method,body,PC){
  const u=new URL(path,location.origin),parts=u.pathname.replace(/^.*\/api\//,'').split('/').filter(Boolean),q=u.searchParams;const [a,b,c,d]=parts;
  const S=load(),P=S.P,E=S.E,cfg={tabela:PC.cleanTabela(S.cfg.tabela||{}),avisoEmail:S.cfg.avisoEmail===true};
  const link=e=>PARC_PAGE+'#t='+e.tk,pub=e=>{const p=P.find(x=>x.id===e.pid);return {...e,parceiro:p?{id:p.id,nome:p.nome,whatsapp:p.whatsapp,email:p.email,situacao:p.situacao}:null,link:link(e),tk:undefined,cliente:e.cid==='est'?'Loja Exemplo Móveis':''}};
  const msg=(e,p)=>{const texto=PC.mensagem(e,p,link(e)),w=PC.telOk(p.whatsapp);return {texto,wa:w?`https://wa.me/${w}?text=${encodeURIComponent(texto)}`:''}};
  const tryE=f=>{try{return f()}catch(err){fail(err.status||400,err.message)}};
  // página do parceiro
  if(a==='parceiro'&&b){const e=E.find(x=>x.tk===b);if(!e)fail(404,'Este link não vale mais. Fale com a LND no WhatsApp '+WHATS+'.');if(e.status==='cancelada')return {cancelada:true,whatsLnd:WHATS};const p=P.find(x=>x.id===e.pid);
    if(method==='GET')return PC.paraParceiro(e,p,{whatsLnd:WHATS});
    if(!['atribuida','ajuste','entregue'].includes(e.status))fail(409,'Esta entrega já foi aprovada. Obrigado!');const mt=tryE(()=>PC.cleanMaterial(body));
    e.materiais=[...(e.materiais||[]),...mt.links.map(url=>({id:rid('mt'),url,nome:'',at:Date.now()}))];if(mt.nota)e.notaParceiro=mt.nota;e.status='entregue';e.atualizado=Date.now();save(S);return PC.paraParceiro(e,p,{whatsLnd:WHATS})}
  if(a==='me')return BASE.me;
  if(a==='notif')return {items:[],notif:[]};
  if(a==='equipe-nomes')return {nomes:[]};
  if(a==='agenda'&&!b)return BASE.agenda;
  if(a==='clients'&&c==='board'&&!d)return BASE.board;
  if(a==='clients'&&c==='ideias')return {ideias:[]};
  if(a==='admin'&&b==='financeiro'){const F=JSON.parse(JSON.stringify(BASE.fin)),pf=PC.paraFinanceiro(E,P,F.mes,[{id:'est',name:'Loja Exemplo Móveis'}]);
    F.saidas=[...F.saidas.filter(x=>x.origem!=='parceiro'),...pf.sai];F.aPagarParc=pf.aPagar;const sp=pf.sai.reduce((n,x)=>n+x.valor,0),ap=pf.aPagar.reduce((n,x)=>n+x.valor,0);
    F.saiu+=sp;F.sobrou-=sp;F.aPagar+=ap;F.previsto-=sp+ap;F.cats=[...F.cats.filter(x=>x.cat!=='parceiro_pag'),...(sp?[{cat:'parceiro_pag',nome:'Pagamentos a parceiros (por entrega)',valor:sp}]:[])];return F}
  if(a==='admin'&&b==='backups')return {backups:[],drive:false};
  if(a!=='parceiros')return {};
  if(!b&&method==='GET')return {parceiros:P.map(p=>PC.resumo(p,E)).sort((x,y)=>x.nome.localeCompare(y.nome)),entregas:E.slice().sort((x,y)=>(y.atualizado||0)-(x.atualizado||0)).map(pub),cfg,padrao:PC.TABELA_PADRAO,
    opcoes:{tipos:PC.TIPOS,situacoes:PC.SITUACOES,equip:PC.EQUIP,regioes:PC.REGIOES,entTipos:PC.ENT_TIPOS,entStatus:PC.ENT_STATUS,check:PC.CHECK,rotulos:PC.TABELA_ROTULOS},whatsLnd:WHATS};
  if(b==='config'){if(body.tabela)S.cfg.tabela=PC.cleanTabela(body.tabela,cfg.tabela);if(body.avisoEmail!==undefined)S.cfg.avisoEmail=body.avisoEmail===true;save(S);return {cfg:{tabela:PC.cleanTabela(S.cfg.tabela||{}),avisoEmail:S.cfg.avisoEmail===true}}}
  if(b==='vinculos'){const card={},ev={};for(const e of E){if(e.status==='cancelada')continue;const p=P.find(x=>x.id===e.pid),it={id:e.id,nome:p?.nome||'Parceiro',status:e.status,statusNome:PC.ENT_STATUS[e.status],tipo:PC.ENT_TIPOS[e.tipo]};if(e.card&&e.cid)(card[e.cid+':'+e.card]||=[]).push(it);if(e.ev)(ev[e.ev]||=[]).push(it)}return {card,ev}}
  if(b==='origem'){if(q.get('ev')){const e=BASE.agenda.events.find(x=>x.id===q.get('ev'));const cards=BASE.board.cards.filter(c=>(e.cards||[]).includes(c.id));
      return {tipo:'captacao',ev:e.id,cid:e.cid,titulo:e.title,data:e.date,hora:e.time,fim:e.end,local:e.local,regiao:PC.regiaoDoLocal(e.local),pauta:[e.title+' · Loja Exemplo Móveis',e.levar?'O que levar:\n'+e.levar:'',cards.length?'Pautas para gravar:\n'+cards.map(c=>'- '+c.title).join('\n'):''].filter(Boolean).join('\n\n'),origem:'Diária da Agenda'}}
    const cd=BASE.board.cards.find(x=>x.id===q.get('card'));const tp=['pauta','roteiro','captacao'].includes(cd.stage)?'captacao':'edicao';return {tipo:tp,cid:'est',card:cd.id,titulo:cd.title,prazo:cd.due||'',local:'',regiao:tp==='captacao'?PC.regiaoDoLocal('Campo Grande'):'',pauta:[cd.title+' · Loja Exemplo Móveis',cd.script?'Roteiro:\n'+cd.script:''].filter(Boolean).join('\n\n'),origem:'Pauta da Produção'}}
  if(b==='sugestao')return {sugestoes:PC.sugerir(P,E,{tipo:q.get('tipo')||'captacao',regiao:q.get('regiao')||'',data:q.get('data')||'',drone:q.get('drone')==='1'})};
  if(b==='valor'){const p=P.find(x=>x.id===body.pid);const desc=body.semDesconto||body.tipo==='teste'?0:PC.descontoTestePendente(E,p.id);return PC.valorSugerido({tipo:body.tipo,horasExtras:body.horasExtras,drone:body.drone,motion:body.motion,recorrente:body.recorrente},cfg.tabela,{edicoesSemana:PC.edicoesNaSemana(E,p.id,body.prazo||body.data),desconto:desc})}
  if(b==='da-candidatura')fail(400,'Na prévia não há candidaturas.');
  if(b==='entregas'){
    if(!c&&method==='POST'){if(body.confirmado!==true)fail(400,'Confira e confirme.');const p=P.find(x=>x.id===body.pid);if(!p)fail(404,'Parceiro não encontrado.');const e=tryE(()=>PC.cleanEntrega(body,{},{parceiro:p,tabela:cfg.tabela,entregas:E}));e.id=rid('pe');e.tk=tk();e.por='Léo';E.push(e);save(S);return {entrega:pub(e),mensagem:msg(e,p),aviso:{enviado:false}}}
    const e=E.find(x=>x.id===c);if(!e)fail(404,'Entrega não encontrada.');const p0=P.find(x=>x.id===e.pid);
    if(!d&&method==='PUT'){if(!PC.aberta(e))fail(409,'Entrega aprovada ou cancelada não muda mais.');const nx=tryE(()=>PC.cleanEntrega(body,e,{parceiro:p0,tabela:cfg.tabela,entregas:E}));const keep={status:e.status,materiais:e.materiais,revisoes:e.revisoes,tk:e.tk};Object.assign(e,nx,keep);save(S);return {entrega:pub(e)}}
    if(d==='mensagem')return {mensagem:msg(e,p0)};
    if(d==='revisar'){const rev=tryE(()=>PC.revisar(e,{decisao:body.decisao,check:body.check,comentario:body.comentario,por:'Léo'}));let ativou=false;if(e.tipo==='teste'&&e.status==='aprovada'&&p0.situacao==='teste'){p0.situacao='ativo';p0.testeAprovado={entrega:e.id,at:Date.now()};ativou=true}save(S);return {entrega:pub(e),revisao:rev,ativou}}
    if(d==='pagamento'){if(e.status!=='aprovada')fail(409,'Só entrega aprovada entra no Financeiro.');e.pagamento=body.situacao==='pago'?{situacao:'pago',data:day(0),por:'Léo'}:{situacao:'a_pagar'};save(S);return {entrega:pub(e)}}
    if(d==='cancelar'){if(e.status==='aprovada')fail(409,'Entrega aprovada não pode ser cancelada.');e.status='cancelada';save(S);return {entrega:pub(e)}}
    if(d==='novo-link'){e.tk=tk();save(S);return {entrega:pub(e),mensagem:msg(e,p0)}}
  }
  if(!b&&method==='POST'){const p=tryE(()=>PC.cleanParceiro(body,{}));if(P.some(x=>PC.telOk(x.whatsapp)===PC.telOk(p.whatsapp)&&x.situacao!=='fora'))fail(409,'Já existe um parceiro com este WhatsApp.');p.id=rid('pc');p.criado=Date.now();P.push(p);save(S);return {parceiro:PC.resumo(p,E)}}
  if(b&&method==='PUT'){const old=P.find(x=>x.id===b);const nx=tryE(()=>PC.cleanParceiro(body,old));Object.assign(old,nx,{id:old.id,criado:old.criado,testeAprovado:old.testeAprovado||null});save(S);return {parceiro:PC.resumo(old,E)}}
  if(b&&method==='DELETE'){if(E.some(x=>x.pid===b))fail(409,'Este parceiro já tem entregas no histórico. Mude a situação para Fora da rede.');S.P=P.filter(x=>x.id!==b);save(S);return {ok:true}}
  fail(404,'Rota não encontrada.');
}
const real=window.fetch.bind(window);
window.fetch=async(url,o={})=>{const s=String(url);if(!s.startsWith('/api/'))return real(url,o);
  try{const PC=await lib();const j=await rota(s,o.method||'GET',o.body?JSON.parse(o.body):{},PC);return J(j)}catch(err){return J({error:err.message},err.status||500)}};
})();
