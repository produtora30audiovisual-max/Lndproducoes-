/* Aplicativos LND (PWA): aviso de "Instalar aplicativo" e registro do service worker.
   Configuração em window.LND_APP = { nome, key, sw, scope, antes }.
   Exceção do congelamento decidida pelo Léo em 28/12/2026: não muda nada do painel, só mostra o aviso. */
(function () {
  var C = window.LND_APP; if (!C || C.iniciado) return; C.iniciado = true;
  var D = document, W = window, LS = W.localStorage;
  var mm = function (q) { try { return W.matchMedia(q).matches; } catch (e) { return false; } };
  var noApp = mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || mm('(display-mode: minimal-ui)') || W.navigator.standalone === true;
  if ('serviceWorker' in W.navigator) W.addEventListener('load', function () { W.navigator.serviceWorker.register(C.sw, { scope: C.scope }).catch(function () {}); });
  var K = C.key + '_instalado', ler = function () { try { return LS.getItem(K); } catch (e) { return null; } }, gravar = function () { try { LS.setItem(K, String(Date.now())); } catch (e) {} };
  if (noApp) { gravar(); D.documentElement.classList.add('lnd-no-app'); return; }
  var ua = W.navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && W.navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  var forcar = /[?&]app-teste=(ios|android)/.exec(W.location.search); if (forcar) { ios = forcar[1] === 'ios'; android = !ios; }
  if (!ios && !android) return; // no computador o aviso não aparece
  if (ler() && !forcar) return;  // já instalou (ou disse que já instalou) neste aparelho
  var dentroApp = /FBAN|FBAV|Instagram|Line\//.test(ua), safari = ios && /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  var prompt = null, box = null;
  var css = '.lnd-inst{max-width:620px;margin:14px auto 0;padding:0 14px}.lnd-inst .in{background:var(--card,#fff);border:1px solid var(--line,#e2e2de);border-left:4px solid #e10600;border-radius:18px;padding:14px 16px;display:grid;gap:10px;font:15px/1.45 Archivo,system-ui,sans-serif;color:var(--ink,#111);animation:lndInst .45s ease both}' +
    '.lnd-inst .tp{display:flex;gap:12px;align-items:center}.lnd-inst img{width:44px;height:44px;border-radius:11px;flex:none}.lnd-inst h2{margin:0;font-size:17px;line-height:1.2}.lnd-inst p{margin:0;color:var(--mut,#555);font-size:14px}' +
    '.lnd-inst ol{margin:0;padding-left:22px;display:grid;gap:4px;font-size:15px}.lnd-inst b{color:var(--ink,#111)}.lnd-inst .bt{display:flex;gap:8px;flex-wrap:wrap}' +
    '.lnd-inst button{font:800 15px Archivo,system-ui,sans-serif;min-height:46px;border-radius:12px;border:1px solid #e10600;background:#e10600;color:#fff;padding:0 16px;cursor:pointer;flex:1 1 150px}' +
    '.lnd-inst button.sec{background:var(--card,#fff);color:var(--ink,#111);border-color:var(--line,#e2e2de);flex:0 1 auto}@keyframes lndInst{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.lnd-inst .in{animation:none}}';
  function passos() {
    if (ios) return '<ol>' + (safari ? '' : '<li>Abra este link no <b>Safari</b>.</li>') +
      '<li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Toque em <b>Adicionar à Tela de Início</b> e depois em <b>Adicionar</b>.</li><li>Abra pelo ícone <b>' + C.nome + '</b>.</li></ol>';
    if (prompt) return '<p>Toque em <b>Instalar agora</b> e confirme. O ícone <b>' + C.nome + '</b> aparece na tela do celular.</p>';
    return '<ol>' + (dentroApp ? '<li>Toque em <b>⋮</b> e em <b>Abrir no Chrome</b>.</li>' : '<li>Se abriu dentro do WhatsApp, toque em <b>⋮</b> e em <b>Abrir no Chrome</b>.</li>') +
      '<li>No Chrome, toque em <b>⋮</b> no canto de cima.</li><li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li><li>Abra pelo ícone <b>' + C.nome + '</b>.</li></ol>';
  }
  function desenha() {
    if (!box) return;
    box.innerHTML = '<div class="in" role="region" aria-label="Instalar aplicativo"><div class="tp"><img src="' + C.icone + '" alt=""><div><h2>Instalar aplicativo ' + C.nome + '</h2><p>Leva menos de um minuto e é grátis, sem loja.</p></div></div>' + passos() +
      '<div class="bt">' + (prompt ? '<button type="button" data-inst="sim">Instalar agora</button>' : '') + '<button type="button" class="sec" data-inst="ja">Já instalei</button></div></div>';
  }
  function some() { gravar(); if (box) box.remove(); box = null; }
  function mostra() {
    if (box) return desenha();
    var st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);
    box = D.createElement('div'); box.className = 'lnd-inst'; box.id = 'lndInstalar';
    var ref = C.antes ? D.querySelector(C.antes) : null;
    if (ref && ref.parentNode) ref.parentNode.insertBefore(box, ref); else D.body.insertBefore(box, D.body.firstChild);
    desenha();
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-inst]'); if (!b) return;
      if (b.dataset.inst === 'ja') return some();
      if (prompt) { var p = prompt; prompt = null; p.prompt(); (p.userChoice || Promise.resolve({})).then(function (r) { if (r && r.outcome === 'accepted') some(); else desenha(); }); }
    });
  }
  W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); if (ios) return; prompt = e; desenha(); }); // no iPhone a instalação é sempre pelo Compartilhar
  W.addEventListener('appinstalled', some);
  var vai = function () { if (!C.esperar || C.pedido) mostra(); }; // esperar: a página pede o aviso quando estiver pronta (C.pedido)
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', vai); else vai();
  C.mostrar = mostra; C.esconder = function () { if (box) box.remove(); box = null; };
})();
