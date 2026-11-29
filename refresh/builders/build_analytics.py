"""Build local analytics from dated snapshots without inventing movement history."""
import json,re,sys
from pathlib import Path
from collections import defaultdict
root=Path(__file__).resolve().parent;workspace=root.parents[1]
read=lambda p:json.loads(p.read_text(encoding='utf-8'))
sales=read(root/'data.json');stock=read(root/'stock.json')
source=read(workspace/'work/source-sept21.json')['values']
raw=read(workspace/'work/owner-store-sales-v2.json')
sys.path.insert(0,str(workspace/'outputs/karatnik-catalog'))
from catalog import resolve_headers, normalize_stock, normalize_size, ERROR_VALUES, unit_number, canonical_article, configure_article_spellings, article_identity, brand_identity
from stock_snapshot import stock_fact
configure_article_spellings(source)
for sale in sales['items']:
    sale['art']=canonical_article(sale.get('art'),sale.get('brand'))
(root/'data.json').write_text(json.dumps(sales,ensure_ascii=False),encoding='utf-8')
from build_marketing import parse_date
config=read(workspace/'outputs/karatnik-catalog/config.json')
columns=resolve_headers(source[0],config)
def model_identity(art,brand):return article_identity(art,brand).casefold(),brand_identity(brand)
stock_by_model={model_identity(p['art'],p['marka']):p for p in stock['items']}
if len(stock_by_model)!=len(stock['items']):raise ValueError('Duplicate canonical model in catalog')
def text(v):
    s='' if v is None else str(v).strip()
    return '' if s in ERROR_VALUES else s
def code(v):
    s=text(v)
    if s.endswith('.0'):s=s[:-2]
    return re.sub(r'\D','',s).lstrip('0')
def key(art,brand):return canonical_article(art,brand)+'|'+text(brand).casefold()
header={text(v):i for i,v in reversed(list(enumerate(source[0])))}
bycode=defaultdict(list)
for row in source[1:]:
    if len(row)>1 and code(row[1]):bycode[code(row[1])].append(row)
rawrows={s['stock']:s['rows'] for s in raw['sources']}
enriched=[]
for sale in sales['items']:
    if sale['kind']!='Продажа изделий':continue
    r=dict(sale);rawrow=rawrows[r['stock']][r['source_row']-1]
    candidates=[x for x in bycode.get(code(rawrow[5]) if len(rawrow)>5 else '',[]) if len(x)>3 and model_identity(x[3],x[0])==model_identity(r['art'],r['brand'])]
    for field,name in [('size','Размер'),('weave','Характеристика 2'),('char3','Характеристика 3'),('thickness','Толщина')]:
        i=header[name];values={text(x[i]) for x in candidates if len(x)>i and text(x[i])}
        r[field]=next(iter(values)) if len(values)==1 else ''
    r['size']=normalize_size(r['size'])
    r['thickness']=normalize_size(r['thickness'])
    for field,value in config.get('article_characteristic_overrides',{}).get(r['art'],{}).items():
        r[{'char2':'weave'}.get(field,field)]=value
    received={parse_date(x[header['Дата прихода']])[0] for x in candidates if len(x)>header['Дата прихода']}
    received.discard(None)
    r['received_date']=next(iter(received)) if len(received)==1 and next(iter(received))<=r['date'] else ''
    r['key']=key(r['art'],r['brand']);enriched.append(r)
stock_units=[]
for cells in source[1:]:
    row={field:text(cells[i]) if i<len(cells) else '' for field,i in columns.items()}
    if not any(row.values()):continue
    fact=stock_fact(row,'quantity_1c' in columns)
    if not fact['quantity']:continue
    row['weight']=fact['weight']
    if (config.get('ignore_empty_code_templates') and row.get('tip')
            and not any(v for k,v in row.items() if k!='tip')):continue
    if row['code']=='ЮР-000' and not any(v for k,v in row.items() if k!='code'):continue
    art=canonical_article(row['art'],row['marka']) or 'Без артикула · '+row['code']
    p=stock_by_model.get(model_identity(art,row['marka']))
    if not p:raise ValueError('Inventory row missing from catalog')
    art=p['art']
    row.update(config.get('article_characteristic_overrides',{}).get(art,{}))
    store=normalize_stock(row['stock'],config.get('stock_aliases',{}))[0]
    received,received_quality=parse_date(cells[header['Дата прихода']] if len(cells)>header['Дата прихода'] else None)
    stock_units.append(dict(code=row['code'],received_date=received or '',received_quality=received_quality,grams=unit_number(row.get('weight'),positive=True),total_grams=unit_number(fact.get('total_grams'),positive=True),key=key(art,p['marka']),art=art,brand=p['marka'],category=p['tip'],proba=row['proba'],cvet=row['cvet'],size=normalize_size(row['size']),weave=row['char2'],char3=row['char3'],thickness=normalize_size(row['thickness']),stock=store,units=fact['quantity']))
from collections import Counter
actual=Counter()
for r in stock_units:actual[(model_identity(r['art'],r['brand']),r['stock'])]+=r['units']
expected=Counter()
for p in stock['items']:
    for s,q in p['stocks'].items():expected[(model_identity(p['art'],p['marka']),s)]+=q
if actual!=expected:raise ValueError('Unit stock does not reconcile with catalog by article and store')
snapshots={stock['generated_at']:stock}
for name in ['before-stock-refresh-with-photos.json','before-refresh.json','before-public-refresh.json']:
    p=workspace/'work'/name
    if p.exists():
        snap=read(p)
        if snap.get('generated_at') and isinstance(snap.get('items'),list):snapshots.setdefault(snap['generated_at'],snap)
ordered=sorted(snapshots.items());history={}
presence=[(stamp,{model_identity(x['art'],x['marka']) for x in snap['items'] if x['units']>0}) for stamp,snap in ordered]
for p in stock['items']:
    k=key(p['art'],p['marka']);identity=model_identity(p['art'],p['marka']);seen=False;previous=False;returned=False;first=None
    for stamp,models in presence:
        present=identity in models
        if present:
            if first is None:first=stamp
            if seen and not previous:returned=True
            seen=True
        previous=present
    first_index=next((i for i,(stamp,_) in enumerate(ordered) if stamp==first),0)
    history[k]={'status':'Вернулся в наличие' if returned else 'Впервые замечен' if first_index>0 else 'В начальном снимке','first_observed':first}
out=dict(sales=enriched,stock=stock,stock_units=stock_units,history=history,history_dates=[s for s,_ in ordered],sales_read_at=sales['read_at'],attribute_snapshot=read(workspace/'work/source-sept21.json')['read_at'],movement_history_available=False,unit_receipt_dates_available=True)
(root/'analytics.json').write_text(json.dumps(out,ensure_ascii=False),encoding='utf-8')
print(json.dumps({'snapshots':len(ordered),'sales':len(enriched),'sizes_known':sum(bool(r['size']) for r in enriched),'history_from':ordered[0][0]},ensure_ascii=False))


