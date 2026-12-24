import {CUSTOMER_FILTER_FIELDS,facetValues} from './showcase-facets.mjs';
export function minimumPrice(product){const values=product.variants.map(v=>v.price).filter(v=>typeof v==='number'&&Number.isFinite(v));return values.length?Math.min(...values):null;}
const categoryOrder=['Кольцо','Серьги','Подвеска','Браслет','Цепь','Колье','Брошь','Пирсинг','Сувенир'];
function mingleNew(items){const queues=new Map();for(const p of items){const k=p.type||'';if(!queues.has(k))queues.set(k,[]);queues.get(k).push(p);}const keys=[...queues.keys()].sort((a,b)=>(categoryOrder.includes(a)?categoryOrder.indexOf(a):99)-(categoryOrder.includes(b)?categoryOrder.indexOf(b):99));const out=[];for(let i=0;out.length<items.length;i++)for(const k of keys)if(i<queues.get(k).length)out.push(queues.get(k)[i]);return out;}
export function filterShowcase(products,filters={}){
 const {query='',category='',metal='',store='',discount='',size='',budget='',gramMin='',gramMax='',offer='',sort='default',withPhoto=true}=filters;
 const normalize=value=>String(value||'').toLocaleLowerCase('ru').replace(/ё/g,'е');
 const words=normalize(query).trim().split(/\s+/u).filter(w=>w&&!['с','со','из','и'].includes(w)).map(w=>/^бриллиант\p{L}*$/u.test(w)?'бриллиант':/^фианит\p{L}*$/u.test(w)?'фианит':w),limit=budget?Number(String(budget).replace(',','.')):null;
 const bound=v=>v===''||v===null||v===undefined?null:Number(String(v).replace(',','.')),minGrams=bound(gramMin),maxGrams=bound(gramMax);
 if([minGrams,maxGrams].some(v=>v!==null&&(!Number.isFinite(v)||v<0))||minGrams!==null&&maxGrams!==null&&minGrams>maxGrams)return [];
 if(limit!==null&&(!Number.isFinite(limit)||limit<0))return [];
 const values=[];
 for(const p of products){
  if(category&&p.type!==category||metal&&p.attributes.Металл!==metal||withPhoto&&!p.photos.length)continue;
  const base=words.length?[p.title,p.article,p.brand,...Object.values(p.attributes)].join(' ').toLocaleLowerCase('ru'):'';
  const variants=p.variants.filter(v=>{
   if(size&&v.size!==size||store&&v.store!==store||discount&&String(v.discount)!==String(discount)||limit!==null&&(v.price===null||v.price>limit))return false;
   if(offer&&String(v.gramRate)!==String(offer))return false;
   if((minGrams!==null||maxGrams!==null)&&(typeof v.grams!=='number'||!Number.isFinite(v.grams)||v.grams<=0||minGrams!==null&&v.grams<minGrams||maxGrams!==null&&v.grams>maxGrams))return false;
   if(CUSTOMER_FILTER_FIELDS.some(({key})=>filters[key]&&!facetValues(p,v,key).includes(filters[key])))return false;
   if(!words.length)return true;
   const text=normalize([base,...facetValues(p,v,'stones'),v.copy?.title,v.copy?.description,...(v.copy?.searchTags||[])].filter(Boolean).join(' '));
   return words.every(word=>text.includes(word));
  });
  if(variants.length)values.push({...p,variants});
 }
 if(sort==='default'){const rank=p=>p.tags?.includes('Последнее поступление')?0:p.tags?.includes('Новинка месяца')?1:p.tags?.includes('Новинка')?2:3;const stock=p=>Number(!p.variants.some(v=>v.store));values.sort((a,b)=>stock(a)-stock(b)||rank(a)-rank(b));
  if(!category&&!query&&!offer){const result=[];for(let i=0;i<values.length;){const k=rank(values[i]),s=stock(values[i]);let j=i+1;while(j<values.length&&rank(values[j])===k&&stock(values[j])===s)j++;const group=values.slice(i,j);result.push(...(k<3?mingleNew(group):group));i=j;}return result;}
 }
 if(sort==='price-up')values.sort((a,b)=>(minimumPrice(a)??Infinity)-(minimumPrice(b)??Infinity));
 if(sort==='price-down')values.sort((a,b)=>(minimumPrice(b)??-1)-(minimumPrice(a)??-1));
 return values;
}

