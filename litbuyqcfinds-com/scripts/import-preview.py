from concurrent.futures import ThreadPoolExecutor
from html import unescape
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urljoin
import json
import re

MAIN = 'https://findspreadsheet.com'
CATEGORIES = {'Shoes':'/shoes/','Hoodies':'/hoodies-sweaters/','T-shirts':'/t-shirts/','Jackets':'/jackets/','Pants':'/pants-shorts/','Accessories':'/accessories/','Electronics':'/electronics/'}

def fetch(path):
    try:
        with urlopen(urljoin(MAIN, path), timeout=8) as response:
            return response.read()
    except OSError:
        return b''

def listing(pair):
    category, path = pair
    html = fetch(path).decode(errors='replace')
    rows = []
    for card in html.split('class="product-card glass-card"')[1:]:
        keys = dict(re.findall(r'data-cart-(id|title|price|image|url|weidian)="([^"]*)"', card))
        if not all(keys.get(k) for k in ('id','title','price','image','url','weidian')) or not keys['weidian'].isdigit():
            continue
        try:
            price = float(keys['price'])
        except ValueError:
            continue
        rows.append(dict(category=category,id=keys['weidian'],title=unescape(keys['title']),price=price,source=urljoin(MAIN,keys['url']),upstreamImage=keys['image']))
        if len(rows)==7:
            break
    return rows

def download(path, directory):
    if not path: return ''
    filename = Path(path.split('?')[0]).name
    if not re.fullmatch(r'[\w.-]+', filename): return ''
    destination = Path('public/img') / directory / filename
    if destination.exists():
        return f'/img/{directory}/{filename}'
    content = fetch(path)
    if len(content) < 60 or content.lstrip().startswith(b'<'):
        return urljoin(MAIN,path)
    destination.parent.mkdir(parents=True,exist_ok=True)
    destination.write_bytes(content)
    return f'/img/{directory}/{filename}'

def detail(item):
    item['image'] = download(item.pop('upstreamImage'),'catalog')
    html = fetch(item['source']).decode(errors='replace')
    gallery = html.split('class="product-gallery"',1)[-1].split('class="product-info"',1)[0] if 'class="product-gallery"' in html else ''
    thumbs = list(dict.fromkeys(re.findall(r'data-src="(/uploads/[^"]+)"',gallery)))[:4]
    item['gallery'] = list(dict.fromkeys([item['image'],*(urljoin(MAIN,p) for p in thumbs)]))
    date = re.search(r'/uploads/allimg/(\d{8})/',html)
    item['date'] = date.group(1) if date else ''
    item['qc'] = []
    item['qcStatus'] = 'unknown'
    result = fetch('/qcradar-qc.php?item='+item['id'])
    try:
        qc = json.loads(result)
        item['qcStatus'] = qc.get('status','unknown')
        item['qc'] = [urljoin(MAIN,row['display']) for row in qc.get('images',[])[:8] if row.get('display') and not row.get('isVideo') and not row.get('mimeType','').startswith('video/')]
    except (ValueError,TypeError):
        pass
    return item

with ThreadPoolExecutor(max_workers=10) as pool:
    rows = list({row['id']: row for group in pool.map(listing,CATEGORIES.items()) for row in group}.values())
    items = list(pool.map(detail,rows))
    print('Products:',len(items),'QC ready:',sum(bool(row['qc']) for row in items),flush=True)
    for item in items:
        if item['id'] == '7857789312':
            item.update(category='Jackets', title='AR Dream Batch Hooded Jacket')
    Path('src/data.json').write_text(json.dumps(items,ensure_ascii=False,indent=2))
    sample = Path('/tmp/lb-detail').read_text()
    platforms=[]
    for href,img,name in re.findall(r'<a href="(https:[^"]+)"[^>]+class="platform-option">\s*<img[^>]+data-src="([^"]+)"[^>]*>\s*<span>([^<]+)',sample):
        name = name.strip().removesuffix(' Link')
        if name.lower() in {'litbuy','lolobuy'} or '7854808787' not in href: continue
        platforms.append(dict(name=name,href=unescape(href).replace('7854808787','{id}'),image=download(img,'agents')))
    Path('src/agents.json').write_text(json.dumps(platforms,indent=2))
    print('Agents:',len(platforms),flush=True)
