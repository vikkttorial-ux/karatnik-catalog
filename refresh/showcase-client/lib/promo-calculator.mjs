import {gramActive,hasDiamonds,percentAmount} from './gram-sale-core.mjs';

// Customer-visible catalog terms. Estimates never change the try-on basket price.
export const PROMO_MODES = Object.freeze({
  selectedChain:{label:'Выбранные цепи · 8 400 ₽/г',rate:8400,exchange:null,scrapOnly:true},
  rhombus:{label:'Отдельная подборка «Двойной ромб» · 9 400 ₽/г',rate:9400,exchange:null},
  ownChain:{label:'Наши цепи и браслеты · 11 900 ₽/г',rate:11900,exchange:6000},
  gold:{label:'Прочие украшения из золота · 12 000 ₽/г',rate:12000,exchange:6000},
  ownDiamond:{label:'Бриллианты «Каратник» · −50%',percent:50,exchange:null},
  otherDiamond:{label:'Бриллианты других брендов · −30%',percent:30,exchange:6500},
  wedding:{label:'Два обручальных кольца · −50% на пару',pair:true,exchange:null},
  exchangeOnly:{label:'Обмен · 9 000 ₽/г и −10%',alternativeOnly:true,exchange:null},
  silver:{label:'Украшения из серебра · −20%',percent:20,exchange:null},
});
export const SCRAP_RATE=4500, EXTRA_METAL_RATE=7000, ALTERNATIVE_RATE=9000, ALTERNATIVE_PERCENT=10;
export const promoTermsActive=(now=new Date())=>gramActive(now)&&new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)>='2026-12-17';

function numberInput(value,max,decimals){
  if(typeof value==='number')return Number.isFinite(value)&&value>=0&&value<=max?value:null;
  if(typeof value!=='string')return null;
  const cleaned=value.trim().replace(/[\u00a0\u202f ]/g,'').replace(',','.');
  if(!new RegExp(`^\\d{1,9}(?:\\.\\d{0,${decimals}})?$`).test(cleaned))return null;
  const parsed=Number(cleaned);return parsed>=0&&parsed<=max?parsed:null;
}
const weight=(value)=>numberInput(value,10000,3);
const price=(value)=>numberInput(value,100000000,2);
const money=value=>Math.round((value+Number.EPSILON)*100)/100;
const subtotal=(x,y)=>money(x*y);
const normalized=value=>String(value??'').normalize('NFC').replace(/\s+/gu,'').toLocaleLowerCase('ru');

export function modeForVariant(product,variant,now=new Date()){
  if(!variant||!promoTermsActive(now)||price(variant.price)<=0)return null;
  const rate=variant.gramRate;
  if(rate===8400)return 'selectedChain';
  if(rate===9400)return 'rhombus';
  if(rate===11900)return 'ownChain';
  if(rate===12000)return 'gold';
  if(hasDiamonds(product,variant)){
    const brand=normalized(product.brand);
    if(brand==='каратник'&&variant.discount===50)return 'ownDiamond';
    if(brand&&!['неуказан','неуказано','неизвестно','безбренда','—','-'].includes(brand)&&brand!=='каратник'&&variant.discount===30)return 'otherDiamond';
  }
  if(product.attributes?.Металл==='Серебро'&&variant.discount===20)return 'silver';
  return variant.baseAmount>0?'exchangeOnly':null; // Never infer wedding-pair pricing from an individual card.
}

export function calculatePromo({mode,itemWeight,fullPrice,displayedPrice,oldGoldWeight}={}){
  const p=Object.hasOwn(PROMO_MODES,mode)?PROMO_MODES[mode]:null;
  if(!p)return null;
  const amount=price(fullPrice),grams=weight(itemWeight);
  const displayed=price(displayedPrice);
  // Variant price already includes the current promotion; don't discount twice.
  const itemPrice=p.pair||p.alternativeOnly?null:displayedPrice!==undefined?(displayed>0?displayed:null):p.rate?(grams>0?subtotal(grams,p.rate):null):percentAmount(amount,p.percent);
  const accepted=weight(oldGoldWeight);
  const validOld=oldGoldWeight===undefined||oldGoldWeight===null||String(oldGoldWeight).trim()===''||accepted!==null;
  const makeExchange=(rate,startingPrice)=>{
    if(!rate||startingPrice===null||!(accepted>0))return null;
    const credit=subtotal(rate,accepted),excess=credit>startingPrice;
    return {rate,startingPrice,credit,excess,payable:excess?null:money(startingPrice-credit)};
  };
  const regular=makeExchange(p.exchange,itemPrice);
  const alternative=p.pair?null:makeExchange(ALTERNATIVE_RATE,percentAmount(amount,ALTERNATIVE_PERCENT));
  const comparable=regular&&alternative&&!regular.excess&&!alternative.excess;
  const betterExchange=comparable?(regular.payable===alternative.payable?'same':regular.payable<alternative.payable?'regular':'alternative'):null;
  return {itemPrice,validOld,regular,alternative,betterExchange,scrap:p.scrapOnly&&accepted>0?subtotal(accepted,SCRAP_RATE):null};
}
