"""Run in clean project root. Only publish if the build and both verification scripts pass."""
from pathlib import Path
import datetime as dt, urllib.request as request, json, re, concurrent.futures as cf, html, sys, hashlib, io, subprocess, math
from PIL import Image
def read(p):return json.loads(Path(p).read_text())
def write(p,x):Path(p).write_text(json.dumps(x,separators=(',',':'),ensure_ascii=False))
def fetch(url):
 with request.urlopen(url,timeout=25) as f:return f.read()
db=read('public/catalog-data.json')
items=db['items']
origin='https://findspreadsheet.com'
def page(n):
 if len(sys.argv)>1:return (Path(sys.argv[1])/str(n)).read_text()
 return fetch(origin+('/AllProducts/' if n==1 else '/AllProducts/list_42_%s/'%n)+'?sort=new').decode()
with cf.ThreadPoolExecutor(4) as pool:
 pages=list(pool.map(page,range(1,db['pages']+1)))
while 'list_42_%d/'%(len(pages)+1) in pages[-1]:
 assert len(pages)<db['pages']+50
 pages.append(page(len(pages)+1))
db['pages']=len(pages)
rows={}
for p in pages:
 views=dict(re.findall(r'<span data-fs-view-aid="(\d+)">(\d+)</span>',p))
 assert views
 for tag in re.findall('<button [^>]*data-cart-price="[^>]+>',p):
  r=dict(re.findall(r'data-cart-(\w+)="([^"]*)"',tag))
  if re.fullmatch(r'\d{8,14}',r['weidian']) and float(r['price'])>0:
   rows[r['url'],r['weidian']]=(float(r['price']),int(views[r['id']]),r)
now=dt.datetime.now(dt.timezone.utc)
day=int((now.timestamp()+28800)//86400)
qc=read('public/data/warehouse.json')
known={(x['path'],x['id']) for x in items}
print('matched',len(rows.keys()&known),'new',len(rows.keys()-known),'missing',len(known-rows.keys()),flush=True)
assert len(known&rows.keys())>=.98*len(items)
hist=Path('scripts/history.json')
past=read(hist) if hist.exists() else {}
old=past.get(str(day-1),{})
week=past.get(str(day-7),{})
local=read('src/local.json')['images']
extra=read('public/data/extra-photos.json')
new=[]
features=bytearray(Path("public/data/extra-index.bin").read_bytes())
for (path,id),(price,views,r) in rows.items():
 if (path,id) in known:continue
 if not re.fullmatch(r'/[a-zA-Z0-9_-]+/[a-zA-Z0-9_.-]+\.html',path) or path.split('/')[1] not in {x['category'] for x in items}:continue
 u=r['image']
 if not re.fullmatch(r'(?:/uploads/|https://si\.geilicdn\.com/)[a-zA-Z0-9_./-]+',u) or '..' in u:continue
 try:img=Image.open(io.BytesIO(fetch(origin+u if u.startswith('/') else u))).convert('RGB')
 except Exception as e:print('skipping unavailable',path,type(e).__name__);continue
 feature=bytes(v>>3 for v in img.resize((4,4),Image.Resampling.BOX).tobytes())
 extra['links'].append([len(items),u])
 features.extend(feature)
 new.append(path)
 items.append(dict(id=id,path=path,title=html.unescape(r['title']),category=path.split('/')[1],gallery=[u],image=u,price=price,views=views,date=next((x['date'] for x in items if int(x['path'].split('-')[-1].split('.')[0])<int(r['id'])),0)))
if new:
 assert len(features)==len(extra['links'])*48
 Path('public/data/extra-index.bin').write_bytes(features)
 write('public/data/extra-photos.json',extra)
 index=read('public/data/visual-photos.json')
 index['products']=index['covered']=len(items)
 write('public/data/visual-photos.json',index)
 for file in Path('public/data/catalog-i18n').glob('*.json'):
  pack=read(file)
  for x in items[-len(new):]:pack['titles'][x['path']]=x['title']
  write(file,pack)
def sku(id):
 try:
  row=json.loads(fetch(origin+'/api/Goods/getSkuData?weidian_id='+id))
  if str(row['weidian_id'])==id and 0<float(row['price'])<1e7:return float(row['price'])
 except Exception:pass
featured=json.loads(subprocess.check_output(['node','scripts/featured.mjs'],input=json.dumps(items).encode()))
priority=list(dict.fromkeys([*qc,*featured]))
with cf.ThreadPoolExecutor(3) as pool:skus=dict(zip(priority,pool.map(sku,priority)))
snapshot={};drops={};growth={};changes=0
for i,x in enumerate(items):
 k=x['path'],x['id']
 if k not in rows:continue
 price,x['views'],_=rows[k]
 source='list'
 if x['id'] in skus:
  if not skus[x['id']]:continue
  price=skus[x['id']];source='sku'
 assert math.isfinite(price)
 changes+=x['price']!=price
 x['price']=price
 j=str(i)
 snapshot[j]=[price,x['views'],source]
 if j in old and old[j][2]==source and price<old[j][0]:drops[j]=[old[j][0],price]
 if j in week and x['views']>week[j][1]:growth[j]=x['views']-week[j][1]
past[str(day)]=snapshot
write(hist,{k:v for k,v in past.items() if int(k)>=day-7})
write('public/catalog-data.json',db)
write('src/check.json',dict(checked=now.isoformat(),drops=drops,weekly=sorted(map(int,growth),key=lambda i:-growth[str(i)])[:120]))
print('prices changed',changes,'SKU confirmed',sum(bool(v) for v in skus.values()),'appended',len(new),flush=True)
# Limit refresh to one small batch. Never replace previously verified photos.
offset=(day*8)%len(items)
# Keep an unserved batch queued after a quota failure. Advance only on a definitive answer.
cursor=Path('scripts/qc-cursor.json')
pending=read(cursor) if cursor.exists() else []
candidates=[x['id'] for x in items[offset:]+items[:offset] if x['id'] not in qc and x['category']=='shoes']
targets=list(dict.fromkeys([id for id in pending if id in candidates]+candidates))[:8]
remaining=targets.copy()
seen={hashlib.sha256(Path('public'+u).read_bytes()).digest() for urls in qc.values() for u in urls}
added=0
for id in targets:
 try:
  row=json.loads(fetch(origin+'/qcradar-qc.php?item='+id))
  if row.get('status') in ['quota_exceeded','rate_limit','rate_limited']:print('QC paused',row['status']);break
  if row.get('platform')!='weidian' or str(row.get('itemId'))!=id:break
  if row.get('status')!='ready':
   if row.get('status') in ['empty','not_found','no_images']:remaining.remove(id)
   continue
  for j,im in enumerate(row['images'][:36],1):
   url=im.get('display','')
   if not re.match(r'https://[a-z0-9]+\.eu\.r2\.cloudflarestorage\.com/repsradar-img/qc/weidian-'+id+'/',url):continue
   image=Image.open(io.BytesIO(fetch(url))).convert('RGB')
   image.thumbnail((820,820));buf=io.BytesIO();image.save(buf,'WEBP',quality=70)
   digest=hashlib.sha256(buf.getvalue()).digest()
   if digest in seen:continue
   name='/warehouse/'+id+'-'+str(j)+'.webp'
   if Path('public'+name).exists():continue
   Path('public'+name).write_bytes(buf.getvalue());seen.add(digest)
   qc.setdefault(id,[]).append(name);added+=1
  remaining.remove(id)
 except Exception as e:print('QC paused',type(e).__name__);break
write(cursor,remaining)
if added:
 write('public/data/warehouse.json',qc)
 subprocess.run([sys.executable,'scripts/append-qc.py'],check=True)
print('QC added',added)
