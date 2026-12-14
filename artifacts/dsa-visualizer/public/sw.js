/* dsa-trace service worker: cache-first for same-origin static assets so
 * the app shell, sheet data, and solutions keep working offline.
 * API calls (/api/*) always go to the network. */
const CACHE = "dsa-trace-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    (async () => {
      const cached = await caches.match(event.request, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const res = await fetch(event.request);
        if (res.ok) {
          const copy = res.clone();
          const cache = await caches.open(CACHE);
          cache.put(event.request, copy);
        }
        return res;
      } catch (err) {
        if (event.request.mode === "navigate") {
          const index = await caches.match("/index.html");
          if (index) return index;
        }
        throw err;
      }
    })(),
  );
});
