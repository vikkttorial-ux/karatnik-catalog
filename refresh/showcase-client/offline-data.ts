const cacheName='karatnik-showcase-data-v1';
const dataURL=new URL('./catalog.json',document.baseURI).href;
let registration:ServiceWorkerRegistration|null=null;
let latest:any=null;let photoTimer:ReturnType<typeof setTimeout>|null=null;
export function cachePhotos(data:any){latest=data;if(photoTimer)clearTimeout(photoTimer);photoTimer=setTimeout(()=>{const urls=[...new Set<string>([...data.products.slice(0,48).map((p:any)=>p.photos[0]).filter(Boolean),...data.products.flatMap((p:any)=>p.photos)])];navigator.serviceWorker?.ready.then(()=>navigator.serviceWorker.controller?.postMessage({type:'save-photos',urls})).catch(()=>{});},8000);}
export async function startOffline(){
 if(!('serviceWorker' in navigator))return;
 try{registration=await navigator.serviceWorker.register(new URL('./sw.js',document.baseURI),{scope:'./',updateViaCache:'none'});await navigator.serviceWorker.ready;if(latest)cachePhotos(latest);navigator.serviceWorker.addEventListener('controllerchange',()=>{if(latest)cachePhotos(latest);});}catch{}
}
export async function loadCatalog(){
 let failure:unknown;
 try{const u=new URL(dataURL);u.searchParams.set('t',String(Date.now()));const r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Не удалось обновить украшения');const data=await r.json();if(!Array.isArray(data.products)||!data.products.length||data.schemaVersion!==1)throw Error('Не удалось прочитать витрину');const offline=r.headers.get('X-Karatnik-Offline')==='1';
  if(!offline&&'caches' in window){try{const cache=await caches.open(cacheName);await cache.put(dataURL,new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}}));}catch{window.dispatchEvent(new CustomEvent('karatnik:offline-status',{detail:{storageError:true}}));}}
  if(!offline){cachePhotos(data);void registration?.update().catch(()=>{});}return {data,offline};
 }catch(e){failure=e;}
 if('caches' in window){try{const stored=await(await caches.open(cacheName)).match(dataURL);if(stored){const data=await stored.json();if(data.schemaVersion===1&&Array.isArray(data.products)&&data.products.length)return{data,offline:true};}}catch{}}
 throw failure instanceof Error?failure:Error('Для первого открытия витрины нужен интернет.');
}

