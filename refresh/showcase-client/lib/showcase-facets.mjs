export const FACET_FIELDS=[{key:'assay',label:'Проба'},{key:'color',label:'Цвет металла'},{key:'stones',label:'Вставки'},{key:'construction',label:'Полновес / пустотел'},{key:'brand',label:'Бренд'},{key:'weave',label:'Вид / плетение'},{key:'lock',label:'Тип замка'},{key:'style',label:'Стиль / коллекция'},{key:'thickness',label:'Толщина / ширина'},{key:'stoneColor',label:'Цвет вставок'},{key:'cut',label:'Огранка'}];
export const CUSTOMER_FILTER_FIELDS=FACET_FIELDS.filter(({key})=>!['construction','brand','style','thickness'].includes(key));
export const COLOR_NAMES={'КР':'Красное золото','Б':'Белый','Ж':'Жёлтый','2ЦВ':'Два цвета','СЗ':'Два цвета','Ч':'Чёрный'};
const clean=v=>typeof v==='string'&&v.length<=180&&!/[<>\u0000-\u001f]/u.test(v)&&!/(закуп|себестоим|ЮР\s*[-–]?\s*\d|ИНН\s*\d|УИН\s*\d|поставщик)/iu.test(v)?v.trim():'';
const values=value=>[...new Set((Array.isArray(value)?value:[value]).map(v=>clean(String(v??''))).filter(Boolean))];
export function sourceFacets(item,stones){
 const take=(key,top=key)=>values(item.details?.[key]?.length?item.details[key]:item[top]);
 return {assay:take('proba'),color:[...new Set(take('cvet').map(v=>COLOR_NAMES[v]||v))],stones:values(stones?stones.split(', '):[]),construction:take('polnpust'),brand:values(item.marka),weave:take('char2'),lock:take('lock'),style:take('char3').filter(v=>v!=='Под бренд'),thickness:take('thickness'),stoneColor:take('stone_color'),cut:take('stone_cut')};
}
export function facetValues(product,variant,key){
 if(variant?.facets&&Object.hasOwn(variant.facets,key))return variant.facets[key];
 if(product.facets&&Object.hasOwn(product.facets,key))return product.facets[key];
 const legacy={assay:'Проба',color:'Цвет металла',stones:'Вставки',construction:'Исполнение',weave:'Плетение',lock:'Тип замка',style:'Стиль / коллекция',thickness:'Толщина / ширина',stoneColor:'Цвет вставок',cut:'Огранка'};
 return key==='brand'?[product.brand]:values(product.attributes?.[legacy[key]]);
}
export function facetOptions(products,filters){
 const eligible=products.filter(p=>(!filters.category||p.type===filters.category)&&(!filters.metal||p.attributes.Металл===filters.metal)).map(p=>({...p,variants:p.variants.filter(v=>!filters.offer||String(v.gramRate)===String(filters.offer))}));
 return Object.fromEntries(FACET_FIELDS.map(({key})=>[key,[...new Set(eligible.flatMap(p=>p.variants.flatMap(v=>facetValues(p,v,key))))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}))]));
}

