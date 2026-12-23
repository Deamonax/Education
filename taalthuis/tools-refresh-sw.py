# Maakt sw.js opnieuw (network-first, offline uit cache). Draai na elke wijziging.
import hashlib, os, json
here=os.path.dirname(os.path.abspath(__file__))
files=["./","./index.html","./styles.css","./app.js","./kaart.js","./rondje.js","./woorden.js","./lezen.js","./oefenen.js","./b1-extra.js","./a2.js","./a2-extra.js","./sync.js","./manifest.webmanifest","./icon.svg","./icon-180.png","./icon-192.png","./icon-512.png"]
h=hashlib.sha256()
for f in files[1:]: h.update(open(os.path.join(here,f[2:]),'rb').read())
v=h.hexdigest()[:12]
sw=f"""// Gemaakt door tools-refresh-sw.py
const CACHE='taalthuis-{v}';const FILES={json.dumps(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('taalthuis-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
 e.respondWith(fetch(e.request).then(r=>{{if(r.ok){{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}}return r;}}).catch(()=>caches.match(e.request,{{ignoreSearch:true}}).then(r=>r||caches.match('./index.html'))));}});
"""
open(os.path.join(here,'sw.js'),'w').write(sw); print(v)
