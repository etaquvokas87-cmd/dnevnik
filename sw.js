const PREFIX='dnevnik:'+self.registration.scope+':', C=PREFIX+'v2', F=['./','index.html','manifest.json','icon.png'];
const assets=new Set(F.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==C).map(k=>caches.delete(k)))),self.clients.claim()])));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||(!assets.has(e.request.url)&&!(e.request.mode==='navigate'&&e.request.url.startsWith(self.registration.scope))))return;
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(C)).put(e.request,r.clone());return r}).catch(async()=>{
  const c=await caches.open(C);return (await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&await c.match(new URL('index.html',self.registration.scope)))||Response.error();
 }));
});
