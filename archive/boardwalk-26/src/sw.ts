/// <reference lib="webworker" />
/* Offline-first service worker. Build replaces the two placeholders. */

const sw = self as unknown as ServiceWorkerGlobalScope;
const VERSION = '__VERSION__';
const PRECACHE: string[] = ['__PRECACHE__'];
const CACHE = `bw26-${VERSION}`;

sw.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => sw.skipWaiting()),
  );
});

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('bw26-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => sw.clients.claim()),
  );
});

sw.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== sw.location.origin) return;

  if (req.mode === 'navigate') {
    // Network first so content updates land; cached shell when offline.
    event.respondWith(
      fetch(req).catch(async () => (await caches.match('./index.html')) ?? Response.error()),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ??
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            void caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
