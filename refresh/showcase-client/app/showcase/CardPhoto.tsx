"use client";
import {useState} from 'react';
import {photoPositionStyle} from '../../lib/photo-framing.mjs';
export default function CardPhoto({product:p,open,eager=false}:any){
 const [preview,setPreview]=useState(false);
 return <button className="sc-photo" data-kind={p.photoKinds?.[p.photos[0]]} onPointerEnter={()=>setPreview(true)} onFocus={()=>setPreview(true)} onClick={open} aria-label={'Рассмотреть '+p.title}>{p.photos[0]?<><img className="sc-card-cover" style={{objectPosition:photoPositionStyle(p.photoPositions?.[p.photos[0]])}} src={p.photos[0]} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async" alt={p.title}/>{preview&&p.photos[1]&&<img className="sc-card-alternate" style={{objectPosition:photoPositionStyle(p.photoPositions?.[p.photos[1]])}} src={p.photos[1]} decoding="async" alt=""/>}</>:<span className="sc-photo-missing">Фото скоро</span>}</button>;
}
