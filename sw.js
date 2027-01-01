/* Persim: funciona sem internet. Com rede, busca a versão nova; sem rede, usa a guardada. */
const CACHE='persim-offline-v2';
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const key=r.mode==='navigate'?'./':r;
 e.respondWith(fetch(r).then(res=>{
  if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}
  return res;
 }).catch(()=>caches.open(CACHE).then(c=>c.match(key)).then(m=>m||Response.error())));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow('./')));
});
