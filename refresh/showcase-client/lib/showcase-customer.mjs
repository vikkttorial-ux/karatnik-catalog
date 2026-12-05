import {sizeLabel} from './photo-framing.mjs';
import {FACET_FIELDS,CUSTOMER_FILTER_FIELDS} from './showcase-facets.mjs';
export const VK_CHAT='https://vk.ru/gim153818138?entrypoint=community_page';
export const PHOTO_KINDS={clean:'Чистый фон',still:'Предметка',body:'На теле',look:'В образе',box:'В коробочке'};
export const PUBLIC_TAGS=['Последнее поступление','Новинка месяца','Новинка','Снова в наличии','Хит'];
const HASH=/^[a-f0-9]{64}$/;
const STONES=[['изумруд','Изумруд','изумрудом'],['сапфир','Сапфир','сапфиром'],['рубин','Рубин','рубином'],['топаз','Топаз','топазом'],['аметист','Аметист','аметистом'],['гранат','Гранат','гранатом'],['хризолит','Хризолит','хризолитом'],['аквамарин','Аквамарин','аквамарином'],['цитрин','Цитрин','цитрином'],['турмалин','Турмалин','турмалином'],['опал','Опал','опалом'],['оникс','Оникс','ониксом'],['агат','Агат','агатом'],['кварц','Кварц','кварцем'],['жемчуг','Жемчуг','жемчугом'],['перламутр','Перламутр','перламутром'],['бриллиант','Бриллианты','бриллиантами'],['фианит','Фианиты','фианитами']];
export const SYNTHETIC_DIAMOND='Алмаз синт. огранённый';
const array=value=>Array.isArray(value)?value.filter(v=>typeof v==='string'):typeof value==='string'?[value]:[];
const stoneFacts=item=>[...array(item.details?.main_stone),...array(item.details?.vstavka),...array(item.details?.catalog_stone_types),...array(item.vstavka),...array(item.kamni)];
const syntheticText=text=>/(?:алмаз|бриллиант)\p{L}*\s*(?:синт|выращ)|(?:синт\p{L}*\.?|выращ\p{L}*)\s*(?:алмаз|бриллиант)|бр\.?\s*выр\.?|lab[ -]*grown\s*diamond/iu.test(text);
export const hasSyntheticDiamond=item=>stoneFacts(item).some(syntheticText);
export function customerStones(item){
 const facts=stoneFacts(item),source=facts.join(' ').toLocaleLowerCase('ru');
 return STONES.filter(([stem])=>source.includes(stem)||(stem==='бриллиант'&&hasSyntheticDiamond(item))).map(([,title])=>title).join(', ');
}
export function customerStoneDetails(item){
 const stones=customerStones(item).split(', ').filter(Boolean);if(!hasSyntheticDiamond(item))return stones.join(', ');
 const types=array(item.details?.catalog_stone_types),raw=[...array(item.vstavka),...array(item.details?.vstavka)].flatMap(t=>t.split(/[;\n]/u));
 const natural=types.some(t=>/^Бриллиант(?:\s*\(природный\))?$/iu.test(t.trim()))||raw.some(t=>/бриллиант|бр[.\s]*кр\d*/iu.test(t)&&!syntheticText(t));
 return [...stones.filter(t=>t!=='Бриллианты'||natural),SYNTHETIC_DIAMOND].join(', ');
}
export function customerTitle(product){
 const metal=product.attributes?.Металл,stones=String(product.attributes?.Вставки||''),synthetic=stones.includes(SYNTHETIC_DIAMOND);
 const values=STONES.filter(([,name])=>name!=='Фианиты'&&!(synthetic&&name==='Бриллианты')&&stones.split(', ').includes(name)).map(([, ,word])=>word);
 if(values.length)return product.type+' с '+(values.length<3?values.join(' и '):values.join(', '));
 return product.type+(metal==='Золото'?' из золота':metal==='Серебро'?' из серебра':'');
}
export function displayCustomerTitle(title,product){
 if(/фианит/iu.test(title)||String(product.attributes?.Вставки||'').includes(SYNTHETIC_DIAMOND)&&/бриллиант|алмаз|бр\.?\s*выр/iu.test(title))return customerTitle(product);
 return title||customerTitle(product);
}
export function normalizedPicks(value){
 if(!Array.isArray(value)||value.length>50)return [];
 const seen=new Set();return value.filter(x=>x&&HASH.test(x.product)&&HASH.test(x.variant)&&!seen.has(x.product)&&seen.add(x.product)).map(x=>({product:x.product,variant:x.variant}));
}
export function readPicks(search){
 const raw=new URLSearchParams(search).get('picks');if(raw===null)return {active:false,valid:true,picks:[]};
 const pairs=raw.split(',').map(s=>s.split('.'));if(!raw||pairs.length>50||pairs.some(p=>p.length!==2||!HASH.test(p[0])||!HASH.test(p[1])))return {active:true,valid:false,picks:[]};
 return {active:true,valid:true,picks:normalizedPicks(pairs.map(([product,variant])=>({product,variant})))};
}
export function customerLink(origin,{product,variant,picks}={}){
 const url=new URL('/karatnik-catalog/showcase/',origin);if(product&&HASH.test(product))url.searchParams.set('product',product);if(variant&&HASH.test(variant))url.searchParams.set('variant',variant);
 if(picks){const entries=normalizedPicks(picks);if(!entries.length)throw Error('Сначала выберите украшения');url.searchParams.set('picks',entries.map(p=>p.product+'.'+p.variant).join(','));}
 return url.href;
}
export function resolvePicks(picks,products){return normalizedPicks(picks).map(p=>{const product=products.find(x=>x.id===p.product),variant=product?.variants.find(v=>v.id===p.variant);return {ref:p,product,variant,available:!!variant};});}
export function requestText(rows,origin){
 const items=rows.filter(r=>r.available).map(({product:p,variant:v})=>[p.title+' · '+p.brand,'Артикул '+p.article,v.size&&'размер '+sizeLabel(v.size),v.grams&&v.grams+' г',typeof v.price==='number'&&new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:2}).format(v.price),v.store,customerLink(origin,{product:p.id,variant:v.id})].filter(Boolean).join(' · '));
 return 'Здравствуйте! Хочу уточнить наличие и возможность примерки'+(items.length?':\n\n'+items.join('\n\n'):'. Помогите, пожалуйста, выбрать украшение.')+'\n\nПодскажите, пожалуйста, в каком магазине можно примерить. Спасибо!';
}
export function readFilters(search){const p=new URLSearchParams(search),get=k=>(p.get(k)||'').slice(0,150);return {...Object.fromEntries(FACET_FIELDS.map(({key})=>[key,CUSTOMER_FILTER_FIELDS.some(f=>f.key===key)?get(key):''])),query:get('q'),category:get('type'),metal:get('metal'),size:get('size'),store:get('store'),discount:['20','30','40','50'].includes(get('discount'))?get('discount'):'',budget:get('budget'),gramMin:get('gramMin'),gramMax:get('gramMax'),offer:['8400','9400','11900'].includes(get('offer'))?get('offer'):'',sort:['price-up','price-down','default'].includes(get('sort'))?get('sort'):'default',withPhoto:get('photos')!=='all'};}
export function filterURL(href,state){const u=new URL(href);for(const[k,v]of Object.entries({...Object.fromEntries(FACET_FIELDS.map(({key})=>[key,CUSTOMER_FILTER_FIELDS.some(f=>f.key===key)?state[key]:''])),q:state.query,type:state.category,metal:state.metal,size:state.size,store:state.store,discount:state.discount,budget:state.budget,gramMin:state.gramMin,gramMax:state.gramMax,offer:state.offer,sort:state.sort==='default'?'':state.sort,photos:state.withPhoto?'':'all'}))v?u.searchParams.set(k,String(v)):u.searchParams.delete(k);return u;}

