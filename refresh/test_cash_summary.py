import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent/'builders'))
from cash_summary import build_cash
class CashTests(unittest.TestCase):
 def test_latest_and_zero(self):
  r=build_cash([{'stock':'S','cash_rows':[['01.12.2026',100],['02.12.2026',0],['03.12.2026',999]]}],'2026-12-02')[0]
  self.assertEqual((r['amount'],r['asOf']),(0,'2026-12-02'))
 def test_conflict(self):
  self.assertIsNone(build_cash([{'stock':'S','cash_rows':[['02.12.2026',1],['02.12.2026',2]]}],'2026-12-02')[0]['amount'])
 def test_not_sum(self):
  self.assertEqual(build_cash([{'stock':'S','cash_rows':[['01.12.2026',100],['02.12.2026',200]]}],'2026-12-02')[0]['amount'],200)
 def test_missing(self):
  self.assertIsNone(build_cash([{'stock':'S'}],'2026-12-02')[0]['amount'])
