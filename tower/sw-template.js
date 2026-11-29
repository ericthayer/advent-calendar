// Filled in at build time by vite.config.ts.
const CACHE = 'advent-tower-__VERSION__';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // cache: 'reload' skips the HTTP cache, so a fresh deploy is never
      // precached from a stale copy of the page.
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('advent-tower-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // ignoreVary: a host that sends "Vary: Origin" must not make the cached
      // copy miss just because the page asks with different headers.
      const cached = await cache.match(request.mode === 'navigate' ? './' : request, { ignoreVary: true });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        // Whole responses only: a partial (206) video range cannot be replayed from cache.
        if (response.status === 200) cache.put(request, response.clone());
        return response;
      } catch {
        return Response.error();
      }
    })(),
  );
});
