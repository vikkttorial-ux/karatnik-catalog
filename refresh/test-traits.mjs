import assert from 'node:assert/strict';
import * as core from './catalog-assets/catalog-core.mjs';
import * as attrs from './catalog-assets/attribute-client.mjs';
const baseItem=(overrides={})=>({art:'MODEL-1',marka:'Brand A',tip:'Кольцо',char2:'',char3:'',lock:'',cvet:'',proba:'585',polnpust:'',kamni:'',vstavka:'',naim:'',photo:'',units:1,sizes:[],stocks:{Store:1},codes:[],details:{},...overrides});
const records=[
 {art:'MODEL-1',brand:'Brand A',updatedAt:'2026-11-29T10:00:00Z',fieldTimes:{stone_types:'2026-11-29T10:00:00Z',occasions:'2026-11-29T09:00:00Z'},attrs:{stone_types:['Синт. алмаз / выращенный бриллиант','Бриллиант','Жемчуг'],occasions:['Вечерний выход']}},
 {art:'MODEL-1',brand:'Brand A',updatedAt:'2026-11-29T11:00:00Z',fieldTimes:{stone_types:'2026-11-29T11:00:00Z'},attrs:{stone_types:['Лабораторный сапфир']}},
 {art:'MODEL-1',brand:'Brand B',updatedAt:'2026-11-29T10:30:00Z',fieldTimes:{stone_types:'2026-11-29T10:30:00Z',occasions:'2026-11-29T10:30:00Z'},attrs:{stone_types:['Натуральный жемчуг'],occasions:['На каждый день']}}
];
const overrideMap=attrs.attributeOverrideMap({items:records});
assert.equal(overrideMap.size,2,'same article from two brands stays separate');
assert.deepEqual(overrideMap.get('model-1|branda').stone_types,['Лабораторный сапфир'],'stone_types follows its field timestamp');
assert.deepEqual(overrideMap.get('model-1|branda').occasions,['Вечерний выход'],'a newer timestamp for another field does not erase occasion');
const brandA=attrs.applyAttributeOverrides(baseItem(),overrideMap);
const brandB=attrs.applyAttributeOverrides(baseItem({marka:'Brand B'}),overrideMap);
assert.deepEqual(brandA.details.stone_types,['Лабораторный сапфир']);
assert.deepEqual(brandA.details.occasions,['Вечерний выход']);
assert.deepEqual(brandB.details.stone_types,['Натуральный жемчуг']);
assert.deepEqual(brandB.details.occasions,['На каждый день']);

const stoneItem=baseItem({art:'STONES',occasions:['Вечерний выход'],details:{stone_types:['Синт. алмаз / выращенный бриллиант','Бриллиант','Жемчуг'],occasions:['Вечерний выход']}});
const whiteItem=baseItem({art:'RING-WHITE-1',cvet:'Б',char2:'585',details:{char2:['585']},codes:['юр 000123']});
const twoToneItem=baseItem({art:'RING-TWO-2',cvet:'2ЦВ',codes:['юр 000456']});
const indexed=core.prepareItems([stoneItem,whiteItem,twoToneItem]);
const state=q=>({...core.blankState(),q});
assert(core.FILTER_KEYS.includes('stone_types')&&core.FILTER_KEYS.includes('occasions'));
assert.deepEqual(core.valuesFor(indexed[0],'stone_types'),stoneItem.details.stone_types);
assert.deepEqual(core.valuesFor(indexed[0],'occasions'),['Вечерний выход']);
for(const query of ['синт. алмаз / выращенный бриллиант','синтетический алмаз','выращенный бриллиант'])
 assert(core.matches(indexed[0],state(query)),`stone alias query ${query}`);
assert(core.matches(indexed[0],{...state(''),stone_types:'Жемчуг',occasions:'Вечерний выход'}),'multi-value filters compose');
assert(core.matches(indexed[1],state('Белое')),'full white color name is searchable');
assert(core.matches(indexed[2],state('Двухцветное')),'full two-tone color name is searchable');
assert(!core.matches(indexed[1],state('585')),'numeric trait values do not alter jur-code query semantics');
assert.deepEqual(core.filterItems(indexed,state('RING-WHITE-1')).map(x=>x.art),['RING-WHITE-1'],'article search remains intact');
assert.deepEqual(core.filterItems(indexed,state('юр 123')).map(x=>x.art),['RING-WHITE-1'],'jur-code normalization remains intact');
assert.deepEqual(core.filterItems(indexed,state('юр 456')).map(x=>x.art),['RING-TWO-2'],'other jur-code still selects the matching item');
console.log('PASS: LWW trait overrides, multi-value facets, grown-diamond aliases, same-article brand separation, colors, article and jur-code queries');


const protectedItem=baseItem({photo:'photos/protected.webp',stock_codes:{Store:[{code:'1',prc:5000,grams:2,size:'17'}]}});
const protectedAfter=attrs.applyAttributeOverrides(protectedItem,overrideMap);
assert.equal(protectedAfter.photo,protectedItem.photo);
assert.deepEqual(protectedAfter.stock_codes,protectedItem.stock_codes);
assert(core.matches(indexed[0],{...state(''),stone_types:'Бриллиант'}));
