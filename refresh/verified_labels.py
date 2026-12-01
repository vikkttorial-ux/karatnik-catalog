"""Apply the reviewed PUBLIC labels only to the exact daily source state.
No inventory history, financial rows or employee data are stored here.
"""
import hashlib,json,re,unicodedata
from datetime import date,datetime,timezone,timedelta
from pathlib import Path
from urllib.request import Request,urlopen

LABELS_URL='https://karatnik-product-photos.workspace-903713.chatgpt.site/api/public/labels'

def source_signature(rows):
    from build_promotions import date_value,positive_weight
    from stock_snapshot import master_current_quantity
    h={str(v).strip():i for i,v in enumerate(rows[0])}
    def value(row,*names):
        i=next((h[n] for n in names if n in h),None)
        return str(row[i]).strip() if i is not None and i<len(row) and row[i] is not None else ''
    facts=[]
    for row in rows[1:]:
        art=value(row,'Артикул');brand=value(row,'Марка/брендК','Марка/бренд')
        if not art or not brand:continue
        fact=[art,brand.casefold(),date_value(value(row,'Дата прихода')),
            date_value(value(row,'Ожидаемая дата поступления','Ожидаемая дата')),
            positive_weight(value(row,'Остаток гр')),bool(value(row,'Дата продажи')),
            bool(value(row,'Наименование услуги'))]
        if 'Количество 1С' in h:fact.append(master_current_quantity(row,h))
        facts.append(fact)
    raw=json.dumps(sorted(facts,key=lambda r:json.dumps(r,ensure_ascii=False)),ensure_ascii=False,separators=(',',':')).encode()
    return hashlib.sha256(raw).hexdigest()

def stock_signature(stock):
    items=[{k:p[k] for k in ('art','marka','units','sizes')} for p in stock['items']]
    raw=json.dumps(sorted(items,key=lambda p:(p['art'],p['marka'])),ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
    return hashlib.sha256(raw).hexdigest()

def _stock_article(article,brand):
    art=unicodedata.normalize('NFC',str(article or '').strip())
    b=unicodedata.normalize('NFC',str(brand or '')).casefold()
    brand_key=re.sub(r'\s+','',b)
    if brand_key=='соколов':art=re.sub(r'\s*№\s*\d{2}\s+\d+\s*$','',art,flags=re.I)
    art=re.sub(r'\s+','',art)
    if brand_key=='каратов':art=re.sub(r'-РА$','',art,flags=re.I)
    if brand_key=='голденглоб':
        art=re.sub(r'^(БрЛТннс01)_\d+(?:[,.]\d+)?см(_бцФ_(?:з585|бз585))$',r'\1\2',art,flags=re.I)
        if re.fullmatch(r'(?:Кольцо)?КЛ-63(?:/\d+(?:[,.]\d+)?/бцФ/з585)?',art,re.I):art='КЛ-63'
    return art.casefold(),brand_key

def stock_fingerprint(stock):
    """Canonical positive-stock digest shared with GAS; punctuation stays significant."""
    from catalog import normalize_size
    grouped={}
    for product in stock.get('items',[]):
        article,brand=_stock_article(product.get('art'),product.get('marka'))
        if not article or not brand:raise ValueError('Stock fingerprint has a product without model identity')
        units=product.get('units')
        if type(units) is not int or units<0:raise ValueError('Stock fingerprint has invalid units')
        if units==0:continue
        key=(article,brand);entry=grouped.setdefault(key,{'units':0,'sizes':{}});entry['units']+=units
        sizes=product.get('sizes',[])
        if not isinstance(sizes,list):raise ValueError('Stock fingerprint has invalid sizes')
        for size in sizes:
            if not isinstance(size,dict) or type(size.get('q')) is not int or size['q']<0:raise ValueError('Stock fingerprint has invalid size quantity')
            label=unicodedata.normalize('NFC',str(size.get('s') or '').strip())
            if not label:continue
            canonical_size=normalize_size(label).replace(',','.')
            if size['q']:entry['sizes'][canonical_size]=entry['sizes'].get(canonical_size,0)+size['q']
    rows=[]
    for (article,brand),facts in grouped.items():
        sizes=[[size,quantity] for size,quantity in sorted(facts['sizes'].items())]
        rows.append([article,brand,facts['units'],sizes])
    rows.sort(key=lambda row:(row[0],row[1]))
    raw=json.dumps(rows,ensure_ascii=False,separators=(',',':')).encode('utf-8')
    return hashlib.sha256(raw).hexdigest()

def _load_live_labels():
    request=Request(LABELS_URL,headers={'Accept':'application/json','Cache-Control':'no-cache','User-Agent':'Mozilla/5.0 (compatible; KaratnikCatalogRefresh/1.0)'})
    with urlopen(request,timeout=20) as response:
        raw=response.read(4*1024*1024+1)
    if len(raw)>4*1024*1024:raise ValueError('Live labels manifest is too large')
    return json.loads(raw.decode('utf-8'))

def _today_moscow(now=None):
    return (now or datetime.now(timezone.utc)).astimezone(timezone(timedelta(hours=3))).date().isoformat()

def _same_day_reviewed(path,master,stock,today):
    try:verified=json.loads(Path(path).read_text(encoding='utf8'))
    except (OSError,json.JSONDecodeError):return None
    if verified.get('date')!=today or verified.get('source_signature')!=source_signature(master['values']) or verified.get('stock_signature')!=stock_signature(stock):return None
    return verified

def _valid_label_manifest(manifest,today,fingerprint,now=None):
    if not isinstance(manifest,dict) or manifest.get('date')!=today or not isinstance(manifest.get('items'),list) or len(manifest['items'])>15000 or not ('latest_receipt_date' in manifest or 'latestReceiptDate' in manifest):return False
    read_at=manifest.get('readAt',manifest.get('read_at'))
    try:read_time=datetime.fromisoformat(read_at.replace('Z','+00:00'))
    except (AttributeError,ValueError):return False
    if read_time.tzinfo is None:read_time=read_time.replace(tzinfo=timezone.utc)
    current=now or datetime.now(timezone.utc)
    age=(current-read_time.astimezone(timezone.utc)).total_seconds()
    expected=manifest.get('stockFingerprint',manifest.get('stock_fingerprint'))
    if age< -300 or age>30*60 or expected!=fingerprint:return False
    return True

def _labels_by_model(items):
    result={};original_keys={}
    allowed={'Хит','Хит месяца','Новинка','Новинка месяца','Последнее поступление','Скоро в продаже','Вернулись в наличие','Пополнили размеры'}
    for item in items:
        if not isinstance(item,dict) or not isinstance(item.get('article'),str) or not isinstance(item.get('brand'),str) or not isinstance(item.get('tags'),list):
            raise RuntimeError('Некорректная запись живых меток.')
        if set(item)-{'article','brand','tags','replenished_sizes','expected_date'}:raise RuntimeError('Живой манифест содержит непубличные поля.')
        if any(not isinstance(tag,str) or tag not in allowed for tag in item['tags']):raise RuntimeError('Недопустимый тип публичной метки.')
        entry={'tags':list(dict.fromkeys(item['tags']))}
        if 'replenished_sizes' in item:
            if not isinstance(item['replenished_sizes'],list) or any(not isinstance(v,str) or len(v)>40 for v in item['replenished_sizes']):raise RuntimeError('Некорректные публичные размеры поступления.')
            entry['replenished_sizes']=item['replenished_sizes']
        if 'expected_date' in item:
            try:valid_date=date.fromisoformat(item['expected_date']);valid=valid_date.isoformat()==item['expected_date']
            except (TypeError,ValueError):valid=False
            if not valid:raise RuntimeError('Некорректная дата ожидаемой поставки.')
            entry['expected_date']=item['expected_date']
        model_key=_stock_article(item['article'],item['brand'])
        if model_key in result:raise RuntimeError('Живой манифест содержит повтор модели.')
        result[model_key]=entry
        original_keys[model_key]=item['article']+'|'+item['brand'].strip().casefold()
    return result,original_keys

def _reviewed_by_model(items):
    result={};original_keys={}
    if not isinstance(items,dict):raise RuntimeError('Некорректный список проверенных меток.')
    for key,entry in items.items():
        if not isinstance(key,str) or '|' not in key:raise RuntimeError('Некорректный ключ проверенной метки.')
        article,brand=key.rsplit('|',1);model_key=_stock_article(article,brand)
        if model_key in result:raise RuntimeError('Проверенная метка содержит повтор модели после канонизации.')
        result[model_key]=entry
        original_keys[model_key]=key
    return result,original_keys

def _project_label_items(items,original_keys,stock,upcoming):
    targets={}
    products=[(product,True) for product in stock.get('items',[])]
    if upcoming:
        if not isinstance(upcoming,list):raise RuntimeError('Некорректный список ожидаемых моделей.')
        products.extend((product,False) for product in upcoming)
    for product,is_current_stock in products:
        if not isinstance(product,dict) or not isinstance(product.get('art'),str) or not isinstance(product.get('marka'),str):continue
        if is_current_stock and ('units' not in product or type(product['units']) is not int or product['units']<=0):continue
        identity=_stock_article(product['art'],product['marka'])
        key=product['art']+'|'+product['marka'].strip().casefold()
        prior=targets.get(identity)
        if prior is not None and prior!=key:raise RuntimeError('Несколько публичных ключей соответствуют одной модели остатков.')
        targets[identity]=key
    projected={}
    for identity,entry in items.items():
        target=targets.get(identity,original_keys.get(identity))
        if target is None:raise RuntimeError('Нет допустимого ключа для проверенной модели меток.')
        if target in projected:raise RuntimeError('Манифест содержит несколько записей для одной текущей карточки.')
        projected[target]=entry
    return projected

def _validate_label_items(items):
    allowed={'Новинка','Новинка месяца','Последнее поступление','Скоро в продаже','Вернулись в наличие','Пополнили размеры','Хит','Хит месяца'}
    if not isinstance(items,dict):raise RuntimeError('Некорректный список проверенных меток.')
    for item in items.values():
        if set(item)-{'tags','replenished_sizes','expected_date'} or not isinstance(item.get('tags'),list) or any(not isinstance(tag,str) or tag not in allowed for tag in item['tags']):
            raise RuntimeError('Недопустимые поля проверенных публичных меток.')
        if 'replenished_sizes' in item and (not isinstance(item['replenished_sizes'],list) or any(not isinstance(v,str) or len(v)>40 for v in item['replenished_sizes'])):raise RuntimeError('Некорректные публичные размеры поступления.')
        if 'expected_date' in item:
            try:valid_date=date.fromisoformat(item['expected_date']);valid=valid_date.isoformat()==item['expected_date']
            except (TypeError,ValueError):valid=False
            if not valid:raise RuntimeError('Некорректная дата ожидаемой поставки.')

def apply_verified_labels(path,master,stock,sales,owner,catalog,label_loader=None,now=None):
    today=_today_moscow(now);fingerprint=stock_fingerprint(stock)
    try:live=(label_loader or _load_live_labels)()
    except Exception:live=None
    if _valid_label_manifest(live,today,fingerprint,now):
        label_items,original_keys=_labels_by_model(live['items'])
        selected={'date':today,'items':label_items,'original_keys':original_keys,'latest_receipt_date':live.get('latest_receipt_date',live.get('latestReceiptDate'))}
        live_is_authoritative=True
    else:
        selected=_same_day_reviewed(path,master,stock,today)
        if selected is None:
            raise RuntimeError('Нет живого манифеста меток для точного текущего остатка и нет совпадающего проверенного снимка за сегодня. Предыдущая публикация сохранена.')
        label_items,original_keys=_reviewed_by_model(selected['items'])
        selected['items']=label_items;selected['original_keys']=original_keys
        live_is_authoritative=False
    _validate_label_items(selected['items'])
    # Hit labels are calculated from the freshly read sales by the ordinary builder.
    generated=json.loads((Path(owner)/'promotions.json').read_text(encoding='utf8'))
    selected['items']=_project_label_items(selected['items'],selected['original_keys'],stock,generated.get('upcoming',[]))
    final={}
    for key in generated['items'].keys()|selected['items'].keys():
        entry=selected['items'].get(key,{})
        tags=entry.get('tags',[]) if live_is_authoritative else [t for t in generated['items'].get(key,{}).get('tags',[]) if t in ('Хит','Хит месяца')]+entry.get('tags',[])
        if tags:final[key]={**entry,'tags':tags}
    generated['items']=final
    latest=selected.get('latest_receipt_date')
    if latest is not None:
        try:latest_date=date.fromisoformat(latest);valid=latest_date.isoformat()==latest and latest_date<=date.fromisoformat(today)
        except (TypeError,ValueError):valid=False
        if not valid:raise RuntimeError('Некорректная дата подтверждённого поступления.')
    generated['latest_receipt_date']=latest
    for target in (Path(owner)/'promotions.json',Path(catalog)/'site/promotions.json'):
        target.write_text(json.dumps(generated,ensure_ascii=False),encoding='utf8')
    print('Проверенные публичные метки применены к точным текущим источникам.')



