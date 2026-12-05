import {facetValues} from './showcase-facets.mjs';
const validPrice=v=>typeof v.price==='number'&&Number.isFinite(v.price)&&v.price>0;
export const prettyWeave=value=>({'Ромб_дв':'Двойной ромб','Ромб_тр':'Тройной ромб','Панцерка':'Панцирное'})[value]||value;
const weave=value=>prettyWeave(String(value||'').trim()).toLocaleLowerCase('ru').replace(/ё/g,'е');
const weaves=(p,v)=>facetValues(p,v,'weave').flatMap(x=>x.split(/[;,]/u)).map(weave).filter(x=>x&&!/не определено|не указано/u.test(x));
export function chainOffers(products){return [8400,9400,11900].flatMap(rate=>{
 const items=products.filter(p=>p.type==='Цепь').map(p=>({...p,variants:p.variants.filter(v=>v.gramRate===rate&&validPrice(v))})).filter(p=>p.variants.length);
 if(!items.length)return [];
 items.sort((a,b)=>Math.min(...a.variants.map(v=>v.price))-Math.min(...b.variants.map(v=>v.price)));
 return [{rate,items,minimum:Math.min(...items.flatMap(p=>p.variants.map(v=>v.price))),hero:items.find(p=>p.photos?.length)||items[0]}];
});}
export function chainAlternatives(product,variant,products,{limit=3}={}){
 if(!['Цепь','Браслет'].includes(product.type)||!validPrice(variant||{}))return {similar:[],upgrade:[],sameWeave:false};
 const excluded=new Set([product.id,...(product.related||[])]),base=weaves(product,variant),ranked=[];
 for(const p of products){if(excluded.has(p.id)||p.type!==product.type||p.attributes?.Металл!==product.attributes?.Металл||!p.photos?.length)continue;
  for(const v of p.variants||[]){if(!validPrice(v)||!v.store)continue;const common=weaves(p,v).filter(x=>base.includes(x)),ratio=v.price/variant.price,sameSize=!!variant.size&&v.size===variant.size;
   if(ratio<.8||ratio>1.25)continue;
   ranked.push({product:p,variant:v,common,ratio,score:(common.length?100:0)+(sameSize?10:0)-Math.abs(ratio-1),reasons:[...(common.length?[prettyWeave(facetValues(p,v,'weave')[0]||'Похожее плетение')]:[]),...(sameSize?['Та же длина']:[])]});
  }
 }
 const choose=(rows,taken)=>{const result=[];for(const x of rows.sort((a,b)=>b.score-a.score||a.variant.price-b.variant.price||a.product.id.localeCompare(b.product.id))){if(taken.has(x.product.id))continue;taken.add(x.product.id);result.push(x);if(result.length===limit)break;}return result;};
 const taken=new Set(),similar=choose(ranked.filter(x=>x.ratio<=1.2),taken),upgrade=choose(ranked.filter(x=>x.ratio>1.05),taken);
 return {similar,upgrade,sameWeave:similar.length>0&&similar.every(x=>x.common.length>0)};
}
