import re,json,sys,os,html,glob
from pathlib import Path
db=json.load(open('scripts/base.json'))
m={p['id']:p for p in db}
q=json.load(open('scripts/qc.json'))
rows={}; rank={}
for f in sorted(Path(sys.argv[1]).glob('*'),key=lambda f:int(f.name)):
 if f.name=='1':continue
 for card in f.read_text().split('class="product-card')[1:]:
  b=dict(re.findall(r'data-cart-(\w+)="([^"]*)"',card))
  i=b.get('id')
  if not i or not b.get('weidian','').isdigit():continue
  rows[i]=b
  v=re.search(r'data-fs-view-aid="\d+">(\d+)',card)
  rank[i]=int(v[1]) if v else 0
print(len(rows),'sources',len(db),'index')
out=[]
for ix,p in enumerate(db):
 i=p['id'];w=p['weidianId'];r=rows.get(i)
 if not r or r['weidian']!=w:
  print('excluded',i,w);continue
 photos=[s for s in q.get(w,[]) if os.path.exists('public'+s)]
 out.append([i,w,p['name'],p['category'],float(p['detailPrice'] or r['price']),('/p/'+i+'.jpg' if os.path.exists('public/p/'+i+'.jpg') else (r['image'] if r['image'].startswith('https://') else 'https://findspreadsheet.com'+r['image'])),r['url'],rank[i],photos,ix])
print(len(out),'products',sum(bool(i[8]) for i in out),'QC',sum(len(i[8]) for i in out),'photos',len(set(i[1] for i in out)))
assert len(out)>8000
json.dump(out,open('public/items.json','w'),ensure_ascii=False,separators=(',',':'))
