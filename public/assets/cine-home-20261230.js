/* LND home cinematografica. Assets finais aguardando upload: /assets/hero-ovelha.webm, /assets/transicao-rebanho.webm e GLB. Usa videos publicos existentes. */
(function(){
'use strict';
if(!/^\/(index\.html)?$/.test(location.pathname))return;
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var mobile=matchMedia('(max-width:760px)').matches;
var WA='https://wa.me/5521970131471?text='+encodeURIComponent('Olá! Quero um orçamento rápido de vídeo para minha loja.');
var HERO_V='/assets/home/video-planos-16x9-1bcf72f098.mp4';
var TRANS_V='/assets/home/video-2c99e187e6.mp4';
var POSTER='/assets/cine/poster-caf6ee6ab4.jpg';
[HERO_V,TRANS_V].forEach(function(u){var l=document.createElement('link');l.rel='preload';l.as='video';l.href=u;document.head.appendChild(l);});
var css=''
+'.ch{background:#050505;color:#f5f5f5;overflow:clip}'
+'.ch *{box-sizing:border-box}'
+'.ch-scroll{height:240vh;position:relative}'
+'.ch-sticky{position:sticky;top:0;height:100svh;min-height:560px;overflow:hidden;background:#050505}'
+'.ch-media{position:absolute;inset:-4%;will-change:transform}'
+'.ch-media video{width:100%;height:100%;object-fit:cover;filter:brightness(.62) contrast(1.12)}'
+'.ch-shade{position:absolute;inset:0;background:radial-gradient(60% 50% at 78% 42%,rgba(229,9,20,.34),transparent 62%),linear-gradient(90deg,rgba(5,5,5,.94) 8%,rgba(5,5,5,.45) 55%,rgba(5,5,5,.18)),linear-gradient(0deg,#050505,transparent 34%)}'
+'.ch-rim{position:absolute;inset:0;box-shadow:inset -90px 0 140px -60px rgba(229,9,20,.75);pointer-events:none}'
+'.ch-neon{position:absolute;right:4vw;top:12vh;font-weight:900;letter-spacing:.34em;font-size:clamp(20px,4vw,44px);color:#fff;text-shadow:0 0 8px #E50914,0 0 26px #E50914,0 0 64px rgba(229,9,20,.8)}'
+'.ch-copy{position:relative;z-index:3;height:100%;display:flex;flex-direction:column;justify-content:center;padding:96px 6vw 48px;max-width:1180px}'
+'.ch-kicker{color:#ff4650;letter-spacing:.32em;font-weight:800;font-size:12px;text-transform:uppercase}'
+'.ch h1{font-size:clamp(42px,8.2vw,104px);line-height:.96;letter-spacing:-.035em;margin:18px 0;max-width:9.5ch}'
+'.ch h1 em{font-style:normal;color:#E50914;text-shadow:0 0 34px rgba(229,9,20,.55)}'
+'.ch-sub{font-size:clamp(18px,2.4vw,27px);line-height:1.35;color:#e8e8e8;max-width:34ch;margin:0 0 30px}'
+'.ch-ctas{display:flex;gap:14px;flex-wrap:wrap;align-items:center}'
+'.ch-btn{display:inline-flex;justify-content:center;background:#E50914;color:#fff!important;text-decoration:none;font-weight:900;padding:17px 28px;border-radius:999px;box-shadow:0 14px 44px rgba(229,9,20,.55)}'
+'.ch-ghost{color:#fff!important;text-decoration:none;font-weight:800;padding:16px 24px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(10,10,10,.42);backdrop-filter:blur(14px);text-align:center}'
+'.ch-hint{position:absolute;left:6vw;bottom:26px;z-index:3;color:#cfcfcf;font-size:12px;letter-spacing:.28em;text-transform:uppercase}'
+'.ch-canvas{position:absolute;inset:0;z-index:2;pointer-events:none}'
+'.ch-sec{position:relative;padding:clamp(72px,10vw,132px) 6vw;background:radial-gradient(50% 40% at 85% 0,rgba(229,9,20,.16),transparent 65%),#050505}'
+'.ch-sec h2{font-size:clamp(34px,5.4vw,68px);line-height:1.02;letter-spacing:-.03em;margin:14px 0 18px;max-width:16ch}'
+'.ch-sec p.lead{color:#d8d8d8;font-size:clamp(17px,2vw,22px);line-height:1.5;max-width:58ch}'
+'.ch-trans{position:relative;height:min(72svh,680px);border-radius:28px;overflow:hidden;margin:38px 0;border:1px solid rgba(255,255,255,.14)}'
+'.ch-trans video{width:100%;height:100%;object-fit:cover;filter:brightness(.78) contrast(1.1)}'
+'.ch-trans figcaption{position:absolute;left:22px;bottom:18px;background:rgba(5,5,5,.55);backdrop-filter:blur(14px);padding:10px 16px;border-radius:999px;font-weight:800}'
+'.ch-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:34px}'
+'.ch-card{background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:26px;backdrop-filter:blur(18px)}'
+'.ch-card b{display:block;font-size:24px;margin-bottom:10px}.ch-card span{color:#ff4650;font-weight:900;letter-spacing:.2em;font-size:12px}'
+'.ch-card p{color:#d5d5d5;line-height:1.55;margin:0}'
+'.ch-form{margin-top:34px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:26px;padding:clamp(20px,4vw,38px);backdrop-filter:blur(18px)}'
+'.ch-form h3{font-size:clamp(24px,3vw,36px);margin:0 0 8px}.ch-form>p{color:#d5d5d5;margin:0 0 20px}'
+'.ch-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:36px}'
+'.ch-final{text-align:center;padding:clamp(80px,11vw,140px) 6vw;background:radial-gradient(55% 60% at 50% 110%,rgba(229,9,20,.4),transparent 70%),#050505}'
+'.ch-final h2{font-size:clamp(38px,6.4vw,80px);line-height:1;margin:0 auto 20px;max-width:14ch;letter-spacing:-.03em}'
+'.ch-final p{color:#ddd;font-size:20px;margin:0 auto 32px;max-width:52ch;line-height:1.5}'
+'@media(max-width:900px){.ch-cards{grid-template-columns:repeat(2,1fr)}.ch-grid{grid-template-columns:repeat(2,1fr)}}'
+'@media(max-width:760px){.ch-scroll{height:190vh}.ch-copy{padding:88px 22px 64px}.ch-neon{top:86px}.ch-hint{left:22px}.ch-cards{grid-template-columns:1fr}.ch-grid{grid-template-columns:repeat(2,1fr);gap:12px}.ch-btn,.ch-ghost{width:100%}}'
+'@media(prefers-reduced-motion:reduce){.ch-scroll{height:auto}.ch-sticky{position:relative}.ch-media{inset:0}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn);}
ready(function(){
var main=document.querySelector('main')||document.body;
var orc=document.querySelector('a[href*="orcamento"]');
var orcHref=orc?orc.getAttribute('href'):'#planos';
var root=document.createElement('div');root.className='ch';root.id='topo-cine';
root.innerHTML=
'<section class="ch-scroll" aria-label="LND Produções"><div class="ch-sticky">'
+'<div class="ch-media" data-preload="/assets/hero-ovelha.webm"><video id="chHeroVideo" muted playsinline preload="'+(mobile?'metadata':'auto')+'" poster="'+POSTER+'"><source src="'+HERO_V+'" type="video/mp4"></video></div>'
+'<div class="ch-shade"></div><div class="ch-rim"></div><canvas class="ch-canvas" aria-hidden="true"></canvas>'
+'<div class="ch-neon" aria-hidden="true">LND</div>'
+'<div class="ch-copy"><span class="ch-kicker">Ovelha negra · LND Produções</span>'
+'<h1>Não seja só mais um no <em>rebanho</em></h1>'
+'<p class="ch-sub">Vídeos que vendem para lojas e e-commerce.</p>'
+'<div class="ch-ctas"><a class="ch-btn" href="'+WA+'" target="_blank" rel="noopener">Pedir orçamento no WhatsApp</a>'
+'<a class="ch-ghost" href="'+orcHref+'">Orçamento automático</a></div></div>'
+'<div class="ch-hint">Role para avançar o filme ↓</div></div></section>'
+'<section class="ch-sec" id="diferenciais-cine"><span class="ch-kicker">A câmera afasta</span>'
+'<h2>Quem lidera o rebanho aparece primeiro.</h2>'
+'<p class="lead">A LND grava, publica e acompanha o conteúdo da sua loja com um processo simples — do roteiro à aprovação, sem você parar a operação.</p>'
+'<figure class="ch-trans" data-preload="/assets/transicao-rebanho.webm"><video id="chTransVideo" muted playsinline preload="metadata" poster="'+POSTER+'"><source src="'+TRANS_V+'" type="video/mp4"></video>'
+'<figcaption>Transição do rebanho · role para avançar</figcaption></figure>'
+'<div class="ch-cards">'
+'<article class="ch-card"><span>01</span><b>Grava</b><p>Captação pensada para produto, loja e oferta — formato pronto para redes sociais e anúncios.</p></article>'
+'<article class="ch-card"><span>02</span><b>Publica</b><p>Conteúdo organizado para sair do celular e entrar no ar com constância.</p></article>'
+'<article class="ch-card"><span>03</span><b>Atende</b><p>Atendimento direto no WhatsApp oficial (21) 97013-1471.</p></article>'
+'<article class="ch-card"><span>04</span><b>Aprova</b><p>Você acompanha e aprova pelo sistema antes de o conteúdo ir para o ar.</p></article></div>'
+'<div class="ch-form" id="chFormSlot"><h3>Solicitar gravação</h3><p>Preencha e a equipe confirma os detalhes com você.</p></div></section>'
+'<section class="ch-sec" id="trabalhos-cine"><span class="ch-kicker">Portfólio</span>'
+'<h2>Vídeos verticais que param o dedo.</h2><p class="lead">Trabalhos reais em formato 9:16. Toque em um card para assistir.</p>'
+'<div class="ch-grid" id="chGrid"></div></section>'
+'<section class="ch-final"><h2>Pronto para sair do rebanho?</h2>'
+'<p>Orçamento rápido no WhatsApp oficial (21) 97013-1471. Conte o que sua loja vende e receba o próximo passo.</p>'
+'<div class="ch-ctas" style="justify-content:center"><a class="ch-btn" href="'+WA+'" target="_blank" rel="noopener">Chamar no WhatsApp</a>'
+'<a class="ch-ghost" href="'+orcHref+'">Montar orçamento automático</a></div></section>';
main.insertBefore(root,main.firstChild);
var form=document.querySelector('main form');
if(form)document.getElementById('chFormSlot').appendChild(form);
var grid=document.querySelector('#trabalhos .wk-grid, .wk-grid');
if(grid)document.getElementById('chGrid').appendChild(grid);
var intro=document.getElementById('introOv');if(intro)intro.style.display='none';
document.querySelectorAll('.cine-tela').forEach(function(e){e.style.display='none';});
var oldHero=main.querySelector(':scope > section');
if(oldHero){oldHero.style.display='none';if(oldHero.id==='topo')oldHero.id='topo-antigo';}
var oldTrab=document.getElementById('trabalhos');if(oldTrab)oldTrab.style.display='none';
var hero=document.getElementById('chHeroVideo'),trans=document.getElementById('chTransVideo');
var target=0,current=0;
function setProgress(p){target=Math.max(0,Math.min(1,p));}
function tick(){
 current+=(target-current)*0.12;
  if(hero&&hero.duration&&isFinite(hero.duration)){var t=current*(hero.duration-0.05);if(Math.abs(hero.currentTime-t)>0.03){try{hero.currentTime=t;}catch(e){}}}
   if(trans&&trans.duration&&isFinite(trans.duration)){var r=trans.getBoundingClientRect();var p=1-Math.max(0,Math.min(1,r.top/(innerHeight||1)));var tt=p*(trans.duration-0.05);if(Math.abs(trans.currentTime-tt)>0.05){try{trans.currentTime=tt;}catch(e){}}}
    requestAnimationFrame(tick);
    }
    if(!reduced){
     requestAnimationFrame(tick);
      var native=function(){var s=root.querySelector('.ch-scroll');var r=s.getBoundingClientRect();var total=s.offsetHeight-innerHeight;setProgress(total>0?(-r.top)/total:0);};
       addEventListener('scroll',native,{passive:true});native();
        var load=function(src,cb){var s=document.createElement('script');s.src=src;s.onload=cb;document.head.appendChild(s);};
         load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',function(){
           load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js',function(){
              if(!window.gsap||!window.ScrollTrigger)return;
                 gsap.registerPlugin(ScrollTrigger);
                    ScrollTrigger.create({trigger:root.querySelector('.ch-scroll'),start:'top top',end:'bottom bottom',scrub:0.4,onUpdate:function(self){setProgress(self.progress);}});
                       gsap.to(root.querySelector('.ch-media'),{scale:1.14,ease:'none',scrollTrigger:{trigger:root.querySelector('.ch-scroll'),start:'top top',end:'bottom bottom',scrub:0.4}});
                         });
                          });
                          }
                          if(!reduced&&matchMedia('(pointer:fine)').matches){
                           var media=root.querySelector('.ch-media');
                            root.querySelector('.ch-sticky').addEventListener('pointermove',function(e){media.style.translate=((e.clientX/innerWidth-0.5)*14)+'px '+((e.clientY/innerHeight-0.5)*10)+'px';});
                            }
                            var cv=root.querySelector('.ch-canvas');
                            if(cv&&!reduced){
                             var ctx=cv.getContext('2d'),pts=[];
                              function size(){cv.width=cv.offsetWidth;cv.height=cv.offsetHeight;}
                               size();addEventListener('resize',size);
                                var N=mobile?26:56;
                                 for(var i=0;i<N;i++)pts.push({x:Math.random(),y:Math.random(),r:Math.random()*1.8+0.4,s:Math.random()*0.0006+0.0002,red:Math.random()<0.4});
                                  (function draw(){ctx.clearRect(0,0,cv.width,cv.height);pts.forEach(function(p){p.y-=p.s;if(p.y<0)p.y=1;ctx.beginPath();ctx.arc(p.x*cv.width,p.y*cv.height,p.r,0,7);ctx.fillStyle=p.red?'rgba(229,9,20,.55)':'rgba(255,255,255,.35)';ctx.fill();});requestAnimationFrame(draw);})();
                                  }
                                  });
                                  })();
                                                                   
                                                                   /* correção portfólio 9:16 + hero com vídeo cine existente */
                                                                   (function(){
                                                                   function go(){
                                                                    var hero=document.getElementById('chHeroVideo');
                                                                     if(hero&&hero.querySelector('source')){hero.querySelector('source').src='/assets/home/video-2c99e187e6.mp4';hero.load();}
                                                                      var g=document.getElementById('chGrid');if(!g||g.children.length)return;
                                                                       var ids=['Db9sfjXR56i','DfbfjK8x142','DfuuSzRNQui','DgwSymIRvFx','DqzpKC-xqdz','DhBvS8ghzGR'];
                                                                        g.innerHTML=ids.map(function(id){
                                                                          return '<a href="https://www.instagram.com/reel/'+id+'/" target="_blank" rel="noopener" aria-label="Assistir vídeo vertical LND" style="position:relative;display:block;aspect-ratio:9/16;border-radius:22px;overflow:hidden;background:#111;border:1px solid rgba(255,255,255,.14)">'
                                                                            +'<img src="/assets/reels/'+id+'.jpg" alt="Vídeo vertical de trabalho LND" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block">'
                                                                              +'<span style="position:absolute;inset:auto 14px 14px auto;width:52px;height:52px;border-radius:50%;background:#E50914;color:#fff;display:grid;place-items:center;font-size:20px;box-shadow:0 10px 34px rgba(229,9,20,.65)">▶</span></a>';
                                                                               }).join('');
                                                                               }
                                                                               if(document.readyState!=='loading')setTimeout(go,0);else document.addEventListener('DOMContentLoaded',function(){setTimeout(go,0);});
                                                                               })();
                                                                               })();
                                                                                                                
                                                                                                                setTimeout(function(){var g=document.getElementById('chGrid');if(g&&!g.querySelector('a[href*="instagram.com/reel"]')){var ids=['Db9sfjXR56i','DfbfjK8x142','DfuuSzRNQui','DgwSymIRvFx','DqzpKC-xqdz','DhBvS8ghzGR'];g.innerHTML=ids.map(function(id){return '<a href="https://www.instagram.com/reel/'+id+'/" target="_blank" rel="noopener" style="position:relative;display:block;aspect-ratio:9/16;border-radius:22px;overflow:hidden;background:#111"><img src="/asset
                                                                                                                /* mobile: mesma direcao de arte do desktop, adaptada */
                                                                                                                (function(){var s=document.createElement('style');s.textContent='html,body{overflow-x:clip!important}'
                                                                                                                +'@media(max-width:760px){.ch-scroll{height:210vh}.ch-sticky{min-height:100svh}.ch-media{inset:-6%}.ch-media video{filter:brightness(.48) contrast(1.16) saturate(1.08)}'
                                                                                                                +'.ch-shade{background:radial-gradient(70% 42% at 82% 34%,rgba(229,9,20,.38),transparent 64%),linear-gradient(180deg,rgba(5,5,5,.72),rgba(5,5,5,.28) 42%,rgba(5,5,5,.94) 88%)}'
                                                                                                                +'.ch-copy{justify-content:flex-end;padding:96px 22px 118px}.ch h1{font-size:clamp(46px,13.5vw,68px);max-width:8.5ch}.ch-sub{font-size:19px;max-width:30ch}'
                                                                                                                +'.ch-neon{top:92px;right:22px;font-size:22px}.ch-hint{bottom:96px;left:22px}.ch-ctas{width:100%}.ch-btn,.ch-ghost{min-height:56px;font-size:16px}'
                                                                                                                +'.ch-sec{padding:72px 20px}.ch-sec h2{font-size:40px}.ch-cards{grid-template-columns:1fr}.ch-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}'
                                                                                                                +'.ch-trans{height:62svh;border-radius:22px}.ch-final{padding:84px 20px 120px}.ch-final h2{font-size:44px}}';document.head.appendChild(s);})();
                                                                                                                })();
                                                                                                                                                
                                                                                                                                                setTimeout(function(){var g=document.getElementById('chGrid');if(g&&!g.querySelector('a[href*="instagram.com/reel"]')){var ids=['Db9sfjXR56i','DfbfjK8x142','DfuuSzRNQui','DgwSymIRvFx','DqzpKC-xqdz','DhBvS8ghzGR'];g.innerHTML=ids.map(function(id){return '<a href="https://www.instagram.com/reel/'+id+'/" target="_blank" rel="noopener" style="position:relative;display:block;aspect-ratio:9/16;border-radius:22px;overflow:hidden;background:#111"><img src="/asset
                                                                                                                                                /* ovelha negra protagonista + mobile limpo */
                                                                                                                                                (function(){
                                                                                                                                                var SHEEP='/assets/lnd-ovelha-negra-30s.mp4',POST='/assets/hero-frame.jpg';
                                                                                                                                                var s=document.createElement('style');s.textContent='.ch-media video{object-position:center 28%}'
                                                                                                                                                +'@media(max-width:760px){.ch-media{inset:0}.ch-media video{filter:brightness(.74) contrast(1.14)}'
                                                                                                                                                +'.ch-shade{background:radial-gradient(70% 40% at 80% 30%,rgba(229,9,20,.30),transparent 64%),linear-gradient(180deg,rgba(5,5,5,.55),transparent 34%,rgba(5,5,5,.92) 90%)}'
                                                                                                                                                +'.ch-copy{padding-bottom:104px}.ch-hint{bottom:118px;font-size:11px}.ch-neon{font-size:20px}}';document.head.appendChild(s);
                                                                                                                                                function swap(oldId,newId){var old=document.getElementById(oldId);if(!old)return null;var v=document.createElement('video');v.id=newId;v.muted=true;v.playsInline=true;v.preload='auto';v.poster=POST;v.src=SHEEP;old.replaceWith(v);return v;}
                                                                                                                                                function go(){
                                                                                                                                                 var hero=swap('chHeroVideo','chSheepHero'),trans=swap('chTransVideo','chSheepTrans');
                                                                                                                                                  var target=0,cur=0;
                                                                                                                                                   function onScroll(){var sec=document.querySelector('.ch-scroll');if(sec){var r=sec.getBoundingClientRect(),total=sec.offsetHeight-innerHeight;target=total>0?Math.max(0,Math.min(1,-r.top/total)):0;}
                                                                                                                                                     var hide=scrollY<innerHeight*1.5;
                                                                                                                                                       document.querySelectorAll('body > a,body > div,body > button').forEach(function(el){var cs=getComputedStyle(el);if(cs.position==='fixed'&&parseInt(cs.bottom)<90&&el.offsetHeight>0&&el.offsetHeight<130){el.style.transition='opacity .3s';el.style.opacity=hide?'0':'';el.style.pointerEvents=hide?'none':'';}});}
                                                                                                                                                        addEventListener('scroll',onScroll,{passive:true});onScroll();
                                                                                                                                                         (function tick(){cur+=(target-cur)*0.12;
                                                                                                                                                           if(hero&&hero.readyState>=1){var t=0.05+cur*9.8;if(Math.abs(hero.currentTime-t)>0.04){try{hero.currentTime=t;}catch(e){}}}
                                                                                                                                                             if(trans&&trans.readyState>=1){var r=trans.getBoundingClientRect();var p=1-Math.max(0,Math.min(1,r.top/innerHeight));var tt=10+p*19.4;if(Math.abs(trans.currentTime-tt)>0.06){try{trans.currentTime=tt;}catch(e){}}}
                                                                                                                                                               requestAnimationFrame(tick);})();
                                                                                                                                                                if(matchMedia('(max-width:760px)').matches){document.querySelectorAll('header a,header button').forEach(function(a){if(/pedir grava/i.test(a.textContent))a.style.display='none';});}
                                                                                                                                                                }
                                                                                                                                                                if(document.readyState!=='loading')setTimeout(go,60);else document.addEventListener('DOMContentLoaded',function(){setTimeout(go,60);});
                                                                                                                                                                })();
                                                                                                                                                                })();
                                  
setTimeout(function(){var g=document.getElementById('chGrid');if(g&&!g.querySelector('a[href*="instagram.com/reel"]')){var ids=['Db9sfjXR56i','DfbfjK8x142','DfuuSzRNQui','DgwSymIRvFx','DqzpKC-xqdz','DhBvS8ghzGR'];g.innerHTML=ids.map(function(id){return '<a href="https://www.instagram.com/reel/'+id+'/" target="_blank" rel="noopener" style="position:relative;display:block;aspect-ratio:9/16;border-radius:22px;overflow:hidden;background:#111"><img src="/assets/reels/'+id+'.jpg" alt="Vídeo vertical LND" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"><span style="position:absolute;right:14px;bottom:14px;width:52px;height:52px;border-radius:50%;background:#E50914;color:#fff;display:grid;place-items:center">▶</span></a>';}).join('');}},80);
/* card inspecao: video correto (rascunho lote-final-inspecao) */
setTimeout(function(){document.querySelectorAll('video').forEach(function(v){var src=(v.currentSrc||v.src||'')+((v.querySelector('source')||{}).src||'');if(/drone-voo/.test(src)){v.querySelectorAll('source').forEach(function(s){s.src='/assets/servicos/inspecao-telhado-lnd.mp4';});v.src='/assets/servicos/inspecao-telhado-lnd.mp4';v.load();}});},120);
