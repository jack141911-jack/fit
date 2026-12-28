// 有網路就拿最新版；3 秒沒回應或離線就用手機裡的版本（健身房地下室也能查教學）
importScripts('precache.js');
const CACHE = 'fit-v25-fingers';
const SHELL = ['./', 'index.html', 'style.css', 'data.js', 'foods.js', 'precache.js', 'figure.js', 'app.js', 'lessons/figs.js', 'lessons/dim.js', 'lessons/base.js', 'lessons/push.js', 'lessons/pull.js', 'lessons/arms.js', 'lessons/legs.js', 'lessons/core.js', 'lessons/cardio.js', 'lessons/fly.js', 'lessons/teach.js', 'lessons/teach.css', 'lessons/setup.js', 'lessons/guide.js', 'lessons/player/equipment.js', 'lessons/player/index.html', 'lessons/player/model.js', 'lessons/player/studio.js', 'lessons/player/textures.js', 'lessons/player/pose.html', 'lessons/player/pose.js', 'lessons/player/gear.js', 'lessons/player/catalog.js', 'lessons/player/three.min.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'videos/pec-deck-fly.jpg'];
// 看過的官網照片留在這支手機裡，沒網路也看得到。名字不用 fit- 開頭，改版清舊檔時才不會一起清掉
const PHOTOS = 'photos-1', CORS = ['assets.jhtbrand.co', 'cdn.shopify.com', 'assaultfit.com'], HOSTS = [...CORS, 'www.lifefitness.com', 'www.concept2.com'];
async function photo(req, host) {
  const box = await caches.open(PHOTOS), hit = await box.match(req.url); if (hit) return hit;
  // CORS 這幾家通常看得到有沒有成功，成功才留（Matrix 有時不給看，就照一般方式載入，不能因此讓照片出不來）；Hammer Strength、Concept2 的官網不給看，先留著，打不開時由 app.js 丟掉
  const net = (CORS.includes(host) ? fetch(req.url, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(req)) : fetch(req)).then(r => { if (r.ok || r.type === 'opaque') box.put(req.url, r.clone()).catch(() => {}); return r; });
  net.catch(() => {});
  const near = host !== 'www.concept2.com' && await box.match(req.url, { ignoreSearch: true }); // 同一張照片的另一種大小
  return near ? Promise.race([net.catch(() => near), new Promise(r => setTimeout(() => r(near), 3000))]) : net;
}
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => { await c.addAll(SHELL); await Promise.allSettled(self.IMAGES.map(u => c.add(u))); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fit-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'GET' && e.request.destination === 'image' && HOSTS.includes(url.hostname)) return e.respondWith(photo(e.request, url.hostname));
  if (url.pathname.endsWith('/videos/pec-deck-fly.mp4')) return; // 影片分段請求交給瀏覽器，避免把 206 回應寫入快取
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
