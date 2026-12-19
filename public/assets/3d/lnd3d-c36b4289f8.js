/* LND 3D (19/12): câmera de cinema na abertura da home, cards dos planos com profundidade
   e claquete no Trabalhe Conosco. Tudo em CSS 3D, sem biblioteca.
   Celular (<760px): versão leve (sem rolagem presa, sem vídeo na lente, sem reiluminar a cada quadro).
   "Reduzir movimento": tudo parado, só a forma 3D. */
(function () {
  'use strict';
  var D = document, W = window;
  var mm = function (q) { return !!(W.matchMedia && W.matchMedia(q).matches); };
  var RM = mm('(prefers-reduced-motion: reduce)');
  var MOB = mm('(max-width:759px)');
  var R = Math.PI / 180;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function el(cls, parent, tag) { var e = D.createElement(tag || 'div'); e.className = cls; if (parent) parent.appendChild(e); return e; }

  /* ---------- kit 3D: faces, caixas e cilindros ---------- */
  function Kit() { this.faces = []; }
  Kit.prototype.face = function (g, cls, w, h, tf, n, base, spec) {
    var e = el('f3 ' + cls, g);
    e.style.width = w + 'px'; e.style.height = h + 'px';
    e.style.marginLeft = (-w / 2) + 'px'; e.style.marginTop = (-h / 2) + 'px';
    e.style.transform = tf;
    if (base) this.faces.push({ e: e, n: n, b: base, s: spec || 0 });
    return e;
  };
  Kit.prototype.group = function (parent, cls, x, y, z, extra) {
    var g = el('g3 ' + (cls || ''), parent);
    g.style.transform = 'translate3d(' + x + 'px,' + y + 'px,' + z + 'px)' + (extra || '');
    return g;
  };
  /* caixa centrada em (x,y,z): W largura (x), H altura (y), P profundidade (z) */
  Kit.prototype.box = function (parent, cls, x, y, z, Wd, H, P, base, spec) {
    var g = this.group(parent, cls, x, y, z), o = { g: g };
    o.fr = this.face(g, 'fr', Wd, H, 'translateZ(' + P / 2 + 'px)', [0, 0, 1], base, spec);
    o.bk = this.face(g, 'bk', Wd, H, 'rotateY(180deg) translateZ(' + P / 2 + 'px)', [0, 0, -1], base, spec);
    o.rt = this.face(g, 'rt', P, H, 'rotateY(90deg) translateZ(' + Wd / 2 + 'px)', [1, 0, 0], base, spec);
    o.lf = this.face(g, 'lf', P, H, 'rotateY(-90deg) translateZ(' + Wd / 2 + 'px)', [-1, 0, 0], base, spec);
    o.tp = this.face(g, 'tp', Wd, P, 'rotateX(90deg) translateZ(' + H / 2 + 'px)', [0, -1, 0], base, spec);
    o.bt = this.face(g, 'bt', Wd, P, 'rotateX(-90deg) translateZ(' + H / 2 + 'px)', [0, 1, 0], base, spec);
    return o;
  };
  /* cilindro ao longo do eixo z, de z0 (trás) a z1 (frente) */
  Kit.prototype.cyl = function (parent, cls, x, y, z0, z1, r, N, base, spec, caps) {
    var L = z1 - z0, g = this.group(parent, cls, x, y, (z0 + z1) / 2), o = { g: g, segs: [] };
    var w = 2 * r * Math.tan(Math.PI / N) + .8;
    for (var i = 0; i < N; i++) {
      var a = 360 * i / N, ar = a * R;
      o.segs.push(this.face(g, 'cy', w, L, 'rotateZ(' + a + 'deg) translateY(' + (-r) + 'px) rotateX(90deg)', [Math.sin(ar), -Math.cos(ar), 0], base, spec));
    }
    if (caps !== false) {
      o.front = this.face(g, 'cap', 2 * r, 2 * r, 'translateZ(' + L / 2 + 'px)', [0, 0, 1], caps === 'glass' ? null : base, spec);
      o.back = this.face(g, 'cap', 2 * r, 2 * r, 'rotateY(180deg) translateZ(' + L / 2 + 'px)', [0, 0, -1], base, spec);
    }
    return o;
  };
  /* luz: de cima, da esquerda e da frente. Cor de cada face conforme o ângulo da peça. */
  var LUZ = (function (v) { var m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; })([-.5, -.75, .6]);
  var MEIO = (function () { var v = [LUZ[0], LUZ[1], LUZ[2] + 1], m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; })();
  Kit.prototype.shade = function (tx, ty) {
    var cx = Math.cos(tx), sx = Math.sin(tx), cy = Math.cos(ty), sy = Math.sin(ty);
    for (var i = 0; i < this.faces.length; i++) {
      var f = this.faces[i], n = f.n;
      var x = n[0] * cy + n[2] * sy, y0 = n[1], z0 = -n[0] * sy + n[2] * cy;
      var y = y0 * cx - z0 * sx, z = y0 * sx + z0 * cx;
      if (z < -.05) continue; /* de costas: não aparece */
      var dif = Math.max(0, x * LUZ[0] + y * LUZ[1] + z * LUZ[2]);
      var k = .38 + .9 * dif;
      var sp = f.s ? f.s * Math.pow(Math.max(0, x * MEIO[0] + y * MEIO[1] + z * MEIO[2]), 22) * 255 : 0;
      var c = 'rgb(' + Math.min(255, f.b[0] * k + sp | 0) + ',' + Math.min(255, f.b[1] * k + sp | 0) + ',' + Math.min(255, f.b[2] * k + sp | 0) + ')';
      if (f.c !== c) { f.e.style.backgroundColor = c; f.c = c; }
    }
  };

  /* ================= 1. Gimbal com celular na abertura =================
     Fotos renderizadas (Blender/Cycles) de um gimbal segurando um celular, nas cores da LND,
     em sequência: a rolagem escolhe a foto, como se o conjunto girasse. No fim a câmera chega na tela
     e o Reel da LND toca nela. Computador: 64 quadros + vídeo encaixado na tela. Celular: 32 quadros
     menores, sem vídeo (a tela já vem com o Reel na foto). Reduzir movimento: uma foto parada. */
  function camera() {
    var sec = D.querySelector('[data-c3]');
    if (!sec) return;
    var stage = sec.querySelector('.c3-stage');
    var base = sec.getAttribute('data-quadros');            /* pasta dos quadros */
    var TELA = JSON.parse(sec.getAttribute('data-tela') || '[]'); /* por quadro: 4 cantos da tela (x,y de 0 a 1) + quanto ela encara a tela */
    var N = TELA.length || 64;
    if (RM || !base) { sec.classList.add('c3-parado', 'c3-pronto'); return; }

    var leve = MOB, passo = leve ? 2 : 1, pasta = base + (leve ? 'm/' : 'd/');
    var cv = el('c3-quadro', stage, 'canvas'), ctx = cv.getContext('2d');
    /* no computador, o Reel toca de verdade na tela do celular (no celular fica a imagem já renderizada) */
    var tela = leve ? null : el('c3-tela', stage), video = null, TW = 300, TH = 640;
    if (tela) tela.setAttribute('aria-hidden', 'true');
    var imgs = [], prontos = [], atual = -1, alvoP = 0, curP = 0, laco = 0, vivo = false;
    var nome = function (i) { return pasta + 'f' + (i < 10 ? '0' : '') + i + '.webp'; };
    function carrega(i) {
      if (imgs[i]) return;
      var im = new Image(); imgs[i] = im; im.decoding = 'async';
      im.onload = function () { prontos[i] = true; if (i === 0 || Math.abs(i - alvoI()) <= passo * 2) desenha(true); };
      im.src = nome(i);
    }
    function ordem() { /* primeiro um a cada 8, depois preenche */
      var vistos = {}, seq = [];
      [8, 4, 2, 1].forEach(function (s) { for (var i = 0; i < N; i += s * passo) if (!vistos[i]) { vistos[i] = 1; seq.push(i); } });
      if (!vistos[N - 1]) seq.push(N - 1);
      return seq;
    }
    function alvoI() { return Math.min(N - 1, Math.round(curP * (N - 1) / passo) * passo); }
    var sw = 1, sh = 1;
    function tamanho() {
      var r = stage.getBoundingClientRect(), dpr = Math.min(W.devicePixelRatio || 1, 2);
      sw = r.width; sh = r.width * .84;
      cv.width = Math.round(sw * dpr); cv.height = Math.round(sh * dpr);
      atual = -1; desenha(true);
    }
    /* homografia: leva o retângulo TW x TH para os 4 cantos da tela do celular */
    function quadrilatero(q) {
      var x0 = q[0] * sw, y0 = q[1] * sh, x1 = q[2] * sw, y1 = q[3] * sh, x2 = q[4] * sw, y2 = q[5] * sh, x3 = q[6] * sw, y3 = q[7] * sh;
      var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
      var den = dx1 * dy2 - dx2 * dy1; if (!den) return '';
      var g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
      var a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
      return 'matrix3d(' + [a / TW, d / TW, 0, g / TW, b / TH, e / TH, 0, h / TH, 0, 0, 1, 0, x0, y0, 0, 1].map(function (v) { return +v.toFixed(6); }).join(',') + ')';
    }
    function desenha(forca) {
      var i = alvoI();
      var k = -1;
      for (var d = 0; d < N; d += passo) { if (prontos[i - d]) { k = i - d; break; } if (prontos[i + d]) { k = i + d; break; } }
      if (k < 0 || (k === atual && !forca)) return;
      atual = k;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(imgs[k], 0, 0, cv.width, cv.height);
      var q = TELA[k];
      if (!q) return;
      var op = clamp((q[8] - .9) / .08, 0, 1);
      sec.classList.toggle('c3-fim', op > .6);
      if (!tela) return;
      tela.style.opacity = op.toFixed(3);
      if (op > 0) {
        tela.style.transform = quadrilatero(q);
        if (!video) {
          video = el('', tela, 'video');
          video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto';
          video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
          video.src = sec.getAttribute('data-video');
        }
        if (video.paused && vivo) { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); }
      }
    }
    function progresso() {
      var r = sec.getBoundingClientRect(), vh = W.innerHeight;
      if (leve) return clamp((vh * .85 - r.top) / (r.height + vh * .2), 0, 1);
      return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    }
    function quadro() {
      laco = 0;
      var dlt = alvoP - curP;
      curP = Math.abs(dlt) < .0015 ? alvoP : curP + dlt * .16;
      desenha(false);
      if (curP !== alvoP && vivo) laco = requestAnimationFrame(quadro);
    }
    function rola() { alvoP = progresso(); if (!laco) laco = requestAnimationFrame(quadro); }

    sec.classList.add(leve ? 'c3-leve' : 'c3-cheio');
    var iniciou = false;
    function inicia() {
      if (iniciou) return; iniciou = true;
      tamanho(); alvoP = curP = progresso();
      carrega(alvoI()); ordem().forEach(carrega);
      sec.classList.add('c3-pronto');
    }
    if ('IntersectionObserver' in W) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) inicia(); }, { rootMargin: '900px 0px' }).observe(sec);
      new IntersectionObserver(function (e) {
        vivo = e[0].isIntersecting;
        if (vivo) rola(); else if (video) video.pause();
      }, { rootMargin: '100px 0px' }).observe(sec);
    } else { vivo = true; inicia(); }
    W.addEventListener('scroll', function () { if (vivo && iniciou) rola(); }, { passive: true });
    var rt = 0;
    W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (iniciou) { tamanho(); rola(); } }, 150); }, { passive: true });
  }

  /* ================= 2. Cards dos planos com profundidade ================= */
  function planos() {
    var grade = D.querySelector('.plans-grid');
    if (!grade || RM) return;
    var cards = grade.querySelectorAll('.plan');
    if (!cards.length) return;
    grade.classList.add('p3-on');
    var lim = MOB ? 6 : 11;
    Array.prototype.forEach.call(cards, function (c, i) {
      c.style.setProperty('--i', i);
      var brilho = el('p3-brilho', c, 'span'); brilho.setAttribute('aria-hidden', 'true');
      var raf = 0, ultimo = null;
      function inclina() {
        raf = 0; if (!ultimo) return;
        var r = c.getBoundingClientRect();
        var x = clamp((ultimo.x - r.left) / r.width, 0, 1) - .5, y = clamp((ultimo.y - r.top) / r.height, 0, 1) - .5;
        c.style.setProperty('--rx', (-y * lim).toFixed(2) + 'deg');
        c.style.setProperty('--ry', (x * lim * 1.1).toFixed(2) + 'deg');
        c.style.setProperty('--gx', ((x + .5) * 100).toFixed(1) + '%');
        c.style.setProperty('--gy', ((y + .5) * 100).toFixed(1) + '%');
      }
      function mexe(e) { ultimo = { x: e.clientX, y: e.clientY }; c.classList.add('p3-hot'); if (!raf) raf = requestAnimationFrame(inclina); }
      function solta() { ultimo = null; c.classList.remove('p3-hot'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }
      c.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.pointerType === 'pen' || c.classList.contains('p3-toque')) mexe(e); });
      c.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') { c.classList.add('p3-toque'); mexe(e); } });
      var fimToque = function () { c.classList.remove('p3-toque'); solta(); };
      c.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') setTimeout(fimToque, 180); });
      c.addEventListener('pointercancel', fimToque);
      c.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') solta(); });
    });
    /* entrada: os cards levantam da mesa um depois do outro */
    if ('IntersectionObserver' in W) {
      grade.classList.add('p3-pre');
      var io = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        io.disconnect();
        grade.classList.add('p3-entra');
        setTimeout(function () { grade.classList.remove('p3-pre', 'p3-entra'); }, 1500);
      }, { threshold: .18 });
      io.observe(grade);
    }
  }

  /* ================= 3. Claquete no Trabalhe Conosco ================= */
  function claquete() {
    var box = D.querySelector('[data-k3]');
    if (!box) return;
    var form = D.getElementById(box.getAttribute('data-k3')) || box;
    var kit = new Kit();
    var obj = el('k3-obj', box);
    /* sem reiluminar: cores fixas pelo CSS (é uma peça só, sem precisar do custo) */
    var quadro = kit.box(obj, 'k3-quadro', 0, 0, 0, 300, 196, 12, null);
    var hoje = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    quadro.fr.innerHTML =
      '<div class="k3-lousa">' +
      '<div class="k3-l k3-prod"><small>Produção</small><b>LND Produções</b></div>' +
      '<div class="k3-l k3-tres"><span><small>Rolo</small><b>01</b></span><span><small>Cena</small><b>05</b></span><span><small>Take</small><b>01</b></span></div>' +
      '<div class="k3-l k3-elenco"><small>Elenco</small><b>Você</b></div>' +
      '<div class="k3-l k3-pe"><span>Data <b>' + p2(hoje.getDate()) + '.' + p2(hoje.getMonth() + 1) + '.' + String(hoje.getFullYear()).slice(2) + '</b></span><span>Rio de Janeiro</span></div>' +
      '</div>';
    var baixo = kit.box(obj, 'k3-ripa k3-baixo', 0, -113, 0, 300, 30, 12, null);
    var dob = kit.group(obj, 'k3-dob', -150, -128, 0, ' rotateZ(var(--ka))');
    var cima = kit.box(dob, 'k3-ripa k3-cima', 150, -15, 0, 300, 30, 12, null);
    el('k3-pino', obj, 'span');
    var sombra = el('k3-sombra', box);

    if (RM) { box.classList.add('k3-fechada', 'k3-pronto'); return; }
    box.classList.add('k3-pronto');
    if (!('IntersectionObserver' in W)) { box.classList.add('k3-fechada'); return; }

    var fechada = false;
    function bate(sim) {
      if (sim === fechada) return;
      fechada = sim;
      box.classList.toggle('k3-fechada', sim);
      if (sim) { box.classList.remove('k3-bate'); void box.offsetWidth; box.classList.add('k3-bate'); }
    }
    /* fecha quando o formulário chega na tela */
    new IntersectionObserver(function (e) {
      var en = e[0];
      if (en.isIntersecting) bate(true);
      else if (en.boundingClientRect.top > 0) bate(false); /* voltou para cima: abre de novo */
    }, { rootMargin: MOB ? '0px 0px -18% 0px' : '0px 0px -38% 0px' }).observe(form);

    if (MOB) return; /* celular: só abre e fecha */
    /* computador: abre mais conforme o formulário se aproxima e a peça gira um pouco */
    var vis = false, pend = false;
    function rola() {
      pend = false;
      var r = box.getBoundingClientRect(), vh = W.innerHeight;
      var p = clamp((vh - r.top) / (vh * .9), 0, 1);
      box.style.setProperty('--ka', (-10 - 26 * p).toFixed(2) + 'deg');
      box.style.setProperty('--ky', (-34 + 18 * p).toFixed(2) + 'deg');
      box.style.setProperty('--kx', (14 - 8 * p).toFixed(2) + 'deg');
    }
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) rola(); }, { rootMargin: '120px' }).observe(box);
    W.addEventListener('scroll', function () { if (vis && !pend) { pend = true; requestAnimationFrame(rola); } }, { passive: true });
    rola();
  }

  function inicia() {
    try { camera(); } catch (e) { }
    try { planos(); } catch (e) { }
    try { claquete(); } catch (e) { }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
