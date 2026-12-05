"""Refresh complete store sales/cash while preserving the last verified inventory."""
import copy,hashlib,json,os,shutil,subprocess,sys
from datetime import datetime,timezone
from pathlib import Path
from urllib.parse import urlencode
from run import Reader,MASTER,FILES,BACKEND,REPO,RUNTIME,WORK,OWNER,valid_sales_header,read,write

STORES=[('1pyv0zCDJFdHC36pxK99neo6uNUw8rl8Hu5d6d0DY4II','Ленинградская 33'),('1sGLiSfctiOHUN_ncirhwVTWl8LyMSE1R1djZWsMkYtg','Гостинка (В.Е.Левин)')]
RETAIN=['stock.json','marketing.json','promotions.json']

def public_bytes(path):
 import requests
 r=requests.get(BACKEND+'/api/owner-data/'+path,headers={'User-Agent':'Mozilla/5.0 (compatible; KaratnikCatalogRefresh/1.0)','Cache-Control':'no-cache'},timeout=60)
 r.raise_for_status()
 if len(r.content)>12*1024*1024:raise RuntimeError('Owner snapshot is too large')
 return r.content

def update_analytics(previous,sales,raw,master,config):
 from sales_enrichment import enrich_product_sales
 result=copy.deepcopy(previous)
 result['sales']=enrich_product_sales(sales,raw,master,config)
 result['sales_read_at']=sales['read_at'];result['sales_attribute_read_at']=sales['read_at']
 result['refresh_scope']='sales'
 for name in ['stock','stock_units','history','history_dates','attribute_snapshot']:
  if result.get(name)!=previous.get(name):raise RuntimeError('Sales update changed inventory analytics')
 expected=[r for r in sales['items'] if r['kind']=='Продажа изделий']
 if len(result['sales'])!=len(expected):raise RuntimeError('Incomplete enriched sales')
 if any(a['money']!=b['money'] or a['stock']!=b['stock'] or a['date']!=b['date'] for a,b in zip(result['sales'],expected)):raise RuntimeError('Sales enrichment changed transaction facts')
 return result

def main():
 for path in [WORK,OWNER]:path.mkdir(parents=True,exist_ok=True)
 base=json.loads(public_bytes('manifest.json'));version=base['version']
 prior={name:public_bytes(name+'?'+urlencode({'version':version})) for name in FILES}
 old={name:json.loads(value) for name,value in prior.items()}
 if old['analytics.json']['stock']!=old['stock.json']:raise RuntimeError('Prior inventory snapshot is inconsistent')
 for name,value in prior.items():(OWNER/name).write_bytes(value)
 # Copy only trusted source code. Runtime/private source rows are never uploaded as artifacts.
 for name in ['build_store_sales.py','cash_summary.py','build_marketing.py','sales_enrichment.py']:
  shutil.copy2(REPO/'refresh/builders'/name,OWNER/name)
 cat=RUNTIME/'outputs/karatnik-catalog';cat.mkdir(parents=True,exist_ok=True)
 for name in ['catalog.py','stock_snapshot.py','descriptive_fields.py']:shutil.copy2(REPO/'refresh'/name,cat/name)
 sys.path[:0]=[str(OWNER),str(cat)]
 config=read(REPO/'refresh/catalog-config.json');h=config['headers']
 required={h[k] for k in ['marka','art','code','size','char2','char3','thickness']}|{'Дата прихода'}
 reader=Reader();master=reader.rows(MASTER,'Исходники',allowed=required,required=required)
 sources=[]
 for file,store in STORES:
  rows=reader.rows(file,'Продажи',value_render_option='UNFORMATTED_VALUE')
  if len(rows)<2 or not valid_sales_header(rows[0]):raise RuntimeError('Incomplete store sales source')
  cash=reader.rows(file,'DH',5,{'','Наличные на конец дня'},{'Наличные на конец дня'},value_render_option='UNFORMATTED_VALUE')
  indexes=[i for i,v in enumerate(cash[4]) if str(v).strip()=='Наличные на конец дня']
  if len(indexes)!=1:raise RuntimeError('Ambiguous cash column')
  ci=indexes[0];cash_rows=[[r[1] if len(r)>1 else None,r[ci] if len(r)>ci else None] for r in cash[6:]]
  sources.append({'id':file,'stock':store,'rows':[r[:16] for r in rows],'cash_rows':cash_rows})
 stamp=datetime.now(timezone.utc).isoformat();raw={'sources':sources,'read_at':stamp}
 write(WORK/'owner-store-sales-v2.json',raw);write(WORK/'owner-product-reference.json',{'rows':[r[:4] for r in master],'read_at':stamp})
 subprocess.run([sys.executable,'-X','utf8',str(OWNER/'build_store_sales.py')],cwd=RUNTIME,check=True)
 sales=read(OWNER/'data.json')
 if not sales['items'] or sales['read_at']<=old['data.json']['read_at']:raise RuntimeError('Sales are not a newer complete snapshot')
 from catalog import configure_article_spellings,canonical_article
 configure_article_spellings(master)
 for sale in sales['items']:sale['art']=canonical_article(sale.get('art'),sale.get('brand'))
 sales['refresh_scope']='sales';sales['stock_snapshot_at']=old['stock.json']['generated_at']
 analytics=update_analytics(old['analytics.json'],sales,raw,master,config)
 write(OWNER/'data.json',sales);write(OWNER/'analytics.json',analytics)
 for name in RETAIN:
  if (OWNER/name).read_bytes()!=prior[name]:raise RuntimeError('Retained inventory/labels/marketing changed')
 # The protected service compares expectedVersion and retained object ETags atomically.
 import requests
 if json.loads(public_bytes('manifest.json'))['version']!=version:raise RuntimeError('A newer owner snapshot is active; retry against it')
 r=requests.get(os.environ['ACTIONS_ID_TOKEN_REQUEST_URL']+'&'+urlencode({'audience':BACKEND}),headers={'Authorization':'Bearer '+os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN']},timeout=60);r.raise_for_status()
 headers={'Authorization':'Bearer '+r.json()['value'],'Content-Type':'application/json'}
 for name in FILES:
  with (OWNER/name).open('rb') as f:r=requests.post(BACKEND+'/api/refresh-ingest?'+urlencode({'file':name}),headers=headers,data=f,timeout=90)
  r.raise_for_status()
 r=requests.post(BACKEND+'/api/refresh-ingest',headers=headers,json={'readAt':stamp,'refreshScope':'sales','expectedVersion':version},timeout=90);r.raise_for_status()
 current=json.loads(public_bytes('manifest.json'))
 if current['version']!=r.json()['version'] or current.get('refreshScope')!='sales':raise RuntimeError('Sales activation readback failed')
 for name in RETAIN:
  if hashlib.sha256(public_bytes(name+'?'+urlencode({'version':current['version']}))).digest()!=hashlib.sha256(prior[name]).digest():raise RuntimeError('Retained snapshot readback mismatch')
 published=json.loads(public_bytes('data.json?'+urlencode({'version':current['version']})))
 if published!=sales:raise RuntimeError('Sales publication readback mismatch')
 print(json.dumps({'salesRefresh':'verified','version':current['version'],'readAt':stamp,'lastSale':max(r['date'] for r in sales['items']),'salesRows':len(sales['items']),'retainedStockDate':old['stock.json']['generated_at'],'inventoryAndLabelsUnchanged':True}))

if __name__=='__main__':main()
