"""Regressions for preserving existing photo assets without path traversal."""
import ast
import shutil
import tempfile
import unittest
from pathlib import Path
from urllib.parse import quote, unquote

tree = ast.parse((Path(__file__).parent / 'run.py').read_text(encoding='utf-8'))
function = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'preserve_photo_names')
scope = {'Path': Path, 'shutil': shutil, 'quote': quote, 'unquote': unquote}
exec(compile(ast.Module(body=[function], type_ignores=[]), '<preserve_photo_names>', 'exec'), scope)
preserve = scope['preserve_photo_names']

class PhotoPathTests(unittest.TestCase):
 def setUp(self):
  self.temp = tempfile.TemporaryDirectory()
  self.addCleanup(self.temp.cleanup)
  self.site = Path(self.temp.name) / 'site'
  self.photos = self.site / 'photos'
  self.photos.mkdir(parents=True)
 def test_legacy_escaped_basename_preserves_same_asset(self):
  name = 'кр81%2F1.webp'
  (self.photos / name).write_bytes(b'existing image bytes')
  previous = {'items': [{'art': 'кр81/1', 'photo': 'photos/' + name}]}
  self.assertEqual(preserve(self.site, previous), 0)
  self.assertEqual(previous['items'][0]['photo'], 'photos/' + quote(name, safe=''))
  self.assertEqual((self.site / unquote(previous['items'][0]['photo'])).read_bytes(), b'existing image bytes')
 def test_canonical_photo_url_is_unchanged(self):
  name = 'кр81%2F1.webp'
  (self.photos / name).write_bytes(b'image')
  url = 'photos/' + quote(name, safe='')
  previous = {'items': [{'photo': url}]}
  preserve(self.site, previous)
  self.assertEqual(previous['items'][0]['photo'], url)
 def test_unknown_encoded_path_is_rejected(self):
  with self.assertRaises(RuntimeError):
   preserve(self.site, {'items': [{'photo': 'photos/missing%2Fimage.webp'}]})
 def test_parent_traversal_is_rejected(self):
  (self.site / 'outside.webp').write_bytes(b'outside')
  with self.assertRaises(RuntimeError):
   preserve(self.site, {'items': [{'photo': 'photos/../outside.webp'}]})
  self.assertFalse((self.photos / 'outside.webp').exists())
 def test_backslash_basename_is_rejected(self):
  name = 'bad' + chr(92) + 'name%2Fimage.webp'
  (self.photos / name).parent.mkdir(parents=True, exist_ok=True)
  (self.photos / name).write_bytes(b'not a supported photo name')
  with self.assertRaises(RuntimeError):
   preserve(self.site, {'items': [{'photo': 'photos/' + name}]})

if __name__ == '__main__':
 unittest.main()
