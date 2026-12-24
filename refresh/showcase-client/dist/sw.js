const BASE='/karatnik-catalog/showcase/';
const SHELL_CACHE='karatnik-showcase-shell-cb1d132cdd33d775',DATA_CACHE='karatnik-showcase-data-v1',IMAGE_CACHE='karatnik-showcase-images-v1';
const SHELL=["/karatnik-catalog/showcase/assets/index-AqPyA1Uc.css","/karatnik-catalog/showcase/assets/index-CsEvzvTu.js","/karatnik-catalog/showcase/icons/showcase-brown-180.png","/karatnik-catalog/showcase/icons/showcase-brown-192.png","/karatnik-catalog/showcase/icons/showcase-brown-32.png","/karatnik-catalog/showcase/icons/showcase-brown-512.png","/karatnik-catalog/showcase/icons/showcase-brown.svg","/karatnik-catalog/showcase/index.html","/karatnik-catalog/showcase/karatnik-mark.svg","/karatnik-catalog/showcase/manifest.webmanifest","/karatnik-catalog/showcase/offline-shell-cb1d132cdd33d775.html"];
const SHELL_HTML='/karatnik-catalog/showcase/offline-shell-cb1d132cdd33d775.html';
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(SHELL_CACHE);await cache.addAll(SHELL.map(url=>new Request(new URL(url,self.location.origin),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const previous=(await caches.keys()).filter(name=>name.startsWith('karatnik-showcase-shell-')&&name!==SHELL_CACHE);
 for(const name of previous)await caches.delete(name);
 await self.clients.claim();
 // Only after a successful new-shell install, refresh old running storefronts once. Preserve the URL (including article, size and selection). Do not wait on navigation inside activation.
 if(previous.length)try{for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true}))try{
  const u=new URL(client.url,self.location.origin);
  if(u.origin===self.location.origin&&(u.pathname===BASE||u.pathname===BASE+'index.html')&&typeof client.navigate==='function')void client.navigate(client.url).catch(()=>{});
 }catch{}}catch{} // A suspended browser window will obtain the new shell on its next online navigation.
})()));
const dataKey=()=>new URL(BASE+'catalog.json',self.location.origin).href;
function publicRequest(request){const u=new URL(request.url);return request.method==='GET'&&u.origin===self.location.origin&&u.pathname.startsWith(BASE)&&!request.headers.has('Authorization');}
self.addEventListener('fetch',event=>{
 if(!publicRequest(event.request))return;const u=new URL(event.request.url);
 if(u.pathname===BASE+'catalog.json'){event.respondWith((async()=>{const cache=await caches.open(DATA_CACHE);try{const response=await fetch(event.request);if(!response.ok)throw Error('network');const d=await response.clone().json();if(d.schemaVersion!==1||!Array.isArray(d.products)||!d.products.length)throw Error('invalid');try{await cache.put(dataKey(),response.clone());}catch{}return response;}catch{const response=await cache.match(dataKey());if(!response)return new Response('Нет сохранённой витрины',{status:503});const headers=new Headers(response.headers);headers.set('X-Karatnik-Offline','1');return new Response(response.body,{status:200,headers});}})());return;}
 if(u.pathname.startsWith(BASE+'media/')){event.respondWith((async()=>{const cache=await caches.open(IMAGE_CACHE),stored=await cache.match(event.request);if(stored)return stored;try{const response=await fetch(event.request);if(response.ok)try{await cache.put(event.request,response.clone());}catch{}return response;}catch{return new Response('',{status:503});}})());return;}
 if(event.request.mode==='navigate'){event.respondWith((async()=>{try{const response=await fetch(event.request,{cache:'no-store',signal:AbortSignal.timeout(6000)});if(!response.ok)throw Error('network');return response;}catch{const stored=await(await caches.open(SHELL_CACHE)).match(SHELL_HTML);return stored||new Response('Первое открытие требует интернета',{status:503});}})());return;}
 if(SHELL.some(path=>new URL(path,self.location.origin).pathname===u.pathname)){event.respondWith((async()=>{const cache=await caches.open(SHELL_CACHE),stored=await cache.match(u.pathname);return stored||fetch(event.request);})());}
});
let nextURLs=null,running=null,requestedSignature='';
async function broadcast(value){for(const client of await self.clients.matchAll())client.postMessage({type:'offline-status',...value});}
function savePhotos(values){
 const signature=JSON.stringify(values);if(running&&requestedSignature===signature)return running;requestedSignature=signature;
 nextURLs=[...new Set(values)].filter(value=>{try{const u=new URL(value,self.location.origin);return u.origin===self.location.origin&&/^\/karatnik-catalog\/showcase\/media\/[a-f0-9]{32}\.webp$/.test(u.pathname)&&!u.search&&!u.hash;}catch{return false;}}).slice(0,10000);
 if(running)return running;
 running=(async()=>{while(nextURLs){const target=nextURLs;nextURLs=null;const cache=await caches.open(IMAGE_CACHE),wanted=new Set(target.map(p=>new URL(p,self.location.origin).href));for(const old of await cache.keys())if(!wanted.has(old.url))await cache.delete(old);
   let index=0,done=0,failed=0,storageError=false;const report=()=>broadcast({done,total:target.length,failed,storageError,complete:done===target.length&&!failed&&!storageError});await report();
   await Promise.all(Array.from({length:1},async()=>{for(;;){if(storageError||index>=target.length)return;const url=target[index++];try{if(!await cache.match(url)){const response=await fetch(url,{signal:AbortSignal.timeout(20000),priority:'low'});if(!response.ok)throw Error();await cache.put(url,response);}done++;}catch(e){failed++;if(e?.name==='QuotaExceededError')storageError=true;}if((done+failed)%15===0)await report();await new Promise(resolve=>setTimeout(resolve,80));}}));await report();
  }})().finally(()=>running=null);return running;
}
self.addEventListener('message',event=>{if(event.data?.type==='save-photos'&&Array.isArray(event.data.urls))event.waitUntil(savePhotos(event.data.urls));});

