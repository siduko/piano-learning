// Service worker tối giản: cache-first cho tài nguyên tĩnh để dùng offline.
const CACHE = "piano-hoc-v2";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  // kiểm tra phiên bản không bao giờ đi qua cache
  if (new URL(req.url).pathname.endsWith("/version.json")) return;
  // danh mục thư viện luôn lấy mới nếu có mạng
  const fresh = req.url.includes("/library/");
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      const net = fetch(req)
        .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => hit);
      return fresh ? (await net) || hit : hit || net;
    })(),
  );
});
