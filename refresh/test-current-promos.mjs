import assert from 'node:assert/strict';
import {gramRate,diamondPercent,bonusLimit,currentBanner,GRAM_EVENT} from './catalog-assets/gram-sale-core.mjs';
import {discountedRubles,retailPercent,retailOffer} from './catalog-assets/retail-core.mjs';
import {currentRetail} from './showcase-client/lib/gram-sale-client.mjs';
const now='2026-12-24';
const unit={prc:10000,grams:1,assay:'585'},gold={art:'G',marka:'Каратов',tip:'Кольцо',proba:'585',kamni:'Бескаменка'};
assert.equal(gramRate(gold,unit,now),null);
assert.equal(discountedRubles(unit,gold,now),8000);
assert.equal(retailPercent(gold,now,unit),20);
assert.equal(retailOffer({...gold,stock_codes:{store:[unit]}},{discount:'20'},now).amount,8000);
assert.equal(gramRate(gold,unit,'2026-12-20'),12000);
assert.equal(bonusLimit('2026-12-31'),20);assert.equal(bonusLimit('2027-01-01'),10);assert(!currentBanner(now).includes('12 000'));
const chain={...gold,tip:'Цепь',...{art:GRAM_EVENT.selected[0].art,marka:GRAM_EVENT.selected[0].brand}};
assert.equal(gramRate(chain,{...unit,prc:20000},now),8400);
assert.equal(gramRate(chain,unit,now),null); // The normal 20% is better on this synthetic example.
assert.equal(gramRate({...chain,art:'B',char2:'Двойной ромб'},{...unit,prc:20000},now),9400);
assert.equal(gramRate({...chain,art:'B',marka:'Каратник',char2:'Бисмарк'},{...unit,prc:20000},now),11900);
for(const [brand,disc] of [['Каратник',50],['Каратов',30]])for(const vstavka of ['Бриллиант','Алмаз синтетический','Изумруд','Топаз','Оникс']){const p={...gold,marka:brand,vstavka};assert.equal(diamondPercent(p,unit,now),disc);assert.equal(discountedRubles(unit,p,now),10000*(100-disc)/100);}
assert.equal(diamondPercent({...gold,vstavka:'Лимонный кварц Ситал',details:{main_stone:['Кварц']}},unit,now),null);
assert.equal(diamondPercent({...gold,vstavka:'Фианит',kamni:'Цветные камни'},unit,now),null);
const silver={...gold,proba:'925',marka:'Каратник',vstavka:'Топаз'};assert.equal(retailPercent(silver,now,{...unit,assay:'925'}),20);
const old={generatedAt:'2026-12-24T00:00:00Z',products:[{article:'G',brand:'Каратов',type:'Кольцо',attributes:{Проба:'585',Вставки:'Фианит'},facets:{},variants:[{id:'one',grams:1,baseAmount:10000,price:12000,gramRate:12000}]}]};
const v=currentRetail(old,new Date('2026-12-24T12:00:00Z')).products[0].variants[0];assert.equal(v.price,8000);assert.equal(v.discount,20);assert.equal(v.gramRate,null);
const verified={...old,products:[{...old.products[0],variants:[{...old.products[0].variants[0],price:7000,discount:30,gramRate:null,offerEndsOn:null}]}]};
assert.equal(currentRetail(verified,new Date('2026-12-24T12:00:00Z')).products[0].variants[0].price,7000);
console.log('PASS 21 December standard pricing; December bonus cap; selected chains; precious/semiprecious stone safeguards; silver; cached client prices');
import {bonusOffer} from './showcase-client/lib/gram-sale-core.mjs';
for(const [discount,price,expected,points] of [[20,8000,6400,1600],[30,7000,5600,1400],[50,5000,4000,1000]]){const o=bonusOffer({baseAmount:10000,price,discount,assay:'585'},now);assert.equal(o.priceWithBonus,expected);assert.equal(o.bonus,points);assert.equal(o.price,price);}
assert.equal(bonusOffer({baseAmount:10000,price:8000,discount:20,assay:'925'},now),null);
assert.equal(bonusOffer({baseAmount:20000,price:8400,discount:20,assay:'585',gramRate:8400},now),null);
assert.equal(bonusOffer({baseAmount:10000,price:5000,discount:50,assay:'585'},'2027-01-01'),null);
assert.equal(bonusOffer({baseAmount:10000,price:8000,discount:20,assay:'585'},'2027-01-01').priceWithBonus,7200);
assert(!currentBanner(now,false).includes('бонусами'));
console.log('PASS conditional bonus display, non-stacking exclusions and staff banner');

import {filterShowcase} from './showcase-client/lib/showcase-filter.mjs';
import {readFileSync} from 'node:fs';
const card=(id,type,tags,rate=null)=>({id,article:id,brand:'Каратник',type,tags,attributes:{Металл:'Золото',Проба:'585'},facets:{},photos:['photo'],variants:[{id,store:'Гостинка',price:10000,gramRate:rate}]});
const sample=[card('promo-old','Цепь',[],8400),card('old-bracelet','Браслет',[],11900),card('new-ring','Кольцо',['Новинка']),card('latest-earring','Серьги',['Последнее поступление']),card('month-pendant','Подвеска',['Новинка месяца'])];
assert.deepEqual(filterShowcase(sample).map(p=>p.id),['latest-earring','month-pendant','new-ring','promo-old','old-bracelet']);
assert.deepEqual(filterShowcase(sample,{offer:'8400'}).map(p=>p.id),['promo-old']);
const customerPage=readFileSync(new URL('./showcase-client/app/showcase/page.tsx',import.meta.url),'utf8');
assert(customerPage.includes("(filters.category==='Цепь'||filters.offer)&&<ChainOffers"));
assert(!customerPage.includes("(showHero||filters.category==='Цепь'||filters.offer)"));
const staffPage=readFileSync(new URL('./catalog-assets/app.mjs',import.meta.url),'utf8');assert(!staffPage.includes('filtered.sort((a,b)=>gramPriority'));
console.log('PASS new arrivals first across all categories, chain promotion still selectable');

const mixed=[card('bracelet1','Браслет',['Новинка']),card('bracelet2','Браслет',['Новинка']),card('ring1','Кольцо',['Новинка']),card('earring1','Серьги',['Новинка']),card('chain1','Цепь',['Новинка'])];
assert.deepEqual(filterShowcase(mixed).map(p=>p.id),['ring1','earring1','bracelet1','chain1','bracelet2']);
import {defaultPromotionOrder} from './catalog-assets/promotion-core.mjs';
assert.deepEqual(defaultPromotionOrder(mixed.map(p=>({art:p.id,tip:p.type,promotions:{tags:p.tags},stocks:{Гостинка:1}}))).map(p=>p.art),['ring1','earring1','bracelet1','chain1','bracelet2']);
console.log('PASS category variety inside identical new-arrival rank for both apps');
