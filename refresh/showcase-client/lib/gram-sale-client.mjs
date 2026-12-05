import {gramActive,gramRate,gramAmount} from './gram-sale-core.mjs';
export function currentRetail(data,now=new Date()){
 if(!data)return data;
 const active=gramActive(now);
 return {...data,banner:active?'5–6 декабря · выбранные цепи 8 400 ₽/г · двойной ромб 9 400 ₽/г · наши цепи и браслеты 11 900 ₽/г · остальное золото 12 000 ₽/г · серебро −20%':data.products.some(p=>p.variants.some(v=>v.gramRate))?'Золото и серебро −20%':data.banner,
 products:data.products.map(p=>{const source={art:p.article,marka:p.brand,tip:p.type,proba:p.attributes?.Проба,char2:(p.facets?.weave||[]).join('; ')};return {...p,variants:p.variants.map(v=>{const rate=gramRate(source,null,now);if(rate!==null)return {...v,price:gramAmount(v,source,now),discount:null,gramRate:rate};if(v.gramRate){const amount=typeof v.baseAmount==='number'&&v.baseAmount>0?Math.round(v.baseAmount*80)/100:null;return {...v,price:amount,discount:20,gramRate:null};}return v;})};})};
}
