/* PRÉVIA dos arquivos no card da Produção: o servidor é simulado no navegador, com DADOS DE EXEMPLO (nomes inventados).
   As regras de quem pode o quê são as mesmas do sistema (mesmo arquivo de regras, copiado). Nada aqui vai ao ar, nada é enviado. */
(function(){
const LIB=new URL(window.AQ_LIB||'./previa-arq-lib.mjs',location.href).href;
const AMOSTRA=new URL(window.AQ_AMOSTRA||'./previa-amostra.mp4',location.href).href;
const PARC=new URL(window.AQ_PARC||'../parceiro/previa-arquivos.html',location.href).href;
const KEY='lnd-previa-arquivos-v1',GB=1024**3,MB=1024**2;
const perfil=(()=>{const q=new URLSearchParams(location.search).get('perfil');if(q)sessionStorage.setItem('aqPerfil',q);return sessionStorage.getItem('aqPerfil')||'admin'})();
const USERS={admin:{id:'u1',name:'Léo',role:'admin'},equipe:{id:'u2',name:'Gabi',role:'equipe'},cliente:{id:'u4',name:'Felipe (cliente)',role:'cliente'}};
const day=n=>new Date(Date.now()-3*3600e3+n*864e5).toISOString().slice(0,10);
const fidDe=s=>{let h1=2166136261,h2=5381;for(const c of s){h1=Math.imul(h1^c.charCodeAt(0),16777619);h2=(h2*33+c.charCodeAt(0))|0}const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';let o='f',x=(h1>>>0)*4294967296+(h2>>>0);for(let i=0;i<22;i++){o+=a[Math.abs(Math.floor(x/(i+1))+i*7+(h1>>>(i%24)))%64]}return o};
function seed(){const t=Date.now();
  const f=(id,nome,tamanho,por,porTipo,quem,dias)=>({id,nome,tamanho,tipo:/\.(jpe?g|png)$/i.test(nome)?'foto':'video',por,porTipo,quem,at:t-dias*864e5,amostra:true});
  return {uso:3.2*GB,lim:10,notif:[],
    cards:[
      {id:'k1',title:'Reel sofá retrátil',stage:'captacao',owner:'Gabi',due:day(3),script:'Cena 1: sofá fechado.\nCena 2: abre o retrátil.',notes:'Levar o tripé grande.',caption:'',created:t-5*864e5,updated:t-864e5},
      {id:'k2',title:'Bastidores da loja',stage:'edicao',owner:'Gabi',due:day(2),script:'Bastidores da montagem.',notes:'',caption:'',created:t-6*864e5,updated:t-864e5,
        arq:{bruto:[f('fAAAAAAAAAAAAAAAAAAAAAA1','C0001.MP4',Math.round(1.8*GB),'Bruno Exemplo (parceiro)','parceiro','p:pb',1),f('fAAAAAAAAAAAAAAAAAAAAAA2','C0002.MP4',920*MB,'Bruno Exemplo (parceiro)','parceiro','p:pb',1)]},
        hist:[{at:t-864e5,acao:'bruto',por:'Bruno Exemplo (parceiro)',txt:'C0001.MP4 · 1,8 GB'},{at:t-864e5+6e4,acao:'bruto',por:'Bruno Exemplo (parceiro)',txt:'C0002.MP4 · 920 MB'}]},
      {id:'k3',title:'Promoção de sofás de janeiro',stage:'aprovacao',owner:'Gabi',due:day(1),script:'',notes:'Cliente pediu trilha animada.',caption:'Sofás com até 30% off em janeiro.',created:t-9*864e5,updated:t-36e5,
        arq:{bruto:[f('fAAAAAAAAAAAAAAAAAAAAAA3','A7S_0412.MP4',Math.round(2.4*GB),'Gabi','equipe','u:u2',4)],pronto:[f('fAAAAAAAAAAAAAAAAAAAAAA4','Promo sofas v1.mp4',48018,'Carla Exemplo (parceiro)','parceiro','p:pc',0)]},aprov:{status:'esperando',at:t-36e5},
        hist:[{at:t-4*864e5,acao:'bruto',por:'Gabi',txt:'A7S_0412.MP4 · 2,4 GB'},{at:t-2*864e5,acao:'baixou',por:'Carla Exemplo (parceiro)',txt:'A7S_0412.MP4'},{at:t-36e5,acao:'pronto',por:'Carla Exemplo (parceiro)',txt:'Promo sofas v1.mp4 · 47 KB'}]}],
    post:{id:'p9',date:day(1),time:'18:00',status:'agendada',kind:'video',thumb:null,caption:'Vídeo de fim de ano'},postCard:null,
    entregas:[{tk:'EDITORexemploEDITORexemplo',pid:'pc',nome:'Carla',tipo:'edicao',titulo:'Edição: Bastidores e Promoção',cards:['k2','k3'],status:'atribuida',valor:120,prazo:day(2),pauta:'Editar os bastidores da loja e a promoção de janeiro.'},
      {tk:'CAPTACAOexemploCAPTACAOex',pid:'pb',nome:'Bruno',tipo:'captacao',titulo:'Captação: Reel sofá retrátil',cards:['k1'],status:'atribuida',valor:350,data:day(1),hora:'09:00',fim:'13:00',local:'Loja Exemplo, Campo Grande',pauta:'Gravar o sofá retrátil abrindo e fechando.'}],
    envios:{}};
}
const load=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.cards)return x}catch(e){}const s=seed();localStorage.setItem(KEY,JSON.stringify(s));return s};
const save=s=>localStorage.setItem(KEY,JSON.stringify(s));
window.aqPreviaZerar=()=>{localStorage.removeItem(KEY);location.reload()};
const PED={};// pedaços enviados nesta aba (fid -> {n: Uint8Array})
const J=(j,s=200)=>new Response(JSON.stringify(j),{status:s,headers:{'content-type':'application/json'}});
const fail=(s,m)=>{throw Object.assign(new Error(m),{status:s})};
let Lm=null;const lib=async()=>Lm||(Lm=await import(LIB));
const dorme=ms=>new Promise(r=>setTimeout(r,ms));
const _fetch=window.fetch.bind(window);
window.fetch=async(input,init={})=>{
  const url=typeof input==='string'?input:input.url;const u=new URL(url,location.href);
  if(!u.pathname.includes('/api/'))return _fetch(input,init);
  const method=(init.method||'GET').toUpperCase();let body={};try{body=init.body?JSON.parse(init.body):{}}catch(e){}
  try{const L=await lib();const r=await rota(u,method,body,L,init);return r instanceof Response?r:J(r)}catch(e){return J({error:e.message||'Erro'},e.status||500)}
};
function cardPara(me,cd){if(me.role!=='cliente')return cd;const {owner,notes,brutos,hist,arq,aprov,...x}=cd;if(cd.stage==='aprovacao'&&(arq?.pronto||[]).length)x.prontos=arq.pronto.length;if(aprov)x.aprov={status:aprov.status};return x}
function notif(S,kind,title,text){S.notif.push({id:'n'+Math.random().toString(36).slice(2,8),at:Date.now(),kind,title,text,cid:'est',view:'board'})}
async function rota(u,method,body,L,init){
  const parts=u.pathname.replace(/^.*\/api\//,'').split('/').filter(Boolean).map(decodeURIComponent),q=u.searchParams;const [a,b,c,d,e]=parts;
  const S=load(),me=USERS[perfil]||USERS.admin;
  const arqLink=async(ctx,cd,fid,modo)=>{let area=null,f=null;for(const k of ['bruto','pronto']){const x=(cd.arq?.[k]||[]).find(y=>y.id===fid);if(x){area=k;f=x}}if(!f)fail(404,'Arquivo não encontrado.');
    if(!(area==='bruto'?ctx.pode.baixarBruto:ctx.pode.baixarPronto))fail(403,'Você não pode baixar este arquivo.');
    if(S.uso+f.tamanho>S.lim*GB)fail(429,`O limite de ${S.lim} GB de arquivos deste mês acabou. O administrador pode aumentar no card da Produção, em "Limite do mês".`);
    S.uso+=f.tamanho;if(modo!=='v')L.hist(cd,'baixou',ctx.quem.nome,f.nome);save(S);
    let url='/api/arq/'+fid+'?m='+modo;if(modo!=='v'&&f.tamanho<=L.PARTE){const bl=PED[fid]?new Blob(Object.values(PED[fid])):await (await _fetch(AMOSTRA)).blob();url=URL.createObjectURL(bl)}
    if(modo==='v'){if(f.amostra)url=AMOSTRA;else if(PED[fid]){const ch=PED[fid];url=URL.createObjectURL(new Blob(Object.keys(ch).sort((x,y)=>x-y).map(k=>ch[k]),{type:'video/mp4'}))}else url=AMOSTRA}
    return {url,nome:f.nome,tamanho:f.tamanho,parte:L.PARTE}};
  const rotas=async(ctx,cdId,rest,vistaFn)=>{const cd=S.cards.find(x=>x.id===cdId);if(!cd)fail(404,'Card não encontrado.');const [x,y,z]=rest;
    if(!x&&method==='GET')return vistaFn(cd);
    if((x==='bruto'||x==='pronto')&&!y&&method==='POST'){if(!(x==='bruto'?ctx.pode.subirBruto:ctx.pode.subirPronto))fail(403,'Você não pode subir arquivo nesta área.');let ini;try{ini=L.cleanInicio(body,x)}catch(er){fail(400,er.message)}
      const fid=fidDe([cd.id,x,ini.nome,ini.tamanho,ini.mod,ctx.quem.key].join('|'));if((cd.arq?.[x]||[]).some(f=>f.id===fid))fail(409,`"${ini.nome}" já está no card.`);
      const ja=S.envios[fid];if(!ja){if(S.uso+ini.tamanho>S.lim*GB)fail(429,`O limite de ${S.lim} GB de arquivos deste mês acabou. O administrador pode aumentar no card da Produção, em "Limite do mês".`);S.uso+=ini.tamanho;S.envios[fid]={fid,card:cd.id,area:x,...ini,quem:ctx.quem.key};save(S)}
      return {id:fid,parte:L.PARTE,partes:ini.partes,recebidas:Object.keys(PED[fid]||{}).map(Number),retomando:!!ja}}
    if(x==='envio'&&y){const m0=S.envios[y];if(!m0||m0.card!==cd.id||m0.quem!==ctx.quem.key)fail(404,'Envio não encontrado. Escolha o arquivo de novo.');
      if(/^\d+$/.test(z||'')&&method==='PUT'){await dorme(250);const bin=atob(body.dados||'');const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);(PED[y]||={})[+z]=arr;return {ok:true}}
      if(z==='fim'&&method==='POST'){if(Object.keys(PED[y]||{}).length!==m0.partes)fail(400,'Falta pedaço do arquivo. Escolha o mesmo arquivo de novo para terminar.');
        cd.arq=cd.arq||{};cd.arq[m0.area]=[...(cd.arq[m0.area]||[]),{id:y,nome:m0.nome,tamanho:m0.tamanho,tipo:m0.tipo,por:ctx.quem.nome,porTipo:ctx.quem.tipo,quem:ctx.quem.key,at:Date.now()}];
        let moveu=false;if(m0.area==='bruto'&&['pauta','roteiro','captacao'].includes(cd.stage)){cd.stage='edicao';moveu=true}
        if(m0.area==='pronto'){if(['pauta','roteiro','captacao','edicao'].includes(cd.stage)){cd.stage='aprovacao';moveu=true}if(cd.stage==='aprovacao')cd.aprov={status:'esperando',at:Date.now()}}
        L.hist(cd,m0.area,ctx.quem.nome,m0.nome+' · '+L.tamTxt(m0.tamanho));delete S.envios[y];
        notif(S,m0.area==='bruto'?'brutos':'pronto',m0.area==='bruto'?'Loja Exemplo Móveis: material bruto chegou':'Loja Exemplo Móveis: vídeo pronto para aprovar',`${ctx.quem.nome} subiu ${m0.nome} em "${cd.title}"${moveu?(m0.area==='bruto'?'. O card foi para Edição':'. O card foi para Aprovação'):''}. (Na prévia nenhum e-mail sai.)`);
        if(ctx.entrega){ctx.entrega.status='entregue'}save(S);return vistaFn(cd)}
      if(!z&&method==='GET')return {id:y,partes:m0.partes,recebidas:Object.keys(PED[y]||{}).map(Number)}}
    if(x==='link'&&y&&method==='GET')return arqLink(ctx,cd,y,q.get('m')||'b');
    fail(404,'Não encontrado.')};
  if(a==='arq'&&b){const fid=b;let f=null;for(const cd of S.cards)for(const k of ['bruto','pronto'])for(const x of cd.arq?.[k]||[])if(x.id===fid)f=x;if(!f)return J({error:'Arquivo não encontrado.'},404);
    const rg=((init.headers&&(init.headers.Range||init.headers.range))||'').match(/bytes=(\d+)-(\d+)/),ini=rg?+rg[1]:0,fim=rg?Math.min(+rg[2],f.tamanho-1):Math.min(f.tamanho-1,L.PARTE-1);
    await dorme(120);let out;
    if(PED[fid]){const n=Math.floor(ini/L.PARTE),base=n*L.PARTE;out=PED[fid][n].subarray(ini-base,fim-base+1)}
    else if(f.amostra&&f.tamanho<L.PARTE){const buf=new Uint8Array(await (await _fetch(AMOSTRA)).arrayBuffer());out=buf.subarray(ini,fim+1)}
    else out=new Uint8Array(fim-ini+1);
    return new Response(out,{status:206,headers:{'content-type':'application/octet-stream','content-range':`bytes ${ini}-${fim}/${f.tamanho}`}})}
  // página do parceiro
  if(a==='parceiro'&&b){const en=S.entregas.find(x=>x.tk===b);if(!en)fail(404,'Este link não vale mais. Fale com a LND no WhatsApp (21) 97013-1471.');
    const pode=['atribuida','entregue','ajuste'].includes(en.status)?L.podeParceiro(en.tipo):L.podeParceiro('');
    const ctx={quem:{key:'p:'+en.pid,nome:(en.pid==='pb'?'Bruno Exemplo':'Carla Exemplo')+' (parceiro)',tipo:'parceiro'},pode,entrega:en};
    if(c!=='arquivos'){if(method==='GET')return {tipo:en.tipo==='edicao'?'Edição':'Captação',titulo:en.titulo,data:en.data||'',hora:en.hora||'',fim:en.fim||'',local:en.local||'',prazo:en.prazo||'',pauta:en.pauta,valor:en.valor,status:en.status,statusNome:'',parceiro:en.nome,materiais:[],nota:'',ajuste:null,checklist:['Logo original','Legenda sem erro','Áudio limpo','Formato certo'],whatsLnd:'(21) 97013-1471'};fail(400,'Na prévia, use os arquivos do card.')}
    if(!d&&method==='GET')return {cards:S.cards.filter(cd=>en.cards.includes(cd.id)).map(cd=>({id:cd.id,titulo:cd.title,...L.vista(cd,pode,{equipe:false,quemKey:ctx.quem.key})})),pode,parte:L.PARTE};
    if(!en.cards.includes(d))fail(404,'Card não encontrado.');
    return rotas(ctx,d,parts.slice(4),cd=>({id:cd.id,titulo:cd.title,...L.vista(cd,pode,{equipe:false,quemKey:ctx.quem.key})}))}
  // link de aprovação do cliente
  if(a==='aprovar-cli'){const vids=()=>S.cards.filter(cd=>L.podeCliente(cd).decidir&&cd.aprov?.status!=='aprovado').map(cd=>({id:cd.id,titulo:cd.title,status:cd.aprov?.status||'esperando',prontos:(cd.arq.pronto||[]).slice(-3).map(f=>({id:f.id,nome:f.nome,tamanho:f.tamanho,tipo:f.tipo,url:f.amostra||!PED[f.id]?AMOSTRA:URL.createObjectURL(new Blob(Object.values(PED[f.id]),{type:'video/mp4'}))}))}));
    if(method==='GET')return {client:'Loja Exemplo Móveis',items:[],videos:vids()};
    const cd=S.cards.find(x=>x.id===body.card);try{L.decidir(cd,body.decision,body.note,(body.name||'Cliente')+' (link)')}catch(er){fail(400,er.message)}save(S);return {ok:true,videos:vids()}}
  if(a==='bootstrap')return {setupNeeded:false};
  if(a==='me')return {user:{...me,has2fa:true,clients:['est'],info:{},site:false},clients:[{id:'est',name:'Loja Exemplo Móveis',status:'ativo',types:[{id:'t1',name:'Reels',slots:['18:00']}],paused:[],info:{aprovacao:'sim',plano:'Exemplo'},zernioProfileId:'x'}],platforms:['instagram','facebook','tiktok','youtube','linkedin','threads','pinterest'],zernio:true,ia:true,imagem:true,email:true,gemini:true};
  if(a==='notif'){if(b==='visto'){S.notifSeen=Date.now();save(S);return {ok:true}}if(me.role==='cliente')return {items:[],unread:0};const it=S.notif.slice().reverse();return {items:it,unread:it.filter(n=>n.at>(S.notifSeen||0)).length,seen:S.notifSeen||0}}
  if(a==='equipe-nomes')return {nomes:[{nome:'Gabi'},{nome:'Léo'}]};
  if(a==='parceiros'&&b==='vinculos')return {card:{'est:k1':[{id:'e2',nome:'Bruno Exemplo',status:'atribuida',statusNome:'Aguardando material',tipo:'Captação'}],'est:k2':[{id:'e1',nome:'Carla Exemplo',status:'atribuida',statusNome:'Aguardando material',tipo:'Edição'}],'est:k3':[{id:'e1',nome:'Carla Exemplo',status:'atribuida',statusNome:'Aguardando material',tipo:'Edição'}]},ev:{}};
  if(a==='clients'&&b==='est'){
    if(c==='ideias')return {ideias:[]};
    if(c==='portal')return {porVir:[],quota:null,events:[],pendentes:[],proximas:[],publicadas:[],relatorio:null,publicadasMes:0};
    if(c==='board'&&!d&&method==='GET'){const out=S.cards.map(cd=>cd.postId?{...cd,post:S.post}:cd);if(!S.postCard)out.push({id:'post-p9',auto:true,stage:'agendado',title:'Vídeo de fim de ano',post:S.post});return {cards:out.map(cd=>cardPara(me,cd)),stages:['pauta','roteiro','captacao','edicao','aprovacao','agendado','publicado']}}
    if(c==='board'&&d==='post-p9'&&e==='card'&&method==='POST'){if(me.role==='cliente')fail(403,'Só a equipe LND pode editar a esteira.');const cd={id:'k9',title:body.title||'Vídeo do mês',stage:'agendado',owner:'',due:'',script:'',notes:'',caption:S.post.caption,postId:'p9',created:Date.now(),updated:Date.now()};S.cards.push(cd);S.postCard='k9';save(S);return {card:cd}}
    if(c==='board'&&d&&e==='arquivos'){const cd=S.cards.find(x=>x.id===d);if(!cd)fail(404,'Card não encontrado.');
      const podeDe=cd=>me.role==='cliente'?L.podeCliente(cd):L.podeEquipe(me.role==='admin');
      const ctx={quem:{key:'u:'+me.id,nome:me.name,tipo:me.role==='cliente'?'cliente':'equipe'},pode:podeDe(cd)};
      const vistaFn=cd=>({...L.vista(cd,podeDe(cd),{equipe:me.role!=='cliente',quemKey:ctx.quem.key}),...(me.role==='admin'?{uso:{usado:S.uso,limite:S.lim*GB,limiteGB:S.lim}}:{}),parte:L.PARTE,maxArq:L.MAX_ARQ,card:cardPara(me,cd)});
      const sub=parts.slice(5);
      if(sub[0]==='decisao'&&method==='POST'){if(!ctx.pode.decidir)fail(403,'Este vídeo não está esperando aprovação.');try{L.decidir(cd,body.decisao,body.nota,me.role==='cliente'?me.name:me.name)}catch(er){fail(400,er.message)}
        notif(S,cd.aprov.status==='ajuste'?'ajuste':'aprovado',cd.aprov.status==='ajuste'?'Loja Exemplo Móveis: ajuste pedido no vídeo':'Loja Exemplo Móveis: vídeo aprovado',cd.aprov.status==='ajuste'?`"${cd.aprov.nota}". O card voltou para Edição.`:'Agora é agendar a publicação pelo Calendário.');save(S);return vistaFn(cd)}
      if(sub[0]==='limite'&&method==='PUT'){if(me.role!=='admin')fail(403,'Só administradores podem fazer isso.');const n=Math.round(+body.limiteGB);if(!(n>=1&&n<=2000))fail(400,'Escolha um limite de 1 a 2000 GB por mês.');S.lim=n;save(S);return vistaFn(cd)}
      if(sub[0]&&/^f/.test(sub[0])&&!sub[1]&&method==='DELETE'){if(!ctx.pode.apagar)fail(403,'Só administradores apagam arquivos.');let nome='';for(const k of ['bruto','pronto']){const f=(cd.arq?.[k]||[]).find(y=>y.id===sub[0]);if(f){nome=f.nome;cd.arq[k]=cd.arq[k].filter(y=>y.id!==sub[0])}}L.hist(cd,'apagou',me.name,nome);save(S);return vistaFn(cd)}
      const r=await rotas(ctx,d,sub,vistaFn);save(S);return r}
    if(c==='board'&&d&&!e&&method==='PUT'){if(me.role==='cliente')fail(403,'Só a equipe LND pode editar a esteira.');const cd=S.cards.find(x=>x.id===d);for(const k of ['title','stage','owner','due','notes','script','caption'])if(body[k]!==undefined)cd[k]=body[k];cd.updated=Date.now();save(S);return {card:cd}}
    if(c==='board'&&d&&!e&&method==='DELETE'){S.cards=S.cards.filter(x=>x.id!==d);save(S);return {ok:true}}
  }
  return {};
}
})();
