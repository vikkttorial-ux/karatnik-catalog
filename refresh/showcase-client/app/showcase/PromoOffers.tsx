import {useState} from 'react';
import {money,Overlay} from './CustomerUI';
import {calculatePromo,modeForVariant,PROMO_MODES,promoTermsActive} from '../../lib/promo-calculator.mjs';
import './promo-offers.css';

type CalcMode=keyof typeof PROMO_MODES;
function ResultLine({label,value}:{label:string;value:number}){
 return <div><dt>{label}</dt><dd>{money(value)}</dd></div>;
}
function ExchangeResult({title,result}:{title:string;result:any}){
 if(!result)return null;
 return <div className="sc-promo-result"><h3>{title}</h3><dl><ResultLine label="Цена украшения" value={result.startingPrice}/><ResultLine label="Зачёт старого золота" value={result.credit}/>{result.payable!==null&&<ResultLine label="Доплата" value={result.payable}/>}</dl>{result.excess&&<p>Зачёт больше цены украшения. Итог и условия уточнит консультант.</p>}</div>;
}
function PromoCalculator({preset,product,variant}:{preset?:CalcMode;product?:any;variant?:any}){
 const [chosen,setChosen]=useState<CalcMode>('selectedChain'),[itemWeight,setWeight]=useState(''),[fullPrice,setPrice]=useState(''),[secondFullPrice,setSecond]=useState(''),[oldGoldWeight,setOld]=useState('');
 const mode=preset||chosen,p=PROMO_MODES[mode];
 const result=calculatePromo({mode,itemWeight:preset?variant?.grams:itemWeight,fullPrice:preset?variant?.baseAmount:fullPrice,secondFullPrice,...(preset?{displayedPrice:variant?.price}:{}),oldGoldWeight});
 if(!result)return null;
 return <div className="sc-promo-calculator">
  {!preset&&<label>Предложение<select aria-label="Предложение для расчёта" value={chosen} onChange={e=>{setChosen(e.target.value as CalcMode);setWeight('');setPrice('');setSecond('');setOld('');}}>{Object.entries(PROMO_MODES).map(([v,term])=><option key={v} value={v}>{term.label}</option>)}</select></label>}
  {preset?<p className="sc-promo-selected">{product.title} · {p.label}</p>:('rate' in p?<label>Вес нового украшения, г<input aria-label="Вес нового украшения, г" inputMode="decimal" maxLength={14} placeholder="Например, 2,19" value={itemWeight} onChange={e=>setWeight(e.target.value)}/></label>:<label>{'pair' in p?'Цена первого кольца до скидки, ₽':'Цена украшения до скидки, ₽'}<input aria-label="Цена украшения до скидки, ₽" inputMode="decimal" maxLength={16} placeholder="Например, 46 368" value={fullPrice} onChange={e=>setPrice(e.target.value)}/></label>)}
  {!preset&&'rate' in p&&p.exchange&&<label>Цена до скидки для расчёта по 9 000 ₽/г (необязательно)<input aria-label="Цена до скидки для альтернативного обмена" inputMode="decimal" maxLength={16} value={fullPrice} onChange={e=>setPrice(e.target.value)}/></label>}
  {'pair' in p&&!preset&&<label>Цена второго кольца до скидки, ₽<input aria-label="Цена второго кольца до скидки, ₽" inputMode="decimal" maxLength={16} value={secondFullPrice} onChange={e=>setSecond(e.target.value)}/></label>}
  {(p.exchange||'scrapOnly' in p)&&<label>Вес старого золота, г<input aria-label="Вес старого золота, г" inputMode="decimal" maxLength={14} placeholder="Например, 4" value={oldGoldWeight} onChange={e=>setOld(e.target.value)}/><small>Укажите вес металла без вставок. Пробу и зачтённый вес проверят в салоне.</small></label>}
  <div aria-live="polite" className="sc-promo-calculation">
   {result.itemPrice!==null&&<div className="sc-promo-result"><dl><ResultLine label="Цена по акции без обмена" value={result.itemPrice}/></dl></div>}
   {!result.validOld&&<p>Введите вес числом, например 2,35.</p>}
   <ExchangeResult title={`Обмен · ${p.exchange?.toLocaleString('ru-RU')} ₽/г`} result={result.regular}/>
   <ExchangeResult title="Альтернативный расчёт · 9 000 ₽/г и только −10%" result={result.alternative}/>
   {'scrapOnly' in p&&<p><b>Обмен не действует.</b> Скупка по 4 500 ₽/г оформляется отдельно и не уменьшает цену цепи в каталоге.{result.scrap!==null&&<> Оценка скупки: <b>{money(result.scrap)}</b>.</>}</p>}
  </div>
  {!('scrapOnly' in p)&&!p.exchange&&<p className="sc-note">Условия обмена по этому предложению уточняйте в салоне.</p>}
  <p className="sc-note">Расчёт предварительный. Салон подтвердит применимость обмена, цену и доплату. Бонусы и другие предложения не суммируются автоматически.</p>
 </div>;
}

export function PromoPanel({close,showChains,showDiscount}:{close:()=>void;showChains:(rate:string)=>void;showDiscount:(discount:string)=>void}){
 return <Overlay title="Акции и калькулятор" close={close} className="sc-promos-modal"><section className="sc-promo-content">
  <p className="sc-eyebrow">Каратник · предложения от 17 декабря</p>
  <div className="sc-promo-tiles">
   <article><h3>8 400 ₽/г</h3><p>На выбранные золотые цепи. Без обмена и дополнительных скидок. Бонусы начисляем, но не списываем. Скупка отдельно по 4 500 ₽/г.</p><button className="sc-text-link" onClick={()=>showChains('8400')}>Посмотреть цепи</button></article>
   <article><h3>9 400 / 11 900 / 12 000 ₽/г</h3><p>Отдельные подборки двойного ромба, наших цепей и браслетов и остальных подходящих золотых изделий. Ставка указана у конкретного украшения. При 11 900 и 12 000 ₽/г зачёт 6 000 ₽/г.</p></article>
   <article><h3>Бриллианты: −50% и −30%</h3><p>−50% на украшения «Каратник», −30% на украшения других брендов. Натуральные и выращенные бриллианты. Для других брендов зачёт 6 500 ₽/г.</p><button className="sc-text-link" onClick={()=>showDiscount('50')}>Посмотреть −50%</button>{' · '}<button className="sc-text-link" onClick={()=>showDiscount('30')}>Посмотреть −30%</button></article>
   <article><h3>Обручальные: −50% на пару</h3><p>Акция на покупку двух обручальных колец, не на одно кольцо. Бонусы не списываются.</p></article>
   <article><h3>Серебро: −20%</h3><p>Итоговую стоимость выбранного изделия смотрите в карточке.</p></article>
   <article><h3>Гарантия цены</h3><p>Если нашли такое же украшение дешевле, покажите предложение. Проверим соответствие и предложим на 100 ₽ за грамм ниже. Итог учитывает вес конкретного изделия.</p></article>
   <article><h3>Если подарок не подошёл</h3><p>С 1 по 10 января 2027 года действует обмен подарков, купленных в период акции. Условия и перечень изделий уточняйте в салоне.</p></article>
   <article><h3>Скупка и обмен золота</h3><p>Скупка: 4 500 ₽/г. Добавочный металл: 7 000 ₽/г там, где он нужен. Если на изделие доступен зачёт 9 000 ₽/г, скидка на новое украшение только −10%.</p></article>
  </div>
  <h3 className="sc-promo-calc-heading">Рассчитать цену и доплату</h3><PromoCalculator/>
 </section></Overlay>;
}

export function VariantPromo({product,variant,offline}:{product:any;variant:any;offline?:boolean}){
 const mode=modeForVariant(product,variant) as CalcMode|null;
 if(!mode||!promoTermsActive())return null;
 return <details className="sc-variant-promo" key={variant?.id}><summary>Условия акции и расчёт</summary>{offline&&<p className="sc-note">Данные сохранены ранее. Итоговую сумму подтвердит салон.</p>}<PromoCalculator key={variant.id} preset={mode} product={product} variant={variant}/></details>;
}
