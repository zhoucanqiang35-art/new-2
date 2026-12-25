import fs from 'node:fs'
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker/index.js','utf8').replace(/^import source.*$/m,()=> 'const source='+fs.readFileSync('worker/map.json','utf8')))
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
const origin='https://usfanssheethub.com'
const pages=['/','/spreadsheet/','/brands/','/image-search/','/how-to-buy/','/faq/','/qc/']
const urls=pages.concat([...records.keys()].map(id=>'/product/?id='+id))
if(new Set(urls).size!==8099)throw Error('Invalid sitemap')
for(const page of [...pages,'/product/']){
 const file='dist/client'+page+'index.html'
 const html=fs.readFileSync(file,'utf8').replace('<meta name="robots" content="noindex,nofollow">','').replace('</head>',(page==='/product/'?'':'<link rel="canonical" href="'+origin+page+'">')+'</head>')
 if(html.includes('noindex')||html.includes('chatgpt.site'))throw Error('Preview flag')
 fs.writeFileSync(file,html)
}
fs.writeFileSync(root+'robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n')
fs.writeFileSync(root+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'<url><loc>'+origin+u+'</loc></url>').join('\n')+'\n</urlset>')
fs.writeFileSync(root+'_routes.json',JSON.stringify({version:1,include:['/api/*','/product','/product/*'],exclude:[]}))
fs.writeFileSync(root+'_headers','/sitemap.xml\n  Content-Type: application/xml; charset=utf-8\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n')
fs.copyFileSync('dist/server/index.js',root+'_worker.js')
fs.writeFileSync(root+'404.html','<!doctype html><title>Page not found</title><a href="/">USFans Sheet Hub</a>')
console.log('Verified',records.size,'items and',urls.length,'URLs')
