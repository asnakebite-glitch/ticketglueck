// Netz zuerst, sonst der zuletzt geladene Stand. Zwischengespeichert wird nur, was auch öffentlich liegt (verschlüsselt).
const C='ticketflug-1',D=['./','manifest.webmanifest','schluessel.json','daten.bin','symbol-192.png','anton-latin-400-normal.woff2','archivo-latin-400-normal.woff2','archivo-latin-600-normal.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(D.map(u=>c.add(new Request(u,{cache:'no-cache'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ticketflug-')&&x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!='GET'||!u.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),k=u.origin+u.pathname;
    const netz=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(k,r.clone());return r});
    netz.catch(()=>{});
    try{
      const r=await Promise.race([netz,new Promise((_,n)=>setTimeout(()=>n(Error('langsam')),6000))]);
      if(r.ok||r.status==404)return r;
      throw Error(r.status);
    }catch{return await c.match(k)||netz}
  })());
});
