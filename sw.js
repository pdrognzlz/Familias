// Permite abrir la app sin conexión o con mala cobertura. Primero intenta la versión nueva;
// si tarda más de 2,5 s, falla o GitHub responde con error, abre la guardada.
const CACHE = 'familias-2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'apple-touch-icon.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.delete('familias-1').then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // la API de GitHub va siempre directa
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const red = fetch(e.request.url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) { const copia = r.clone(); await (await caches.open(CACHE)).put(key, copia); }
    return r;
  });
  e.waitUntil(red.catch(() => {}));
  e.respondWith((async () => {
    const guardada = await (await caches.open(CACHE)).match(key);
    if (!guardada) return red;
    return Promise.race([red.then(r => r.ok ? r : guardada, () => guardada), new Promise(ok => setTimeout(() => ok(guardada), 2500))]);
  })());
});
