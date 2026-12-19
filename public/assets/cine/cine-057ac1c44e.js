/* LND: visual de cinema (18/12). Grão, claquete, íris e vídeo da faixa. */
(function(){
  var D = document, W = window;
  var calm = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var big = W.matchMedia ? W.matchMedia('(min-width: 960px)') : {matches: true};
  var IO = 'IntersectionObserver' in W;
  function seen(el, cb, margin){
    if(!IO){ cb(true); return; }
    new IntersectionObserver(function(es){ es.forEach(function(e){ cb(e.isIntersecting); }); }, {rootMargin: margin || '0px'}).observe(el);
  }

  /* 4. grão de filme e vinheta nas seções pretas */
  D.querySelectorAll('.sec--dark, .cine-tela .cine-frame').forEach(function(s){
    var g = D.createElement('div'); g.className = 'cine-grao'; g.setAttribute('aria-hidden', 'true');
    s.insertBefore(g, s.firstChild);
  });

  /* 5. claquete: CENA e TAKE em cada seção (a primeira é o REC do topo) */
  var secs = D.querySelectorAll('main > section'), cena = 1, seg = 0;
  secs.forEach(function(s){
    seg += 7 + (cena * 5) % 11;
    if(s.classList.contains('hero')){ cena++; return; }
    if(s.classList.contains('cine-tela')){ if(big.matches) cena++; return; }
    var n = String(cena).padStart(2, '0');
    var tc = '00:00:' + String(seg % 60).padStart(2, '0') + ':' + String((cena * 7) % 24).padStart(2, '0');
    var p = D.createElement('p'); p.className = 'cine-claq'; p.setAttribute('aria-hidden', 'true');
    p.innerHTML = '<b></b>Cena ' + n + ' · Take 01<i>' + tc + '</i>';
    s.appendChild(p); cena++;
  });

  /* 2. íris: o fundo desfocado usa a própria foto do case */
  var ph = D.querySelector('.case-photo'), pimg = ph && ph.querySelector('img');
  if(ph && pimg){
    var bg = D.createElement('span'); bg.className = 'cine-iris-bg'; bg.setAttribute('aria-hidden', 'true');
    var anel = D.createElement('span'); anel.className = 'cine-anel'; anel.setAttribute('aria-hidden', 'true');
    ph.insertBefore(bg, ph.firstChild); ph.appendChild(anel);
    function setBg(){ var u = pimg.currentSrc || pimg.src; if(u) ph.style.setProperty('--iris-src', 'url("' + u + '")'); }
    if(pimg.complete) setBg(); else pimg.addEventListener('load', setBg, {once: true});
  }

  /* 3. faixa de cinema: o vídeo só carrega perto da tela e só toca quando aparece */
  var tela = D.querySelector('.cine-tela video');
  if(tela && big.matches && !calm){
    var loaded = false;
    seen(tela.closest('.cine-tela'), function(v){
      if(v && !loaded){ loaded = true; tela.src = tela.getAttribute('data-src'); tela.load(); }
      if(v){ var pr = tela.play(); if(pr && pr.catch) pr.catch(function(){}); } else tela.pause();
    }, '400px 0px');
  }

  /* 6. (vídeo dentro de "presença.") retirado em 19/12: deixava "Vendemos" sem a palavra final no celular */
})();
