"""Analytics must preserve distinct brands sharing the same article."""
import importlib.util,json,shutil,subprocess,sys,tempfile,unittest
from pathlib import Path
HERE=Path(__file__).parent
spec=importlib.util.spec_from_file_location('analytics_test_catalog',HERE/'catalog.py')
catalog=importlib.util.module_from_spec(spec);spec.loader.exec_module(catalog)

class AnalyticsIdentity(unittest.TestCase):
 def test_same_article_is_reconciled_per_brand(self):
  config=json.loads((HERE/'catalog-config.json').read_text(encoding='utf8'))
  headers=list(config['headers'].values())+['Дата прихода']
  rows=[headers]
  for code,brand,size in [('TEST-1','Бренд А','17'),('TEST-2','Бренд Б','18')]:
   values={'art':'SAME','marka':brand,'code':code,'tip':'Кольцо','size':size,'weight':'1','stock':'Ленинградка','proba':'585'}
   rows.append([values.get(field,'') for field in config['headers']]+['19.11.2026'])
  stock,_=catalog.analyze(rows,config,generated_at='2026-11-29T00:00:00Z')
  with tempfile.TemporaryDirectory() as folder:
   root=Path(folder);owner=root/'outputs/owner-dashboard';cat=root/'outputs/karatnik-catalog';work=root/'work'
   for p in (owner,cat,work):p.mkdir(parents=True)
   for name in ('catalog.py','stock_snapshot.py','descriptive_fields.py'):shutil.copy2(HERE/name,cat/name)
   for name in ('build_analytics.py','build_marketing.py','sales_enrichment.py'):shutil.copy2(HERE/'builders'/name,owner/name)
   for path,data in [(cat/'config.json',config),(owner/'stock.json',stock),(owner/'data.json',{'items':[],'read_at':'2026-11-29T00:00:00Z'}),(work/'source-sept21.json',{'values':rows,'read_at':'2026-11-29T00:00:00Z'}),(work/'owner-store-sales-v2.json',{'sources':[]})]:
    path.write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')
   result=subprocess.run([sys.executable,str(owner/'build_analytics.py')],capture_output=True,text=True)
   self.assertEqual(result.returncode,0,result.stderr)
   actual=json.loads((owner/'analytics.json').read_text(encoding='utf8'))
   self.assertEqual({(x['art'],x['brand'],x['size'],x['units']) for x in actual['stock_units']},{('SAME','Бренд А','17',1),('SAME','Бренд Б','18',1)})

if __name__=='__main__':unittest.main()

