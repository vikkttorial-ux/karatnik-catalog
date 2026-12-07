"use client";
import {useState} from 'react';
import {Overlay,money} from './CustomerUI';
import {sizeLabel} from '../../lib/photo-framing.mjs';
export default function QuickCart({product,add,skip,close,remaining}:any){
 const [variant,setVariant]=useState('');const unit=product.variants.find((v:any)=>v.id===variant);
 return <Overlay title="Добавить в корзину" close={close} className="sc-small-modal"><div className="sc-quick-cart">{product.photos[0]&&<img src={product.photos[0]} alt={product.title}/>}<h3>{product.title}</h3><p>Выберите подходящий экземпляр.</p><form onSubmit={e=>{e.preventDefault();if(unit)add(product,unit);}}><label>Размер, вес и магазин<select autoFocus required value={variant} onChange={e=>setVariant(e.target.value)}><option value="">Выберите вариант</option>{product.variants.map((v:any)=><option key={v.id} value={v.id}>{[v.size&&'Размер '+sizeLabel(v.size),v.grams&&v.grams+' г',v.price===null?'Стоимость уточняется':money(v.price),v.store].filter(Boolean).join(' · ')}</option>)}</select></label><button className="sc-primary" disabled={!unit}>В корзину</button></form>{remaining>1&&<button className="sc-text-link" onClick={skip}>Пропустить это украшение</button>}<p className="sc-note">{remaining>1?'После этого выберите варианты остальных украшений. ':''}Добавление в корзину не создаёт резерв.</p></div></Overlay>;
}
