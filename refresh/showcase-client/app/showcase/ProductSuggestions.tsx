"use client";
import {similarJewelry} from '../../lib/showcase-recommendations.mjs';
import {chainAlternatives} from '../../lib/chain-merchandising.mjs';
import {minimumPrice} from '../../lib/showcase-filter.mjs';
import {sizeLabel} from '../../lib/photo-framing.mjs';
import {money} from './CustomerUI';
export default function ProductSuggestions({product,variant,products=[],related=[],openRelated}:any){
 const isChain=['Цепь','Браслет'].includes(product.type),chain=chainAlternatives(product,variant,products),suggestions=isChain?chain.similar:similarJewelry(product,products,{variant});
 function card(p:any,reasons:string[]=[],isSet=false,unit:any=null){const amount=unit?.price??minimumPrice(p);return <button className="sc-suggestion-card" key={p.id} onClick={()=>openRelated(p.id,unit?.id)} aria-label={(isSet?'В комплект: ':'Рассмотреть: ')+p.title+', артикул '+p.article}><span className="sc-suggestion-image">{p.photos[0]?<img src={p.photos[0]} alt={p.title} loading="lazy"/>:<span>Фото появится скоро</span>}</span><span className="sc-suggestion-copy"><span className="sc-suggestion-title">{p.title}</span><small>Артикул {p.article}</small>{reasons.length>0&&<span className="sc-suggestion-reasons">{reasons.join(' · ')}</span>}{unit&&<small>{[unit.size&&'Длина '+sizeLabel(unit.size),unit.grams&&unit.grams+' г'].filter(Boolean).join(' · ')}</small>}<strong>{amount===null?'Стоимость уточняется':(unit?'':'от ')+money(amount)}</strong><span className="sc-suggestion-link">{isSet?'Рассмотреть комплект':'Рассмотреть ближе'}</span></span></button>;}
 if(!related.length&&!suggestions.length&&!chain.upgrade.length)return null;
 return <div className={'sc-product-discovery '+(isChain?'sc-chain-discovery':!related.length||!suggestions.length?'sc-discovery-single':'')}>
 {related.length>0&&<section className="sc-discovery-section" aria-label="В комплект к украшению"><p className="sc-eyebrow">Идеальная пара</p><h2>В комплект к украшению</h2><p className="sc-discovery-intro">Подтверждённый комплект к вашему выбору.</p><div className="sc-suggestion-grid">{related.map((p:any)=>card(p,[],true))}</div></section>}
 {suggestions.length>0&&<section className="sc-discovery-section" aria-label={isChain?'Похожие цепи':'Может понравиться'}><p className="sc-eyebrow">Близко вашему выбору</p><h2>{isChain?chain.sameWeave?'Похожие по плетению и цене':'В похожем бюджете':'Может понравиться'}</h2><p className="sc-discovery-intro">{isChain?'Сравните плетение, длину и цену конкретного изделия.':'Похожие украшения по характеристикам.'}</p><div className="sc-suggestion-grid">{suggestions.map(({product:p,reasons,variant:v}:any)=>card(p,reasons,false,v))}</div></section>}
 {isChain&&chain.upgrade.length>0&&<section className="sc-discovery-section sc-upgrade-section" aria-label="Чуть дороже"><p className="sc-eyebrow">Если хочется большего</p><h2>Можно рассмотреть чуть дороже</h2><p className="sc-discovery-intro">Варианты в пределах +25% к цене выбранного экземпляра.</p><div className="sc-suggestion-grid">{chain.upgrade.map(({product:p,variant:v,reasons}:any)=>card(p,reasons,false,v))}</div></section>}
 </div>;
}
