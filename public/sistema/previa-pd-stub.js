/* PRÉVIA do Pedir gravação: o servidor é simulado no navegador, com DADOS DE EXEMPLO (nomes inventados).
   As regras são as mesmas do sistema (mesmos arquivos de regras, copiados). Nada aqui vai ao ar, nada é enviado e nada é cobrado.
   A prévia do cliente e a do admin dividem os mesmos dados neste aparelho: o que o admin faz aparece para o cliente. */
(function(){
const PCL=new URL('./previa-pc-lib.mjs',location.href).href,PDL=new URL('./previa-pd-lib.mjs',location.href).href,BASE=window.PD_BASE;
const PAPEL=new URLSearchParams(location.search).get('papel')==='admin'?'admin':'cliente';
const KEY='lnd-previa-pedidos-v4',WHATS='(21) 97013-1471',H=3600e3;
const day=n=>new Date(Date.now()-3*H+n*864e5).toISOString().slice(0,10);
const util=n=>{let d=day(n);while(new Date(d+'T12:00:00Z').getUTCDay()===0)d=day(++n);return d};
const rid=p=>p+Math.random().toString(36).slice(2,10);
const tk=()=>Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b%64]).join('');
const avatar=(l,c)=>'data:image/svg+xml;base64,'+btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="${c}"/><text x="60" y="78" font-size="56" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">${l}</text></svg>`);
function seed(){const t=Date.now(),hs=n=>({status:'recebido',at:t-n*H,por:'cliente'});
  const P=[{id:'pc1',nome:'Bruno Exemplo',whatsapp:'(21) 90000-0001',email:'bruno@exemplo.com',tipo:'videomaker',regioes:['zona-oeste','barra'],bairros:'Campo Grande',equipamento:['camera','drone','audio'],situacao:'ativo',obs:'Prefere manhã.',testeAprovado:{at:t-30*864e5},criado:t-40*864e5},
   {id:'pc2',nome:'Diego Exemplo',whatsapp:'(21) 90000-0002',email:'',tipo:'ambos',regioes:['zona-sul'],bairros:'Botafogo',equipamento:['camera','luz'],situacao:'ativo',obs:'',testeAprovado:{at:t-20*864e5},criado:t-25*864e5},
   {id:'pc3',nome:'Fernanda Exemplo',whatsapp:'(21) 90000-0003',email:'',tipo:'videomaker',regioes:['zona-oeste'],bairros:'Bangu',equipamento:['camera'],situacao:'ativo',obs:'',testeAprovado:{at:t-15*864e5},criado:t-18*864e5}];
  const ent=(id,pid,ped,data,hora,st,extra={})=>({id,pid,ped,cid:'est',tipo:'captacao',titulo:'Gravação · Loja Exemplo Móveis',pauta:'Gravação na loja.',valor:350,valorTabela:350,linhas:[['Captação diária 4h',350]],descontoTeste:0,opcoes:{tipo:'captacao'},data,hora,fim:'',local:'Estrada do Mendanha, 1000, Campo Grande',regiao:'zona-oeste',prazo:'',status:st,revisoes:[],materiais:[],tk:tk(),criado:t-2*864e5,atualizado:t-H,...extra});
  const E=[ent('pe1','pc1','pd2',util(4),'09:30','atribuida'),ent('pe2','pc3','pd3',day(-3),'10:00','aprovada',{revisoes:[{at:t-2*864e5,por:'Léo',decisao:'aprovar',check:{logo:'na',legenda:'na',audio:'ok',formato:'ok'},nota:10,comentario:''}],pagamento:{situacao:'a_pagar'}}),
   ent('pe3','pc1','pd4',day(-8),'14:00','aprovada',{revisoes:[{at:t-6*864e5,por:'Léo',decisao:'aprovar',check:{logo:'na',legenda:'na',audio:'ok',formato:'ok'},nota:10,comentario:''}],pagamento:{situacao:'pago',data:day(-5)}})];
  const L=[{id:'pd1',cid:'est',tipo:'empresa',data:util(3),hora:'15:00',local:'Estrada do Mendanha, 1000, Campo Grande',obs:'Mostrar o sofá retrátil e a mesa nova.',dentroPlano:false,foraPlano:{pacote:'dia',nome:'LND Dia de Conteúdo',preco:3500},status:'recebido',criado:t-26*H,atualizado:t-26*H,por:'cliente',historico:[hs(26)],novidade:false,posts:[]},
   {id:'pd2',cid:'est',tipo:'empresa',data:util(4),hora:'09:30',local:'Estrada do Mendanha, 1000, Campo Grande',obs:'Falar com a recepção.',dentroPlano:true,foraPlano:null,status:'a_caminho',criado:t-50*H,atualizado:t-H,por:'cliente',historico:[hs(50),{status:'confirmado',at:t-40*H,por:'Léo'},{status:'a_caminho',at:t-H/2,por:'Léo'}],novidade:true,posts:[]},
   {id:'pd3',cid:'est',tipo:'depoimento',data:day(-3),hora:'10:00',local:'Estrada do Mendanha, 1000, Campo Grande',obs:'',dentroPlano:false,foraPlano:{pacote:'ped-avulso',nome:'Vídeo avulso padrão',preco:900},status:'aprovacao',criado:t-7*864e5,atualizado:t-3*H,por:'cliente',historico:[hs(168),{status:'confirmado',at:t-150*H},{status:'a_caminho',at:t-74*H},{status:'gravando',at:t-73*H},{status:'edicao',at:t-70*H},{status:'aprovacao',at:t-3*H}],novidade:false,posts:['v1']},
   {id:'pd4',cid:'est',tipo:'drone',data:day(-8),hora:'14:00',local:'Estrada do Mendanha, 1000, Campo Grande',obs:'',dentroPlano:true,foraPlano:null,status:'publicado',criado:t-12*864e5,atualizado:t-2*864e5,por:'cliente',historico:[hs(288),{status:'confirmado',at:t-270*H},{status:'a_caminho',at:t-195*H},{status:'gravando',at:t-194*H},{status:'edicao',at:t-190*H},{status:'aprovacao',at:t-100*H},{status:'publicado',at:t-48*H}],novidade:false,posts:['v0']}];
  const posts=[{id:'v0',date:day(-2),time:'11:00',status:'publicada',caption:'Loja vista de cima',kind:'video'},{id:'v1',date:day(2),time:'10:00',status:'aprovacao',caption:'Depoimento da cliente Érica',kind:'video'},{id:'v2',date:day(-1),time:'18:00',status:'publicada',caption:'Promoção de Natal',kind:'video'}];
  return {P,E,L,posts,cfg:{},pcfg:{},agenda:[],fotos:{pc1:avatar('B','#c0392b'),pc3:avatar('F','#2c3e50')}}}
const load=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.L)return x}catch(e){}const s=seed();localStorage.setItem(KEY,JSON.stringify(s));return s};
const save=s=>localStorage.setItem(KEY,JSON.stringify(s));
window.pdPreviaEmails=async()=>{const PD=await import(PDL),s=load(),ex=s.L[0]||{tipo:'empresa',data:day(3),hora:'10:00'},o=document.createElement('div');o.style='position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.55);overflow:auto;padding:16px';o.onclick=e=>{if(e.target===o)o.remove()};const box=document.createElement('div');box.style='max-width:640px;margin:0 auto;background:#fff;color:#111;border-radius:12px;padding:16px;font:14px/1.45 system-ui';box.innerHTML='<b>E-mails que o cliente recebe a cada mudança de status</b> (exemplo com o pedido '+PD.TIPOS[ex.tipo]+'; na prévia nada é enviado) <button style="float:right">Fechar</button>';box.querySelector('button').onclick=()=>o.remove();for(const st of PD.ETAPAS){const m=PD.emailStatus(ex,st,{nomeCliente:'Loja Exemplo Móveis',link:'https://producoeslnd.com.br/sistema/',prof:{nome:'Bruno Exemplo',chegada:ex.hora}});const d=document.createElement('div');d.style='border-top:1px solid #ddd;margin-top:12px;padding-top:12px';const h=document.createElement('div');h.style='font-weight:700';h.textContent='Assunto: '+m.subject;const pre=document.createElement('pre');pre.style='white-space:pre-wrap;font:13px/1.45 system-ui;margin:6px 0 0';pre.textContent=m.text;d.append(h,pre);box.append(d)}o.append(box);document.body.append(o)};
window.pdPreviaZerar=()=>{localStorage.removeItem(KEY);location.reload()};
// atalho da prévia: o cliente aprova no Calendário e o vídeo sai publicado
window.pdPreviaPublica=()=>{const s=load();s.posts.forEach(p=>{if(['aprovacao','ajuste','agendada'].includes(p.status))p.status='publicada'});save(s);location.reload()};
const J=(j,s=200)=>new Response(JSON.stringify(j),{status:s,headers:{'content-type':'application/json'}});
const fail=(s,m)=>{throw Object.assign(new Error(m),{status:s})};
let L1=null;const libs=async()=>L1||(L1=[await import(PCL),await import(PDL)]);
async function rota(path,method,body,PC,PD){
  const u=new URL(path,location.origin),parts=u.pathname.replace(/^.*\/api\//,'').split('/').filter(Boolean),q=u.searchParams;const [a,b,c,d]=parts;
  const S=load(),P=S.P,E=S.E,admin=PAPEL==='admin',hoje=day(0),cl=BASE.meCli.clients[0],tryE=f=>{try{return f()}catch(err){fail(err.status||400,err.message)}};
  const pcfg={tabela:PC.cleanTabela(S.pcfg.tabela||{}),avisoEmail:S.pcfg.avisoEmail===true},cfg=PD.cleanConfig({},S.cfg);
  if(a==='me')return admin?BASE.meAdmin:BASE.meCli;
  if(a==='notif')return {items:[],notif:[]};
  if(a==='ajuda')return {nivel:'cliente',sugestoes:[],usadas:0,limite:0,ligada:false};
  if(a==='clients'&&c==='portal')return BASE.portal;
  if(a==='clients'&&c==='posts')return {posts:[],now:{date:hoje,time:'10:00'},quota:BASE.portal.quota};
  if(a==='agenda'&&!b)return {events:S.agenda};
  // ----- pedidos -----
  const entDe=p=>E.filter(e=>e.ped===p.id&&e.status!=='cancelada').pop()||null;
  const it=p=>{const ent=entDe(p),posts=(p.posts||[]).map(id=>S.posts.find(x=>x.id===id)).filter(Boolean),atual=PD.statusAtual(p,{ent,posts});
    if(atual!==p.status&&p.status!=='cancelado'){p.status=atual;p.historico=[...(p.historico||[]),{status:atual,at:Date.now(),por:'sistema'}];p.novidade=true;p.atualizado=Date.now()}
    return {p,ent,posts,atual,parceiro:ent?P.find(x=>x.id===ent.pid):null}};
  const cli=x=>PD.paraCliente(x.p,{atual:x.atual,ent:x.ent,parceiro:x.parceiro,nota10:x.parceiro?PC.notaMedia(x.parceiro.id,E):null,foto:x.parceiro?S.fotos[x.parceiro.id]||'':'',posts:x.posts});
  if(a==='pedidos'){
    if(b==='config'){if(!admin)fail(403,'Só administradores podem fazer isso.');const nx=tryE(()=>PD.cleanConfig(body,S.cfg));delete S.cfg.catalogo;Object.assign(S.cfg,nx);save(S);return {cfg:PD.cleanConfig({},S.cfg)}}
    if(b==='fila'){if(!admin)fail(403,'Só administradores podem fazer isso.');const I=S.L.map(it);save(S);const ag=Date.now();
      return {pedidos:I.sort((x,y)=>(x.p.data+x.p.hora).localeCompare(y.p.data+y.p.hora)).map(x=>({...cli(x),cliente:'Loja Exemplo Móveis',por:x.p.por,posts:x.p.posts||[],ev:x.p.ev||'',regiao:PC.regiaoDoLocal(x.p.local),
        entrega:x.ent?{id:x.ent.id,status:x.ent.status,statusNome:PC.ENT_STATUS[x.ent.status],valor:x.ent.valor,parceiro:x.parceiro?{id:x.parceiro.id,nome:x.parceiro.nome,situacao:x.parceiro.situacao}:null}:null,
        sugestoes:x.atual==='recebido'?PC.sugerir(P,E,{tipo:'captacao',regiao:PC.regiaoDoLocal(x.p.local),data:x.p.data,drone:x.p.tipo==='drone'}).slice(0,3):[],semParceiro24h:x.atual==='recebido'&&ag-x.p.criado>=24*H,historico:x.p.historico})),
        cfg,pacotes:BASE.pacotes.filter(x=>x.active!==false&&x.price>0&&(x.kind==='avulso'||PD.servicos(cfg).some(v=>v.pacote===x.id))).map(x=>({id:x.id,nome:x.name,preco:x.price,cat:x.cat})),opcoes:{tipos:Object.fromEntries(PD.servicos(cfg).map(x=>[x.id,x.nome])),cobrancas:PD.COBRANCAS,maxServicos:PD.MAX_SERVICOS,maxOpcoes:PD.MAX_OPCOES,status:PD.STATUS,etapas:PD.ETAPAS,manuais:PD.MANUAIS,regioes:PC.REGIOES},whatsLnd:WHATS}}
    if(!b&&method==='GET'){if(admin)fail(403,'');const I=S.L.filter(p=>p.cid===cl.id).map(it);save(S);const meses=[0,1,2,3].map(n=>{const x=new Date(hoje.slice(0,7)+'-15T12:00:00Z');x.setUTCMonth(x.getUTCMonth()+n);return x.toISOString().slice(0,7)});
      return {pedidos:I.sort((x,y)=>y.p.criado-x.p.criado).map(cli),saldos:Object.fromEntries(meses.map(m=>[m,PD.saldo(cl,m,{pedidos:S.L,agenda:S.agenda})])),quota:BASE.portal.quota,plano:cl.info.plano,
        opcoes:{tipos:Object.fromEntries(PD.ativos(cfg).map(x=>[x.id,x.nome])),desc:Object.fromEntries(PD.ativos(cfg).map(x=>[x.id,x.desc])),janela:PD.janela(hoje),catalogo:Object.fromEntries(PD.ativos(cfg).map(v=>{const i=PD.itemCatalogo(v.id,cfg,BASE.pacotes);return [v.id,i?{nome:i.nome,preco:i.preco,desc:i.desc,...(i.aPartir?{aPartir:true}:{}),...(i.porHora?{porHora:i.porHora}:{})}:null]})),cats:Object.fromEntries(PD.ativos(cfg).map(x=>[x.id,x.cat])),porHora:Object.fromEntries(PD.ativos(cfg).filter(x=>x.cobranca==='hora').map(x=>[x.id,x.opcoes.map(o=>({id:o.id,nome:o.nome}))])),horas:PD.HORAS,enderecoPadrao:cl.info.endereco||''},whatsLnd:WHATS}}
    if(!b&&method==='POST'){const p=tryE(()=>PD.cleanPedido(body,{cl,hoje,pedidos:S.L,agenda:S.agenda,cfg,pacotes:BASE.pacotes}));const t=Date.now();
      const n={...p,id:rid('pd'),criado:t,atualizado:t,por:admin?'Léo':'cliente',historico:[{status:'recebido',at:t,por:admin?'Léo':'cliente'}],novidade:false,posts:[]};S.L.push(n);save(S);return {pedido:PD.paraCliente(n,{atual:'recebido'})}}
    const p0=S.L.find(x=>x.id===b);if(!p0)fail(404,'Pedido não encontrado.');const x=it(p0);
    if(c==='visto'){if(!admin)p0.novidade=false;save(S);return {ok:true}}
    if(c==='cancelar'){const pode=admin?['recebido','confirmado','a_caminho']:['recebido'];if(!pode.includes(x.atual))fail(409,admin?'Depois que a gravação começou, o pedido não é cancelado por aqui.':'O profissional já foi confirmado. Para cancelar, fale com a LND no WhatsApp '+WHATS+'.');
      p0.status='cancelado';p0.historico.push({status:'cancelado',at:Date.now()});p0.novidade=admin;let ec=false;if(x.ent&&x.ent.status==='atribuida'){x.ent.status='cancelada';ec=true}save(S);return {ok:true,entCancelada:ec,avisarParceiro:ec&&x.parceiro?x.parceiro.nome:''}}
    if(c==='avaliar'){if(admin)fail(403,'Quem avalia é o cliente.');if(x.atual!=='publicado')fail(409,'A avaliação abre quando o vídeo for publicado.');if(p0.avaliacao)fail(409,'Este pedido já foi avaliado. Obrigado!');
      const av=tryE(()=>PD.cleanAvaliacao(body,!!x.ent));p0.avaliacao=av;if(x.ent&&av.prof){x.ent.avaliacaoCliente={prof:av.prof,entrega:av.entrega,at:av.at,ped:b};const par=x.parceiro;if(par&&par.situacao==='ativo'&&PC.notaBaixaRepetida(par.id,E)){par.situacao='pausado';par.pausaAuto={at:Date.now(),motivo:`Nota baixa do cliente ${PC.NOTAS_SEGUIDAS} vezes seguidas (${PC.NOTA_BAIXA} estrelas ou menos)`}}}save(S);return {ok:true}}
    if(!admin)fail(403,'Só administradores podem fazer isso.');
    if(c==='status'){if(!PD.MANUAIS.includes(body.status))fail(400,'Etapa inválida.');if(['cancelado','publicado','aprovacao'].includes(x.atual))fail(409,'Os vídeos já estão no Calendário: a etapa segue a aprovação de lá.');if(!x.ent)fail(409,'Atribua o parceiro antes (Escolher parceiro).');
      p0.status=body.status;p0.historico.push({status:body.status,at:Date.now(),por:'Léo'});p0.novidade=true;save(S);return {ok:true}}
    if(c==='videos'&&method==='GET')return {posts:S.posts.map(v=>({id:v.id,date:v.date,time:v.time,status:v.status,caption:v.caption,thumb:'',kind:v.kind})),ligados:p0.posts||[]};
    if(c==='videos'){const ids=(body.posts||[]).filter(id=>S.posts.some(v=>v.id===id));if(ids.length&&!x.ent)fail(409,'Atribua o parceiro antes de ligar os vídeos.');p0.posts=ids;it(p0);save(S);return {ok:true,ligados:ids.length}}
    if(c==='agenda'){if(p0.ev)fail(409,'Este pedido já está na Agenda.');const ev={id:rid('e'),cid:'est',date:p0.data,time:x.ent?.hora||p0.hora,title:PD.nomeTipo(p0)+' · pedido do cliente',local:p0.local,status:'confirmada'};S.agenda.push(ev);p0.ev=ev.id;save(S);return {ok:true,ev:ev.id}}
    fail(404,'Rota não encontrada.');
  }
  // ----- Rede de Parceiros (só o que a fila usa) -----
  if(a!=='parceiros')return {};
  if(!admin)fail(403,'Só administradores podem fazer isso.');
  const link=e=>'#parceiro',pub=e=>{const p=P.find(x=>x.id===e.pid);return {...e,parceiro:p?{id:p.id,nome:p.nome,whatsapp:p.whatsapp,email:p.email,situacao:p.situacao}:null,link:link(e),tk:undefined,cliente:'Loja Exemplo Móveis'}};
  const msg=(e,p)=>{const texto=PC.mensagem(e,p,'(link da pauta)'),w=PC.telOk(p.whatsapp);return {texto,wa:w?`https://wa.me/${w}?text=${encodeURIComponent(texto)}`:''}};
  if(!b&&method==='GET')return {parceiros:P.map(p=>PC.resumo(p,E)).sort((x,y)=>x.nome.localeCompare(y.nome)),entregas:E.slice().sort((x,y)=>(y.atualizado||0)-(x.atualizado||0)).map(pub),cfg:pcfg,padrao:PC.TABELA_PADRAO,
    opcoes:{tipos:PC.TIPOS,situacoes:PC.SITUACOES,equip:PC.EQUIP,regioes:PC.REGIOES,entTipos:PC.ENT_TIPOS,entStatus:PC.ENT_STATUS,check:PC.CHECK,rotulos:PC.TABELA_ROTULOS},whatsLnd:WHATS};
  if(b==='vinculos')return {card:{},ev:{}};
  if(b==='sugestao')return {sugestoes:PC.sugerir(P,E,{tipo:q.get('tipo')||'captacao',regiao:q.get('regiao')||'',data:q.get('data')||'',drone:q.get('drone')==='1'})};
  if(b==='valor'){const p=P.find(x=>x.id===body.pid);return PC.valorSugerido({tipo:body.tipo,horasExtras:body.horasExtras,drone:body.drone,motion:body.motion,recorrente:body.recorrente},pcfg.tabela,{edicoesSemana:PC.edicoesNaSemana(E,p.id,body.prazo||body.data),desconto:0})}
  if(b==='entregas'&&!c&&method==='POST'){if(body.confirmado!==true)fail(400,'Confira e confirme.');const p=P.find(x=>x.id===body.pid);if(!p)fail(404,'Parceiro não encontrado.');const e=tryE(()=>PC.cleanEntrega(body,{},{parceiro:p,tabela:pcfg.tabela,entregas:E}));e.id=rid('pe');e.tk=tk();E.push(e);save(S);return {entrega:pub(e),mensagem:msg(e,p),aviso:{enviado:false}}}
  if(b&&c==='foto'){if(method==='GET')return {foto:S.fotos[b]||''};if(method==='DELETE'){delete S.fotos[b];save(S);return {ok:true}}const f=String(body.foto||'');if(!/^data:image\/(jpeg|png|webp);base64,/.test(f)||f.length>120000)fail(400,'Foto inválida ou grande demais. Use JPG ou PNG.');S.fotos[b]=f;save(S);return {ok:true}}
  if(b&&!c&&method==='PUT'){const old=P.find(x=>x.id===b);const nx=tryE(()=>PC.cleanParceiro(body,old));Object.assign(old,nx,{id:old.id,criado:old.criado,testeAprovado:old.testeAprovado||null});save(S);return {parceiro:PC.resumo(old,E)}}
  fail(404,'Na prévia, esta parte da Rede de Parceiros não está simulada.');
}
const real=window.fetch.bind(window);
window.fetch=async(url,o={})=>{const s=String(url);if(!s.startsWith('/api/'))return real(url,o);
  try{const [PC,PD]=await libs();const j=await rota(s,o.method||'GET',o.body?JSON.parse(o.body):{},PC,PD);return J(j)}catch(err){return J({error:err.message},err.status||500)}};
})();
