import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateData,prepareItems,filterItems,blankState} from './catalog-assets/catalog-core.mjs';
import {validateSets,attachSets,setKey} from './catalog-assets/set-core.mjs';
import {showcase,promotionInfo,defaultPromotionOrder} from './catalog-assets/promotion-core.mjs';
import {validateCampaign,withCampaign} from './catalog-assets/campaign-core.mjs';
import {applyAttributeOverrides} from './catalog-assets/attribute-client.mjs';
import {retailOffer} from './catalog-assets/retail-core.mjs';

const entry={code:'TEST-1',size:'17',grams:2,prc:100,assay:'585',inserts_raw:'Изумруд; бриллианты',quantity:2};
const model={art:'TEST',marka:'Бренд А',tip:'Кольцо',char2:'',proba:'585',cvet:'',polnpust:'',kamni:'',vstavka:'',naim:'Кольцо',photo:'',sizes:[{s:'17',q:2}],stocks:{Ленинградка:2},units:2,stock_codes:{Ленинградка:[entry]}};
const fixture=items=>({generated_at:'2026-11-29T00:00:00Z',items});
assert.equal(validateData(fixture([model,{...model,marka:'Бренд Б'}])).items.length,2);
assert.throws(()=>validateData(fixture([model,{...model,art:' TEST ',marka:'бренд а'}])),/Повтор модели/);
const unit=(extra)=>({...model,stock_codes:{Ленинградка:[{...entry,...extra}]}});
for(const quantity of [0,-1,1.5,'2',null])assert.throws(()=>validateData(fixture([unit({quantity})])));
assert.throws(()=>validateData(fixture([unit({quantity:1})])),/Число кодов/);
for(const extra of [{assay:585},{assay:'xx'},{inserts_raw:[]},{inserts_raw:'x'.repeat(8001)},{grams:0},{prc:NaN},{private_cost:100}])assert.throws(()=>validateData(fixture([unit(extra)])));
const legacy=structuredClone(model);legacy.units=1;legacy.stocks.Ленинградка=1;legacy.sizes[0].q=1;
legacy.stock_codes.Ленинградка=[{code:'TEST-1',size:'17',grams:2,prc:100}];
assert.equal(validateData(fixture([legacy])).items.length,1);

// Exercise the same pure data preparation as browser boot against the actual build.
const data=validateData(JSON.parse(fs.readFileSync('site/data.json','utf8')));
const sets=validateSets(JSON.parse(fs.readFileSync('site/sets.json','utf8')));
const promotions=JSON.parse(fs.readFileSync('site/promotions.json','utf8'));
const campaign=validateCampaign(JSON.parse(fs.readFileSync('site/campaign-1111.json','utf8')));
const items=prepareItems(attachSets(prepareItems(showcase(data,promotions).items.map(source=>{
 const p=applyAttributeOverrides(source,new Map());
 return withCampaign({...p,promotions:promotionInfo(p,promotions)},campaign);
})),sets));
const visible=defaultPromotionOrder(filterItems(items,blankState()),blankState());
assert.equal(visible.length,items.length);
assert.equal(new Set(data.items.map(setKey)).size,data.items.length);
for(const p of data.items)retailOffer(p,blankState());
console.log(`Catalog browser data pipeline passed: ${data.items.length} models / ${data.items.reduce((sum,p)=>sum+p.units,0)} pieces; all cards retained.`);


await import('./test-catalog-speed.mjs');
