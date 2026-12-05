import {FACET_FIELDS,facetValues} from './showcase-facets.mjs';
export function minimumPrice(product){const values=product.variants.map(v=>v.price).filter(v=>typeof v==='number'&&Number.isFinite(v));return values.length?Math.min(...values):null;}
export function filterShowcase(products,filters={}){
 const {query='',category='',metal='',store='',discount='',size='',budget='',sort='default',withPhoto=true}=filters;
 const words=query.toLocaleLowerCase('ru').trim().split(/\s+/u).filter(Boolean),limit=budget?Number(budget.replace(',','.')):null;
 if(limit!==null&&(!Number.isFinite(limit)||limit<0))return [];
 const values=[];
 for(const p of products){
  if(category&&p.type!==category||metal&&p.attributes.Металл!==metal||withPhoto&&!p.photos.length)continue;
  const base=[p.title,p.article,p.brand,...Object.values(p.attributes)].join(' ').toLocaleLowerCase('ru');
  const variants=p.variants.filter(v=>{
   if(size&&v.size!==size||store&&v.store!==store||discount&&String(v.discount)!==String(discount)||limit!==null&&(v.price===null||v.price>limit))return false;
   if(FACET_FIELDS.some(({key})=>filters[key]&&!facetValues(p,v,key).includes(filters[key])))return false;
   const text=[base,v.copy?.title,v.copy?.description,...(v.copy?.searchTags||[])].filter(Boolean).join(' ').toLocaleLowerCase('ru');
   return words.every(word=>text.includes(word));
  });
  if(variants.length)values.push({...p,variants});
 }
 if(sort==='default'){const rank=p=>p.tags?.includes('Последнее поступление')?0:p.tags?.includes('Новинка месяца')?1:p.tags?.includes('Новинка')?2:3;const offer=p=>{const r=p.variants.map(v=>v.gramRate);return r.includes(8400)?0:r.includes(9400)?1:r.includes(11900)?2:r.includes(12000)?3:4;};values.sort((a,b)=>offer(a)-offer(b)||Number(!a.variants.some(v=>v.store))-Number(!b.variants.some(v=>v.store))||rank(a)-rank(b));}
 if(sort==='price-up')values.sort((a,b)=>(minimumPrice(a)??Infinity)-(minimumPrice(b)??Infinity));
 if(sort==='price-down')values.sort((a,b)=>(minimumPrice(b)??-1)-(minimumPrice(a)??-1));
 return values;
}

