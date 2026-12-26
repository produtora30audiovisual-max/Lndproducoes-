/* Google Analytics do site público da LND (26/12, Léo): eventos de contato e aviso de cookies.
   A etiqueta (G-813GD784TP) é configurada no <head> de cada página pública; este arquivo só soma:
   - clique_whatsapp: qualquer link para o WhatsApp (wa.me / api.whatsapp.com)
   - solicitar_gravacao: botões "Solicitar gravação"
   - pedido_orcamento: chamado pelas páginas quando o formulário de orçamento/pedido é enviado (window.lndEvento)
   Cada evento leva pagina_origem (só o caminho da página, sem códigos nem dados de cliente) e a seção de onde veio.
   Não entra no /sistema nem nas páginas de link do cliente (cadastro, contrato, entrega, aprovar, etc.). */
(function(){
  var W = window, D = document;
  function pagina(){ return location.pathname || '/'; }
  W.lndEvento = function(nome, extra){
    try{
      if(!W.gtag) return;
      var p = {pagina_origem: pagina()};
      if(extra) for(var k in extra) if(Object.prototype.hasOwnProperty.call(extra, k)) p[k] = extra[k];
      W.gtag('event', nome, p);
    }catch(_){}
  };
  function secao(a){
    if(a.classList && a.classList.contains('whatsapp-fab')) return 'botao-verde';
    var s = a.closest && a.closest('section[id], header, footer, nav');
    return s ? (s.id || s.tagName.toLowerCase()) : 'pagina';
  }
  D.addEventListener('click', function(e){
    var a = e.target && e.target.closest && e.target.closest('a,button'); if(!a) return;
    var href = a.getAttribute('href') || '', txt = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    var info = {secao: secao(a), texto: txt};
    if(a.hasAttribute('data-solicitar') || /solicitar\s+grava/i.test(txt)) W.lndEvento('solicitar_gravacao', info);
    if(/(^|\/\/)(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href)) W.lndEvento('clique_whatsapp', info);
  }, true);

  /* aviso de cookies: simples, não trava a navegação, some com "Entendi" e não volta neste aparelho */
  var CHAVE = 'lnd-cookies-ok';
  try{ if(localStorage.getItem(CHAVE)) return; }catch(_){}
  function mostra(){
    if(D.getElementById('lndCookies')) return;
    var st = D.createElement('style');
    st.textContent = '#lndCookies{position:fixed;left:12px;right:88px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:90;max-width:440px;'
      + 'display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:rgba(18,16,17,.96);color:#f7f5f2;'
      + 'border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 13px/1.45 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;'
      + 'opacity:0;transform:translateY(8px);transition:opacity .45s ease,transform .45s ease}'
      + '#lndCookies.on{opacity:1;transform:none}'
      + '#lndCookies p{margin:0;flex:1}#lndCookies a{color:#f7f5f2;text-decoration:underline}'
      + '#lndCookies button{flex:none;border:0;border-radius:999px;padding:8px 14px;background:#f7f5f2;color:#121011;font:700 13px/1 Inter,system-ui,sans-serif;cursor:pointer}'
      + '@media (prefers-reduced-motion:reduce){#lndCookies{transition:none;transform:none}}'
      + '@media print{#lndCookies{display:none}}';
    D.head.appendChild(st);
    var c = D.createElement('div'); c.id = 'lndCookies'; c.setAttribute('role', 'region'); c.setAttribute('aria-label', 'Aviso de cookies');
    c.innerHTML = '<p>Usamos cookies para medir as visitas do site. <a href="/privacidade/#cookies">Saiba mais</a></p><button type="button">Entendi</button>';
    c.querySelector('button').addEventListener('click', function(){
      try{ localStorage.setItem(CHAVE, '1'); }catch(_){}
      c.classList.remove('on'); setTimeout(function(){ c.remove(); }, 450);
    });
    D.body.appendChild(c);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.classList.add('on'); }); });
  }
  if(D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function(){ setTimeout(mostra, 1200); });
  else setTimeout(mostra, 1200);
})();
