const V = 'iqm-v4', FILES = ['./', 'index.html', 'manifest.webmanifest', '4-icon-192.png', '5-icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.all(FILES.map(f => c.add(f).catch(() => null)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const r = await fetch(req, { cache: 'no-store' });
        const c = await caches.open(V);
        c.put(req, r.clone()).catch(() => {});
        return r;
      } catch (_) {
        return (await caches.match(req)) || (await caches.match(new URL('index.html', self.location.href).href)) || Response.error();
      }
    })());
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).catch(() => Response.error())));
});
