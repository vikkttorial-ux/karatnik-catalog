import json
import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).parent))
sys.path.insert(0, str(Path(__file__).parent / 'builders'))
import verified_labels as vl


class LiveVerifiedLabels(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 11, 29, 11, tzinfo=timezone.utc)
        self.stock = {'items': [
            {'art': '9010339-3-5', 'marka': 'Соколов', 'units': 3, 'sizes': [{'s': '17.5', 'q': 3}]},
            {'art': 'ring.1', 'marka': 'КоронА', 'units': 1, 'sizes': []},
            {'art': 'ring1', 'marka': 'Корона', 'units': 1, 'sizes': []},
            {'art': 'TEST', 'marka': 'Каратник', 'units': 1, 'sizes': []},
            {'art': 'ZERO', 'marka': 'Каратник', 'units': 0, 'sizes': []},
        ]}
        self.fingerprint = vl.stock_fingerprint(self.stock)
        self.master = {'values': [['Артикул', 'Марка/бренд'], ['TEST', 'Каратник']]}

    def _run(self, live, reviewed=None):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name); owner=root/'owner'; catalog=root/'catalog'; (catalog/'site').mkdir(parents=True); owner.mkdir()
        (owner/'promotions.json').write_text(json.dumps({'items': {'TEST|каратник': {'tags': ['Хит']}},'upcoming':[{'art':'SOON','marka':'Соколов','units':0}]}), encoding='utf-8')
        reviewed_file=root/'reviewed.json'
        if reviewed is not None: reviewed_file.write_text(json.dumps(reviewed), encoding='utf-8')
        loader=lambda:live
        with patch.object(vl,'source_signature',return_value='source-exact'), patch.object(vl,'stock_signature',return_value='stock-exact'):
            vl.apply_verified_labels(reviewed_file,self.master,self.stock,{},owner,catalog,label_loader=loader,now=self.now)
        return json.loads((owner/'promotions.json').read_text(encoding='utf-8'))

    def test_fingerprint_merges_aliases_sizes_and_ignores_zero_items(self):
        merged={'items': [
            {'art': '9010339-3-5', 'marka': 'Соколов', 'units': 3, 'sizes': [{'s': '17.5', 'q': 3}]},
            {'art': 'ring.1', 'marka': 'КоронА', 'units': 1, 'sizes': []},
            {'art': 'ring1', 'marka': 'Корона', 'units': 1, 'sizes': []},
            {'art': 'TEST', 'marka': 'Каратник', 'units': 1, 'sizes': []},
        ]}
        aliased={'items':[
            {'art':'9010339-3-5','marka':'Соколов','units':2,'sizes':[{'s':'17,5','q':2}]},
            {'art':'9010339-3-5 №26 6','marka':'Соколов','units':1,'sizes':[{'s':'17.5','q':1}]},
            *merged['items'][1:],
        ]}
        self.assertEqual(vl.stock_fingerprint(aliased), vl.stock_fingerprint(merged))
        changed=json.loads(json.dumps(merged));changed['items'][0]['sizes'][0]['q']=2
        self.assertNotEqual(vl.stock_fingerprint(merged),vl.stock_fingerprint(changed))
        punctuation=json.loads(json.dumps(merged));punctuation['items'][1]['art']='ring1'
        self.assertNotEqual(vl.stock_fingerprint(merged),vl.stock_fingerprint(punctuation))

    def test_current_fresh_live_manifest_is_used_without_frozen_file(self):
        live={'date':'2026-11-29','readAt':'2026-11-29T10:30:00Z','stockFingerprint':self.fingerprint,'latest_receipt_date':'2026-11-28','items':[{'article':' T E S T ','brand':'Кара тник','tags':['Новинка','Хит']},{'article':'OUT-OF-STOCK','brand':'Соколов','tags':['Хит месяца']},{'article':' S O O N ','brand':'Сокол ов','tags':['Скоро в продаже']}]}
        result=self._run(live)
        self.assertEqual(result['items']['TEST|каратник']['tags'],['Новинка','Хит'])
        self.assertEqual(result['items']['OUT-OF-STOCK|соколов']['tags'],['Хит месяца'],'unmatched but validated live models keep their source key')
        self.assertEqual(result['items']['SOON|соколов']['tags'],['Скоро в продаже'],'upcoming zero-stock model maps to its current promotions key')
        self.assertEqual(result['latest_receipt_date'],'2026-11-28')

    def test_fingerprint_mismatch_uses_only_exact_same_day_reviewed_file(self):
        live={'date':'2026-11-29','readAt':'2026-11-29T10:30:00Z','stockFingerprint':'wrong','items':[]}
        reviewed={'date':'2026-11-29','source_signature':'source-exact','stock_signature':'stock-exact','items':{'TEST|каратник':{'tags':['Вернулись в наличие']}},'latest_receipt_date':None}
        result=self._run(live,reviewed)
        self.assertEqual(result['items']['TEST|каратник']['tags'],['Хит','Вернулись в наличие'])

    def test_changed_stock_and_no_matching_reviewed_file_fail_closed(self):
        live={'date':'2026-11-29','readAt':'2026-11-29T10:30:00Z','stockFingerprint':'wrong','items':[]}
        for source_signature,stock_signature in [('stale','stock-exact'),('source-exact','stale')]:
            with self.subTest(source_signature=source_signature,stock_signature=stock_signature),tempfile.TemporaryDirectory() as temp:
                root=Path(temp);owner=root/'owner';catalog=root/'catalog';owner.mkdir();(catalog/'site').mkdir(parents=True)
                before={'items':{'KEEP':{'tags':['Хит']}}};(owner/'promotions.json').write_text(json.dumps(before),encoding='utf-8')
                reviewed={'date':'2026-11-29','source_signature':source_signature,'stock_signature':stock_signature,'items':{}}
                path=root/'reviewed.json';path.write_text(json.dumps(reviewed),encoding='utf-8')
                with patch.object(vl,'source_signature',return_value='source-exact'),patch.object(vl,'stock_signature',return_value='stock-exact'):
                    with self.assertRaisesRegex(RuntimeError,'точного текущего остатка'):
                        vl.apply_verified_labels(path,self.master,self.stock,{},owner,catalog,label_loader=lambda:live,now=self.now)
                self.assertEqual(json.loads((owner/'promotions.json').read_text(encoding='utf-8')),before)

    def test_stale_live_manifest_can_only_fall_back_to_same_day_exact_file(self):
        live={'date':'2026-11-28','readAt':'2026-11-28T10:30:00Z','stockFingerprint':self.fingerprint,'items':[]}
        reviewed={'date':'2026-11-29','source_signature':'source-exact','stock_signature':'stock-exact','items':{'TEST|каратник':{'tags':['Новинка']}},'latest_receipt_date':None}
        result=self._run(live,reviewed)
        self.assertEqual(result['items']['TEST|каратник']['tags'],['Хит','Новинка'])


if __name__=='__main__':unittest.main()



