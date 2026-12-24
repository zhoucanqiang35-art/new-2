import fs from 'node:fs'
import routes from './routes.mjs'
const read=p=>fs.readFileSync(p,'utf8')
const products=JSON.parse(read('public/catalog.json'))
const paths=Object.fromEntries(products.map(x=>[x.id,x.path]))
if(products.some(x=>!/^\d+$/.test(x.id)||!/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.%-]+\.html$/.test(x.path)))throw Error('Invalid source')
const code=['options.mjs','rates.js','pages.js','index.js'].map(p=>read('worker/'+p)).join('\n').replace('__RATES__',()=>read('worker/fx-snapshot.json')).replace('__ROUTE_DATA__',()=>JSON.stringify(routes)).replace('__CATALOG_PATHS__',()=>JSON.stringify(paths))
fs.writeFileSync('dist/_worker.js',code)
fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:['/p/*','/q/*','/qc-preview/*','/saved/*','/jacket/*','/agents/*','/guide/*','/catalog.json','/index.bin','/logo.png','/font.woff2','/anton.woff2','/favicon.ico']}))
