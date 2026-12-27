// Gemaakt door tools/refresh-sw.py
const CACHE='kitahey-5a5c4330282f';const FILES=["./", "./app.js", "./art.js", "./core.js", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./index.html", "./key.js", "./manifest.webmanifest", "./mod/area.js", "./mod/decimals.js", "./mod/fracops.js", "./mod/fractions.js", "./mod/numbers.js", "./mod/quads.js", "./style.css", "./sync.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kitahey-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.pathname.startsWith('/api/'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));});
