// 有網路就拿最新版；3 秒沒回應或離線就用手機裡的版本（健身房地下室也能查教學）
importScripts('precache.js');
const CACHE = 'fit-v3';
const SHELL = ['./', 'index.html', 'style.css', 'data.js', 'foods.js', 'precache.js', 'figure.js', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => { await c.addAll(SHELL); await Promise.allSettled(self.IMAGES.map(u => c.add(u))); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fit-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (url.pathname.includes('/images/')) { const hit = await cache.match(e.request); if (hit) return hit; } // 圖片不會變，直接用手機裡的
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(() => r(hit), 3000))]);
  })());
});
