export function labelModelKey(article,brand){let a=String(article||'').trim(),b=String(brand||'').replace(/\s+/g,'').toLocaleLowerCase('ru');if(b==='соколов')a=a.replace(/\s*№\s*\d{2}\s+\d+\s*$/u,'');a=a.replace(/\s+/g,'');if(b==='каратов')a=a.replace(/-РА$/iu,'');if(b==='голденглоб'){a=a.replace(/^(БрЛТннс01)_\d+(?:[,.]\d+)?см(_бцФ_(?:з585|бз585))$/iu,'$1$2');if(/^(?:Кольцо)?КЛ-63(?:\/\d+(?:[,.]\d+)?\/бцФ\/з585)?$/iu.test(a))a='КЛ-63';}return a.toLocaleLowerCase('ru')+'|'+b;}
export async function loadLivePromotions(source,prior){
 const response=await fetch('https://karatnik-product-photos.workspace-903713.chatgpt.site/api/public/labels',{cache:'no-store',mode:'cors',signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('Автоматические метки обновляются. Пока показаны метки последней публикации.');
 const live=await response.json();if(!Array.isArray(live.items))throw Error('Некорректный ответ меток');
 const map=new Map(live.items.map(p=>[labelModelKey(p.article,p.brand),p])),items={};
 for(const p of [...source.items,...(prior.upcoming||[])]){const r=map.get(labelModelKey(p.art,p.marka));if(r){const {article,brand,...meta}=r;items[p.art+'|'+String(p.marka).trim().toLocaleLowerCase('ru')]=meta;}}
 return {...prior,items,generated_at:source.generated_at};
}


