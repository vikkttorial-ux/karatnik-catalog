import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const origin='https://vikkttorial-ux.github.io',base='/karatnik-catalog/showcase/';let online=true,version=1,invalid=false,network=0;const messages=[],events={},stores=new Map();
const key=v=>new URL(typeof v==='string'?v:v.url,origin).href;
const fetcher=async request=>{network++;if(!online)throw Error('offline');const url=key(request);if(url.includes('catalog.json'))return Response.json(invalid?{invalid:true}:{schemaVersion:1,products:[{id:'public',version}]});return new Response(url.includes('/media/')?'photo':'public shell');};
class Cache{constructor(){this.items=new Map();}async put(k,v){this.items.set(key(k),v.clone());}async match(k){return this.items.get(key(k))?.clone();}async keys(){return [...this.items.keys()].map(u=>new Request(u));}async delete(k){return this.items.delete(key(k));}async addAll(urls){await Promise.all(urls.map(async u=>{const response=await fetcher(u);if(!response.ok)throw Error();await this.put(u,response);}));}}
const caches={async open(name){if(!stores.has(name))stores.set(name,new Cache());return stores.get(name);},async keys(){return [...stores.keys()];},async delete(name){return stores.delete(name);}};
await caches.open('staff-auth-not-ours');await caches.open('karatnik-showcase-shell-obsolete');
const self={location:{origin},addEventListener:(name,fn)=>events[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{},matchAll:async()=>[{postMessage:m=>messages.push(m)}]}};
vm.runInNewContext(fs.readFileSync(new URL('./dist/sw.js',import.meta.url),'utf8'),{self,caches,fetch:fetcher,Response,Request,Headers,URL,AbortSignal,console,setTimeout:fn=>{fn();}});
async function lifecycle(name){let work;events[name]({waitUntil:p=>work=p});await work;}
async function request(path,{navigate=false,auth=false}={}){let response;events.fetch({request:{url:new URL(path,origin).href,method:'GET',mode:navigate?'navigate':'cors',headers:new Headers(auth?{Authorization:'Bearer private'}:{})},respondWith:p=>response=p,waitUntil:()=>{}});return response?await response:null;}
await lifecycle('install');await lifecycle('activate');assert.ok(stores.has('staff-auth-not-ours'));assert.ok(!stores.has('karatnik-showcase-shell-obsolete'));
assert.equal((await(await request(base+'catalog.json?t=1')).json()).products[0].version,1);version=2;assert.equal((await(await request(base+'catalog.json?t=2')).json()).products[0].version,2);
invalid=true;assert.equal((await request(base+'catalog.json?t=3')).headers.get('X-Karatnik-Offline'),'1','invalid response keeps last valid snapshot');invalid=false;
const image=base+'media/'+'1'.repeat(32)+'.webp';let pending;events.message({data:{type:'save-photos',urls:[image,'https://private.test/image.jpg']},waitUntil:p=>pending=p});await pending;assert.ok(messages.some(m=>m.complete&&m.total===1));
online=false;const before=network;assert.equal(await(await request(image)).text(),'photo');assert.equal(network,before,'photo is read locally offline');const offline=await request(base+'catalog.json?t=offline');assert.equal(offline.headers.get('X-Karatnik-Offline'),'1');assert.equal((await offline.json()).products[0].version,2);assert.equal(await(await request(base+'?product='+'a'.repeat(64),{navigate:true})).text(),'public shell');
assert.equal(await request('/api/me'),null);assert.equal(await request(base+'catalog.json',{auth:true}),null,'authenticated requests are never handled or cached');
online=true;version=3;assert.equal((await(await request(base+'catalog.json?t=online')).json()).products[0].version,3);
console.log('Offline shell, deep links, all photo caching, automatic fresh data, invalid update preservation, namespace isolation and no auth caching passed');

