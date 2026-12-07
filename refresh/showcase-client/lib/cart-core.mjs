/** Prepare exact available variants without replacing an existing customer choice. */
export function prepareCart(existing, products, ids, limit=50){
 const picks=[...existing],known=new Set(picks.map(x=>x.product)),queue=[];let added=0,unavailable=0;
 const wanted=[...new Set(ids)];const pending=wanted.filter(id=>!known.has(id)).map(id=>products.find(p=>p.id===id));
 if(picks.length+pending.filter(p=>p?.variants?.length).length>limit)throw Error('В корзине может быть до 50 украшений. Добавляйте избранное частями.');
 for(const p of pending){if(!p?.variants?.length){unavailable++;continue;}if(p.variants.length===1){picks.push({product:p.id,variant:p.variants[0].id});added++;}else queue.push(p);}
 return {picks,queue,added,unavailable};
}
