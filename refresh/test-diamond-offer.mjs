import assert from 'node:assert/strict';
import {diamondPercent,gramRate,hasDiamonds,percentAmount,GRAM_EVENT} from './catalog-assets/gram-sale-core.mjs';
import {discountedRubles,retailPercent,retailOffer} from './catalog-assets/retail-core.mjs';
import {currentRetail} from './showcase-client/lib/gram-sale-client.mjs';
const now=new Date('2026-12-05T12:00:00Z'),unit={grams:3.01,prc:122990},own={art:'fixture',marka:'Каратник',tip:'Кольцо',proba:'585',kamni:'Бриллиантовая',vstavka:'Изумруд, бриллиант'};
assert.equal(diamondPercent(own,unit,now),50);assert.equal(gramRate(own,unit,now),null);assert.equal(discountedRubles(unit,own,now),61495);
for(const marka of ['Соколов','Каратов','Другой']){const other={...own,marka};assert.equal(retailPercent(other,now,unit),30);assert.equal(discountedRubles(unit,other,now),86093);}
assert.equal(diamondPercent({...own,marka:'  КА РАТНИК '},unit,now),50);
assert(hasDiamonds({vstavka:'Бриллиант синтетический'}));assert(hasDiamonds({details:{main_stone:['Алмаз синтетический']}}));assert(hasDiamonds({details:{catalog_stone_types:['Синт. алмаз / выращенный бриллиант']}}));assert(hasDiamonds({vstavka:'Изумруд 1шт; 12 Бр.Кр57 0,10'}));
assert(!hasDiamonds({vstavka:'Рубин синтетический, фианит'}));assert(!hasDiamonds({vstavka:'Без бриллиантов'}));assert(!hasDiamonds({kamni:'Бескаменка'}));
assert(!hasDiamonds({kamni:'Цветные камни',vstavka:'Бриллианит Diamond, фианит'}));assert(hasDiamonds({vstavka:'Lab-grown diamond'}));
assert.equal(discountedRubles({grams:3},own,now),null);assert.equal(percentAmount(1234.56,30),864.19);
assert.equal(diamondPercent(own,unit,new Date('2026-12-06T20:59:59Z')),50);assert.equal(diamondPercent(own,unit,new Date('2026-12-06T21:00:00Z')),null);
const plain={...own,kamni:'Цветные',vstavka:'Изумруд'};assert.equal(gramRate(plain,unit,now),12000);
const data={products:[{article:'fixture',brand:'Каратник',type:'Кольцо',attributes:{Проба:'585',Вставки:'Изумруд, Бриллианты'},facets:{stones:['Изумруд','Бриллианты']},variants:[{id:'one',grams:3.01,baseAmount:122990,price:36120,discount:null,gramRate:12000}]}]};
const priced=currentRetail(data,now),v=priced.products[0].variants[0];assert.equal(v.price,61495);assert.equal(v.discount,50);assert.equal(v.gramRate,null);assert.equal(v.offerEndsOn,GRAM_EVENT.ends);
const expired=currentRetail(priced,new Date('2026-12-06T21:00:00Z')).products[0].variants[0];assert.equal(expired.price,98392);assert.equal(expired.discount,20);assert(!expired.offerEndsOn);
const item={...own,stock_codes:{store:[unit]}};assert.equal(retailOffer(item,{discount:'50'},now).amount,61495);assert.equal(retailOffer({...item,marka:'Соколов'},{discount:'30'},now).amount,86093);
console.log('PASS diamond priority, brands, natural/synthetic/mixed stones, exact PRC, rounding, missing PRC, filters and Moscow expiry.');
