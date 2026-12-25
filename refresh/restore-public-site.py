"""Restore only a successfully deployed, trusted main-branch Pages artifact."""
import hashlib, io, json, os, re, tarfile, zipfile
from pathlib import Path
import requests

repo = os.environ['GITHUB_REPOSITORY']
api = 'https://api.github.com/repos/' + repo
session = requests.Session()
session.headers.update({'Authorization': 'Bearer '+os.environ['GH_TOKEN'], 'Accept':'application/vnd.github+json'})
def get(path, **kwargs):
    r = session.get(api+path, timeout=180, **kwargs)
    r.raise_for_status()
    return r

from publication_source import latest_full_publication, current_attempt_artifact

# Inventory and PRC belong to a full, successfully deployed staff publication.
# Customer-only rebuilds must never become an authority for this source snapshot.
runs_seen = []
for page in range(1, 6):
    runs = get('/actions/workflows/publish.yml/runs', params={'branch':'main','status':'success','per_page':100,'page':page}).json()['workflow_runs']
    runs_seen.extend(runs)
    if len(runs) < 100:
        break
run = latest_full_publication(runs_seen, repo)
artifacts = get('/actions/runs/'+str(run['id'])+'/artifacts').json()['artifacts']
artifact = current_attempt_artifact(run, artifacts)
archive = get('/actions/artifacts/'+str(artifact['id'])+'/zip').content
with zipfile.ZipFile(io.BytesIO(archive)) as zipped:
    if zipped.namelist() != ['artifact.tar']:
        raise RuntimeError('Unexpected Pages archive layout')
    with tarfile.open(fileobj=io.BytesIO(zipped.read('artifact.tar'))) as tar:
        root = Path('site').resolve()
        if root.exists(): raise RuntimeError('Refusing to overwrite existing site')
        members = tar.getmembers()
        for entry in members:
            target = (root/entry.name).resolve()
            if not target.is_relative_to(root) or not (entry.isfile() or entry.isdir()):
                raise RuntimeError('Unsafe archive member')
        tar.extractall(root, members=members, filter='data')
source = Path('site/data.json')
data = json.loads(source.read_text(encoding='utf-8'))
if not data.get('items') or not data.get('generated_at'):
    raise RuntimeError('Missing verified staff source')
Path('staff-source.sha256').write_text(hashlib.sha256(source.read_bytes()).hexdigest()+'  site/data.json\n',encoding='ascii')
index = Path('site/index.html')
html = index.read_text(encoding='utf-8')
if 'href="showcase/"' not in html:
    anchor = '</nav>'
    if anchor not in html: raise RuntimeError('Catalog navigation missing')
    html = html.replace(anchor, '<a class="workspace-tab" href="showcase/" target="_blank" rel="noopener">Витрина</a>'+anchor, 1)
    index.write_text(html,encoding='utf-8')
print(json.dumps({'restoredRun':run['id'],'generatedAt':data['generated_at'],'models':len(data['items'])}))


# Update only reviewed code; the restored inventory bytes remain pinned.
for name in ['app.mjs','retail-core.mjs','gram-sale-core.mjs','catalog-core.mjs','selection-ui.mjs','inline-editor.mjs','promotion-core.mjs']:
    import shutil
    shutil.copyfile(Path('refresh/catalog-assets')/name,Path('site')/name)

html=index.read_text(encoding='utf-8')
html=re.sub(r'src="app\.mjs(?:\?[^"]*)?"','src="app.mjs?v=rules1224e"',html)
index.write_text(html,encoding='utf-8')


