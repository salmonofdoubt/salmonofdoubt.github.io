/* Catalogue only. Do not cache, redirect or replace child app navigations. */
const PREFIX='salmon-catalogue-';
const CACHE=PREFIX+'v20270102-1';
const BASE=new URL(self.registration.scope);
const SHELL=[
  './','./index.html','./launcher.css?v=20270102-1','./launcher.js?v=20270102-1',
  './catalog.js?v=20270102-1','./manifest.webmanifest','./app-icon.svg',
  './app-icon-192.png','./app-icon-512.png','./shared/demo-support.css',
  './shared/demo-support.js','./shared/demo-share.css?v=20270102-1','./shared/demo-share.js?v=20270102-1'
];
const URLS=new Set(SHELL.map(path=>new URL(path,BASE).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll([...URLS]);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==BASE.origin)return;
  const home=request.mode==='navigate'&&(url.pathname===BASE.pathname||url.pathname===new URL('index.html',BASE).pathname);
  if(!home&&!URLS.has(url.href))return;
  // A catalogue page with an ID query still resolves to the same offline shell.
  const key=home?new URL('./',BASE).href:url.href;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try {
      const response=await fetch(request);
      if(response.ok)await cache.put(key,response.clone());
      return response;
    } catch {
      return (await cache.match(key))||Response.error();
    }
  })());
});
