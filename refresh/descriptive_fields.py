"""Descriptive extension columns; no stock, price, code or financial fields."""
HEADERS={'inserts':'Каталог: Вставки (прежнее поле)','inspired_by':'Каталог: Вдохновлено брендом','pendant_kind':'Каталог: Вид подвески','religion':'Каталог: Религия','motif':'Каталог: Символика','saint':'Каталог: Образ / святой','metal':'Каталог: Металл','stone_types':'Каталог: Типы вставок','gender':'Каталог: Для кого','occasions':'Каталог: Поводы','description':'Каталог: Описание'}
LISTS={'motif','stone_types','gender','occasions'}


def extension_values(field,value):
    if not isinstance(value,str) or not value.strip():return []
    return list(dict.fromkeys(v.strip() for v in value.split(';') if v.strip())) if field in LISTS else [value]


def master_details(records):
    details={}
    for field in HEADERS:
        values={r.get('catalog_'+field,'') for r in records if r.get('catalog_'+field,'')}
        # Different physical rows must not silently become a universal correction.
        if len(values)==1:details['catalog_'+field]=extension_values(field,next(iter(values)))
    return details


def reference_details(header,row):
    return {'catalog_'+field:extension_values(field,row[header[name]]) for field,name in HEADERS.items() if name in header and header[name]<len(row) and extension_values(field,row[header[name]])}


