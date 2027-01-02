const CACHE_NAME = 'salmon-demo-template-v1-share1';
const APP_SHELL = ["/demos/shared/demo-share.css?v=20270102-1", "/demos/shared/demo-share.js?v=20270102-1",
  './',
  './index.html',
  './styles.css?v=20260911-1016',
  './app.js?v=20260911-1016',
  './site-config.js?v=20260911-1016',
  './manifest.webmanifest',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith("salmon-demo-template-") && key !== CACHE_NAME).map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || (!url.pathname.startsWith('/demos/demo-template/') && !["/demos/shared/demo-share.css","/demos/shared/demo-share.js"].includes(url.pathname))) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === 'navigate') return caches.match('./') || caches.match('./index.html');
        throw new Error('Offline resource unavailable');
      })
  );
});
