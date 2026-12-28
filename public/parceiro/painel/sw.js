/* Service worker dos aplicativos LND (PWA). Não guarda nada: painel e dados vêm sempre da internet,
   para ninguém ver versão velha nem dado de outra pessoa. Só mostra um aviso quando o celular está sem internet.
   Mexe apenas na abertura das páginas (navegação); uploads, chamadas ao sistema e arquivos passam direto. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b0b0b"><title>Sem internet · LND</title>' +
      '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0b;color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px}b{color:#fb0101}button{margin-top:16px;font:700 16px system-ui;min-height:48px;padding:0 22px;border-radius:12px;border:0;background:#e10600;color:#fff}</style></head>' +
      '<body><div><p><b>●</b> Sem internet agora.</p><p>Assim que o sinal voltar, toque em Tentar de novo.</p><button onclick="location.reload()">Tentar de novo</button></div></body></html>',
      { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  }));
});
