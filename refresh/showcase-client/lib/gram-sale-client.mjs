import {customerTitle} from './showcase-customer.mjs';
import {GRAM_EVENT,gramActive,gramRate,gramAmount,diamondPercent,percentAmount,currentGold,currentBanner,isGold,hasDiamonds} from './gram-sale-core.mjs';
export function currentRetail(data,now=new Date()){
 if(!data)return data;
 const active=gramActive(now),expired=data.products.some(p=>p.variants.some(v=>v.gramRate||Object.hasOwn(v,'offerEndsOn')));
 return {...data,banner:currentGold(now)?currentBanner(now):active?'Специальные предложения · бриллианты Каратник −50%, другие −30% (включая синтетические) · цепи от 8 400 ₽/г · двойной ромб 9 400 ₽/г · наши цепи и браслеты 11 900 ₽/г · прочее золото 12 000 ₽/г · серебро −20%':expired?'Золото и серебро −20%':data.banner,
 products:data.products.map(p=>{const source={art:p.article,marka:p.brand,tip:p.type,proba:p.attributes?.Проба,kamni:p.attributes?.Вставки,facets:p.facets,char2:(p.facets?.weave||[]).join('; ')};return {...p,title:customerTitle(p),variants:p.variants.map(v=>{
 const diamond=currentGold(now)&&active?(isGold(source,v)&&[30,50].includes(v.discount)&&Object.hasOwn(v,'offerEndsOn')?v.discount:hasDiamonds(source,v)?diamondPercent(source,v,now):null):diamondPercent(source,v,now);if(diamond!==null)return {...v,price:percentAmount(v.baseAmount,diamond),discount:diamond,gramRate:null,offerEndsOn:GRAM_EVENT.ends};
 const rate=gramRate(source,v,now);if(rate!==null)return {...v,price:gramAmount(v,source,now),discount:null,gramRate:rate};
 if(v.gramRate||Object.hasOwn(v,'offerEndsOn')||currentGold(now)&&isGold(source,v)){const {offerEndsOn,...rest}=v;return {...rest,price:percentAmount(v.baseAmount,20),discount:20,gramRate:null};}return v;})};})};
}
