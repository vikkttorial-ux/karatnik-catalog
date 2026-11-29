import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from descriptive_fields import master_details,reference_details
from catalog import resolve_headers

class DescriptiveFields(unittest.TestCase):
    def test_multivalue_and_scalar_values_survive_without_stock_fields(self):
        records=[{'catalog_occasions':'Свадьба; День рождения','catalog_stone_types':'Изумруд; Бриллианты','catalog_description':'Текст украшения','quantity':2,'price':123}]
        actual=master_details(records)
        self.assertEqual(actual['catalog_occasions'],['Свадьба','День рождения'])
        self.assertEqual(actual['catalog_stone_types'],['Изумруд','Бриллианты'])
        self.assertEqual(actual['catalog_description'],['Текст украшения'])
        self.assertNotIn('quantity',actual);self.assertNotIn('price',actual)
    def test_conflicting_physical_rows_are_not_promoted_to_a_universal_correction(self):
        self.assertEqual(master_details([{'catalog_gender':'Для неё'},{'catalog_gender':'Для него'}]),{})
    def test_reference_only_uses_verified_descriptive_headers(self):
        result=reference_details({'Каталог: Поводы':0,'ПРЦ':1},['Свадьба; Помолвка',999])
        self.assertEqual(result,{'catalog_occasions':['Свадьба','Помолвка']})

if __name__=='__main__':unittest.main()


