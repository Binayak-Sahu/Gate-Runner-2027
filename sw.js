/* Offline-first cache. Bump CACHE when you ship a change. */
const CACHE = 'gate-runner-v5';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './assets/favicon.svg',
  './assets/icon-180.png', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable-512.png',
  './styles/tokens.css', './styles/base.css', './styles/layout.css', './styles/components.css',
  './styles/dashboard.css', './styles/gates.css', './styles/themes/herbal.css', './styles/themes/labour.css', './styles/themes/cyber.css',
  './assets/leaf.svg', './assets/leaf-faint.svg', './assets/hardhat.svg',
  './js/config.js', './js/seed.js', './js/data/formulas.js', './js/data/pyq.js', './js/ui.js',
  './js/merge.js', './js/store.js', './js/sync.js', './js/engine.js', './js/charts.js',
  './js/views.js', './js/dashboard.js', './js/sheet.js', './js/gates.js', './js/modals.js',
  './js/router.js', './js/app.js'
];
/* Question images (assets/pyq/) are cached the first time each is shown. */

self.addEventListener('install', e => {
  /* cache: 'reload' skips the browser's own HTTP cache, so an update
     never stores yesterday's files under today's version. */
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Same-origin: cache first, refresh in the background.
   Cross-origin (fonts): network first, fall back to whatever we cached. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  /* The shared board is live data. Never serve it from cache — a stale
     board is worse than no board. */
  if (url.pathname.startsWith('/.netlify/')) return;

  const sameOrigin = url.origin === location.origin;

  /* Every page address (/, /rana, /formulas…) is the same index.html:
     try the network, fall back to the cached copy when offline. */
  if (sameOrigin && e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.match('./index.html')));
    return;
  }

  if (sameOrigin) {
    e.respondWith(
      caches.match(e.request).then(hit => {
        const net = fetch(e.request).then(res => {
          if (res && res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  } else {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
        return res;
      }).catch(() => caches.match(e.request))
    );
  }
});
