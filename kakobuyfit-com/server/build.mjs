import fs from 'node:fs'
import {sheetGroup,catalogCategory} from '../src/shop.js'
const data=JSON.parse(fs.readFileSync('src/data.json'))
const catalog=JSON.parse(fs.readFileSync('dist/catalog.json'))
for(const [i,x] of data.entries()){
 if(catalog[i][0]!==x.id)throw Error('Catalog order mismatch')
 catalog[i][3]=catalogCategory(x)
 catalog[i][8]=sheetGroup(x)
}
fs.writeFileSync('dist/catalog.json',JSON.stringify(catalog))
const paths={}
for(const x of data){
 const u=new URL(x.s)
 if(u.origin!=='https://findspreadsheet.com'||!/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.%-]+\.html$/.test(u.pathname)||!/^\d+$/.test(x.id)||paths[x.id])throw Error(x.id+' '+x.s)
 paths[x.id]=[u.pathname,x.n]
}
const files=fs.readdirSync('dist')
fs.mkdirSync('dist/client',{recursive:true})
for(const name of files)fs.renameSync('dist/'+name,'dist/client/'+name)
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('server/price.mjs','utf8')+'\nconst quote=createService('+JSON.stringify(paths)+')\nexport default {fetch(request,env){return new URL(request.url).pathname==="/api/prices"?quote(request):env.ASSETS.fetch(request)}}')
console.log('Allowed product paths',Object.keys(paths).length)
// Serve smaller banner assets while leaving the historic files byte-for-byte unchanged.
const {default:sharp}=await import('sharp')
for(const key of ['shoes','hoodie','denim','fit']){
 const file='dist/client/'+key+'.png'
 await sharp(file).resize({width:900,withoutEnlargement:true}).webp({quality:85}).toFile(file.replace('.png','.webp'))
 fs.unlinkSync(file)
}
// Match category artwork to its destination, separately from product photos.
const art={}
for(const key of ['shoes','hoodie','denim','fit']){
 const image=sharp('dist/client/'+key+'.webp')
 const padded=await image.resize(64,64,{fit:'contain',background:'white'}).flatten({background:'white'}).png().toBuffer()
 art[key]=[...await sharp(padded).resize(8,8).greyscale().raw().toBuffer(),...await sharp(padded).resize(4,4).removeAlpha().raw().toBuffer()]
}
fs.writeFileSync('dist/client/collections.json',JSON.stringify(art))
const dest='dist/client'
const urls=[]
for(const name of fs.readdirSync(dest,{recursive:true})){
 if(!/(^|\/)index\.html$/.test(name))continue
 const path='/'+name.slice(0,-10)
 const html=fs.readFileSync(dest+'/'+name,'utf8')
 if(!html.includes('</head>')||/msvalidate\.01|googletagmanager\.com/.test(html))throw Error('Unexpected head '+path)
 fs.writeFileSync(dest+'/'+name,html.replace('</head>',`<meta name="msvalidate.01" content="E34A6C20A8A058592D1DC4B20523F6CB" /><script>if(location.hostname==="kakobuyfit.com"||location.hostname==="www.kakobuyfit.com"){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','G-Y8C3THVG88');const ga=document.createElement('script');ga.async=true;ga.src='https://www.googletagmanager.com/gtag/js?id=G-Y8C3THVG88';document.head.appendChild(ga)}</script></head>`))
 const link='https://kakobuyfit.com'+path
 if(!html.includes('rel="canonical" href="'+link+'"'))throw Error('canonical '+path)
 if(['/search/','/saved/'].includes(path))continue
 if(html.includes('noindex'))throw Error('noindex '+path)
 urls.push(link)
}
if(urls.filter(u=>u.includes('/product/')).length!==data.length)throw Error('Missing products')
const write=(name,content)=>fs.writeFileSync(dest+'/'+name,content)
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.sort().map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: https://kakobuyfit.com/sitemap.xml\n')
write('_worker.js',fs.readFileSync('dist/server/index.js'))
write('_routes.json',JSON.stringify({version:1,include:['/api/prices'],exclude:[]}))
write('404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | KakoBuy Fit</title><main><h1>Page not found</h1><a href="/finds/">Browse KakoBuy Spreadsheet</a></main></html>')
write('_headers','/sitemap.xml\n  Content-Type: application/xml; charset=UTF-8\n/robots.txt\n  Content-Type: text/plain; charset=UTF-8\n')
console.log(urls.length,'canonical URLs')
