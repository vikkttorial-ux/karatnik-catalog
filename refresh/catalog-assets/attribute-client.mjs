import {photoUploadUrl} from './photo-client.mjs?v=sync1129';
import {labelModelKey} from './live-labels-client.mjs?v=sync1129';
const API='https://karatnik-product-photos.workspace-903713.chatgpt.site/api/public/attributes';
export function attributeOverrideMap(data){
 const map=new Map();
 for(const item of data.items||[]){
  if(typeof item.art!=='string'||typeof item.brand!=='string'||!item.attrs)continue;
  const key=labelModelKey(item.art,item.brand),record=map.get(key)||{char2:[],char3:[],stone_types:[],occasions:[],__fields:[],__times:{},__fallback:{}};
  for(const [field,value] of Object.entries(item.attrs)){
   const approved=item.updatedAt!=='source',stamp=item.fieldTimes?.[field]||(approved&&!item.fieldTimes?item.updatedAt:null);
   if(stamp&&Number.isFinite(Date.parse(stamp))&&(!record.__times[field]||Date.parse(stamp)>=Date.parse(record.__times[field]))){record[field]=value;record.__times[field]=stamp;if(!record.__fields.includes(field))record.__fields.push(field);}
   else if(!record.__fields.includes(field)&&!record.__fallback[field]){record[field]=value;record.__fallback[field]=true;}
  }
  record.__source=record.__fields.length===0;record.__photoAt=record.__times.photo;map.set(key,record);
 }
 return map;
}
export async function loadAttributeOverrides(){
 const r=await fetch(API,{cache:'no-store',mode:'cors',signal:AbortSignal.timeout(6000)});
 if(!r.ok)throw Error('Дополненные характеристики временно недоступны. Показаны данные таблицы.');
 return attributeOverrideMap(await r.json());
}
export function applyAttributeOverrides(item,values){
 const a=values.get(labelModelKey(item.art,item.marka));if(!a)return item;
 const details={...item.details},changedFields=new Set(a.__fields||[]);
 function put(key,value,field=key){if(changedFields.has(field)||!details[key]?.length)details[key]=value;}
 for(const key of ['char2','char3','stone_types','occasions'])put(key,Array.isArray(a[key])?a[key].filter(x=>typeof x==='string'):[]);
 put('vstavka',a.inserts?[a.inserts]:[],'inserts');put('lock',a.lock?[a.lock]:[]);put('inspired_by',a.inspired_by?[a.inspired_by]:[]);
 for(const key of ['pendant_kind','religion','saint'])put(key,a[key]?[a[key]]:[]);put('motif',a.motif||[]);
 const changed={...item,char2:(details.char2||[]).join('; '),vstavka:(details.vstavka||[]).join('; '),details,...(changedFields.has('photo')?{photo:a.photo,photoVersionAt:a.__photoAt}:{})};
 for(const [field,target]of [['color','cvet'],['assay','proba'],['product_type','tip'],['metal','metal'],['solid','polnpust'],['thickness','thickness'],['description','description']])if(changedFields.has(field)){changed[target]=a[field];details[target]=a[field]?[a[field]]:[];}
 if(changedFields.has('color')||changedFields.has('assay'))changed.stock_codes=Object.fromEntries(Object.entries(item.stock_codes||{}).map(([store,entries])=>[store,entries.map(e=>({...e,...(changedFields.has('color')?{cvet:a.color}:{}),...(changedFields.has('assay')?{proba:a.assay}:{})}))]));
 return changed;
}
export function appendAttributeLink(container,art,brand){
 const link=document.createElement('a');link.className='add-photo-link';link.textContent='Дополнить характеристики';link.href='https://karatnik-product-photos.workspace-903713.chatgpt.site/attributes';
 link.addEventListener('click',async e=>{e.preventDefault();try{const u=new URL(await photoUploadUrl(art,brand));u.pathname='/attributes';location.assign(u.href);}catch{location.assign(link.href);}});container.append(link);
}



