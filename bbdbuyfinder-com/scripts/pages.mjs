import fs from 'node:fs'
import routes from './routes.mjs'
const read=p=>fs.readFileSync(p,'utf8')
const products=JSON.parse(read('public/catalog.json'))
const paths=Object.fromEntries(products.map(x=>[x.id,x.path]))
if(products.some(x=>!/^\d+$/.test(x.id)||!/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.%-]+\.html$/.test(x.path)))throw Error('Invalid source')
const code=['options.mjs','rates.js','pages.js','index.js'].map(p=>read('worker/'+p)).join('\n').replace('__RATES__',()=>read('worker/fx-snapshot.json')).replace('__ROUTE_DATA__',()=>JSON.stringify(routes)).replace('__CATALOG_PATHS__',()=>JSON.stringify(paths))
fs.writeFileSync('dist/_worker.js',code)
fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:['/robots.txt','/sitemap.xml','/p/*','/q/*','/qc-preview/*','/saved/*','/jacket/*','/agents/*','/guide/*','/catalog.json','/index.bin','/logo.png','/font.woff2','/anton.woff2','/favicon.ico']}))

// Serve discovery files directly from Pages, independent of the Worker and redirects.
const worker=(await import('../dist/_worker.js')).default
for(const file of ['robots.txt','sitemap.xml']){
 const response=await worker.fetch(new Request('https://bbdbuyfinder.com/'+file),{})
 if(!response.ok)throw Error('Failed to generate '+file)
 const body=await response.text()
 if(file==='robots.txt'&&!body.includes('Sitemap: https://bbdbuyfinder.com/sitemap.xml'))throw Error('Missing sitemap reference')
 if(file==='sitemap.xml'){
  const urls=[...body.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
  if(urls.length!==new Set(urls).size||urls.length<products.length||urls.some(url=>!url.startsWith('https://bbdbuyfinder.com/')))throw Error('Invalid sitemap')
 }
 fs.writeFileSync('dist/'+file,body)
}
fs.writeFileSync('dist/_headers',[
 '/robots.txt','  Content-Type: text/plain; charset=utf-8','  Cache-Control: public, max-age=300, must-revalidate',
 '/sitemap.xml','  Content-Type: application/xml; charset=utf-8','  Cache-Control: public, max-age=300, must-revalidate',''
].join('\n'))
