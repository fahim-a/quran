const STATIC_CACHE = 'quran-static-v51';
const DATA_CACHE = 'quran-data-v6';
const CORE_ASSETS = [
  './',
  './manifest.webmanifest',
  './icon.svg',
];

const FONT_ORIGINS = new Set(['https://fonts.googleapis.com', 'https://fonts.gstatic.com']);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== STATIC_CACHE && k !== DATA_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFont = FONT_ORIGINS.has(url.origin);
  if (!isSameOrigin && !isGoogleFont) return;

  // Network-first for HTML navigation (normalize cache key to ./ to avoid Pages /index.html 308 redirects)
  if (isSameOrigin && request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.status === 200 && !res.redirected) {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((c) => c.put('./', copy));
          }
          return res;
        })
        .catch(() => {
          if (url.pathname.slice(1).includes('/')) {
            const m = url.pathname.match(/^\/(\d{1,3})(?:[:/](\d{1,3}))?\/?$/);
            const target = m
              ? `${m[2] && Number(m[2]) >= 1 ? `/${Number(m[1])}:${Number(m[2])}` : `/${Number(m[1])}`}${url.search}`
              : '/';
            return Response.redirect(new URL(target, url.origin).toString(), 302);
          }
          return caches.match('./').then((r) => {
            if (!r) return new Response('', { status: 503, statusText: 'Offline' });
            return r.redirected
              ? new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers })
              : r;
          });
        })
    );
    return;
  }

  const isDataJson = isSameOrigin && url.pathname.includes('/data/');
  const targetCache = isGoogleFont || isDataJson ? DATA_CACHE : STATIC_CACHE;

  event.respondWith(
    caches.match(request).then((rawCached) => {
      // An opaque (no-cors) cached entry cannot satisfy a CORS fetch(); refetch in that case.
      const cached =
        rawCached && (rawCached.type !== 'opaque' || request.mode === 'no-cors')
          ? rawCached
          : null;
      if (cached && !isDataJson) {
        return cached;
      }
      const networkFetch = fetch(request).then((res) => {
        if (res.status === 200 || (isGoogleFont && res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(targetCache).then((c) => c.put(request, copy));
        }
        return res;
      });

      if (cached) {
        // Stale-while-revalidate for /data/*.json so updates propagate smoothly
        event.waitUntil(networkFetch.catch(() => {}));
        return cached;
      }
      return networkFetch.catch(
        () => new Response('', { status: 503, statusText: 'Offline' })
      );
    })
  );
});
