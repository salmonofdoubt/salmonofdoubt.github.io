const CACHE_VERSION = "bird-radar-v36-share1";
const APP_SHELL_CACHE = `${CACHE_VERSION}-shell`;
const DATA_CACHE = `${CACHE_VERSION}-data`;

const APP_SHELL = ["/demos/shared/demo-share.css?v=20270102-1", "/demos/shared/demo-share.js?v=20270102-1",
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./recent.html",
  "./recent.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./data/app-status.json",
  "./data/validation.json",
  "./data/habitat-zones.geojson"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(APP_SHELL_CACHE).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith("bird-radar-") && ![APP_SHELL_CACHE, DATA_CACHE].includes(key))
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);

  if (requestUrl.pathname.includes("/demos/birds/data/")) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  if (requestUrl.origin === location.origin) {
    event.respondWith(cacheFirst(event.request));
  }
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  const cache = await caches.open(APP_SHELL_CACHE);
  cache.put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(DATA_CACHE);
    cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;

    return new Response(
      JSON.stringify({
        status: "offline",
        message: "Offline and no cached data are available yet."
      }),
      {
        status: 503,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}
