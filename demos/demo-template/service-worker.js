/*
 * Copy-safe offline shell. Scope and cache ownership come from registration,
 * never from a template slug or a manually copied cache name.
 * Change BUILD and the corresponding asset versions for each app release.
 */
const BUILD = '20270102-2';
const BASE = new URL(self.registration.scope);
const PREFIX = 'salmon-demo-shell:' + encodeURIComponent(BASE.pathname) + ':';
const CACHE = PREFIX + BUILD;
const SHARED_VERSION = '20270102-1';
const HOME = new URL('./', BASE).href;
const INDEX = new URL('index.html', BASE).href;
const SHELL = [
  './', './index.html',
  './styles.css?v=' + BUILD, './app.js?v=' + BUILD, './site-config.js?v=' + BUILD,
  './manifest.webmanifest?v=' + BUILD, './icon.svg?v=' + BUILD,
  './icon-192.png?v=' + BUILD, './icon-512.png?v=' + BUILD,
  '../shared/demo-return.css', '../shared/demo-return.js',
  '../shared/demo-support.css', '../shared/demo-support.js',
  '../shared/demo-share.css?v=' + SHARED_VERSION,
  '../shared/demo-share.js?v=' + SHARED_VERSION
  // Add this app's public offline assets here. Never include private/session data.
];
const URLS = new Set(SHELL.map(file => new URL(file, BASE).href));

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll([...URLS].map(url => new Request(url, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  // Other apps (including their copies of shared assets) own different caches.
  for (const key of await caches.keys()) {
    if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  }
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== BASE.origin) return;

  const home = request.mode === 'navigate' &&
    (url.pathname === BASE.pathname || url.pathname === new URL(INDEX).pathname);
  // Only serve this shell and explicitly listed public assets. Unknown paths,
  // API requests and sibling apps must not be cached or receive our HTML.
  if (!home && !URLS.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (!home) {
      const cached = await cache.match(url.href);
      return cached || fetch(request);
    }
    // Online navigation stays current. Offline uses the coherent precached shell.
    // Do not overwrite that shell with a newer or query-specific HTML response.
    try {
      return await fetch(request);
    } catch {
      return (await cache.match(HOME)) || (await cache.match(INDEX)) || Response.error();
    }
  })());
});
