/* PRÉVIA do orçamento automático: o servidor é simulado no navegador, com DADOS e NÚMEROS DE EXEMPLO.
   As regras são as do sistema (mesmo arquivo de regras, copiado). Nada vai ao ar, nenhum e-mail sai, nada é cobrado.
   Números de exemplo: margem 30%, alerta R$ 5.000, 3 pedidos por dia, teto de desconto 5%.
   Custos de exemplo: drone R$ 300, vídeo de produto R$ 1.200 (para testar o piso), LND Presença R$ 3.000.
   Transporte de exemplo: 20 km e 30 min de ida e de volta, McOferta R$ 35, 1 pessoa. */
(function(){
const OAL=new URL('./previa-oa-lib.mjs',location.href).href,B=window.OA_BASE,KEY='lnd-previa-orc-v2',H=3600e3;
const ver=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const save=S=>localStorage.setItem(KEY,JSON.stringify(S));
function seed(){return {cfg:{ligado:true,margem:30,teto:5,alerta:5000,limiteDia:3,itens:{'svc:drone':{custo:300},'svc:produto':{custo:1200},'svc:depoimento':{custo:400},'pk:presenca':{custo:3000},'pk:foto-essencial':{custo:700}}},regs:[],mails:[],kt:{}}}
let S=ver()||seed();save(S);
window.oaPreviaZerar=()=>{localStorage.removeItem(KEY);location.reload()};
window.oaPreviaEmail=()=>{const m=(ver()||S).mails.at(-1),bg=document.createElement('div'),e=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));bg.style='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;display:grid;place-items:center;padding:14px';
  bg.innerHTML=`<div style="background:#fff;color:#111;max-width:620px;width:100%;max-height:85vh;overflow:auto;border-radius:14px;padding:16px;font:15px/1.5 system-ui;display:grid;gap:10px">${m?`<b>E-mail simulado para ${e(m.para)}</b><small>${e(m.assunto)}</small><pre style="white-space:pre-wrap;font:14px/1.5 system-ui;margin:0">${e(m.texto)}</pre><a href="../previa-orcamento.html#t=${e(m.t)}" style="display:block;background:#e10600;color:#fff;text-align:center;padding:12px;border-radius:10px;font-weight:800;text-decoration:none">Abrir a proposta (o link do e-mail)</a>`:'Nenhum e-mail simulado ainda.'}<button style="min-height:44px">Fechar</button></div>`;
  bg.querySelector('button').onclick=()=>bg.remove();document.body.appendChild(bg)};
const tk=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b%64]).join('').slice(0,43);
const hoje=()=>new Date(Date.now()-3*H).toISOString().slice(0,10);
class E extends Error{constructor(s,m){super(m);this.s=s}}const fail=(s,m)=>{throw new E(s,m)};
const brl=n=>'R$ '+Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const LOG={origem:'Rio de Janeiro',bigMac:35,tarifa:{base:3,km:1.6,min:.3,minimo:8,mult:1},pessoasPorCarro:4,refeicoes:1};
async function rota(path,m,body,OA){
  S=ver()||seed();const P=path.split('/'),[a,b,c]=P,cfg=OA.cleanConfig({},S.cfg),L=OA.catalogo(B.pedCfg,B.pacotes),agora=Date.now();
  const pend=()=>OA.pendenciasGerais(cfg,{emailOn:true,mpOn:true,contratoOk:true});
  const logi=(it,local)=>OA.logistica({ida:{km:20,min:30},volta:{km:20,min:30}},LOG,{pessoas:cfg.itens[it.id]?.pessoas||1});
  if(a==='orcamento'){
    if(b==='catalogo')return {itens:OA.catalogoPublico(L),validadeDias:7,arrependimentoDias:7,whatsapp:OA.WHATS,ligado:cfg.ligado,horas:OA.HORAS,videos:OA.VIDEOS};
    if(b==='solicitar'){let s;try{s=OA.cleanSolicitacao(body)}catch(e){fail(400,e.message)}
      const it=L.find(x=>x.id===s.item);if(!it)fail(400,'Escolha o serviço ou o plano.');let calc=null;
      if(!it.handoff){if(OA.precisaLogistica(it)&&s.local.length<8)fail(400,'Informe o endereço completo da gravação: o transporte entra no valor.');try{calc=OA.calcular(it,s,cfg)}catch(e){fail(400,e.message)}}
      const r={id:'ORC-PREVIA-'+Math.random().toString(36).slice(2,7).toUpperCase(),criado:agora,dia:hoje(),origem:'site',cliente:s.cliente,data:s.data,local:s.local,obs:s.obs,itemPedido:{id:it.id,nome:it.nome},historico:[]};
      const put=c=>c&&Object.assign(r,{item:c.item,servico:c.servico,...(c.logistica?{logistica:c.logistica}:{}),subtotal:c.subtotal,descontoPct:c.descontoPct,desconto:c.desconto,total:c.total,piso:c.piso,pagamento:c.pagamento});put(calc);
      const sus=OA.suspeito(body,agora),rep=OA.repetido(S.regs,s.cliente,it.id,agora);
      if(sus){r.status='bloqueada';r.motivo='Pedido suspeito ('+sus+').'}
      else if(cfg.limiteDia!=null&&OA.contaDoDia(S.regs,s.cliente,hoje())>=cfg.limiteDia){r.status='bloqueada';r.motivo=`Passou do limite de ${cfg.limiteDia} pedidos no dia para o mesmo e-mail ou WhatsApp.`}
      else if(rep){r.status='bloqueada';r.motivo=`Pedido repetido: a proposta ${rep.id} do mesmo serviço ainda vale.`}
      else if(it.handoff){r.status='equipe';r.motivo=OA.travaDoItem(it,cfg)+'.'}
      else{const pe=pend(),ti=OA.travaDoItem(it,cfg);if(pe.length||ti){r.status='travada';r.motivo=[ti?`Este serviço: ${ti}.`:'',...pe].filter(Boolean).join(' ')}
        else{if(OA.precisaLogistica(it)){calc=OA.calcular(it,s,cfg,0,logi(it,s.local));put(calc)}
          if(calc.total<calc.piso){r.status='bloqueada';r.motivo=`Abaixo do piso: ${brl(calc.total)} é menor que o custo interno mais a margem mínima, com transporte e alimentação (${brl(calc.piso)}).`}else r.status='enviada'}}
      if(r.status==='enviada'){const t=tk();r.tk=t;r.validoAte=agora+7*864e5;r.alerta=r.total>cfg.alerta;const em=OA.emailProposta(r,'https://producoeslnd.com.br/orcamento/#t='+t);S.mails.push({para:r.cliente.email,assunto:em.subject,texto:em.text,t})}
      S.regs.push(r);save(S);
      const wa=t=>`https://wa.me/${OA.WHATS_NUM}?text=${encodeURIComponent(t)}`;
      if(r.status==='enviada'){setTimeout(()=>{const n=document.getElementById('oaPvMail');if(n)n.hidden=false},50);return {ok:true,status:'enviada',id:r.id,email:r.cliente.email,validoAte:r.validoAte,whatsapp:wa(`Olá! Pedi pelo site o orçamento ${r.id} da LND (${r.item.base||it.nome}). Quero falar sobre ele.`)}}
      return {ok:true,status:'equipe',id:r.id,msg:OA.FRASE_EQUIPE,whatsapp:wa(`Olá! Pedi pelo site um orçamento de ${it.nome} (pedido ${r.id}).`)}}
    const r=S.regs.find(x=>x.tk&&x.tk===body.t);if(!r)fail(404,'Esta proposta não vale mais. Se recebeu uma proposta nova, use o link do e-mail mais recente.');
    if(r.kt&&S.kt[r.kt]?.assinado&&!r.ktAssinado){r.ktAssinado=true;if(r.status==='enviada')r.status='aceita';save(S)}
    const st=OA.statusAtual(r,agora);
    if(b==='ver')return {proposta:OA.paraCliente(r,agora),whatsapp:`https://wa.me/${OA.WHATS_NUM}?text=${encodeURIComponent(`Olá! Quero falar sobre a proposta ${r.id} da LND.`)}`};
    if(b==='aceitar'){if(st==='vencida')fail(410,'Esta proposta venceu. Peça de novo pelo site para receber o valor atualizado.');
      if(!r.kt){const dg=String(body.doc||'').replace(/\D/g,'');if(String(body.razao||'').trim().length<3)fail(400,'Informe a razão social da empresa (ou o seu nome completo, se for pessoa física).');if(!(dg.length===14||dg.length===11))fail(400,'Confira o CNPJ da empresa (ou o CPF, se for pessoa física): o número não é válido.');if(String(body.endereco||'').trim().length<8)fail(400,'Informe o endereço completo da empresa.');r.kt='kt'+Math.random().toString(36).slice(2,8);S.kt[r.kt]={assinado:false,pj:dg.length===14}}
      const t2=tk();S.kt[r.kt].t=t2;save(S);return {contrato:t2}}
    if(b==='pagar'){if(st!=='aceita'||!r.ktAssinado)fail(400,'Antes de pagar, assine o contrato.');return {url:'./previa-mp.html#'+encodeURIComponent(r.id)}}
  }
  if(a==='contrato'){const id=Object.keys(S.kt).find(k=>S.kt[k].t===body.t);if(!id)fail(404,'Este link não vale mais.');const K=B.contrato;
    if(b==='ver')return {...K,status:S.kt[id].assinado?'assinado':'enviado',podeAssinar:!S.kt[id].assinado,pj:S.kt[id].pj};
    if(b==='assinar'){if(String(body.nome||'').trim().split(/\s+/).length<2)fail(400,'Escreva o seu nome completo.');if(String(body.doc||'').replace(/\D/g,'').length!==11)fail(400,'Confira o seu CPF: o número não é válido.');S.kt[id].assinado=true;save(S);return {ok:true,registros:[],copia:null}}
    if(b==='pdf')fail(400,'Na prévia o PDF não é gerado.');}
  if(a==='orc-auto'){
    const pub=r=>{const {tk:_,...x}=r,st=OA.statusAtual(r,agora);const w=OA.whatsOk(r.cliente.whatsapp);return {...x,status:st,statusNome:OA.STATUS[st]||st,temLink:!!r.tk,waCliente:w?`https://wa.me/${w}?text=${encodeURIComponent('Olá! Aqui é da LND, sobre o orçamento '+r.id+'.')}`:''}};
    if(!b&&m==='GET')return {cfg,itens:L.map(x=>({id:x.id,nome:x.nome,grupo:x.grupo,kind:x.kind,cat:x.cat,tipo:x.tipo||null,preco:x.preco??null,opcoes:x.opcoes||null,aPartir:!!x.aPartir,faixa:x.faixa||'',handoff:x.handoff||'',qtd:!!x.qtd,edicao:x.edicao||null,edSempre:!!x.edSempre,custo:cfg.itens[x.id]?.custo??null,pessoas:cfg.itens[x.id]?.pessoas??null,aPartirAuto:!!cfg.itens[x.id]?.aPartirAuto,logistica:OA.precisaLogistica(x),trava:OA.travaDoItem(x,cfg)})),pendencias:pend(),registros:S.regs.slice().reverse().map(pub),status:OA.STATUS,tetoMax:OA.TETO_MAX,validadeDias:7};
    if(b==='config'){let n;try{n=OA.cleanConfig(body,S.cfg)}catch(e){fail(400,e.message)}S.cfg=n;save(S);return {cfg:n}}
    if(b==='simular'){const it=L.find(x=>x.id===body.item);if(!it)fail(400,'Escolha o serviço.');if(it.handoff)return {resultado:'equipe',texto:'Vai para a equipe: '+OA.travaDoItem(it,cfg)+'.'};
      let calc;try{calc=OA.calcular(it,body,cfg)}catch(e){fail(400,e.message)}const pe=pend(),ti=OA.travaDoItem(it,cfg);let lg=null;
      if(OA.precisaLogistica(it)){if(String(body.local||'').trim().length<8)fail(400,'Informe o endereço da gravação para simular com o transporte e a alimentação.');lg=logi(it);calc=OA.calcular(it,body,cfg,0,lg)}
      if(body.desconto){try{const p=OA.checaDesconto(body.desconto,cfg);calc=OA.calcular(it,body,cfg,p,lg)}catch(e){return {resultado:'bloqueada',calc,texto:e.message}}}
      if(pe.length||ti)return {resultado:'travada',calc,texto:'Travada: '+[ti?`este serviço, ${ti}.`:'',...pe].filter(Boolean).join(' ')};
      if(calc.total<calc.piso)return {resultado:'bloqueada',calc,texto:`Bloqueada: ${brl(calc.total)} fica abaixo do piso de ${brl(calc.piso)} (custo interno mais margem mínima). Não sai proposta; vai para a equipe.`};
      return {resultado:'enviada',calc,texto:`Sairia sozinha: ${brl(calc.total)}${calc.pagamento.forma==='sinal'?`, entrada de ${brl(calc.pagamento.agora)} e ${brl(calc.pagamento.depois)} na entrega`:''}${calc.total>cfg.alerta?`. Acima de ${brl(cfg.alerta)}: você recebe o alerta na hora`:''}.`}}
    const r=S.regs.find(x=>x.id===b);if(!r)fail(404,'Orçamento não encontrado.');
    if(c==='cancelar'){r.status='cancelada';r.tk=null;save(S);return {ok:true}}
    if(r.kt)fail(400,'Depois que o cliente aceitou o contrato, a proposta não muda mais.');
    const it=L.find(x=>x.id===r.item?.id);let pct=r.descontoPct||0;if(c==='desconto'){try{pct=OA.checaDesconto(body.pct,cfg)}catch(e){fail(400,e.message)}}
    const calc=OA.calcular(it,{modo:r.item.modo,horas:r.item.horas??r.item.qtd,videos:r.item.videos||1,data:r.data,...(typeof r.item.edicao==='boolean'?{edicao:r.item.edicao}:{})},cfg,pct,r.logistica||null);if(calc.total<calc.piso)fail(400,`Com esse desconto o valor (${brl(calc.total)}) fica abaixo do piso de ${brl(calc.piso)}. O sistema não gera.`);
    Object.assign(r,{item:calc.item,servico:calc.servico,subtotal:calc.subtotal,descontoPct:calc.descontoPct,desconto:calc.desconto,total:calc.total,piso:calc.piso,pagamento:calc.pagamento,status:'enviada',validoAte:agora+7*864e5,tk:tk()});
    if(c==='desconto')r.autorizacao={por:'Léo (exemplo)',at:agora,pct};const em=OA.emailProposta(r,'https://producoeslnd.com.br/orcamento/#t='+r.tk);S.mails.push({para:r.cliente.email,assunto:em.subject,texto:em.text,t:r.tk});save(S);return {ok:true,para:r.cliente.email,total:calc.total}}
  fail(404,'Na prévia, esta parte não está simulada.');
}
window.oaPreviaPagar=id=>{S=ver();const r=S.regs.find(x=>x.id===id);if(!r)return;r.status=r.pagamento.forma==='sinal'?'entrada':'paga';r.pagamentos=[{valor:r.pagamento.agora,forma:'Pix (simulado)'}];save(S)};
const prev=window.fetch.bind(window);
window.fetch=async(url,o={})=>{const s=String(url);if(!/^\/api\/(orcamento|orc-auto|contrato)\b/.test(s))return prev(url,o);
  const OA=await import(OAL);const path=s.replace(/^\/api\//,'').split('?')[0];let body={};try{body=o.body?JSON.parse(o.body):{}}catch(e){}
  await new Promise(r=>setTimeout(r,250));
  try{const j=await rota(path,(o.method||'GET').toUpperCase(),body,OA);return new Response(JSON.stringify(j),{status:200,headers:{'content-type':'application/json'}})}
  catch(e){if(!(e instanceof E))console.error(e);return new Response(JSON.stringify({error:e.message}),{status:e.s||500,headers:{'content-type':'application/json'}})}};
})();
