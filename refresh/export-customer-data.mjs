import {customerStones,customerStoneDetails,customerTitle} from './showcase-client/lib/showcase-customer.mjs';
import {createHash} from 'node:crypto';
import {GRAM_EVENT,gramActive,gramRate,gramAmount,diamondPercent,percentAmount,currentGold,currentBanner} from './catalog-assets/gram-sale-core.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.argv[2]||'site',destination=process.argv[3]||'refresh-cache/showcase-source.json';
const projectionPath=process.env.SHOWCASE_PROJECTION_MODULE?pathToFileURL(path.resolve(process.env.SHOWCASE_PROJECTION_MODULE)).href:new URL('./public-showcase-projection.mjs',import.meta.url).href;
const {projectShowcase}=await import(projectionPath);
const read=async name=>JSON.parse(await fs.readFile(path.join(root,name),'utf8'));
const source=await read('data.json');let photos;try{photos=await read('approved-photos.json');}catch(e){if(e.code!=='ENOENT')throw e;photos={items:[]};}
const extras={};for(const key of ['promotions','sets'])try{extras[key]=await read(key+'.json');}catch{}
let live;
if(process.env.SHOWCASE_PUBLIC_FIXTURE)live=JSON.parse(await fs.readFile(process.env.SHOWCASE_PUBLIC_FIXTURE,'utf8'));
else{for(let attempt=0;attempt<3;attempt++){try{const r=await fetch('https://karatnik-product-photos.workspace-903713.chatgpt.site/api/showcase',{signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error('Public metadata unavailable');live=await r.json();if(!Array.isArray(live.products)||!live.products.length)throw Error('Empty public metadata');break;}catch(e){if(attempt===2)throw e;}}}
const projected=await projectShowcase(source,photos,new Date(),extras),byId=new Map(live.products.map(p=>[p.id,p]));
for(const p of projected.products){const metadata=byId.get(p.id);if(!metadata)continue;for(const key of ['photos','photoKinds','photoPositions','attributes','facets','title','related'])if(Object.hasOwn(metadata,key))p[key]=metadata[key];for(const v of p.variants){const current=metadata.variants.find(unit=>unit.id===v.id);if(current?.copy)v.copy=current.copy;}}
const rawModels=new Map(source.items.map(p=>[p.art+'|'+p.marka,p]));
for(const p of projected.products){const item=rawModels.get(p.article+'|'+p.brand);if(!item)continue;if(!byId.has(p.id)){p.attributes={...p.attributes,Вставки:customerStoneDetails(item)};p.facets={...p.facets,stones:customerStones(item).split(', ').filter(Boolean)};}p.title=customerTitle(p);const units=new Map(Object.values(item.stock_codes||{}).flat().filter(e=>typeof e.code==='string').map(e=>[createHash('sha256').update(e.code).digest('hex'),e]));for(const v of p.variants){const entry=units.get(v.id);if(!entry)continue;const diamond=diamondPercent(item,entry);if(diamond!==null){v.price=percentAmount(entry.prc,diamond);v.discount=diamond;v.offerEndsOn=GRAM_EVENT.ends;delete v.gramRate;continue;}const rate=gramRate(item,entry);if(rate!==null){v.price=gramAmount(entry,item);v.discount=null;v.gramRate=rate;delete v.offerEndsOn;continue;}if(currentGold()&&['375','500','583','585','750','958','999','800','830','875','925','960'].includes(String(entry.assay||entry.proba||item.proba||'').trim())){v.price=percentAmount(entry.prc,20);v.discount=20;delete v.gramRate;delete v.offerEndsOn;}}}
if(currentGold())projected.banner=currentBanner();else if(gramActive())projected.banner='Специальные предложения · бриллианты Каратник −50%, другие −30% (включая синтетические) · цепи от 8 400 ₽/г · двойной ромб 9 400 ₽/г · наши цепи и браслеты 11 900 ₽/г · прочее золото 12 000 ₽/г · серебро −20%';
if(projected.generatedAt!==source.generated_at)throw Error('Customer and staff inventory versions differ');
await fs.mkdir(path.dirname(destination),{recursive:true});await fs.writeFile(destination,JSON.stringify(projected));
console.log(JSON.stringify({models:projected.products.length,units:projected.products.reduce((n,p)=>n+p.variants.length,0),generatedAt:projected.generatedAt,source:'same publication as staff catalog'}));

