import json
import sys
import tempfile
import unittest
import copy
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from catalog import BuildError, analyze, validate_catalog


class CatalogBrandIdentity(unittest.TestCase):
    def setUp(self):
        self.config=json.loads((Path(__file__).parent/'catalog-config.json').read_text(encoding='utf-8'))
        self.headers=list(self.config['headers'].values())+['Количество 1С','Остаток 1С, г','Источник сверки 1С','Остаток гр']
        self.rows=[self.headers]
        self._add('16670','ТД', 'U1')
        self._add('16670','Соколов','U2')
        self._add('367707020018','Красносел_юв1','U3')
        self._add('367707020018','ТД_Красносел_юв1','U4')
        self._add('A 1','Каратник','U5')
        self._add('A1','Кара тник','U6')
        self._add('AB.1','Корона','U7')
        self._add('AB1','Корона','U8')
        self._add('9010339-3-5','Соколов','U9')
        self._add('9010339-3-5 №26 6','Соколов','U10')

    def _add(self,art,brand,code):
        values={
            'Марка/бренд':brand,'Код':code,'Артикул':art,'Наименование':art,'Наименование полное':art,
            'Наименование изделя':'Кольцо','Полн/Пуст':'','Характеристика 2':'','Характеристика 3':'',
            'Размер':'17,5','Толщина':'','Проба':'585','Цвет':'КР','Вставки':'','ВЕС':'1',
            'Наименование услуги':'','Склад':'Ленинградская 33','ПРЦ, ₽':'','Количество 1С':1,
            'Остаток 1С, г':'1','Источник сверки 1С':'snapshot','Остаток гр':'1',
        }
        self.rows.append([values.get(header,'') for header in self.headers])

    def test_same_article_different_brands_split_and_aliases_merge(self):
        data,report=analyze(self.rows,self.config)
        pairs={(item['art'],item['marka']):item for item in data['items']}
        self.assertEqual(report['inventory_rows'],10)
        self.assertEqual(len(data['items']),8)
        self.assertIn(('16670','ТД'),pairs)
        self.assertIn(('16670','Соколов'),pairs)
        self.assertIn(('367707020018','Красносел_юв1'),pairs)
        self.assertIn(('367707020018','ТД_Красносел_юв1'),pairs)
        normalized_brand=[p for p in data['items'] if p['art']=='A 1']
        self.assertEqual(len(normalized_brand),1)
        self.assertEqual(normalized_brand[0]['units'],2)
        self.assertIn(('AB.1','Корона'),pairs)
        self.assertIn(('AB1','Корона'),pairs,'punctuation remains significant')
        sokolov=[p for p in data['items'] if p['marka']=='Соколов' and p['art']=='9010339-3-5']
        self.assertEqual(len(sokolov),1)
        self.assertEqual(sokolov[0]['units'],2)
        validate_catalog(data,report['inventory_rows'])

    def test_legacy_previous_alias_cards_are_read_but_new_catalog_stays_pair_unique(self):
        data,report=analyze(self.rows,self.config)
        legacy=copy.deepcopy(data)
        legacy['items']=[item for item in legacy['items'] if not (item['art']=='16670' and item['marka']=='ТД') and not (item['art']=='367707020018' and item['marka']=='ТД_Красносел_юв1')]
        base=next(item for item in legacy['items'] if item['art']=='9010339-3-5' and item['marka']=='Соколов')
        alias=copy.deepcopy(base);alias['art']='9010339-3-5 №26 6'
        legacy['items'].append(alias)
        with self.assertRaisesRegex(BuildError,'Повтор модели по артикулу и бренду'):
            validate_catalog(legacy,sum(item['units'] for item in legacy['items']))
        validate_catalog(legacy,sum(item['units'] for item in legacy['items']),legacy_previous=True)

    def test_ambiguous_static_photo_stays_with_only_known_prior_pair(self):
        with tempfile.TemporaryDirectory() as temp:
            photos=Path(temp);(photos/'16670.webp').write_bytes(b'fixture')
            prior={'items':[{'art':'16670','marka':'Соколов','photo':'photos/16670.webp'}]}
            data,_=analyze(self.rows,self.config,photos=photos,previous=prior)
            owners={p['marka']:p['photo'] for p in data['items'] if p['art']=='16670'}
            self.assertEqual(owners['Соколов'],'photos/16670.webp')
            self.assertEqual(owners['ТД'],'','filename alone cannot transfer a photo to the newly split brand')
            without_history,_=analyze(self.rows,self.config,photos=photos)
            self.assertFalse(any(p['photo'] for p in without_history['items'] if p['art']=='16670'))

    def test_previous_photo_follows_canonicalized_sokolov_alias(self):
        with tempfile.TemporaryDirectory() as temp:
            photos=Path(temp);(photos/'9010339-3-5 №26 6.webp').write_bytes(b'prior alias photo')
            previous={'items':[{'art':'9010339-3-5 №26 6','marka':'Соколов','photo':'photos/9010339-3-5 №26 6.webp'}]}
            data,_=analyze(self.rows,self.config,photos=photos,previous=previous)
            item=next(p for p in data['items'] if p['art']=='9010339-3-5' and p['marka']=='Соколов')
            self.assertEqual(item['photo'],'photos/9010339-3-5 №26 6.webp')
            self.assertEqual(item['photoGallery'],['photos/9010339-3-5 №26 6.webp'])

    def test_preferred_previous_article_resolves_known_case_variant_photos(self):
        with tempfile.TemporaryDirectory() as temp:
            photos=Path(temp);(photos/'A 1.webp').write_bytes(b'preferred');(photos/'A1.webp').write_bytes(b'case alias')
            previous={'items':[{'art':'A 1','marka':'Каратник','photo':'photos/A 1.webp'},{'art':'A1','marka':'Кара тник','photo':'photos/A1.webp'}]}
            data,_=analyze(self.rows,self.config,photos=photos,previous=previous)
            item=next(p for p in data['items'] if p['art']=='A 1')
            self.assertEqual(item['photo'],'photos/A 1.webp')
            self.assertEqual(item['photoGallery'],['photos/A 1.webp','photos/A1.webp'])
            next_data,_=analyze(self.rows,self.config,photos=photos,previous=data)
            next_item=next(p for p in next_data['items'] if p['art']=='A 1')
            self.assertEqual(next_item['photoGallery'],['photos/A 1.webp','photos/A1.webp'])


if __name__=='__main__':unittest.main()



