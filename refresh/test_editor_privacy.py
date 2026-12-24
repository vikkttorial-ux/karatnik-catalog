"""Editor styling must not block publication or weaken financial-data checks."""
import tempfile,unittest
from pathlib import Path
from catalog import scan_site,BuildError

HERE=Path(__file__).resolve().parent
class EditorPrivacyTests(unittest.TestCase):
 def test_actual_editor_assets_pass(self):
  with tempfile.TemporaryDirectory() as root:
   target=Path(root)
   for name in ('inline-editor.mjs','inline-editor.css'):
    (target/name).write_bytes((HERE/'catalog-assets'/name).read_bytes())
   scan_site(target)
   source=(target/'inline-editor.mjs').read_text(encoding='utf-8')
   self.assertIn("new URL('./inline-editor.css?v=inline1129',import.meta.url)",source)
   self.assertNotIn("createElement('style')",source)
 def test_current_retail_ui_passes_without_exposing_financial_fields(self):
  scan_site(HERE/'catalog-assets')
  for name,extra in [('app.mjs',"const purchase=123;"),('app.mjs',"const privateCost='закупочная сумма';"),('data.json','{"price": 123}'),('data.json','{"label": "1-я цена: 123"}')]:
   with self.subTest(name=name),tempfile.TemporaryDirectory() as root:
    path=Path(root)/name
    if name=='app.mjs':path.write_bytes((HERE/'catalog-assets'/name).read_bytes()+b'\n'+extra.encode())
    else:path.write_text(extra,encoding='utf-8')
    with self.assertRaises(BuildError):scan_site(root)
 def test_financial_data_still_blocks(self):
  for name,text in [('private.json','{"purchase": 123}'),('inline-editor.mjs',"const purchase=123;"),('inline-editor.css','a{content:"purchase";margin:6px}')]:
   with self.subTest(name=name),tempfile.TemporaryDirectory() as root:
    (Path(root)/name).write_text(text,encoding='utf-8')
    with self.assertRaises(BuildError):scan_site(root)
