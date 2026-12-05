"use client";
import {similarJewelry} from '../../lib/showcase-recommendations.mjs';
import {chainAlternatives} from '../../lib/chain-merchandising.mjs';
import {minimumPrice} from '../../lib/showcase-filter.mjs';
import {sizeLabel} from '../../lib/photo-framing.mjs';
import {money} from './CustomerUI';
export default function ProductSuggestions({product,variant,products=[],related=[],openRelated}:any){
 const isChain=['Цепь','Браслет'].includes(product.type),chain=chainAlternatives(product,variant,products);
 const relatedIds=new Set(related.map((p:any)=>p.id)),seen=new Set();
 const suggestions=(isChain?[...chain.similar,...chain.upgrade]:similarJewelry(product,products,{variant})).filter(({product:p}:any)=>{if(relatedIds.has(p.id)||seen.has(p.id))return false;seen.add(p.id);return true;}).slice(0,6);
 function card(p:any,reasons:string[]=[],isSet=false,unit:any=null){const amount=unit?.price??minimumPrice(p);return <button className="sc-suggestion-card" key={p.id} onClick={()=>openRelated(p.id,unit?.id)} aria-label={(isSet?'В комплект: ':'Рассмотреть: ')+p.title+', артикул '+p.article}><span className="sc-suggestion-image">{p.photos[0]?<img src={p.photos[0]} alt={p.title} loading="lazy"/>:<span>Фото появится скоро</span>}</span><span className="sc-suggestion-copy"><span className="sc-suggestion-title">{p.title}</span><small>Артикул {p.article}</small>{reasons.length>0&&<span className="sc-suggestion-reasons">{reasons.join(' · ')}</span>}{unit&&<small>{[unit.size&&'Длина '+sizeLabel(unit.size),unit.grams&&unit.grams+' г'].filter(Boolean).join(' · ')}</small>}<strong>{amount===null?'Стоимость уточняется':(unit?'':'от ')+money(amount)}</strong><span className="sc-suggestion-link">{isSet?'Рассмотреть комплект':'Рассмотреть ближе'}</span></span></button>;}
 if(!related.length&&!suggestions.length)return null;
 return <div className={'sc-product-discovery '+(isChain?'sc-chain-discovery':!related.length||!suggestions.length?'sc-discovery-single':'')}>
 {suggestions.length>0&&<section className="sc-discovery-section" aria-label="Вам может понравиться"><h2>Вам может понравиться</h2><div className="sc-suggestion-grid">{suggestions.map(({product:p,reasons,variant:v}:any)=>card(p,reasons,false,v))}</div></section>}
 {related.length>0&&<section className="sc-discovery-section" aria-label="Комплект"><h2>Комплект</h2><div className="sc-suggestion-grid">{related.map((p:any)=>card(p,[],true))}</div></section>}
 </div>;
}
