const CACHE_VERSION = "nebulora-v20261230e";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./animations.css",
  "./app.js",
  "./sky.js",
  "./living-scene.js",
  "./events.js",
  "./quotes.js",
  "./typography.js",
  "./icons.js",
  "./manifest.webmanifest",
  "./assets/logo/logo-nebulora-mark.png",
  "./assets/logo/icon-192.png",
  "./assets/logo/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // HTML / CSS / JS: network-first so updates land immediately, offline falls back to cache
  if (req.mode === "navigate" || /\.(html|css|js|webmanifest)(\?|$)/.test(url.pathname + url.search)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((m) => m || caches.match("./index.html")))
    );
    return;
  }

  // Static images/audio: cache-first with background refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
