"""Read exact DH end-of-day balances; never sum daily balances or infer from revenue."""
import math,re
from datetime import datetime,timedelta,timezone
def build_cash(sources,today=None):
    today=today or datetime.now(timezone(timedelta(hours=3))).date().isoformat()
    result=[]
    for source in sources:
        rows=[]
        for date,value in source.get('cash_rows',[]):
            try:
                day=(datetime(1899,12,30)+timedelta(days=date)).date().isoformat() if isinstance(date,(int,float)) else datetime.strptime(str(date).strip(),'%d.%m.%Y').date().isoformat()
                if day>today or value is None or value=='':continue
                amount=float(re.sub(r'[\s\u00a0₽]','',str(value)).replace(',','.'))
                if math.isfinite(amount):rows.append((day,round(amount,2)))
            except (ValueError,TypeError,OverflowError):continue
        latest=max((day for day,_ in rows),default=None)
        amounts={amount for day,amount in rows if day==latest}
        result.append({'store':source['stock'],'asOf':latest,'amount':next(iter(amounts)) if len(amounts)==1 else None,'status':'ok' if len(amounts)==1 else 'conflict' if amounts else 'missing','source':'DH · Наличные на конец дня'})
    return result
