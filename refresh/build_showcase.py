"""Mirror only the explicit public customer projection; never read staff exports."""
import argparse, concurrent.futures, copy, hashlib, io, json, math, os, re, shutil, tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit, unquote
import requests
from PIL import Image, ImageOps

BASE = '/karatnik-catalog/showcase/'
SOURCE = 'https://karatnik-product-photos.workspace-903713.chatgpt.site/api/showcase'
HASH = re.compile(r'^[a-f0-9]{64}$')
PRIVATE = re.compile(r'закуп\w*|себестоим\w*|поставщик\w*|(?:ЮР|УИН|ИНН)\s*[:№-]?\s*\d|sk-proj-', re.I)
ATTRS = {'Металл','Проба','Цвет металла','Вставки','Исполнение','Плетение / вид','Тип замка','Стиль / коллекция','Толщина / ширина','Цвет вставок','Огранка','Повод','Для кого'}
FACETS = {'assay','color','stones','construction','brand','weave','lock','style','thickness','stoneColor','cut'}

def only(value, allowed):
    if not isinstance(value, dict) or set(value) - set(allowed):
        raise ValueError('Unexpected customer field; publication stopped')

def text(value, maximum=2000):
    if not isinstance(value,str) or len(value)>maximum or PRIVATE.search(value) or any(ord(c)<32 and c not in '\n\t' for c in value) or '<' in value or '>' in value:
        raise ValueError('Invalid customer text')

def image_url(value):
    if not isinstance(value,str): return False
    u=urlsplit(value)
    if u.scheme!='https' or u.query or u.fragment or u.username or u.password or '..' in unquote(u.path): return False
    if u.netloc=='karatnik-product-photos.workspace-903713.chatgpt.site': return bool(re.fullmatch(r'/api/images/[a-f0-9-]{36}',u.path))
    return u.netloc=='vikkttorial-ux.github.io' and bool(re.fullmatch(r'/karatnik-catalog/photos/[^/\\]+\.webp',unquote(u.path)))

def validate(data):
    only(data,{'generatedAt','banner','sale','products'})
    datetime.fromisoformat(data['generatedAt'].replace('Z','+00:00'))
    text(data.get('banner',''))
    if not isinstance(data.get('products'),list) or not 1<=len(data['products'])<=20000: raise ValueError('Empty customer source')
    if data.get('sale') is not None:
        only(data['sale'],{'label','name','starts_on','ends_on','percent','units','models'})
        for v in data['sale'].values():
            if isinstance(v,str): text(v)
    seen=set()
    for p in data['products']:
        only(p,{'id','article','brand','type','title','photos','photoKinds','photoPositions','attributes','facets','variants','tags','related'})
        if not HASH.fullmatch(p.get('id','')) or p['id'] in seen: raise ValueError('Invalid model identity')
        seen.add(p['id'])
        for k in ['article','brand','type','title']: text(p[k],300)
        if not isinstance(p.get('photos'),list) or len(p['photos'])>100 or not all(image_url(u) for u in p['photos']): raise ValueError('Untrusted image address')
        only(p.get('attributes',{}),ATTRS)
        for v in p.get('attributes',{}).values(): text(v)
        for container in [p.get('facets',{})]:
            only(container,FACETS)
            for values in container.values():
                if not isinstance(values,list) or len(values)>100: raise ValueError('Invalid facets')
                for v in values: text(v,200)
        for v in p.get('tags',[]): text(v,120)
        if any(not HASH.fullmatch(x) for x in p.get('related',[])): raise ValueError('Invalid related model')
        for u,kind in p.get('photoKinds',{}).items():
            if u not in p['photos'] or kind not in ['clean','still','body','look','box']: raise ValueError('Invalid photo kind')
        for u,pos in p.get('photoPositions',{}).items():
            only(pos,{'x','y'})
            if u not in p['photos'] or set(pos)!={'x','y'} or any(type(v) not in [int,float] or not math.isfinite(v) or not 0<=v<=100 for v in pos.values()): raise ValueError('Invalid framing')
        if not isinstance(p.get('variants'),list) or not p['variants']: raise ValueError('No units')
        for v in p['variants']:
            only(v,{'id','size','grams','price','facets','attributes','baseAmount','discount','store','copy','gramRate','offerEndsOn'})
            if 'offerEndsOn' in v and v['offerEndsOn'] not in (None, '2026-12-06'): raise ValueError('Unknown retail offer expiry')
            if v.get('gramRate') is not None and v['gramRate'] not in {8400,9400,11900,12000}: raise ValueError('Unknown gram tariff')
            if not HASH.fullmatch(v.get('id','')): raise ValueError('Invalid unit identity')
            text(v.get('size',''),30)
            if v.get('store','') not in ['', 'Ленинградская, 33','Гостинка']: raise ValueError('Unexpected public store')
            for key in ['grams','price','baseAmount','discount','gramRate']:
                n=v.get(key)
                if n is not None and (type(n) not in [int,float] or not math.isfinite(n) or not 0<=n<=1e9): raise ValueError('Invalid unit value')
            only(v.get('attributes',{}),ATTRS)
            for value in v.get('attributes',{}).values(): text(value)
            only(v.get('facets',{}),FACETS)
            for values in v.get('facets',{}).values():
                if not isinstance(values,list): raise ValueError('Invalid unit facets')
                for value in values: text(value,200)
            if v.get('copy') is not None:
                only(v['copy'],{'title','description','searchTags','occasion','recipient'})
                for key,value in v['copy'].items():
                    if key=='searchTags':
                        if not isinstance(value,list) or len(value)>20: raise ValueError('Invalid search tags')
                        for phrase in value: text(phrase,80)
                    else: text(value)
    return data

def download(url, cache, local_photos=None):
    key=hashlib.sha256(url.encode()).hexdigest(); image=cache/(key+'.webp'); meta=cache/(key+'.json')
    previous=json.loads(meta.read_text()) if meta.exists() and image.exists() else {}
    immutable=urlsplit(url).netloc.startswith('karatnik-product-photos.')
    if immutable and previous: return image,previous['name']
    local=(local_photos/unquote(urlsplit(url).path).split('/')[-1]) if local_photos and urlsplit(url).netloc=='vikkttorial-ux.github.io' else None
    etag=None
    if local and local.exists():
        body=local.read_bytes()
        if len(body)>8*1024*1024: raise ValueError('Image exceeds limit')
        digest=hashlib.sha256(body).hexdigest()
        if previous.get('sourceDigest')==digest:return image,previous['name']
    else:
        digest=None;headers={'If-None-Match':previous['etag']} if previous.get('etag') else {}
        response=requests.get(url,headers=headers,timeout=(10,30),stream=True,allow_redirects=False)
        if response.status_code==304 and previous: return image,previous['name']
        response.raise_for_status()
        if response.status_code!=200: raise ValueError('Unexpected image redirect')
        body=bytearray();etag=response.headers.get('ETag')
        for part in response.iter_content(65536):
            body.extend(part)
            if len(body)>8*1024*1024: raise ValueError('Image exceeds limit')
    Image.MAX_IMAGE_PIXELS=25000000
    with Image.open(io.BytesIO(body)) as original:
        oriented=ImageOps.exif_transpose(original).convert('RGBA');framed=Image.new('RGB',oriented.size,'white');framed.paste(oriented,mask=oriented.getchannel('A'));framed.thumbnail((1200,1200));out=io.BytesIO();framed.save(out,format='WEBP',quality=84,method=4)
    content=out.getvalue();name=hashlib.sha256(url.encode()+b'\0'+content).hexdigest()[:32]+'.webp'
    image.write_bytes(content);meta.write_text(json.dumps({'etag':etag,'sourceDigest':digest,'name':name}),encoding='utf-8')
    return image,name

def build(site,cache,client,fixture=None):
    if fixture: data=json.loads(Path(fixture).read_text(encoding='utf-8-sig'))
    else:
        response=requests.get(SOURCE,timeout=(15,120));response.raise_for_status()
        if len(response.content)>16*1024*1024: raise ValueError('Customer source too large')
        data=response.json()
    validate(data);data=copy.deepcopy(data)
    urls=sorted({u for p in data['products'] for u in p['photos']})
    if len(urls)>10000: raise ValueError('Too many customer images')
    cache.mkdir(parents=True,exist_ok=True);site.mkdir(parents=True,exist_ok=True)
    stage=Path(tempfile.mkdtemp(prefix='.showcase-stage-',dir=site.parent));mapping={};failed=[]
    try:
        shutil.copytree(client,stage,dirs_exist_ok=True);(stage/'media').mkdir(exist_ok=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
            jobs={pool.submit(download,url,cache,site/'photos'):url for url in urls}
            for future in concurrent.futures.as_completed(jobs):
                url=jobs[future]
                try:
                    image,name=future.result();target=stage/'media'/name
                    if not target.exists(): shutil.copyfile(image,target)
                    mapping[url]=BASE+'media/'+name
                except Exception: failed.append(url)
        if failed and (not mapping or len(failed)>max(5,len(urls)*.05)): raise ValueError('Photo service unavailable; previous publication retained')
        for p in data['products']:
            p['photos']=[mapping[u] for u in p['photos'] if u in mapping]
            for key in ['photoKinds','photoPositions']: p[key]={mapping[u]:v for u,v in p.get(key,{}).items() if u in mapping}
        data['schemaVersion']=1;data['exportedAt']=datetime.now(timezone.utc).isoformat()
        data['snapshotId']=hashlib.sha256(json.dumps(data,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
        (stage/'catalog.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
        total=sum(p.stat().st_size for p in stage.rglob('*') if p.is_file())
        if total>700*1024*1024: raise ValueError('Customer mirror exceeds hosting budget')
        existing=sum(p.stat().st_size for p in site.rglob('*') if p.is_file() and 'showcase' not in p.relative_to(site).parts)
        if total+existing>950*1024*1024:raise ValueError('Combined publication exceeds hosting budget')
        # Deletion is restricted to the named showcase child of the intended site.
        target=site.resolve()/'showcase'
        if target.parent!=site.resolve() or target.name!='showcase' or target.is_symlink(): raise ValueError('Unsafe output path')
        if target.exists(): shutil.rmtree(target)
        stage.replace(target)
        print(json.dumps({'models':len(data['products']),'mirroredPhotos':len(mapping),'unavailablePhotos':len(failed),'bytes':total}))
    finally:
        if stage.exists():
            if stage.resolve().parent!=site.resolve().parent: raise ValueError('Unsafe temporary path')
            shutil.rmtree(stage)

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--site',type=Path,default=Path('site'));parser.add_argument('--cache',type=Path,default=Path('refresh-cache/showcase-images'));parser.add_argument('--client',type=Path,default=Path('refresh/showcase-client/dist'));parser.add_argument('--fixture');args=parser.parse_args();build(args.site,args.cache,args.client,args.fixture)

