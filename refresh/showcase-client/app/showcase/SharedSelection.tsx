"use client";
import {useState} from 'react';
import CustomerProductDetail from './CustomerProductDetail';
import {money} from './CustomerUI';
export default function SharedSelection({data,error=''}:any){
 const [selected,setSelected]=useState(''),current=data?.products.find((p:any)=>p.id===selected);
 return <main className="showcase-page"><header className="sc-header"><span className="sc-brand">КАРАТНИК<em>love</em></span></header><section className="sc-catalog"><p className="sc-eyebrow">Выбрано специально для вас</p><h1>Ваша подборка</h1>{error?<p role="alert">{error}</p>:!data?<p role="status">Загружаем украшения…</p>:<>{data.unavailable>0&&<p>Некоторые выбранные украшения уже недоступны.</p>}{!data.products.length&&<p>Выбранные украшения сейчас недоступны. Уточните наличие у вашего консультанта.</p>}<div className="sc-grid">{data.products.map((p:any)=><button className="sc-card" key={p.id} onClick={()=>setSelected(p.id)} style={{textAlign:'left'}}>{p.photos[0]&&<img src={p.photos[0]} alt={p.title} style={{width:'100%',aspectRatio:'1',objectFit:'contain'}}/>}<h2>{p.title}</h2><p>Артикул {p.article}</p><strong>{p.variants[0]?.price==null?'Стоимость уточняется':'от '+money(Math.min(...p.variants.filter((v:any)=>v.price!=null).map((v:any)=>v.price)))}</strong></button>)}</div></>}</section>{current&&<CustomerProductDetail product={current} restricted close={()=>setSelected('')} products={[]} related={[]} notify={()=>{}}/>}</main>;
}
