export const GRAM_EVENT={starts:'2026-12-05',ends:null,selected:[{"art": "ЦПРМ20512040", "brand": "Каратов"}, {"art": "ЦРМ20512035", "brand": "Каратов"}, {"art": "ЦПЛВ10512040", "brand": "Каратов"}, {"art": "ЦППН20412040", "brand": "Каратов"}, {"art": "ЦПН20412015", "brand": "Каратов"}, {"art": "ЦПН20412020", "brand": "Каратов"}],enabled:true};
const formatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'});
const normalize=v=>String(v||'').normalize('NFC').replace(/\s+/gu,'').toLocaleLowerCase('ru');
const key=(art,brand)=>normalize(art)+'|'+normalize(brand);
const gold=new Set(['375','500','583','585','750','958','999']);
export const STANDARD_START='2026-12-21';
export const currentGold=(now=new Date())=>gramDay(now)>=STANDARD_START;
export const isGold=(item,entry=null)=>gold.has(String(entry?.assay||entry?.proba||item.proba||'').trim());
export const bonusLimit=(now=new Date())=>gramDay(now)>='2026-12-21'&&gramDay(now)<='2026-12-31'?20:10;
// All figures are conditional; never write the bonus-adjusted amount to basket or inventory.
export function bonusOffer({baseAmount,price,discount,assay,gramRate},now=new Date()){
 if(!currentGold(now)||gramRate||!gold.has(String(assay||'').trim())||![20,30,50].includes(discount)||!Number.isFinite(baseAmount)||!Number.isFinite(price)||baseAmount<=0||price<=0||Math.abs(percentAmount(baseAmount,discount)-price)>.011)return null;
 const cap=bonusLimit(now);if(cap===10&&discount!==20)return null;
 const bonus=Math.floor(Math.round(price*100)*cap/10000);if(bonus<=0)return null;
 return {baseAmount,price,discount,cap,bonus,priceWithBonus:Math.round((price-bonus)*100)/100,endsOn:cap===20?'31.12.2026':null};
}
export function currentBanner(now=new Date(),includeBonus=true){const cap=bonusLimit(now);return 'Золото −20% от ПРЦ · '+(includeBonus?(cap===20?'дополнительно до 20% бонусами при скидках −20%, −30% и −50% до 31 декабря, если хватает баллов · ':'при стандартной скидке до 10% бонусами при наличии баллов · '):'')+'украшения с драгоценными и полудрагоценными камнями: Каратник −50%, другие −30% · выбранные цепи 8 400 ₽/г · двойной ромб 9 400 ₽/г · наши цепи и браслеты 11 900 ₽/г · серебро −20%';}
export function gramDay(now=new Date()){return typeof now==='string'?now:formatter.format(now);}
export function gramActive(now=new Date(),event=GRAM_EVENT){const day=gramDay(now);return event.enabled===true&&event.selected?.length===6&&new Set(event.selected.map(p=>key(p.art,p.brand))).size===6&&day>=event.starts&&(event.ends===null||day<=event.ends);}
const strings=value=>Array.isArray(value)?value.filter(v=>typeof v==='string'):typeof value==='string'?[value]:[];
export function hasDiamonds(item,entry=null){
 const facts=[...strings(item.kamni),...strings(item.vstavka),...strings(item.details?.main_stone),...strings(item.details?.vstavka),...strings(item.details?.catalog_stone_types),...strings(item.attributes?.Вставки),...strings(item.facets?.stones),...strings(entry?.inserts_raw),...strings(entry?.vstavka),...strings(entry?.attributes?.Вставки)];
 return facts.some(text=>/бриллиант|алмаз|(?:lab[-\s]*grown|synthetic|natural)\s+diamonds?\b|бр[.\s-]*кр[.\s-]*\d+/iu.test(text.replace(/без\s+(?:бриллиант\p{L}*|алмаз\p{L}*|diamond\w*)/giu,'')));
}
export function hasPromoStones(item,entry=null){
 if(hasDiamonds(item,entry))return true;
 const raw=[...strings(entry?.inserts_raw),...strings(entry?.vstavka),...strings(item.vstavka),...strings(item.details?.vstavka)].filter(t=>t.trim());
 const facts=raw.length?[...raw,...strings(item.kamni).filter(t=>/полудраг|драгоценн.*камн/iu.test(t))]:[...strings(item.kamni),...strings(item.details?.main_stone),...strings(item.details?.catalog_stone_types),...strings(item.attributes?.Вставки),...strings(item.facets?.stones),...strings(entry?.attributes?.Вставки)];
 const explicit=/изумруд|сапфир|рубин|александрит|топаз|аметист|гранат|хризолит|аквамарин|цитрин|турмалин|опал|оникс|агат|кварц|жемчуг|полудраг|полудрагоцен|драгоценн.*камн/iu;
 return facts.some(text=>text.split(/[;\n]/u).some(part=>explicit.test(part)&&!/(?:ситал|имитац|искусствен|синтет|бриллианит|без\s+(?:драгоцен|полудрагоцен))/iu.test(part)));
}
// After 21 December, the stones category includes genuine precious/semi-precious stones.
export function diamondPercent(item,entry=null,now=new Date(),event=GRAM_EVENT){
 if(!gramActive(now,event))return null;
 const assay=String(entry?.assay||entry?.proba||item.proba||'').trim();
 if(currentGold(now)&&assay&&!isGold(item,entry))return null;
 const eligible=currentGold(now)?hasPromoStones(item,entry):hasDiamonds(item,entry);
 const brand=normalize(item.marka);
 return eligible&&brand&&!['неуказан','неуказано','неизвестно','безбренда','—','-'].includes(brand)?brand==='каратник'?50:30:null;
}
export function percentAmount(base,percent){if(typeof base!=='number'||!Number.isFinite(base)||base<=0||typeof percent!=='number'||percent<=0||percent>=100)return null;const cents=Math.round(base*100),amount=Math.round(cents*(100-percent)/100)/100;return Number.isSafeInteger(cents)&&amount>0?amount:null;}
export function gramRate(item,entry=null,now=new Date(),event=GRAM_EVENT){
 if(!gramActive(now,event)||diamondPercent(item,entry,now,event)!==null||!gold.has(String(entry?.assay||entry?.proba||item.proba||'').trim()))return null;
 const chain=['цепь','браслет'].includes(String(item.tip||'').trim().toLocaleLowerCase('ru'));
 const best=rate=>{const base=entry?.prc??entry?.baseAmount,w=entry?.grams;return currentGold(now)&&Number.isFinite(base)&&base>0&&Number.isFinite(w)&&w>0&&Math.round(w*rate*100)/100>percentAmount(base,20)?null:rate;};
 if(chain&&event.selected.some(p=>key(p.art,p.brand)===key(item.art,item.marka)))return best(8400);
 const weave=[item.char2,...(item.details?.char2||[]),...(item.details?.weave||[])].filter(v=>typeof v==='string').join(' ').toLocaleLowerCase('ru');
 if(chain&&/двойн\p{L}*\s*ромб|ромб\s*двойн\p{L}*|(?:^|[;,\s])ромб[_\s-]*дв(?:$|[;,\s])/u.test(weave))return best(9400);
 if(chain&&normalize(item.marka)==='каратник')return best(11900);
 return currentGold(now)?null:12000;
}
export function gramAmount(entry,item,now=new Date(),event=GRAM_EVENT){const rate=gramRate(item,entry,now,event),weight=entry?.grams;if(rate===null||typeof weight!=='number'||!Number.isFinite(weight)||weight<=0)return null;const cents=Math.round(weight*rate*100);return Number.isSafeInteger(cents)&&cents>0?cents/100:null;}
export const gramLabel=rate=>rate?new Intl.NumberFormat('ru-RU').format(rate)+' ₽/г':'';
export function gramPriority(item,now=new Date(),event=GRAM_EVENT){const rate=gramRate(item,null,now,event);return rate===8400?0:rate===9400?1:rate===11900?2:rate===12000?3:4;}
