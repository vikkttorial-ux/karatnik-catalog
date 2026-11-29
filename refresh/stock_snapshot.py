"""Authoritative current 1C quantities. Accounting history is never rewritten."""
from decimal import Decimal, InvalidOperation

SNAPSHOT_HEADERS={'quantity_1c':'Количество 1С','snapshot_grams':'Остаток 1С, г','snapshot_source':'Источник сверки 1С','current_grams':'Остаток гр'}
ERRORS={'#N/A','#REF!','#VALUE!','#DIV/0!','#NAME?','#NUM!','#ERROR!','#Н/Д','#ССЫЛКА!','#ЗНАЧ!'}
def numeric(value):
 try:
  n=Decimal(str(value).replace('\u00a0','').replace('\u202f','').replace(' ','').replace(',','.'))
  return n if n.is_finite() else None
 except (InvalidOperation,ValueError):return None

def snapshot_columns(headers):
 names={str(v).strip():i for i,v in enumerate(headers)}
 present=[v in names for k,v in SNAPSHOT_HEADERS.items() if k!='current_grams']
 if any(present) and not all(present):raise ValueError('Снимок 1С неполный: нужны количество, вес и источник сверки.')
 return {key:names[value] for key,value in SNAPSHOT_HEADERS.items() if value in names} if all(present) else {}

def stock_fact(row,enabled=False):
 if not enabled:return {'quantity':int(not row.get('service')),'weight':row.get('weight',''),'snapshot':False}
 raw=row.get('quantity_1c','')
 if raw is None or str(raw).strip()=='':
  weight=row.get('current_grams','')
  # Errors in historical sold rows remain diagnostic; they never become a fake zero fact.
  if str(weight) in ERRORS and not row.get('service'):raise ValueError('Ошибка текущего веса без снимка 1С.')
  n=numeric(weight)
  if n is not None and n>0:raise ValueError('Есть положительный текущий вес без подтверждённого количества 1С.')
  return {'quantity':0,'weight':'','snapshot':True}
 q=numeric(raw)
 if q is None or q<0 or q!=q.to_integral_value():raise ValueError('Некорректное количество 1С.')
 if not row.get('snapshot_source'):raise ValueError('Не указан источник снимка 1С.')
 if q==0:return {'quantity':0,'weight':'','snapshot':True}
 grams=numeric(row.get('snapshot_grams',''))
 if grams is None or grams<=0:raise ValueError('Нет положительного веса в снимке 1С.')
 current=numeric(row.get('current_grams',''))
 if current is None or abs(current-grams)>Decimal('0.001'):raise ValueError('Текущий вес не совпадает с весом снимка 1С.')
 unit=grams if q==1 else numeric(row.get('weight',''))
 if unit is None or unit<=0 or abs(unit*q-grams)>Decimal('0.01'):unit=None
 return {'quantity':int(q),'weight':str(unit) if unit is not None else '', 'total_grams':str(grams),'snapshot':True}

def facts_from_values(values,legacy_headers):
 headers=values[0];columns=snapshot_columns(headers);names={str(v).strip():i for i,v in enumerate(headers)}
 columns={**{key:names[label.strip()] for key,label in legacy_headers.items()},**columns}
 for cells in values[1:]:
  row={key:cells[i] if i<len(cells) else '' for key,i in columns.items()}
  if not any(str(v).strip() for v in row.values() if v is not None):continue
  yield cells,stock_fact(row,'quantity_1c' in columns)

def master_current_quantity(cells,headers,confirmed_receipt=False):
 """Presence used by labels. A confirmed snapshot supersedes old sale/service cells."""
 def value(name):
  index=headers.get(name)
  return cells[index] if index is not None and index<len(cells) else ''
 required=[name for field,name in SNAPSHOT_HEADERS.items() if field!='current_grams']
 present=[name in headers for name in required]
 if any(present) and not all(present):raise ValueError('Неполная схема снимка 1С для меток.')
 if all(present):
  row={field:value(name) for field,name in SNAPSHOT_HEADERS.items()}
  row.update(weight=value('ВЕС'),service=value('Наименование услуги'))
  return stock_fact(row,True)['quantity']
 grams=numeric(value('Остаток гр'))
 return int((grams is not None and grams>0 or confirmed_receipt) and not value('Дата продажи') and not value('Наименование услуги'))


