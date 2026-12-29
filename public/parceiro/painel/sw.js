/* Service worker dos aplicativos LND (PWA). Não guarda nada: painel e dados vêm sempre da internet,
   para ninguém ver versão velha nem dado de outra pessoa. Só mostra um aviso quando o celular está sem internet.
   Mexe apenas na abertura das páginas (navegação); uploads, chamadas ao sistema e arquivos passam direto. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
/* Toque de chamado com o app fechado (Web Push, 29/12/2026): o servidor manda, o celular toca e vibra.
   O som é o do aparelho (o sistema não deixa som próprio em aviso fechado); a vibração vai no padrão do alerta.
   Tocar no aviso abre o painel direto no chamado, onde a tela grande Aceitar/Recusar espera. */
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { corpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || '🔴 Novo chamado LND', {
    body: d.corpo || 'Tem um chamado novo para você na Rede de Parceiros.',
    icon: '/assets/app/parceiro-192-cd3131df4b.png',
    badge: '/assets/app/parceiro-192-cd3131df4b.png',
    tag: d.tag || 'chamado-lnd',
    renotify: true,
    requireInteraction: true,
    vibrate: [350, 120, 350, 120, 600, 200, 350, 120, 600],
    timestamp: Date.now(),
    data: { url: d.url || '/parceiro/painel/' },
    actions: [{ action: 'abrir', title: 'Abrir o chamado' }]
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/parceiro/painel/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].url.indexOf('/parceiro/painel/') >= 0 && 'focus' in lista[i]) { lista[i].navigate(url).catch(function () {}); return lista[i].focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
/* Se o serviço de push trocar a inscrição, renova com a mesma chave; o painel reenvia a inscrição ao servidor quando abre. */
self.addEventListener('pushsubscriptionchange', function (e) {
  var chave = e.oldSubscription && e.oldSubscription.options && e.oldSubscription.options.applicationServerKey;
  if (chave) e.waitUntil(self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chave }).catch(function () {}));
});
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b0b0b"><title>Sem internet · LND</title>' +
      '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0b;color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px}b{color:#fb0101}button{margin-top:16px;font:700 16px system-ui;min-height:48px;padding:0 22px;border-radius:12px;border:0;background:#e10600;color:#fff}</style></head>' +
      '<body><div><p><b>●</b> Sem internet agora.</p><p>Assim que o sinal voltar, toque em Tentar de novo.</p><button onclick="location.reload()">Tentar de novo</button></div></body></html>',
      { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  }));
});
