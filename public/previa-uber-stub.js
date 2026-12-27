/* PRÉVIA da home estilo Uber e da Rede de Parceiros (perfil, agenda e chamado): o servidor é simulado no navegador,
   com DADOS DE EXEMPLO (nomes inventados). As regras são as mesmas do sistema (os mesmos arquivos de regras, copiados).
   Nada aqui vai ao ar: nenhum e-mail sai, nada é cobrado e nada é salvo no sistema. Cliente, admin e parceiro dividem
   os mesmos dados neste aparelho: o que um faz aparece para o outro. */
(function(){
const ME=document.currentScript.src,LIB=f=>new URL('previa-lib/'+f,ME).href,BASE=window.UB_BASE;
const KEY='lnd-previa-parceiro40-v1',H=3600e3,Q=new URLSearchParams(location.search),PAPEL=Q.get('papel')==='cliente'?'cliente':'admin';
const day=n=>new Date(Date.now()-3*H+n*864e5).toISOString().slice(0,10),hoje=day(0);
const rid=p=>p+Math.random().toString(36).slice(2,10);
const tk=()=>Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b%64]).join('');
const avatar=(l,c)=>'data:image/svg+xml;base64,'+btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="${c}"/><text x="60" y="78" font-size="56" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">${l}</text></svg>`);
function seed(){
  const dd=(a,b,ini='08:00',fim='18:00')=>{const o={};for(let i=a;i<=b;i++)o[day(i)]={ini,fim};return o};
  const P=[{id:'pa',nome:'Ana Exemplo',whatsapp:'(21) 90000-0001',email:'',tipo:'videomaker',regioes:['zona-oeste'],bairros:'Bangu',equipamento:['camera','drone'],equipObs:'Sony A7 IV',situacao:'ativo',testeAprovado:{at:Date.now()-20*864e5},criado:Date.now()-30*864e5,tkp:'previaAna000000000000000',disp:dd(1,20)},
    {id:'pb',nome:'Bruno Exemplo',whatsapp:'(21) 90000-0002',email:'',tipo:'ambos',regioes:['zona-oeste','barra'],bairros:'Campo Grande',equipamento:['camera','luz','audio'],equipObs:'',situacao:'ativo',testeAprovado:{at:Date.now()-60*864e5},criado:Date.now()-70*864e5,tkp:'previaBruno0000000000000',disp:dd(1,20,'08:00','14:00')},
    {id:'pc',nome:'Carla Exemplo',whatsapp:'(21) 90000-0003',email:'',tipo:'editor',regioes:['zona-sul'],bairros:'Botafogo',equipamento:[],equipObs:'MacBook com Premiere',situacao:'ativo',testeAprovado:{at:Date.now()-40*864e5},criado:Date.now()-50*864e5,tkp:'previaCarla0000000000000',disp:{}},
    {id:'pt',nome:'Teo Exemplo',whatsapp:'(21) 90000-0004',email:'',tipo:'videomaker',regioes:['centro'],bairros:'Lapa',equipamento:['camera'],equipObs:'',situacao:'teste',criado:Date.now()-2*864e5,tkp:'previaTeo000000000000000',disp:dd(1,10)}];
  const E=[{id:'pe0',pid:'pb',tipo:'captacao',titulo:'Gravação na empresa · Loja Exemplo Móveis',pauta:'Gravar a loja.',valor:350,valorTabela:350,linhas:[],opcoes:{tipo:'captacao'},data:day(-12),hora:'10:00',local:'Estrada do Mendanha, 1000, Campo Grande',regiao:'zona-oeste',cid:'est',status:'aprovada',criado:Date.now()-14*864e5,aceitoEm:Date.now()-14*864e5,ofertadoEm:Date.now()-14*864e5,entregueEm:Date.now()-12*864e5,revisoes:[{at:Date.now()-11*864e5,por:'Léo',decisao:'aprovar',check:{logo:'ok',legenda:'na',audio:'ok',formato:'ok'},nota:10,comentario:''}],avaliacaoCliente:{prof:4,entrega:5,at:Date.now()-10*864e5},pagamento:{situacao:'pago',data:day(-9)}}];
  return {P,E,L:[],cand:BASE.parc.candidatos,cards:[],fotos:{pb:avatar('B','#c0392b'),pa:avatar('A','#2c3e50')},notif:[],mails:[],pcfg:{avisoEmail:false,prazoResposta:2},orc:[]};
}
const load=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.P)return x}catch(e){}const s=seed();localStorage.setItem(KEY,JSON.stringify(s));return s};
const save=s=>localStorage.setItem(KEY,JSON.stringify(s));
window.ubZerar=()=>{localStorage.removeItem(KEY);location.reload()};
window.ubVence=()=>{const s=load();s.E.forEach(e=>{if(e.status==='oferta')e.expira=Date.now()-1000});save(s);location.reload()};
window.ubAvisos=()=>{const s=load(),d=document.createElement('div'),e=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));d.style='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;display:grid;place-items:center;padding:14px';
  d.innerHTML=`<div style="background:#fff;color:#111;max-width:560px;width:100%;max-height:80vh;overflow:auto;border-radius:14px;padding:16px;font:14px system-ui"><b>Avisos simulados (sino da equipe e e-mails que sairiam)</b>${s.notif.slice().reverse().map(n=>`<p style="border-top:1px solid #ddd;padding-top:8px"><b>${e(n.title)}</b><br>${e(n.text)}</p>`).join('')||'<p>Nenhum aviso ainda.</p>'}${s.mails.slice().reverse().map(m=>`<p style="border-top:1px solid #ddd;padding-top:8px"><b>E-mail para ${e(m.to)}: ${e(m.subject)}</b><br><span style="white-space:pre-wrap">${e(m.text)}</span></p>`).join('')}<button style="margin-top:10px;min-height:44px;width:100%" onclick="this.closest('div').parentNode.remove()">Fechar</button></div>`;document.body.appendChild(d)};
const J=(j,s=200)=>new Response(JSON.stringify(j),{status:s,headers:{'content-type':'application/json'}});
const fail=(s,m)=>{throw Object.assign(new Error(m),{status:s})};
let L1=null;const libs=async()=>L1||(L1=await Promise.all(['parceiros.mjs','pedidos.mjs','orcauto.mjs'].map(f=>import(LIB(f)))));
const brl=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
async function rota(path,method,body){
  const [PC,PD,OA]=await libs();
  const u=new URL(path,location.origin),parts=u.pathname.replace(/^.*\/api\//,'').split('/').filter(Boolean),q=u.searchParams,[a,b,c,d]=parts;
  const S=load(),P=S.P,E=S.E,admin=PAPEL==='admin',cl=BASE.meCli.clients[0],tryE=f=>{try{return f()}catch(err){fail(err.status||400,err.message)}};
  const pcfg={tabela:PC.cleanTabela(S.pcfg.tabela||{}),avisoEmail:!!S.pcfg.avisoEmail,prazoResposta:S.pcfg.prazoResposta||2,pctParceiro:PC.cleanPct(S.pcfg.pctParceiro)},cfg=PD.cleanConfig({},{}),Hd=pcfg.tabela.diariaHoras;
  const notify=n=>S.notif.push({...n,at:Date.now()});
  const pedBC=id=>{const pd=S.L.find(x=>x.id===id);return pd&&!pd.dentroPlano&&pd.foraPlano?.preco>0?pd.foraPlano.preco:0};
  const nomeCli=id=>id==='est'?cl.name:'';
  const painel=p=>new URL('../parceiro/previa-painel.html#p='+p.tkp,new URL('sistema/x',new URL('.',ME))).href;
  // ----- chamados (mesma lógica do servidor) -----
  const expira=o=>{let t=Date.now()+pcfg.prazoResposta*H;if(o.data&&o.hora)t=Math.min(t,new Date(`${o.data}T${o.hora}:00-03:00`).getTime()-H);return Math.max(t,Date.now()+20*60e3)};
  const base=e=>({tipo:e.tipo,titulo:e.titulo,pauta:e.pauta,data:e.data,hora:e.hora,fim:e.fim,local:e.local,regiao:e.regiao,prazo:e.prazo,cid:e.cid,card:e.card,ped:e.ped,horasExtras:e.opcoes?.horasExtras,drone:e.opcoes?.drone,cadeia:e.cadeia||e.id});
  const oferecer=o=>{const cadeia=o.cadeia||(o.ped?'ped:'+o.ped:rid('ch'));
    if(o.ped&&E.some(e=>e.ped===o.ped&&(e.status==='oferta'||PC.confirmada(e))))return {pulou:true};
    const ja=E.filter(e=>e.cadeia===cadeia||(o.ped&&e.ped===o.ped)).map(e=>e.pid);
    for(const p of PC.elegiveis(P,E,o,{hoje,horasDiaria:Hd,excluir:ja})){let e;try{e=PC.cleanEntrega({...o,oferta:true},{},{parceiro:p,tabela:pcfg.tabela,entregas:E,baseCliente:o.ped?pedBC(o.ped):0,pct:pcfg.pctParceiro})}catch(x){continue}
      Object.assign(e,{id:rid('pe'),cadeia,ofertadoEm:Date.now(),expira:expira(e),distKm:e.local?Math.round((3+Math.random()*14)*10)/10:null,status:'oferta'});E.push(e);
      S.mails.push({to:p.nome+' (parceiro)',subject:'[LND] Novo chamado: '+e.titulo,text:`Sai por e-mail só com o aviso por e-mail ligado. Valor ${brl(e.valor)}. Painel: ${painel(p)}`});return {e,p}}
    return null};
  const proximo=(e0,motivo)=>{const r=oferecer(base(e0));if(r)return r;notify({title:'Sem parceiro livre: '+e0.titulo,text:motivo+'. Nenhum outro parceiro ativo está livre na agenda nessa região e nesse horário.'});return null};
  const varre=()=>{let n=0;for(const e of E.slice())if(e.status==='oferta'&&e.expira<Date.now()){e.status='expirada';e.respondidoEm=Date.now();n++;proximo(e,(P.find(x=>x.id===e.pid)?.nome||'O parceiro')+' não respondeu no prazo')}if(n)save(S);return n};
  varre();
  const pedEnt=p=>E.filter(e=>e.ped===p.id&&PC.confirmada(e)).pop()||null;
  const it=p=>{const ent=pedEnt(p),atual=PD.statusAtual(p,{ent,posts:[]});if(atual!==p.status&&p.status!=='cancelado'){p.status=atual;p.historico=[...(p.historico||[]),{status:atual,at:Date.now(),por:'sistema'}];p.novidade=true;if(atual==='confirmado'&&ent)S.mails.push({to:cl.name+' (cliente)',subject:'Profissional confirmado',text:`O profissional da sua gravação está confirmado: ${P.find(x=>x.id===ent.pid)?.nome}, chegando às ${ent.hora}.`})}return {p,ent,atual,parceiro:ent?P.find(x=>x.id===ent.pid):null}};
  const cli=x=>PD.paraCliente(x.p,{atual:x.atual,ent:x.ent,parceiro:x.parceiro,nota10:x.parceiro?PC.notaMedia(x.parceiro.id,E):null,concluidas:x.parceiro?PC.concluidas(x.parceiro.id,E):0,foto:x.parceiro?S.fotos[x.parceiro.id]||'':'',posts:[]});
  const pedBase=(p)=>{const horas=Number(p.horas)||0,[h,mi]=String(p.hora||'').split(':').map(Number),fim=horas?String(Math.min(23,h+horas)).padStart(2,'0')+':'+String(mi||0).padStart(2,'0'):'';
    return {tipo:'captacao',titulo:`${PD.nomeTipo(p)} · ${cl.name}`,pauta:[`${PD.nomeTipo(p)} para ${cl.name}.`,p.obs?'Recado do cliente: '+p.obs:''].filter(Boolean).join('\n\n'),data:p.data,hora:p.hora,fim,local:p.local,regiao:PC.regiaoDoLocal(p.local),cid:p.cid,ped:p.id,horasExtras:Math.max(0,horas-Hd),drone:p.tipo==='drone'}};
  // ----- básico -----
  if(a==='me'){if(Q.get('papel')==='visitante')fail(401,'Entre no sistema.');return admin?BASE.meAdmin:BASE.meCli}
  if(a==='notif')return {items:[],notif:[]};
  if(a==='ajuda')return {nivel:'cliente',sugestoes:[],usadas:0,limite:0,ligada:false};
  if(a==='clients'&&c==='portal')return BASE.portal;
  if(a==='clients'&&c==='posts')return {posts:[],now:{date:hoje,time:'10:00'},quota:BASE.portal.quota};
  if(a==='agenda'&&!b)return {events:[]};
  if(a==='pedidos-servicos')return BASE.servicos;
  // ----- orçamento automático (tela do preço) -----
  if(a==='orcamento'&&b==='catalogo')return BASE.catalogo;
  if(a==='orcamento'&&b==='solicitar'){const L=OA.catalogo(cfg,BASE.pacotes),x=L.find(y=>y.id===body.item);if(!x)fail(400,'Escolha o serviço ou o plano.');
    tryE(()=>OA.cleanSolicitacao(body));const id='ORC-PREVIA-'+rid('').slice(0,5).toUpperCase(),wa='https://wa.me/5521970131471?text='+encodeURIComponent('Olá! Pedi pelo site o orçamento '+id+' da LND.');
    const cli0={empresa:body.empresa||'',nome:body.nome||'',email:body.email||'',whatsapp:body.whatsapp||''},orig=String(body.origem||'').toLowerCase().replace(/[^a-z0-9/#_-]/g,'').slice(0,60)||'direto';
    if(x.handoff){S.orc.push({id,status:'equipe',criado:Date.now(),cliente:cli0,itemPedido:{nome:x.nome},paginaOrigem:orig});save(S);return {ok:true,status:'equipe',id,msg:OA.FRASE_EQUIPE,whatsapp:wa}}
    const sel={modo:body.modo,horas:Number(body.horas),videos:Number(body.videos)||1,edicao:body.edicao,data:body.data};
    const hojeModo=Q.get('modo')==='hoje',logi=OA.precisaLogistica(x)&&!hojeModo?{transporte:88,alimentacao:35,total:123}:null;
    const k=tryE(()=>OA.calcular(x,sel,{},0,logi));S.orc.push({id,status:hojeModo?'travada':'enviada',criado:Date.now(),cliente:cli0,item:{nome:k.item.nome},total:k.total,validoAte:hojeModo?null:Date.now()+7*864e5,paginaOrigem:orig,tela:{at:Date.now(),valor:k.total,proposta:!hojeModo}});save(S);
    if(hojeModo)return {ok:true,status:'equipe',id,msg:OA.FRASE_EQUIPE,catalogo:{servico:k.item.nome,inclui:k.item.desc,total:k.total,mensal:k.item.kind==='mensal',pagamento:k.pagamento,logistica:OA.precisaLogistica(x)},whatsapp:wa};
    return {ok:true,status:'enviada',id,email:body.email,validoAte:Date.now()+7*864e5,proposta:{servico:k.item.nome,inclui:k.item.desc,total:k.total,mensal:k.item.kind==='mensal',pagamento:k.pagamento,validoAte:Date.now()+7*864e5,link:'#previa-fechar-e-pagar',validadeDias:7},whatsapp:wa}}
  if(a==='orc-auto'&&!b&&method==='GET'){const ST={enviada:'Proposta enviada',equipe:'Com a equipe',travada:'Com a equipe (travada)'};return {cfg:{ligado:true,margem:30,teto:10,alerta:null,limiteDia:20,itens:{}},itens:[],pendencias:[],registros:S.orc.slice().reverse().map(r=>({...r,dia:new Date(r.criado||Date.now()).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}),statusNome:ST[r.status]||r.status,waCliente:''})),status:ST,tetoMax:30,validadeDias:7}}
  // ----- porta do parceiro -----
  if(a==='parceiro-candidato'){const k=tryE(()=>PC.cleanCandidato(body));S.cand.unshift({id:rid('pk'),at:Date.now(),...k,status:'novo'});notify({title:'Candidato à Rede de Parceiros: '+k.nome,text:`${k.nome} · ${PC.FAZ[k.faz]} · ${k.cidade}`});save(S);return {ok:true}}
  // ----- painel do parceiro -----
  if(a==='parceiro-painel'){const p=P.find(x=>x.tkp===b);if(!p)fail(404,'Este link não vale mais. Fale com a LND no WhatsApp (21) 97013-1471.');
    const tela=()=>({hoje,dispDias:PC.DISP_DIAS,whatsLnd:'(21) 97013-1471',situacao:p.situacao,situacaoNome:PC.SITUACOES[p.situacao],
      perfil:{...PC.perfilPublico(p,E,S.fotos[p.id]),faz:PC.TIPOS[p.tipo],bairros:p.bairros||'',regioes:(p.regioes||[]).map(r=>PC.REGIOES[r]),equipamento:[...(p.equipamento||[]).map(k=>PC.EQUIP[k]),p.equipObs].filter(Boolean)},
      disp:p.disp||{},ocupados:PC.ocupados(p.id,E,hoje,Hd),chamados:E.filter(e=>e.pid===p.id&&e.status==='oferta').map(e=>PC.paraParceiroOferta(e,{cliente:nomeCli(e.cid)})),
      trabalhos:E.filter(e=>e.pid===p.id&&PC.confirmada(e)).map(e=>({id:e.id,tipo:PC.ENT_TIPOS[e.tipo],titulo:e.titulo,cliente:nomeCli(e.cid),data:e.data,hora:e.hora,prazo:e.prazo,valor:e.valor,status:e.status,statusNome:PC.ENT_STATUS[e.status],link:e.tk&&PC.aberta(e)?'#previa-pauta':''}))});
    if(method==='GET')return tela();
    if(body.acao==='disp'){p.disp=tryE(()=>PC.cleanDisp(body.disp,hoje));save(S);return tela()}
    if(body.acao==='foto'){S.fotos[p.id]=body.foto;save(S);return tela()}
    const e=E.find(x=>x.id===body.id&&x.pid===p.id);if(!e)fail(404,'Chamado não encontrado.');if(e.status!=='oferta')fail(409,'Este chamado não está mais aberto.');
    if(body.acao==='recusar'){e.status='recusada';e.respondidoEm=Date.now();e.motivoRecusa=String(body.motivo||'').slice(0,200);proximo(e,p.nome+' recusou o chamado');save(S);return tela()}
    if(body.acao==='aceitar'){if(!PC.livrePara(p,E,e,{hoje,horasDiaria:Hd,menosId:e.id}))fail(409,'Este horário não está livre na sua agenda (ou já tem outro trabalho aceito). Marque o dia como livre para aceitar.');
      if(e.cid&&!e.card){const cd={id:rid('k'),title:e.titulo,stage:e.tipo==='edicao'?'edicao':'captacao',due:e.data||e.prazo};S.cards.push(cd);e.card=cd.id}
      Object.assign(e,{status:'atribuida',aceitoEm:Date.now(),respondidoEm:Date.now(),tk:tk()});S.L.forEach(it);notify({title:'Chamado aceito: '+e.titulo,text:`${p.nome} aceitou. Card de Produção criado.`});save(S);
      return {...tela(),aceito:{...PC.paraParceiro(e,p,{whatsLnd:'(21) 97013-1471'}),cliente:cl.name,link:'#previa-pauta',contato:[cl.info?.responsavel||'Marta (exemplo)',cl.info?.telefone||'(21) 90000-0000'].join(' · ')}}}
    fail(400,'Ação inválida.')}
  // ----- pedidos -----
  if(a==='pedidos'){
    if(b==='fila'){if(!admin)fail(403,'Só administradores.');const I=S.L.map(it);save(S);
      return {pedidos:I.map(x=>({...cli(x),cliente:cl.name,por:x.p.por,posts:[],ev:'',regiao:PC.regiaoDoLocal(x.p.local),entrega:x.ent?{id:x.ent.id,status:x.ent.status,statusNome:PC.ENT_STATUS[x.ent.status],valor:x.ent.valor,parceiro:x.parceiro?{id:x.parceiro.id,nome:x.parceiro.nome,situacao:x.parceiro.situacao}:null}:null,
        oferta:(o=>o?{id:o.id,parceiro:P.find(y=>y.id===o.pid)?.nome||'',expira:o.expira,valor:o.valor}:null)(E.filter(e=>e.ped===x.p.id&&e.status==='oferta').pop()),recusas:E.filter(e=>e.ped===x.p.id&&['recusada','expirada'].includes(e.status)).length,
        sugestoes:x.atual==='recebido'?PC.sugerir(P,E,{tipo:'captacao',regiao:PC.regiaoDoLocal(x.p.local),data:x.p.data,hora:x.p.hora,hoje}).slice(0,3):[],semParceiro24h:false,historico:x.p.historico})),
        cfg,pacotes:[],opcoes:{tipos:Object.fromEntries(PD.servicos(cfg).map(x=>[x.id,x.nome])),cobrancas:PD.COBRANCAS,maxServicos:PD.MAX_SERVICOS,maxOpcoes:PD.MAX_OPCOES,status:PD.STATUS,etapas:PD.ETAPAS,manuais:PD.MANUAIS,regioes:PC.REGIOES},whatsLnd:'(21) 97013-1471'}}
    if(!b&&method==='GET'){if(admin)fail(403,'');const I=S.L.map(it);save(S);const SV=PD.ativos(cfg);const meses=[0,1,2,3].map(n=>{const x=new Date(hoje.slice(0,7)+'-15T12:00:00Z');x.setUTCMonth(x.getUTCMonth()+n);return x.toISOString().slice(0,7)});
      return {pedidos:I.slice().reverse().map(cli),saldos:Object.fromEntries(meses.map(m=>[m,PD.saldo(cl,m,{pedidos:S.L,agenda:[]})])),quota:BASE.portal.quota,plano:cl.info.plano,
        opcoes:{tipos:Object.fromEntries(SV.map(x=>[x.id,x.nome])),desc:Object.fromEntries(SV.map(x=>[x.id,x.desc])),janela:PD.janela(hoje),catalogo:Object.fromEntries(SV.map(x=>{const i=PD.itemCatalogo(x.id,cfg,BASE.pacotes);return [x.id,i?{nome:i.nome,preco:i.preco,desc:i.desc,...(i.aPartir?{aPartir:true}:{}),...(i.porHora?{porHora:i.porHora}:{}),...(i.qtd?{qtd:true}:{}),...(i.edicao?{edicao:i.edicao}:{}),...(i.edSempre?{edSempre:true}:{})}:null]})),
          cats:Object.fromEntries(SV.map(x=>[x.id,x.cat])),porHora:Object.fromEntries(SV.filter(x=>x.cobranca==='hora').map(x=>[x.id,x.opcoes.map(o=>({id:o.id,nome:o.nome}))])),horas:PD.HORAS,videos:PD.QTD_VIDEOS,enderecoPadrao:cl.info?.endereco||''},whatsLnd:'(21) 97013-1471'}}
    if(!b&&method==='POST'){const p=tryE(()=>PD.cleanPedido(body,{cl,hoje,pedidos:S.L,agenda:[],cfg,pacotes:BASE.pacotes}));const n={...p,id:rid('pd'),criado:Date.now(),atualizado:Date.now(),por:'cliente',historico:[{status:'recebido',at:Date.now(),por:'cliente'}],posts:[]};S.L.push(n);
      const of=oferecer(pedBase(n));notify({title:'Pedido de gravação: '+cl.name,text:`${PD.nomeTipo(n)} em ${n.data} às ${n.hora}. ${of?.p?'Chamado enviado sozinho para '+of.p.nome+' (livre na região).':'Nenhum parceiro livre na região e no horário: escolha na fila.'}`});save(S);return {pedido:PD.paraCliente(n,{atual:'recebido'})}}
    const p0=S.L.find(x=>x.id===b);if(!p0)fail(404,'Pedido não encontrado.');
    if(c==='visto'){p0.novidade=false;save(S);return {ok:true}}
    if(c==='cancelar'){p0.status='cancelado';E.forEach(e=>{if(e.ped===b&&['oferta','atribuida'].includes(e.status))e.status='cancelada'});save(S);return {ok:true}}
    fail(404,'Na prévia, esta parte do pedido não está simulada.')}
  // ----- Rede de Parceiros (admin) -----
  if(a!=='parceiros')return {};
  if(!admin)fail(403,'Só administradores podem fazer isso.');
  const pub=e=>{const p=P.find(x=>x.id===e.pid);return {...e,parceiro:p?{id:p.id,nome:p.nome,whatsapp:p.whatsapp,email:p.email,situacao:p.situacao}:null,link:e.tk?'#previa-pauta':'',tk:undefined,cliente:nomeCli(e.cid)}};
  const msg=(e,p)=>{const t=e.status==='oferta'?`Olá, ${p.nome.split(' ')[0]}! Tem um chamado novo para você: ${e.titulo}. Valor ${brl(e.valor)}. Aceite ou recuse no seu painel: ${painel(p)}`:PC.mensagem(e,p,'(link da pauta)');return {texto:t,wa:'https://wa.me/'+PC.telOk(p.whatsapp)+'?text='+encodeURIComponent(t)}};
  if(!b&&method==='GET')return {parceiros:P.map(p=>({...PC.resumo(p,E),tkp:undefined,painel:painel(p),hist:PC.historico(p.id,E),concluidas:PC.concluidas(p.id,E),diasLivres:Object.keys(p.disp||{}).filter(d=>d>=hoje).length})).sort((x,y)=>x.nome.localeCompare(y.nome)),
    entregas:E.slice().reverse().map(pub),cfg:pcfg,padrao:PC.TABELA_PADRAO,grade:PC.grade(P,E,hoje,14,Hd),opcoes:{tipos:PC.TIPOS,situacoes:PC.SITUACOES,equip:PC.EQUIP,regioes:PC.REGIOES,entTipos:PC.ENT_TIPOS,entStatus:PC.ENT_STATUS,check:PC.CHECK,rotulos:PC.TABELA_ROTULOS,faz:PC.FAZ,candSit:PC.CAND_SIT},whatsLnd:'(21) 97013-1471',candidatos:S.cand};
  if(b==='vinculos')return {card:{},ev:{}};
  if(b==='config'){if(body.prazoResposta!==undefined)S.pcfg.prazoResposta=Math.max(1,Math.min(48,Math.round(+body.prazoResposta)||2));if(body.avisoEmail!==undefined)S.pcfg.avisoEmail=!!body.avisoEmail;if(body.tabela)S.pcfg.tabela=PC.cleanTabela(body.tabela,pcfg.tabela);if(body.pctParceiro!==undefined){const n=Math.round(+String(body.pctParceiro).replace(',','.'));if(!(n>=1&&n<=100))fail(400,'A parte do parceiro vai de 1% a 100%.');S.pcfg.pctParceiro=n}save(S);return {cfg:{tabela:PC.cleanTabela(S.pcfg.tabela||{}),avisoEmail:!!S.pcfg.avisoEmail,prazoResposta:S.pcfg.prazoResposta,pctParceiro:PC.cleanPct(S.pcfg.pctParceiro)}}}
  if(b==='sugestao')return {sugestoes:PC.sugerir(P,E,{tipo:q.get('tipo')||'captacao',regiao:q.get('regiao')||'',data:q.get('data')||'',hora:q.get('hora')||'',fim:q.get('fim')||'',prazo:q.get('prazo')||'',drone:q.get('drone')==='1',hoje,horasDiaria:Hd})};
  if(b==='valor'){const p=P.find(x=>x.id===body.pid);return PC.valorSugerido({tipo:body.tipo,horasExtras:body.horasExtras,drone:body.drone,motion:body.motion},pcfg.tabela,{edicoesSemana:PC.edicoesNaSemana(E,p.id,body.prazo||body.data),desconto:body.tipo==='teste'||body.semDesconto?0:PC.descontoTestePendente(E,p.id),baseCliente:body.ped?pedBC(body.ped):0,pct:pcfg.pctParceiro})}
  if(b==='origem')return {};
  if(b==='candidatos'){const k=S.cand.find(x=>x.id===c);if(!k)fail(404,'Candidato não encontrado.');
    if(d==='rede'){if(k.status==='rede')fail(409,'Este candidato já está na Rede de Parceiros.');const p=tryE(()=>PC.cleanParceiro({nome:k.nome,whatsapp:k.whatsapp,tipo:PC.FAZ_TIPO[k.faz],portfolio:k.portfolio,bairros:k.cidade,regioes:[PC.regiaoDoLocal(k.cidade)].filter(Boolean),equipamento:k.equipamento,equipObs:k.equipObs}));
      Object.assign(p,{id:rid('pc'),criado:Date.now(),tkp:'previa'+tk().slice(0,18)});P.push(p);k.status='rede';save(S);return {parceiro:PC.resumo(p,E)}}
    k.status=body.status;save(S);return {candidato:k}}
  if(b==='entregas'&&!c&&method==='POST'){const p=P.find(x=>x.id===body.pid);if(!p)fail(404,'Parceiro não encontrado.');const of=body.tipo!=='teste';
    if(body.ped&&E.some(e=>e.ped===body.ped&&(e.status==='oferta'||PC.confirmada(e))))fail(409,'Este pedido já tem um chamado aberto. Cancele o chamado antes de chamar outro.');
    const e=tryE(()=>PC.cleanEntrega({...body,oferta:of},{},{parceiro:p,tabela:pcfg.tabela,entregas:E,baseCliente:body.ped?pedBC(body.ped):0,pct:pcfg.pctParceiro}));
    if(of&&!PC.livrePara(p,E,e,{hoje,horasDiaria:Hd}))fail(409,`${p.nome} não marcou ${e.tipo==='edicao'?'nenhum dia livre até o prazo':'este dia e horário como livre'} na agenda. Escolha quem está livre ou peça para ele marcar a agenda no painel.`);
    e.id=rid('pe');if(of)Object.assign(e,{status:'oferta',cadeia:e.ped?'ped:'+e.ped:e.id,ofertadoEm:Date.now(),expira:expira(e),distKm:e.local?8.4:null});else e.tk=tk();E.push(e);save(S);return {entrega:pub(e),mensagem:msg(e,p),aviso:{enviado:false}}}
  if(b==='entregas'&&c){const e=E.find(x=>x.id===c);if(!e)fail(404,'Entrega não encontrada.');const p=P.find(x=>x.id===e.pid);
    if(d==='mensagem')return {mensagem:msg(e,p)};
    if(d==='cancelar'){e.status='cancelada';save(S);return {entrega:pub(e)}}}
  if(b&&c==='painel'){const p=P.find(x=>x.id===b);if(body.novo)p.tkp='previa'+tk().slice(0,18);save(S);const t=`Olá, ${p.nome.split(' ')[0]}! Este é o seu painel da Rede de Parceiros: ${painel(p)}`;return {painel:painel(p),texto:t,wa:'https://wa.me/'+PC.telOk(p.whatsapp)+'?text='+encodeURIComponent(t)}}
  if(b&&c==='foto'&&method==='GET')return {foto:S.fotos[b]||''};
  fail(404,'Na prévia, esta parte da Rede de Parceiros não está simulada.');
}
const real=window.fetch.bind(window);
window.fetch=async(url,o={})=>{const s=String(url);if(!/^\/api\//.test(s))return real(url,o);
  try{const j=await rota(s,o.method||'GET',o.body?JSON.parse(o.body):{});return J(j)}catch(err){console.error(err);return J({error:err.message},err.status||500)}};
})();
