"""Maak sw.js opnieuw na een wijziging (netwerk eerst, zodat updates vanzelf binnenkomen). Python 3."""
from pathlib import Path
import hashlib, json
root = Path(__file__).resolve().parent.parent / 'public'
files = sorted(p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and p.suffix in {'.html', '.js', '.css', '.svg', '.png', '.webmanifest'} and p.name != 'sw.js')
v = hashlib.sha256(b''.join((root / f).read_bytes() for f in files)).hexdigest()[:12]
(root / 'sw.js').write_text("""// Gemaakt door tools/refresh-sw.py
const CACHE='kitahey-%s';const FILES=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kitahey-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.pathname.startsWith('/api/'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));});
""" % (v, json.dumps(['./'] + ['./' + f for f in files])))
print('sw', v, len(files))
