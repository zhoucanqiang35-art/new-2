import fs from 'node:fs'
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker/index.js','utf8').replace(/^import aliases.*$/m,()=> 'const aliases='+fs.readFileSync('worker/aliases.json','utf8')).replace(/^import source.*$/m,()=> 'const source='+fs.readFileSync('worker/map.json','utf8')))
// Preserve every option while keeping static data below the archive limit.
import {gzipSync,gunzipSync} from 'node:zlib'
const root='dist/client/'
const catalog=fs.readFileSync(root+'catalog.json')
fs.writeFileSync(root+'catalog.bin',gzipSync(catalog))
const titles=fs.readdirSync(root+'titles').filter(f=>f.endsWith('.json')).map(f=>[f.slice(0,-5),JSON.parse(fs.readFileSync(root+'titles/'+f))])
const records=new Map(JSON.parse(catalog).map((x,i)=>[x.id,{...x,titles:Object.fromEntries(titles.map(([l,a])=>[l,a[i]]))}]))
for(let i=0;i<256;i++){
 const base='dist/client/options/'+i
 const rows=JSON.parse(fs.readFileSync(base+'.json'))
 for(const [id,row] of Object.entries(rows)){
  row.item=records.get(id)
  if(row.item.w!==row.w)throw Error('Product mismatch '+id)
 }
 const raw=Buffer.from(JSON.stringify(rows))
 const packed=gzipSync(raw,{level:7})
 fs.writeFileSync(base+'.bin',packed)
 if(!gunzipSync(fs.readFileSync(base+'.bin')).equals(raw))throw Error('Invalid options shard '+i)
 fs.unlinkSync(base+'.json')
}
// Keep the JSON routes, store the translated titles only once in compressed form.
for(const [lang] of titles){
 const path=root+'titles/'+lang+'.json',raw=fs.readFileSync(path)
 fs.writeFileSync(path+'.bin',gzipSync(raw,{level:9}))
 if(!gunzipSync(fs.readFileSync(path+'.bin')).equals(raw))throw Error(lang)
 fs.unlinkSync(path)
}
// Publish titled, linked category and brand entry points from the same inventory.
const topics=['Shoes','Hoodies','Jackets','Pants','T-Shirts','Headwear','Electronics','Accessories','Sets','Jerseys','Other items','Nike','adidas','New Balance','Jordan','The North Face','Puma']
for(const [i,label] of topics.entries()){
 const path='spreadsheet/'+label.toLowerCase().replaceAll(' ','-')+'/'
 const dir=root+path
 const subset=[...records.values()].filter(x=>i<11?x.c===i:new RegExp('\\b'+label+'\\b','i').test(x.name))
 if(!subset.length)throw Error(label)
 const preview=subset.slice(0,24).map(x=>'<a href="/product/?id='+x.id+'">'+x.name.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</a>').join('')
 const page=fs.readFileSync(root+'spreadsheet/index.html','utf8').replace(/<title>.*?<\/title>/,'<title>USFans '+label+' Spreadsheet | Prices &amp; QC Photos</title>').replace('https://usfansspreadsheetqc.com/spreadsheet/','https://usfansspreadsheetqc.com/'+path).replace('<main id="main" class>','<main id="main" class><h1>USFans '+label+' Spreadsheet</h1>'+preview)
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'index.html',page)
}
if(records.size!==7985||titles.length!==22||titles.some(([,a])=>a.length!==records.size))throw Error('Catalog incomplete')
const urls=new Set()
for(const p of fs.readdirSync(root,{recursive:true})){
 if(!p.endsWith('index.html')||p==='product/index.html'||p==='en/index.html')continue
 const html=fs.readFileSync(root+p,'utf8')
 const url='https://usfansspreadsheetqc.com/'+p.slice(0,-10)
 if(!html.includes('rel="canonical" href="'+url+'"')||html.includes('noindex'))throw Error(url)
 urls.add(url)
}
for(const id of records.keys())urls.add('https://usfansspreadsheetqc.com/product/?id='+id)
fs.writeFileSync(root+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].map(x=>'<url><loc>'+x+'</loc></url>').join('\n')+'\n</urlset>')
fs.writeFileSync(root+'robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://usfansspreadsheetqc.com/sitemap.xml\n')
fs.copyFileSync('dist/server/index.js',root+'_worker.js')
fs.writeFileSync(root+'_routes.json',JSON.stringify({version:1,include:['/api/*','/titles/*','/product/*'],exclude:[]}))
fs.writeFileSync(root+'404.html','<!doctype html><title>404 | USFans</title><h1>404</h1><a href="/">USFans Spreadsheet</a>')
console.log(urls.size+' URLs')

// Prevent missing verification and duplicate page views on future releases.
for (const file of fs.readdirSync(root,{recursive:true}).filter(p=>p.endsWith('index.html'))) {
 const html=fs.readFileSync(root+file,'utf8')
 for(const marker of ["gtag('config','G-FKRT8ZNZE3'",'name="msvalidate.01" content="E34A6C20A8A058592D1DC4B20523F6CB"']){
  if(html.split(marker).length!==2)throw Error('Missing or duplicate measurement tag on '+file)
 }
}
