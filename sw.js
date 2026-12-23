const CACHE='docuscan-v103';
const KEEP=[CACHE,'transformers-cache','docuscan-cdn-v1'];
const CORE=['./','./index.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>!KEEP.includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.hostname.includes('firebase')||url.hostname.includes('googleapis')) return;
  if(url.pathname.includes('manifest')){ e.respondWith(fetch(req)); return; }
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));return res;}).catch(()=>caches.match('./index.html')));
    return;
  }
  if(url.hostname==='cdn.jsdelivr.net'&&(url.pathname.includes('transformers')||url.pathname.includes('onnxruntime'))){
    e.respondWith(caches.open('docuscan-cdn-v1').then(c=>c.match(req).then(hit=>hit||fetch(req).then(res=>{const copy=res.clone();c.put(req,copy);return res;}))));
    return;
  }
  if(url.origin===self.location.origin){
    e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));return res;}).catch(()=>caches.match(req)));
  }
});
