/* Card do parceiro e media kit da Rede LND (identidade REC 3.0). Usado na vitrine pública, no painel do parceiro e no sistema.
   Só mostra o que o servidor manda (lista fechada): foto, nome, função, região, avaliação real e entregas aprovadas.
   Animações suaves (sem tremor) e respeitam "reduzir movimento". */
(function(){
  if(window.LNDRede)return;
  var D=document,me=D.currentScript&&D.currentScript.src||location.href;
  var LOGO=new URL('../home/imagem-47ec16c45a.png',me).href;
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var img=function(u){return typeof u==='string'&&u.indexOf('data:image/')===0?u:''};
  var est=function(n){return Number(n).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})};
  var CSS=`
.lr-c{--r:#FB0101;position:relative;display:flex;flex-direction:column;background:#000;color:#fff;border-radius:20px;overflow:hidden;border:1px solid #1f1f1f;text-align:left;font:inherit;cursor:pointer;padding:0;width:100%;transition:transform .35s ease,border-color .35s ease,box-shadow .35s ease}
.lr-c:hover,.lr-c:focus-visible{transform:translateY(-3px);border-color:#3a3a3a;box-shadow:0 14px 34px rgba(0,0,0,.35);outline:none}
.lr-c:focus-visible{box-shadow:0 0 0 3px var(--r)}
.lr-ft{position:relative;aspect-ratio:4/5;background:#111 center/cover no-repeat;display:grid;place-items:center;font:800 64px/1 system-ui,sans-serif;color:#333}
.lr-ft:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.85),rgba(0,0,0,0) 45%)}
.lr-vf{position:absolute;inset:12px;pointer-events:none;z-index:2}
.lr-vf i{position:absolute;width:22px;height:22px;border-color:#fff;border-style:solid;border-width:0;opacity:.9}
.lr-vf i:nth-child(1){top:0;left:0;border-top-width:2px;border-left-width:2px}.lr-vf i:nth-child(2){top:0;right:0;border-top-width:2px;border-right-width:2px}
.lr-vf i:nth-child(3){bottom:0;left:0;border-bottom-width:2px;border-left-width:2px}.lr-vf i:nth-child(4){bottom:0;right:0;border-bottom-width:2px;border-right-width:2px}
.lr-rec{position:absolute;top:22px;left:24px;z-index:3;display:flex;align-items:center;gap:7px;font:600 11px/1 ui-monospace,'IBM Plex Mono',monospace;letter-spacing:.14em;color:#fff}
.lr-rec b{width:9px;height:9px;border-radius:50%;background:var(--r,#FB0101);animation:lrP 1.8s ease-in-out infinite}
@keyframes lrP{0%,100%{opacity:1}50%{opacity:.35}}
.lr-lg{position:absolute;top:24px;right:26px;z-index:3;width:34px;height:34px;border-radius:50%}
.lr-nm{position:absolute;left:24px;right:24px;bottom:20px;z-index:3}
.lr-nm .lr-h3{display:block;margin:0;font-size:20px;line-height:1.15;font-weight:800;color:#fff}
.lr-fn{display:block;margin:4px 0 0;font:600 11px/1.4 ui-monospace,'IBM Plex Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--r,#FB0101)}
.lr-in{padding:14px 18px 18px;display:grid;gap:8px}
.lr-rg{display:block;margin:0;color:#bdbdbd;font-size:13px;line-height:1.4}
.lr-row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.lr-av{font-weight:800;font-size:15px;color:#fff}.lr-av span{color:var(--r,#FB0101)}
.lr-av small{font-weight:600;color:#9c9c9c;font-size:12px}
.lr-novo{display:inline-block;font:700 11px/1 ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;border:1px solid var(--r,#FB0101);color:#fff;border-radius:999px;padding:6px 10px}
.lr-en{color:#bdbdbd;font-size:13px}.lr-en b{color:#fff}
.lr-grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.lr-c.lr-mini{flex-direction:row;cursor:default;border-radius:16px}.lr-c.lr-mini:hover{transform:none;box-shadow:none}
.lr-mini .lr-ft{aspect-ratio:auto;width:92px;flex:none;font-size:32px}.lr-mini .lr-ft:after{display:none}
/* media kit */
.lr-k{position:fixed;inset:0;z-index:10000;background:rgba(8,8,8,.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;animation:lrF .3s ease both}
@keyframes lrF{from{opacity:0}to{opacity:1}}
.lr-kb{width:min(520px,100%);max-height:100%;display:flex;flex-direction:column;gap:12px}
.lr-hd{display:flex;align-items:center;gap:12px;background:#f4f4f2;color:#111;border-radius:999px;padding:8px 8px 8px 8px}
.lr-hd .lr-av0{width:44px;height:44px;border-radius:50%;flex:none;background:#222 center/cover no-repeat;display:grid;place-items:center;color:#fff;font-weight:800}
.lr-hd .lr-ht{flex:1;min-width:0;line-height:1.2}.lr-hd .lr-ht b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lr-hd .lr-ht span{font-size:12px;color:#555;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.lr-ct{font:700 12px/1 ui-monospace,monospace;background:#fff;border:1px solid #ddd;border-radius:999px;padding:8px 10px;flex:none}
.lr-x,.lr-ar{width:44px;height:44px;border-radius:50%;border:1px solid #d6d6d2;background:#fff;color:#111;font:700 22px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center;flex:none;padding:0;min-height:0;transition:background-color .2s ease,opacity .2s ease}
.lr-x:hover,.lr-ar:hover{background:#ececea}.lr-ar:disabled{opacity:.35;cursor:default}
.lr-x:focus-visible,.lr-ar:focus-visible{outline:3px solid #FB0101;outline-offset:2px}
.lr-sl{--r:#FB0101;position:relative;aspect-ratio:4/5;max-height:calc(100vh - 170px);max-height:calc(100dvh - 170px);margin:0 auto;width:100%;background:#000;color:#fff;border-radius:22px;overflow:hidden;border:1px solid #262626;touch-action:pan-y}
.lr-sc{position:absolute;inset:0;padding:64px 30px 34px;display:flex;flex-direction:column;justify-content:center;gap:14px;animation:lrS .32s ease both}
@keyframes lrS{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}
.lr-sc.lr-vol{animation-name:lrS2}@keyframes lrS2{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
.lr-sc h2{margin:0;font-size:clamp(24px,6.4vw,34px);line-height:1.05;font-weight:900;text-transform:uppercase;letter-spacing:-.01em}
.lr-sc h2 em{display:block;font-style:normal;color:var(--r)}
.lr-k0{font:600 11px/1.4 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#cfcfcf;margin:0}
.lr-sc p{margin:0;color:#d4d4d4;font-size:15px;line-height:1.55}
.lr-ch{display:flex;flex-wrap:wrap;gap:8px}.lr-ch span{border:1px solid #333;border-radius:999px;padding:8px 14px;font-weight:700;font-size:15px}
.lr-ch span.r{border-color:var(--r);color:#fff}
.lr-st2{display:grid;gap:6px;padding:14px 0;border-top:1px solid #222}.lr-st2:first-of-type{border-top:0;padding-top:0}
.lr-big{font-size:clamp(46px,14vw,72px);font-weight:900;line-height:1;color:#fff}.lr-big span{color:var(--r)}
.lr-ok{list-style:none;margin:0;padding:0;display:grid;gap:12px}.lr-ok li{display:flex;gap:12px;align-items:flex-start;font-size:16px;font-weight:600;line-height:1.35}
.lr-ok li b{flex:none;width:24px;height:24px;border-radius:50%;background:var(--r);display:grid;place-items:center;font-size:13px}
.lr-cap{position:absolute;inset:0;padding:0;justify-content:flex-end;gap:0}
.lr-cap .lr-pi{position:absolute;inset:0;background:#000 center/contain no-repeat}
.lr-cap .lr-pt{position:relative;z-index:2;padding:40px 26px 26px;background:linear-gradient(to top,rgba(0,0,0,.9),rgba(0,0,0,0));font-weight:800;font-size:17px}
.lr-capa{padding:0;justify-content:flex-end}
.lr-capa .lr-pi{position:absolute;inset:0;background:#111 center/cover no-repeat;display:grid;place-items:center;font:800 90px/1 system-ui;color:#2a2a2a}
.lr-capa .lr-pi:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.92) 8%,rgba(0,0,0,0) 60%)}
.lr-capa .lr-pt{position:relative;z-index:2;padding:0 30px 34px;display:grid;gap:8px}
.lr-bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border-radius:999px;padding:0 20px;font-weight:800;font-size:15px;text-decoration:none;border:1px solid #fff;color:#000;background:#fff}
.lr-bt.r{background:var(--r);border-color:var(--r);color:#fff}
.lr-ft2{display:flex;align-items:center;justify-content:space-between;gap:12px}
.lr-dots{display:flex;gap:6px;justify-content:center;flex:1}.lr-dots i{width:7px;height:7px;border-radius:50%;background:#555;transition:background-color .25s ease,width .25s ease}.lr-dots i.on{background:#fff;width:20px;border-radius:4px}
@media (prefers-reduced-motion:reduce){.lr-rec b,.lr-sc,.lr-k{animation:none}.lr-c{transition:none}.lr-c:hover{transform:none}}
`;
  function estilo(){if(D.getElementById('lr-css'))return;var s=D.createElement('style');s.id='lr-css';s.textContent=CSS;D.head.appendChild(s)}
  function rec(){return '<span class="lr-rec" aria-hidden="true"><b></b>REC</span><img class="lr-lg" src="'+esc(LOGO)+'" alt="LND Produções">'}
  function cantos(){return '<span class="lr-vf" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'}
  function foto(c,cls){var f=img(c.foto);return '<span class="'+cls+'" '+(f?'style="background-image:url(\''+esc(f)+'\')" role="img" aria-label="Foto de '+esc(c.nome)+'"':'aria-hidden="true"')+'>'+(f?'':esc(String(c.nome||'?').charAt(0)))+'</span>'}
  // nota interna: média das notas automáticas das entregas (27/12/2026); a avaliação dos clientes vem separada, como prova real
  function avHTML(c){return c.novo?'<span class="lr-novo">Novo na rede</span>':'<span class="lr-av"><span>★</span> '+esc(est(c.estrelas))+' <small>(nota de '+c.avaliacoes+' '+(c.avaliacoes===1?'entrega':'entregas')+')</small></span>'}
  function cliHTML(c){return c.clientes&&c.clientes.n?'<span class="lr-rg">Clientes: ★ '+esc(est(c.clientes.estrelas))+' ('+c.clientes.n+' '+(c.clientes.n===1?'avaliação':'avaliações')+')</span>':''}
  function selHTML(c){var L=[];if(c.nivel==='ouro')L.push('Nível Ouro');else if(c.nivel==='prata')L.push('Nível Prata');if(c.trilha)L.push('Trilha REC 3.0');return L.length?'<span class="lr-rg">'+L.map(esc).join(' · ')+'</span>':''}
  function enHTML(c){return '<span class="lr-en"><b>'+(c.entregas||0)+'</b> '+(c.entregas===1?'entrega aprovada':'entregas aprovadas')+'</span>'}
  // card completo (vitrine, painel, admin)
  function cardHTML(c,opt){opt=opt||{};estilo();
    return '<button type="button" class="lr-c" data-lr-card="'+esc(c.id)+'" aria-label="Abrir o media kit de '+esc(c.nome)+'">'+
      '<span class="lr-ft"'+(img(c.foto)?' style="background-image:url(\''+esc(img(c.foto))+'\')"':'')+'>'+(img(c.foto)?'':esc(String(c.nome||'?').charAt(0)))+cantos()+rec()+
      '<span class="lr-nm"><span class="lr-h3">'+esc(c.nome)+'</span><span class="lr-fn">'+esc(c.funcao)+'</span></span></span>'+
      '<span class="lr-in"><span class="lr-rg">'+(c.regioes&&c.regioes.length?'Atende: '+esc(c.regioes.join(', ')):'Rio de Janeiro')+'</span><span class="lr-row">'+avHTML(c)+enHTML(c)+'</span>'+cliHTML(c)+selHTML(c)+'</span></button>'}
  // card resumido (cliente logado): nome, foto e avaliação
  function miniHTML(c){estilo();return '<div class="lr-c lr-mini">'+foto(c,'lr-ft')+'<span class="lr-in" style="align-content:center"><b style="font-size:16px">'+esc(c.nome)+'</b><span>'+avHTML(c)+'</span></span></div>'}
  function slideHTML(s,k){var c=k.card,f=img(c.foto);
    if(s.tipo==='capa')return '<div class="lr-sc lr-capa"><span class="lr-pi"'+(f?' style="background-image:url(\''+esc(f)+'\')"':'')+'>'+(f?'':esc(String(c.nome).charAt(0)))+'</span><div class="lr-pt"><p class="lr-k0">Rede de parceiros LND</p><h2>'+esc(c.nome)+'<em>'+esc(c.funcao)+'</em></h2>'+(s.regioes&&s.regioes.length?'<p>Atende: '+esc(s.regioes.join(', '))+'</p>':'')+'</div></div>';
    if(s.tipo==='especialidade')return '<div class="lr-sc"><p class="lr-k0">Especialidade</p><h2>O que '+esc(String(c.nome).split(' ')[0])+'<em>faz na tua empresa</em></h2><div class="lr-ch">'+s.funcoes.map(function(x){return '<span class="r">'+esc(x)+'</span>'}).join('')+'</div>'+(s.equipamento&&s.equipamento.length?'<p>Equipamento: '+esc(s.equipamento.join(', '))+'</p>':'')+(s.regioes&&s.regioes.length?'<p>Atende: '+esc(s.regioes.join(', '))+'</p>':'')+'</div>';
    if(s.tipo==='prova')return '<div class="lr-sc"><p class="lr-k0">Prova</p>'+(s.novo?'<div class="lr-st2"><h2>Novo<em>na rede</em></h2><p>Passou na entrega teste no padrão REC 3.0. A avaliação aparece aqui a partir das primeiras entregas aprovadas.</p></div>':'<div class="lr-st2"><div class="lr-big"><span>★</span> '+esc(est(s.estrelas))+'</div><p>Nota média de '+s.avaliacoes+' '+(s.avaliacoes===1?'entrega':'entregas')+': prazo, ajustes e checklist REC 3.0.</p></div>')+'<div class="lr-st2"><div class="lr-big">'+(s.entregas||0)+'</div><p>'+(s.entregas===1?'entrega aprovada':'entregas aprovadas')+' pela LND.</p></div>'+(s.clientes&&s.clientes.n?'<div class="lr-st2"><div class="lr-big"><span>★</span> '+esc(est(s.clientes.estrelas))+'</div><p>'+s.clientes.n+' '+(s.clientes.n===1?'avaliação de cliente':'avaliações de clientes')+'.</p>'+(s.clientes.comentarios||[]).map(function(x){return '<p>“'+esc(x.texto)+'”</p>'}).join('')+'</div>':'')+(s.nivel==='ouro'||s.nivel==='prata'||s.trilha?'<p>'+[s.nivel==='ouro'?'Nível Ouro na rede':s.nivel==='prata'?'Nível Prata na rede':'',s.trilha?'Trilha REC 3.0 concluída':''].filter(Boolean).map(esc).join(' · ')+'</p>':'')+'</div>';
    if(s.tipo==='portfolio')return '<div class="lr-sc lr-cap"><span class="lr-pi" style="background-image:url(\''+esc(img(s.img))+'\')" role="img" aria-label="'+esc(s.titulo)+'"></span><div class="lr-pt">'+esc(s.titulo)+'</div></div>';
    if(s.tipo==='padrao')return '<div class="lr-sc"><p class="lr-k0">Padrão REC 3.0</p><h2>Toda entrega<em>passa no checklist</em></h2><ul class="lr-ok">'+s.itens.map(function(x){return '<li><b aria-hidden="true">✓</b>'+esc(x)+'</li>'}).join('')+'</ul><p>A equipe LND revisa cada material antes de chegar até você.</p></div>';
    if(s.tipo==='fechamento')return '<div class="lr-sc"><p class="lr-k0">LND Produções</p><h2>Você<em>só aprova</em></h2><p>A LND cuida da gravação, da edição e da revisão. Você recebe pronto e só aprova.</p><div style="display:grid;gap:10px;margin-top:6px"><a class="lr-bt r" href="'+esc(s.whatsLink)+'" target="_blank" rel="noopener">WhatsApp '+esc(s.whats)+'</a><a class="lr-bt" href="'+esc(s.siteLink)+'" target="_blank" rel="noopener">'+esc(s.site)+'</a></div></div>';
    return ''}
  var aberto=null;
  function abrirKit(k){if(!k||!k.slides)return;estilo();fechar();var c=k.card,i=0,n=k.slides.length,volta=D.activeElement;
    var el=D.createElement('div');el.className='lr-k';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Media kit de '+c.nome);
    el.innerHTML='<div class="lr-kb"><div class="lr-hd">'+foto(c,'lr-av0')+'<div class="lr-ht"><b>'+esc(c.nome)+'</b><span>'+esc(c.funcao)+'</span></div><span class="lr-ct" aria-live="polite"></span><button type="button" class="lr-x" aria-label="Fechar">×</button></div>'+
      '<div class="lr-sl">'+cantos()+rec()+'<div class="lr-st"></div></div><div class="lr-ft2"><button type="button" class="lr-ar" data-d="-1" aria-label="Slide anterior">‹</button><span class="lr-dots" aria-hidden="true">'+k.slides.map(function(){return '<i></i>'}).join('')+'</span><button type="button" class="lr-ar" data-d="1" aria-label="Próximo slide">›</button></div></div>';
    D.body.appendChild(el);var ov=D.body.style.overflow;D.body.style.overflow='hidden';
    var st=el.querySelector('.lr-st'),ct=el.querySelector('.lr-ct'),dots=el.querySelectorAll('.lr-dots i'),ant=el.querySelector('[data-d="-1"]'),prox=el.querySelector('[data-d="1"]');
    function vai(j,dir){i=Math.max(0,Math.min(n-1,j));st.innerHTML=slideHTML(k.slides[i],k);if(dir<0)st.firstChild.classList.add('lr-vol');ct.textContent=(i+1)+' / '+n;ant.disabled=i===0;prox.disabled=i===n-1;dots.forEach(function(d,x){d.classList.toggle('on',x===i)})}
    function tecla(e){if(e.key==='Escape')fechar();else if(e.key==='ArrowRight')vai(i+1,1);else if(e.key==='ArrowLeft')vai(i-1,-1)}
    el.addEventListener('click',function(e){if(e.target===el||e.target.closest('.lr-x'))return fechar();var b=e.target.closest('.lr-ar');if(b&&!b.disabled){var d=+b.dataset.d;vai(i+d,d)}});
    var x0=null;el.querySelector('.lr-sl').addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    el.querySelector('.lr-sl').addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)vai(i+(dx<0?1:-1),dx<0?1:-1)});
    D.addEventListener('keydown',tecla);
    aberto={el:el,fim:function(){D.removeEventListener('keydown',tecla);D.body.style.overflow=ov;el.remove();if(volta&&volta.focus)try{volta.focus()}catch(_){}}};
    vai(0,1);el.querySelector('.lr-x').focus()}
  function fechar(){if(aberto){var a=aberto;aberto=null;a.fim()}}
  window.LNDRede={cardHTML:cardHTML,miniHTML:miniHTML,abrirKit:abrirKit,fechar:fechar,estilo:estilo};
})();
