import copy
import sys
import unittest
from datetime import date
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
sys.path.insert(0,str(Path(__file__).parent/'builders'))
from stock_snapshot import master_current_quantity
from build_promotions import master_promotion_facts,latest_confirmed_receipt,snapshot_products
from verified_labels import source_signature


class PipelineSnapshot(unittest.TestCase):
    def setUp(self):
        self.headers=['Артикул','Марка/бренд','Код','Дата прихода','Ожидаемая дата поступления','Остаток гр','Дата продажи','Наименование услуги','ВЕС','Количество 1С','Остаток 1С, г','Источник сверки 1С']
        self.rows=[self.headers,['TEST','Каратник','private-test','16.11.2026','','2','21.10.2026','продажа','2',1,'2','test snapshot']]

    def test_available_snapshot_supersedes_historical_sale(self):
        h={value:i for i,value in enumerate(self.headers)}
        self.assertEqual(master_current_quantity(self.rows[1],h),1)
        self.assertIn('TEST|каратник',master_promotion_facts(self.rows)[1])
        self.assertEqual(latest_confirmed_receipt(self.rows,date(2026,11,28)),'2026-11-16')

    def test_zero_snapshot_never_becomes_available_from_old_receipt_confirmation(self):
        self.rows[1][9]=0
        self.rows[1][6]=self.rows[1][7]=''
        self.assertFalse(master_promotion_facts(self.rows,{('private-test','2026-11-16','Каратник')})[1])
        self.assertIsNone(latest_confirmed_receipt(self.rows,date(2026,11,28),{('private-test','2026-11-16','Каратник')}))

    def test_signature_covers_quantity_changes_not_only_positive_weight(self):
        before=source_signature(self.rows)
        self.rows[1][9]=2
        self.rows[1][5]=self.rows[1][10]='4'
        self.assertNotEqual(source_signature(self.rows),before)

    def test_partial_snapshot_schema_blocks_labels(self):
        self.rows[0]=self.rows[0][:-1]
        with self.assertRaises(ValueError):
            master_promotion_facts(self.rows)

    def test_legacy_source_rules_are_unchanged(self):
        self.rows[0]=self.rows[0][:9]
        self.rows[1]=self.rows[1][:9]
        self.assertFalse(master_promotion_facts(self.rows)[1])
        self.rows[1][6]=self.rows[1][7]=''
        self.assertIn('TEST|каратник',master_promotion_facts(self.rows)[1])

    def test_color_split_keeps_quantity_groups_and_size_totals(self):
        item={'art':'БрЛТннс01','marka':'Голден Глоб','units':3,'stock_codes':{'Гостинка':[{'cvet':'КР','quantity':2,'size':'18'},{'cvet':'Б','size':'19'}]},'sizes':[{'s':'18','q':2},{'s':'19','q':1}]}
        result=snapshot_products([item])
        self.assertEqual(sum(p['units'] for p in result.values()),3)
        self.assertEqual(result['БрЛТннс01_бцФ_з585|голден глоб']['sizes'],[{'s':'18','q':2}])


if __name__=='__main__':unittest.main()


