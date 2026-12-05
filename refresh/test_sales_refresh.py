import copy,sys,unittest
from pathlib import Path
ROOT=Path(__file__).parent
sys.path[:0]=[str(ROOT),str(ROOT/'builders')]
from sales_refresh import update_analytics
from catalog import configure_article_spellings

class IndependentSales(unittest.TestCase):
 def setUp(self):
  self.master=[['Марка/бренд','ЮР','unused','Артикул','Размер','Характеристика 2','Характеристика 3','Толщина','Дата прихода','Остаток гр','Количество 1С'],['Бренд','ЮР-001','','MODEL','17','Классика','Гладкое','2','01.11.2026',0,1]]
  configure_article_spellings(self.master)
  self.sales={'read_at':'2026-12-05T12:00:00Z','items':[{'kind':'Продажа изделий','art':'MODEL','brand':'Бренд','stock':'Ленинградская 33','source_row':2,'money':100,'date':'2026-12-05'},{'kind':'Ремонты','stock':'Ленинградская 33','source_row':3,'money':50,'date':'2026-12-05'}]}
  row=['']*16;row[5]='ЮР-001'
  self.raw={'sources':[{'stock':'Ленинградская 33','rows':[[],row,[]]}]}
  self.old={'sales':[{'date':'2026-12-02'}],'stock':{'generated_at':'2026-12-02','items':[{'units':1}]},'stock_units':[{'code':'old','units':1}],'history':{'MODEL':{'status':'В начальном снимке'}},'history_dates':['2026-12-02'],'attribute_snapshot':'2026-12-02','movement_history_available':False}
 def test_new_sales_preserve_every_stock_fact(self):
  before=copy.deepcopy(self.old);out=update_analytics(self.old,self.sales,self.raw,self.master,{})
  self.assertEqual(self.old,before)
  self.assertEqual(out['sales_read_at'],self.sales['read_at']);self.assertEqual(out['sales'][0]['size'],'17')
  self.assertEqual(out['sales'][0]['money'],100);self.assertEqual(out['sales'][0]['key'],'MODEL|бренд')
  for field in ['stock','stock_units','history','history_dates','attribute_snapshot','movement_history_available']:self.assertEqual(out[field],self.old[field])
 def test_ambiguous_size_is_unknown_not_invented(self):
  self.master.append([*self.master[1]]);self.master[2][4]='18'
  out=update_analytics(self.old,self.sales,self.raw,self.master,{})
  self.assertEqual(out['sales'][0]['size'],'')
 def test_repair_is_not_product_analytics(self):
  out=update_analytics(self.old,self.sales,self.raw,self.master,{})
  self.assertEqual(len(out['sales']),1);self.assertEqual(len(self.sales['items']),2)

if __name__=='__main__':unittest.main()
