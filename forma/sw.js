/* Forma: opens from the saved copy at once, and gets a newer copy in the background for next time */
const C='forma-2',CORE=['manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-180.png'],HOME=new URL('./',self.registration.scope).href;
/* save the page only after all of its parts are saved, so an old page never meets new parts */
async function takeHome(c,res){const t=await res.clone().text(),parts=[...new Set(t.match(/forma-data-\d+\.[0-9a-f]+\.js/g)||[])];for(const p of parts)if(!await c.match(new URL(p,HOME).href))await c.add(new URL(p,HOME).href);await c.put(HOME,res.clone());for(const k of await c.keys()){const n=k.url.split('/').pop();if(/^forma-data-/.test(n)&&!parts.includes(n))await c.delete(k)}}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(CORE);await takeHome(c,await fetch(HOME,{cache:'no-cache'}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C&&/^forma/.test(k))await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!r.url.startsWith(HOME))return;
  if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(HOME),fresh=fetch(HOME,{cache:'no-cache'});
    if(old){e.waitUntil(fresh.then(a=>a.ok&&takeHome(c,a)).catch(()=>{}));return old}return fresh})());return}
  e.respondWith((async()=>{const c=await caches.open(C);return await c.match(u.origin+u.pathname)||fetch(r)})())});
