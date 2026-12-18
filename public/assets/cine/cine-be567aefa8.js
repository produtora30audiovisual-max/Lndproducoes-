/* LND: visual de cinema (18/12). Grão, claquete, íris, vídeo da faixa e vídeo dentro de "presença.". */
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

  /* 6. o vídeo passa por dentro das letras de "presença." depois que elas caem */
  if(calm) return;
  var h = D.querySelector('.manifesto h2');
  if(!h || !W.HTMLCanvasElement) return;
  var cv, ctx, src, word, chars, marker, raf = 0, vis = false, on = false, last = 0, boxes = [], dpr = 1, ready = false;
  function setup(){
    var wds = h.querySelectorAll('.wd'); if(!wds.length) return false;
    word = wds[wds.length - 1]; chars = word.querySelectorAll('.ch'); if(!chars.length) return false;
    word.classList.add('cine-oca');
    marker = D.createElement('i'); marker.setAttribute('aria-hidden', 'true');
    marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    word.appendChild(marker);
    cv = D.createElement('canvas'); cv.className = 'cine-letra'; cv.setAttribute('aria-hidden', 'true');
    h.parentNode.appendChild(cv); ctx = cv.getContext('2d');
    if(big.matches){
      src = D.createElement('video'); src.muted = true; src.loop = true; src.playsInline = true; src.preload = 'none';
      src.setAttribute('muted', ''); src.setAttribute('playsinline', '');
      src.src = h.closest('.manifesto').getAttribute('data-cine-video');
    } else {
      src = new Image(); src.decoding = 'async';
      src.src = h.closest('.manifesto').getAttribute('data-cine-foto');
      src.onload = function(){ if(on) draw(); };
    }
    ready = true; return true;
  }
  function measure(){
    var host = h.parentNode.getBoundingClientRect(), wr = word.getBoundingClientRect();
    var pad = 30, cs = getComputedStyle(h);
    dpr = Math.min(2, W.devicePixelRatio || 1);
    var x0 = wr.left - host.left - pad, y0 = wr.top - host.top - pad, w = wr.width + pad * 2, hh = wr.height + pad * 2;
    cv.style.left = x0 + 'px'; cv.style.top = y0 + 'px'; cv.style.width = w + 'px'; cv.style.height = hh + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
    var base = marker.getBoundingClientRect().top - host.top - y0;
    boxes = [];
    chars.forEach(function(c){ var r = c.getBoundingClientRect(); boxes.push({t: c.textContent.toUpperCase(), x: r.left - host.left - x0}); });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    ctx.textBaseline = 'alphabetic';
    measure.base = base; measure.w = w; measure.h = hh;
  }
  function draw(){
    var w = measure.w, hh = measure.h; if(!w) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, hh);
    ctx.fillStyle = '#0D0B0C'; ctx.fillRect(0, 0, w, hh);
    var sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
    if(sw && sh && (src.readyState === undefined || src.readyState >= 2)){
      var s = Math.max(w / sw, hh / sh), dw = sw * s, dh = sh * s;
      try{ ctx.drawImage(src, (w - dw) / 2, (hh - dh) / 2, dw, dh); }catch(e){}
    }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = '#000';
    boxes.forEach(function(b){ ctx.fillText(b.t, b.x, measure.base); });
    ctx.globalCompositeOperation = 'source-over';
  }
  function loop(now){
    raf = 0;
    if(!on || !vis) return;
    if(now - last > 40){ last = now; draw(); }
    raf = requestAnimationFrame(loop);
  }
  function start(){
    if(!ready && !setup()) return;
    measure(); on = true; draw();
    h.classList.add('cine-ligado'); cv.classList.add('on');
    if(src.play){ var pr = src.play(); if(pr && pr.catch) pr.catch(function(){}); if(!raf) raf = requestAnimationFrame(loop); }
  }
  function stop(){
    on = false; if(!ready) return;
    h.classList.remove('cine-ligado'); cv.classList.remove('on');
    if(src.pause) src.pause();
    if(raf){ cancelAnimationFrame(raf); raf = 0; }
  }
  function check(){
    var cs = h.querySelectorAll('.ch'); if(!cs.length) return;
    var landed = true, hidden = false;
    cs.forEach(function(c){ if(c.style.opacity !== '1' || c.style.transform) landed = false; if(c.style.opacity === '0') hidden = true; });
    if(landed && !on){ setTimeout(function(){ if(!on) start(); }, 250); }
    else if(hidden && on) stop();
  }
  var pend = 0;
  new MutationObserver(function(){ if(!pend) pend = requestAnimationFrame(function(){ pend = 0; check(); }); })
    .observe(h, {attributes: true, attributeFilter: ['style'], subtree: true, childList: true});
  seen(h, function(v){ vis = v; if(v && on){ if(src.play){ src.play().catch(function(){}); } if(!raf) raf = requestAnimationFrame(loop); } else if(!v && src && src.pause) src.pause(); });
  var rz = 0;
  W.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ if(on){ measure(); draw(); } }, 150); });
  if(D.fonts && D.fonts.ready) D.fonts.ready.then(function(){ if(on){ measure(); draw(); } });
})();
