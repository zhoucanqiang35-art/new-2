import json,os
from PIL import Image
load=lambda name:json.load(open('public/'+name))
items=load('catalog-data.json')['items']
pics=load('data/warehouse.json')
more=load('data/extra-photos.json')
features=bytearray(open('public/data/extra-index.bin','rb').read())
keep=[j for j,(_,url) in enumerate(more['links']) if not url.startswith('/warehouse/')]
more['links']=[more['links'][j] for j in keep]
features=bytearray(b''.join(features[j*48:j*48+48] for j in keep))
existing={tuple(v) for v in more['links']}
result=[]
for i,x in enumerate(items):
 for url in pics.get(x['id'],[]):
  assert url.startswith('/warehouse/'+x['id']+'-')
  with Image.open('public'+url) as image:
   rgb=image.convert('RGB').resize((4,4),Image.Resampling.BOX)
   data=[v>>3 for v in rgb.tobytes()]
  result.append(dict(id=x['id'],photo=url,feature=data))
  if (i,url) not in existing:
   more['links'].append([i,url]);features.extend(data)
assert len(features)==48*len(more['links'])
for name,d in [('qc-visual',result),('extra-photos',more)]:json.dump(d,open('public/data/'+name+'.json','w'),separators=(',',':'))
open('public/data/extra-index.bin','wb').write(features)
