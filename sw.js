const CACHE="ajedrez-local-v13";
const FILES=["./","./index.html","./chess.min.js","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE);await Promise.all(FILES.map(async f=>{try{await cache.add(f);}catch(e){}}));})());
});
self.addEventListener("message",event=>{if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting();});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith("ajedrez-local-")&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const u=new URL(event.request.url);if(u.origin!==self.location.origin)return;
 if(event.request.mode==="navigate"){
  event.respondWith((async()=>{try{return await fetch(event.request,{cache:"no-store"});}catch(e){return (await caches.match("./index.html"))||Response.error();}})());return;
 }
 event.respondWith((async()=>{const c=await caches.match(event.request);if(c)return c;try{const r=await fetch(event.request);if(r.ok){const cache=await caches.open(CACHE);cache.put(event.request,r.clone());}return r;}catch(e){return Response.error();}})());
});
