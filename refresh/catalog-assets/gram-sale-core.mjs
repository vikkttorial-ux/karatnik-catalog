export const GRAM_EVENT={starts:'2026-12-05',ends:null,selected:[{"art": "ЦПРМ20512040", "brand": "Каратов"}, {"art": "ЦРМ20512035", "brand": "Каратов"}, {"art": "ЦПЛВ10512040", "brand": "Каратов"}, {"art": "ЦППН20412040", "brand": "Каратов"}, {"art": "ЦПН20412015", "brand": "Каратов"}, {"art": "ЦПН20412020", "brand": "Каратов"}],enabled:true};
const formatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'});
const normalize=v=>String(v||'').normalize('NFC').replace(/\s+/gu,'').toLocaleLowerCase('ru');
const key=(art,brand)=>normalize(art)+'|'+normalize(brand);
const gold=new Set(['375','500','583','585','750','958','999']);
export function gramDay(now=new Date()){return typeof now==='string'?now:formatter.format(now);}
export function gramActive(now=new Date(),event=GRAM_EVENT){const day=gramDay(now);return event.enabled===true&&event.selected?.length===6&&new Set(event.selected.map(p=>key(p.art,p.brand))).size===6&&day>=event.starts&&(event.ends===null||day<=event.ends);}
const strings=value=>Array.isArray(value)?value.filter(v=>typeof v==='string'):typeof value==='string'?[value]:[];
export function hasDiamonds(item,entry=null){
 const facts=[...strings(item.kamni),...strings(item.vstavka),...strings(item.details?.main_stone),...strings(item.details?.vstavka),...strings(item.details?.catalog_stone_types),...strings(item.attributes?.Вставки),...strings(item.facets?.stones),...strings(entry?.vstavka),...strings(entry?.attributes?.Вставки)];
 return facts.some(text=>/бриллиант|алмаз|(?:lab[-\s]*grown|synthetic|natural)\s+diamonds?\b|бр[.\s-]*кр[.\s-]*\d+/iu.test(text.replace(/без\s+(?:бриллиант\p{L}*|алмаз\p{L}*|diamond\w*)/giu,'')));
}
export function diamondPercent(item,entry=null,now=new Date(),event=GRAM_EVENT){return gramActive(now,event)&&hasDiamonds(item,entry)?normalize(item.marka)==='каратник'?50:30:null;}
export function percentAmount(base,percent){if(typeof base!=='number'||!Number.isFinite(base)||base<=0||typeof percent!=='number'||percent<=0||percent>=100)return null;const cents=Math.round(base*100),amount=Math.round(cents*(100-percent)/100)/100;return Number.isSafeInteger(cents)&&amount>0?amount:null;}
export function gramRate(item,entry=null,now=new Date(),event=GRAM_EVENT){
 if(!gramActive(now,event)||diamondPercent(item,entry,now,event)!==null||!gold.has(String(entry?.assay||entry?.proba||item.proba||'').trim()))return null;
 const chain=['цепь','браслет'].includes(String(item.tip||'').trim().toLocaleLowerCase('ru'));
 if(chain&&event.selected.some(p=>key(p.art,p.brand)===key(item.art,item.marka)))return 8400;
 const weave=[item.char2,...(item.details?.char2||[]),...(item.details?.weave||[])].filter(v=>typeof v==='string').join(' ').toLocaleLowerCase('ru');
 if(chain&&/двойн\p{L}*\s*ромб|ромб\s*двойн\p{L}*|(?:^|[;,\s])ромб[_\s-]*дв(?:$|[;,\s])/u.test(weave))return 9400;
 if(chain&&normalize(item.marka)==='каратник')return 11900;
 return 12000;
}
export function gramAmount(entry,item,now=new Date(),event=GRAM_EVENT){const rate=gramRate(item,entry,now,event),weight=entry?.grams;if(rate===null||typeof weight!=='number'||!Number.isFinite(weight)||weight<=0)return null;const cents=Math.round(weight*rate*100);return Number.isSafeInteger(cents)&&cents>0?cents/100:null;}
export const gramLabel=rate=>rate?new Intl.NumberFormat('ru-RU').format(rate)+' ₽/г':'';
export function gramPriority(item,now=new Date(),event=GRAM_EVENT){const rate=gramRate(item,null,now,event);return rate===8400?0:rate===9400?1:rate===11900?2:rate===12000?3:4;}
