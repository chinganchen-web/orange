// 友伴做伙 樂齡動一動：讓網頁可以「加到主畫面」並在網路不穩時也能開。
// 動作辨識的模型與程式庫很大、不會變，存一次就直接用；其他檔案先上網拿最新的，沒網路才用存下來的。
const CACHE = 'ldd-v1';
const BIG = /\/(models|wasm)\/|vision_bundle\.js$/;
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (BIG.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: /version\.json$/.test(url.pathname) ? false : true }).then(r => r || caches.match('./'))));
});
