import {facetValues} from './showcase-facets.mjs';

const normalized=value=>String(value||'').trim().toLocaleLowerCase('ru');
const missing=/^(?:не указано|не определено|уточняется|вставки — уточнить тип)$/iu;
const facts=(p,v,key)=>facetValues(p,v,key).filter(x=>x&&!missing.test(x));
const common=(a,b)=>a.filter(x=>b.some(y=>normalized(x)===normalized(y)));

// Compare each actual variant independently: do not combine a white unit's colour
// with another unit's assay, or infer a missing stone from the sales group.
export function similarJewelry(product,products,{variant=null,limit=4}={}){
  const excluded=new Set([product.id,...(product.related||[])]);
  const metal=product.attributes?.Металл;
  if(!metal)return [];
  const ranked=[];
  for(const candidate of products){
    if(excluded.has(candidate.id)||candidate.type!==product.type||candidate.attributes?.Металл!==metal||!candidate.photos?.length||!candidate.variants?.length)continue;
    let best=null;
    for(const unit of candidate.variants){
      let score=0;const reasons=[];let specific=false;const matched=new Set();
      for(const [key,weight]of [['stones',6],['weave',4],['style',3],['cut',2],['stoneColor',2],['color',2],['assay',1],['lock',1]]){
        const values=common(facts(product,variant,key),facts(candidate,unit,key));
        if(!values.length)continue;
        matched.add(key);
        score+=weight;
        if(['stones','weave','style','cut','stoneColor'].includes(key))specific=true;
        if(['stones','weave','style','color','assay'].includes(key))reasons.push(...values.map(x=>key==='assay'?x+' проба':x));
      }
      // Same named characteristic, or the confirmed colour AND assay together.
      if((!specific&&!(matched.has('color')&&matched.has('assay')))||score===0)continue;
      const distance=typeof variant?.price==='number'&&typeof unit.price==='number'?Math.abs(variant.price-unit.price):Infinity;
      if(!best||score>best.score||score===best.score&&distance<best.distance)best={score,distance,reasons:[...new Set(reasons)].slice(0,3)};
    }
    if(best)ranked.push({product:candidate,...best});
  }
  return ranked.sort((a,b)=>b.score-a.score||a.distance-b.distance||a.product.id.localeCompare(b.product.id)).slice(0,limit);
}
