// Red primero (siempre comprobando si hay versión nueva); sin conexión usa la última copia guardada.
const CACHE='ora23-v11';
const LOCAL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./favicon.png','./apple-touch-icon.png'];
const CDN=['https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
 'https://cdn.jsdelivr.net/npm/leaflet-rotate@0.2.8/dist/leaflet-rotate.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all([
    ...LOCAL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})),
    ...CDN.map(u=>c.add(u).catch(()=>{}))
  ])));
  self.skipWaiting();
});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const same=url.origin===location.origin;
  // Una petición de navegación no admite opciones: se crea una nueva con la URL.
  const net=same?fetch(new Request(url.href,{cache:'no-cache',credentials:'same-origin'})):fetch(req);
  e.respondWith(net.then(r=>{
    if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}
    return r;
  }).catch(()=>caches.match(req,{ignoreSearch:true}).then(m=>m||(req.mode==='navigate'?caches.match('./'):undefined)).then(m=>m||Response.error())));
});
