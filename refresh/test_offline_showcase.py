import copy, importlib.util, json, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('mirror',Path(__file__).with_name('build_showcase.py'));mirror=importlib.util.module_from_spec(spec);spec.loader.exec_module(mirror)
URL='https://karatnik-product-photos.workspace-903713.chatgpt.site/api/images/12345678-1234-4234-8234-123456789abc'
def fixture():
    return {'generatedAt':'2026-11-29T20:00:00+00:00','banner':'Украшения','sale':None,'products':[{'id':'a'*64,'article':'Пример','brand':'Каратник','type':'Кольцо','title':'Кольцо','photos':[URL],'photoKinds':{URL:'box'},'photoPositions':{URL:{'x':25,'y':70}},'attributes':{'Металл':'Золото'},'facets':{},'tags':[],'related':[],'variants':[{'id':'b'*64,'size':'0','grams':2,'price':100,'baseAmount':200,'discount':50,'store':'Гостинка','attributes':{},'facets':{},'copy':{'title':'Кольцо','description':'Описание','searchTags':['подарок'],'occasion':'','recipient':''}}]}]}
class Tests(unittest.TestCase):
    def test_public_projection(self):
        mirror.validate(fixture())
        for layer,key in [('top','staff'),('product','internalTags'),('variant','jurCode')]:
            value=fixture();node=value if layer=='top' else value['products'][0] if layer=='product' else value['products'][0]['variants'][0];node[key]='private'
            with self.assertRaises(ValueError):mirror.validate(value)
        value=fixture();value['products'][0]['variants'][0]['copy']['description']='Себестоимость 123'
        with self.assertRaises(ValueError):mirror.validate(value)
    def test_only_trusted_images(self):
        for bad in ['http://127.0.0.1/photo.jpg',URL+'?token=private','https://example.com/image.webp','https://vikkttorial-ux.github.io/karatnik-catalog/photos/../private.webp']:
            self.assertFalse(mirror.image_url(bad))
        self.assertTrue(mirror.image_url(URL))
    def test_snapshot_and_framing(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder);client=root/'client';client.mkdir();(client/'index.html').write_text('public client');source=root/'source.json';source.write_text(json.dumps(fixture()));cache=root/'cache';site=root/'site'
            def image(url,cache,local_photos=None):
                p=cache/'photo.webp';p.write_bytes(b'photo');return p,'1'*32+'.webp'
            with patch.object(mirror,'download',image):mirror.build(site,cache,client,source)
            data=json.loads((site/'showcase/catalog.json').read_text(encoding='utf-8'));p=data['products'][0];self.assertEqual(p['photoPositions'][p['photos'][0]],{'x':25,'y':70});self.assertEqual(p['variants'][0]['size'],'0');self.assertEqual(p['variants'][0]['copy']['description'],'Описание');self.assertNotIn('https://',json.dumps(data));self.assertTrue((site/'showcase/media'/('1'*32+'.webp')).exists())
            source.write_text(json.dumps({'staff':'private'}))
            with self.assertRaises((ValueError,KeyError)):mirror.build(site,cache,client,source)
            self.assertEqual(json.loads((site/'showcase/catalog.json').read_text(encoding='utf-8'))['snapshotId'],data['snapshotId'],'invalid update preserves complete previous export')
if __name__=='__main__': unittest.main()
