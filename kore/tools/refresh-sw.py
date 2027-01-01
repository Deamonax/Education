# run before every deploy: the cache name follows the content, so devices pick up the new version
import hashlib,os,json
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public');F=[]
for d,_,f in os.walk(P):
  for x in f:
    r=os.path.relpath(os.path.join(d,x),P)
    if r!='sw.js':F.append(r)
F.sort();h=hashlib.sha256(b''.join(open(os.path.join(P,f),'rb').read() for f in F)).hexdigest()[:10]
open(os.path.join(P,'sw.js'),'w').write("""var C='kore-%s',F=%s;
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F.map(function(f){return new Request(f,{cache:'reload'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('kore-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.indexOf('/api/')===0)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||fetch(e.request)}))});
"""%(h,json.dumps(['./']+F)));print('kore-'+h,len(F),'files')
