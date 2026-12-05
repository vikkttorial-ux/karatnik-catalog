"""Shared sales enrichment, independent of inventory quantities."""
import re
from collections import defaultdict
from catalog import ERROR_VALUES,normalize_size,canonical_article,article_identity,brand_identity
from build_marketing import parse_date

def enrich_product_sales(sales,raw,source,config):
    def text(v):
        s='' if v is None else str(v).strip()
        return '' if s in ERROR_VALUES else s
    def code(v):
        s=text(v)
        if s.endswith('.0'):s=s[:-2]
        return re.sub(r'\D','',s).lstrip('0')
    def model_identity(art,brand):return article_identity(art,brand).casefold(),brand_identity(brand)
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
    return enriched
