import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const parts=fs.readdirSync('assets').filter(f=>f.startsWith('catalogue.')).sort()
const data=Buffer.concat(parts.map(f=>fs.readFileSync('assets/'+f)))
const unpack=(buf,dir)=>execFileSync('tar',['-xzf','-','-C',dir],{input:buf})
const checksum=x=>createHash('sha256').update(x).digest('hex')
const rendered=fs.readFileSync('pages.tar.gz')
if(checksum(data)!=='decb6675230d82a7d74f6cea30c158d82fe1f0fac5f3f86998e562809b40fd89'||checksum(rendered)!=='f2bd69e6699731f8fc9f187d92b91aecf2b3070d27108f5d43a6f5bbff46eff9')throw Error('Release checksum mismatch')
unpack(data,'.')
if(process.argv.includes('--unpack'))process.exit(0)
if(!process.argv.includes('--from-astro')){
 fs.rmSync('dist',{force:true,recursive:true})
 fs.mkdirSync('dist')
 unpack(rendered,'dist')
}
fs.cpSync('public','dist',{recursive:true})
const base='https://litbuymax.com/'
const tags='<meta name="msvalidate.01" content="E34A6C20A8A058592D1DC4B20523F6CB"><script defer src="/analytics.js"></script>'
const locs=[]
function processDir(dir){
 for(const f of fs.readdirSync(dir,{withFileTypes:true})){
  const file=join(dir,f.name)
  if(f.isDirectory())processDir(file)
  else if(f.name==='index.html'){
   const key=file.slice(5,-10)
   const privatePage=['compare/','saved/','request-product/'].includes(key)
   const html=fs.readFileSync(file,'utf8').replace(/<meta name="robots"[^>]*>/,'<meta name="robots" content="'+(privatePage?'noindex,follow':'index,follow,max-image-preview:large')+'">'+tags)
   if(!html.includes('msvalidate.01')||!html.includes(base+key+'"'))throw Error('Check head: '+file)
   fs.writeFileSync(file,html)
   if(!privatePage)locs.push('<url><loc>'+base+key+'</loc></url>')
  }
 }
}
processDir('dist')
if(locs.length<8085)throw Error('Incomplete release')
const out=(file,s)=>fs.writeFileSync('dist/'+file,s)
out('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+locs.join('\n')+'\n</urlset>')
out('robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+base+'sitemap.xml\n')
out('404.html','<!doctype html><html lang="en"><title>404 | LitBuy Max</title><h1>Page not found</h1><a href="/">LitBuy Max</a></html>')
out('_routes.json',JSON.stringify({version:1,include:['/api/prices'],exclude:[]}))
const src=f=>fs.readFileSync('server/'+f,'utf8')
out('_worker.js',src('feed.mjs').replace('export function createFeed','function createFeed').replace('export function parse','function parse')+'\nconst index='+src('routes.json')+';\n'+src('index.mjs').slice(src('index.mjs').indexOf('const feed=')))
console.log('LitBuy Max',locs.length,'sitemap URLs,',parts.length,'verified parts')
