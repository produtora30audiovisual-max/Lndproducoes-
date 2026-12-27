/* PRÉVIA da rede de parceiros: respostas geradas pelo sistema de verdade, com DADOS DE EXEMPLO (nomes inventados).
   O envio de arquivo na página do parceiro é simulado no navegador: o arquivo não sai do aparelho. Nada é salvo e nenhum e-mail sai. */
(function(){const R=window.PREVIA||{},of=window.fetch,PARTE=3500000,MAX=5*1024**3,q=new URLSearchParams(location.search);
const ok=j=>new Response(JSON.stringify(j),{status:200,headers:{'content-type':'application/json'}}),erro=(s,m)=>new Response(JSON.stringify({error:m}),{status:s,headers:{'content-type':'application/json'}});
const tam=n=>n>=1073741824?(n/1073741824).toLocaleString('pt-BR',{maximumFractionDigits:1})+' GB':n>=1048576?Math.round(n/1048576)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const EXT=/\.(mp4|mov|m4v|mts|m2ts|mxf|avi|mkv|braw|r3d|crm|insv|360|lrf|jpe?g|png|heic|heif|webp|tiff?|dng|cr2|cr3|nef|arw|raf|orf|rw2|wav|mp3|m4a|aac|aiff?|flac)$/i,PRONTO=/\.(mp4|mov|m4v|jpe?g|png)$/i;
const envios={};let quedas=q.get('queda')==='1'?3:0;
window.fetch=async function(u,o={}){const url=new URL(typeof u==='string'?u:u.url,location.href);const i=url.pathname.indexOf('/api/');if(i<0)return of.apply(this,arguments);
  const path=url.pathname.slice(i+5),m=(o.method||'GET').toUpperCase();let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  // envio simulado na página do parceiro (mesmas regras de tamanho e tipo do sistema)
  const a=path.match(/^parceiro\/([^/]+)\/arquivos\/([^/]+)\/(bruto|pronto)$/),pt=path.match(/^parceiro\/([^/]+)\/arquivos\/([^/]+)\/envio\/([^/]+)\/(\d+|fim)$/);
  if(a&&m==='POST'){const nome=String(body.nome||''),t=Number(body.tamanho)||0;
    if(t>MAX)return erro(400,`"${nome}" tem ${tam(t)}. O limite é 5 GB por arquivo. Exporte menor ou divida o arquivo.`);
    if(!EXT.test(nome))return erro(400,`"${nome}" não é vídeo, foto nem áudio que o sistema aceite.`);
    if(a[3]==='pronto'&&!PRONTO.test(nome))return erro(400,'Vídeo pronto aceita MP4, MOV ou M4V (e foto JPG ou PNG).');
    const id='f'+Math.random().toString(36).slice(2).padEnd(22,'x').slice(0,22);envios[id]={tk:a[1],card:a[2],area:a[3],nome,tamanho:t};
    return ok({id,parte:PARTE,partes:Math.ceil(t/PARTE),recebidas:[],retomando:false})}
  if(pt&&m==='PUT'){if(quedas>0&&Number(pt[4])===2){quedas--;await new Promise(r=>setTimeout(r,400));throw new TypeError('Failed to fetch')}await new Promise(r=>setTimeout(r,90));return ok({ok:true})}
  if(pt&&m==='POST'&&pt[4]==='fim'){const e=envios[pt[3]];const L=R['GET parceiro/'+e.tk+'/arquivos'],cd=L.cards.find(c=>c.id===e.card),f={id:pt[3],nome:e.nome,tamanho:e.tamanho,tipo:'video',at:Date.now(),baixar:false};
    (cd[e.area]=cd[e.area]||[]).push(f);const d=R['GET parceiro/'+e.tk];if(d){d.materiais.push({url:'',nome:(e.area==='bruto'?'Material bruto: ':'Vídeo pronto: ')+e.nome+' ('+tam(e.tamanho)+')',at:Date.now(),versao:d.versao||1});d.status='entregue';d.statusNome='Material entregue, aguardando aprovação'}
    return ok({id:cd.id,titulo:cd.titulo,...cd})}
  if(/^parceiros\/entregas\/[^/]+\/arquivo$/.test(path))return ok({url:new URL(window.PREVIA_AMOSTRA||'../lnd-intro-9x16.mp4',location.href).href,nome:'amostra-da-previa.mp4',tamanho:1760236,parte:3500000});
  const k=m+' '+path,kq=k+url.search,kb=k+'|'+(body.ped||'')+'|'+(body.pid||'');
  let j=R[kq]??R[kb]??R[k];
  if(j===undefined&&m!=='GET')j={ok:true,previa:'Na prévia nada é salvo.'};
  if(j===undefined)j={};
  return ok(j)};
})();
