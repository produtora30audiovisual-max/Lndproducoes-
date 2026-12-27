/* Arquivos do card da Produção (sistema, página do parceiro e link de aprovação).
   Sobe em pedaços com barra de progresso: se a conexão cair, espera voltar e continua;
   se a página fechar, escolha o mesmo arquivo de novo que ele continua de onde parou.
   Baixa em pedaços também (no computador grava direto no disco, sem encher a memória). */
(function(){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tam=n=>n>=1073741824?(n/1073741824).toLocaleString('pt-BR',{maximumFractionDigits:1})+' GB':n>=1048576?Math.round(n/1048576)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const dorme=ms=>new Promise(r=>setTimeout(r,ms));
const online=()=>navigator.onLine!==false?Promise.resolve():new Promise(r=>window.addEventListener('online',()=>r(),{once:true}));
class Erro extends Error{constructor(m,st){super(m);this.st=st}}
async function chama(url,o={}){
  const r=await fetch(url,{method:o.method||'GET',credentials:'same-origin',headers:o.body?{'content-type':'application/json'}:{},body:o.body?JSON.stringify(o.body):undefined});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Erro(j.error||'Não deu certo ('+r.status+').',r.status);
  return j;
}
// erro que não adianta repetir (permissão, arquivo recusado, limite do mês)
const definitivo=e=>e instanceof Erro&&e.st>=400&&e.st<500&&e.st!==408&&e.st!==429||e instanceof Erro&&e.st===429&&/limite/i.test(e.message);
async function teima(fn,info){
  let t=0;
  for(;;){
    try{return await fn()}catch(e){
      if(definitivo(e)||t>=8)throw e;
      t++;info&&info(navigator.onLine===false?'Sem internet. Continua sozinho quando voltar.':'Conexão instável. Tentando de novo…');
      await online();await dorme(Math.min(30000,1000*2**t));
    }
  }
}
const b64=blob=>new Promise((ok,er)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]||'');f.onerror=()=>er(new Error('Não consegui ler o arquivo.'));f.readAsDataURL(blob)});

/* painel fixo com os envios e downloads em andamento (fica mesmo fechando o card) */
let painel=null,ativos=0;
function caixa(){
  if(painel&&document.body.contains(painel))return painel;
  painel=document.createElement('div');painel.id='lndArqFila';painel.setAttribute('role','status');painel.setAttribute('aria-live','polite');
  painel.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:460px;margin:0 auto;display:grid;gap:8px;pointer-events:none';
  document.body.appendChild(painel);return painel;
}
function item(nome,verbo){
  const el=document.createElement('div');
  el.style.cssText='pointer-events:auto;background:#111;color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.3);font:14px/1.35 system-ui,sans-serif;display:grid;gap:6px';
  el.innerHTML=`<div style="display:flex;gap:8px;align-items:center"><b style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(verbo)} ${esc(nome)}</b><span data-p>0%</span><button type="button" data-x style="background:none;border:0;color:#bbb;font:inherit;cursor:pointer;min-height:32px;padding:0 4px">Parar</button></div><div style="height:6px;background:#333;border-radius:4px;overflow:hidden"><i data-b style="display:block;height:100%;width:0;background:#e10600;transition:width .3s ease"></i></div><span data-t style="color:#bbb;font-size:13px"></span>`;
  caixa().appendChild(el);ativos++;
  let parou=false;el.querySelector('[data-x]').onclick=()=>{parou=true;el.querySelector('[data-t]').textContent='Parando…'};
  const fim=(txt,ok)=>{ativos=Math.max(0,ativos-1);el.querySelector('[data-x]').remove();el.querySelector('[data-t]').textContent=txt;el.querySelector('[data-b]').style.background=ok?'#178a4a':'#a15c00';setTimeout(()=>{el.style.transition='opacity .4s ease';el.style.opacity='0';setTimeout(()=>el.remove(),450)},ok?3500:9000)};
  return{prog:(f,txt)=>{const p=Math.floor(f*100);el.querySelector('[data-p]').textContent=p+'%';el.querySelector('[data-b]').style.width=p+'%';if(txt!==undefined)el.querySelector('[data-t]').textContent=txt},info:t=>{el.querySelector('[data-t]').textContent=t},fim,parou:()=>parou};
}
window.addEventListener('beforeunload',e=>{if(ativos>0){e.preventDefault();e.returnValue=''}});

/* subir 1 arquivo: base = "/api/.../arquivos", area = "bruto" | "pronto". Devolve a vista nova do card (ou null se parou). */
async function subir(base,area,file){
  const it=item(file.name,'Enviando');
  try{
    const ini=await chama(`${base}/${area}`,{method:'POST',body:{nome:file.name,tamanho:file.size,mod:file.lastModified||0}});
    const P=ini.parte,N=ini.partes,tem=new Set(ini.recebidas||[]),fila=[];for(let n=0;n<N;n++)if(!tem.has(n))fila.push(n);
    let feitos=tem.size;it.prog(feitos/N,ini.retomando&&feitos?'Continuando de onde parou…':tam(file.size));
    const trab=async()=>{for(;;){if(it.parou())return;const n=fila.shift();if(n===undefined)return;
      const dados=await b64(file.slice(n*P,Math.min(file.size,(n+1)*P)));
      await teima(()=>chama(`${base}/envio/${ini.id}/${n}`,{method:'PUT',body:{dados}}),it.info);
      feitos++;it.prog(feitos/N,`${tam(Math.min(file.size,feitos*P))} de ${tam(file.size)}`)}};
    await Promise.all([trab(),trab()]);
    if(it.parou()){it.fim('Envio parado. Escolha o mesmo arquivo para continuar de onde parou.',false);return null}
    const v=await teima(()=>chama(`${base}/envio/${ini.id}/fim`,{method:'POST',body:{}}),it.info);
    it.prog(1);it.fim('Pronto: arquivo no card.',true);return v;
  }catch(e){it.fim(e.message+(definitivo(e)?'':' Escolha o mesmo arquivo para continuar de onde parou.'),false);throw e}
}
/* baixar: pede o link (função que devolve {url,nome,tamanho,parte}) e junta os pedaços */
async function baixar(pedeLink,nome,tamanho){
  let w=null;
  if(window.showSaveFilePicker&&tamanho>500e6){try{const h=await window.showSaveFilePicker({suggestedName:nome});w=await h.createWritable()}catch(e){if(e&&e.name==='AbortError')return false;w=null}}
  const it=item(nome,'Baixando');
  try{
    const L=await pedeLink();
    if(!w&&L.tamanho<=L.parte){const a=document.createElement('a');a.href=L.url;a.download=L.nome;document.body.appendChild(a);a.click();a.remove();it.prog(1);it.fim('Download começou.',true);return true}
    const partes=[];let ok=0;
    for(let ini=0;ini<L.tamanho;ini+=L.parte){
      if(it.parou()){if(w)await w.abort().catch(()=>{});it.fim('Download parado.',false);return false}
      const fim=Math.min(L.tamanho,ini+L.parte)-1;
      const buf=await teima(async()=>{const r=await fetch(L.url,{headers:{Range:`bytes=${ini}-${fim}`}});if(!(r.status===206||r.status===200))throw new Erro(r.status===403?'O link venceu. Toque em Baixar de novo.':'Não deu certo ('+r.status+').',r.status);const b=await r.arrayBuffer();if(b.byteLength!==fim-ini+1)throw new Error('Pedaço incompleto');return b},it.info);
      if(w)await w.write(buf);else partes.push(buf);
      ok+=buf.byteLength;it.prog(ok/L.tamanho,`${tam(ok)} de ${tam(L.tamanho)}`);
    }
    if(w)await w.close();else{const u=URL.createObjectURL(new Blob(partes)),a=document.createElement('a');a.href=u;a.download=L.nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
    it.fim('Baixado.',true);return true;
  }catch(e){if(w)await w.abort().catch(()=>{});it.fim(e.message,false);throw e}
}
// escolher arquivos e subir um de cada vez (devolve a última vista)
function escolher(accept,multiplo){return new Promise(ok=>{const i=document.createElement('input');i.type='file';if(accept)i.accept=accept;i.multiple=!!multiplo;i.style.display='none';document.body.appendChild(i);i.onchange=()=>{ok([...i.files]);i.remove()};i.click()})}
const ACEITA={bruto:'video/*,image/*,audio/*,.mov,.mts,.m2ts,.mxf,.braw,.r3d,.crm,.insv,.dng,.cr2,.cr3,.nef,.arw,.raf,.orf,.rw2,.heic,.wav',pronto:'video/mp4,video/quicktime,.mp4,.mov,.m4v,image/jpeg,image/png'};
async function subirVarios(base,area,depois,opt){
  const fs=await escolher(ACEITA[area],true);return subirLista(base,area,fs,depois,opt);
}
/* subir uma lista (escolhida ou arrastada). opt.max: tamanho máximo por arquivo; opt.grande(file): o que fazer quando passa */
async function subirLista(base,area,fs,depois,opt={}){let v=null;
  for(const f of fs){if(opt.max&&f.size>opt.max){opt.grande&&opt.grande(f);continue}
    try{const r=await subir(base,area,f);if(r){v=r;depois&&depois(r)}}catch(e){}}
  return v;
}
/* área de arrastar e soltar: chama aoSoltar(arquivos) */
function soltar(el,aoSoltar){
  const liga=on=>el.classList.toggle('arrasta',on);
  el.addEventListener('dragover',e=>{e.preventDefault();liga(true)});
  el.addEventListener('dragleave',()=>liga(false));
  el.addEventListener('drop',e=>{e.preventDefault();liga(false);const fs=[...(e.dataTransfer&&e.dataTransfer.files||[])];if(fs.length)aoSoltar(fs)});
}
window.LNDArq={subir,subirVarios,subirLista,soltar,baixar,tam,esc};
})();
