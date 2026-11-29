import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from stock_snapshot import stock_fact,snapshot_columns
from catalog import analyze,validate_catalog
class SnapshotTests(unittest.TestCase):
 def fact(self,**kw):return {'quantity_1c':'1','snapshot_grams':'4.42','current_grams':'4.42','snapshot_source':'1С27Nov','weight':'4.42','service':'продажа',**kw}
 def test_positive_snapshot_overrides_old_sale(self):self.assertEqual(stock_fact(self.fact(),True)['quantity'],1)
 def test_zero_snapshot_overrides_empty_service(self):self.assertEqual(stock_fact(self.fact(quantity_1c='0',service=''),True)['quantity'],0)
 def test_quantity_two_no_fake_codes_and_verified_unit_weight(self):
  x=stock_fact(self.fact(quantity_1c='2',snapshot_grams='8.84',current_grams='8.84'),True);self.assertEqual(x['quantity'],2);self.assertEqual(x['weight'],'4.42')
  self.assertEqual(stock_fact(self.fact(quantity_1c='2',snapshot_grams='8',current_grams='8'),True)['weight'],'')
 def test_bad_or_partial_snapshot_blocks(self):
  for kw in [{'quantity_1c':'-1'},{'quantity_1c':'0.5'},{'snapshot_source':''},{'current_grams':'#VALUE!'},{'snapshot_grams':''},{'quantity_1c':''}]:
   with self.assertRaises(ValueError):stock_fact(self.fact(**kw),True)
  with self.assertRaises(ValueError):snapshot_columns(['Количество 1С'])
 def test_legacy_without_headers_is_unchanged(self):self.assertEqual(stock_fact({'service':''})['quantity'],1);self.assertEqual(stock_fact({'service':'продажа'})['quantity'],0)
 def test_unknown_quantity_never_creates_available_stock(self):self.assertEqual(stock_fact(self.fact(quantity_1c='',current_grams='0'),True)['quantity'],0)
if __name__=='__main__':unittest.main()


