"""Merge saved Findspreadsheet qcradar-qc JSON responses, e.g. python scripts/import-qc.py exports/*.qc."""
from pathlib import Path
import json
import sys
from urllib.parse import urlsplit

data = Path(__file__).resolve().parents[1] / 'public/data'
catalog = json.loads((data/'catalog.json').read_text())
records = json.loads((data/'qc-preview.json').read_text())
ids = {p['id'] for p in catalog}

def photo_url(url):
    if not isinstance(url, str):
        return False
    parsed = urlsplit(url)
    return (parsed.scheme == 'https' and parsed.hostname and not parsed.username
            and not parsed.password and not any(c in url for c in '\\<>" ')
            or url.startswith('/uploads/') and '..' not in url)

added = 0
for file in sys.argv[1:]:
    response = json.loads(Path(file).read_text())
    item = str(response.get('itemId', ''))
    if response.get('platform') != 'weidian' or item not in ids or response.get('status') != 'ready':
        continue
    images = []
    seen = set()
    for entry in response.get('images', []):
        original = entry.get('display')
        if entry.get('video') or not photo_url(original) or original in seen:
            continue
        seen.add(original)
        thumb = entry.get('thumbnail')
        def resolve(url):
            return 'https://findspreadsheet.com'+url if url.startswith('/') else url
        images.append(dict(display=resolve(original), thumbnail=resolve(thumb) if photo_url(thumb) else resolve(original),video=False))
    if images and not records.get(item,{}).get('images'):
        records[item] = dict(status='ready',images=images,archived=True)
        added += 1

for p in catalog:
    photos = records.get(p['id'],{})
    count = len(photos.get('images',[])) if photos.get('status') == 'ready' else 0
    if count:
        p['qcCount'] = count
    else:
        p.pop('qcCount',None)
for name, content in [('qc-preview.json',records),('catalog.json',catalog)]:
    path = data/name
    if json.loads(path.read_text()) != content:
        tmp = path.with_suffix('.tmp')
        tmp.write_text(json.dumps(content,ensure_ascii=False,separators=(',',':')))
        tmp.replace(path)
print('New items with QC photos',added)
