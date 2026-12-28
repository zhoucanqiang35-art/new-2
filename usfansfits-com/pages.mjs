import fs from 'node:fs'
const dir='dist/client/'
fs.copyFileSync('dist/server/index.js',dir+'_worker.js')
fs.writeFileSync(dir+'_routes.json',JSON.stringify({version:1,include:['/api/*','/product/*','/titles/*'],exclude:[]}))
const base='https://usfansfits.com'
const pages=fs.readdirSync(dir,{recursive:true}).filter(f=>/(^|\/)index.html$/.test(f)&&f!=='product/index.html').map(f=>'/'+f.slice(0,-10))
const products=JSON.parse(fs.readFileSync('public/catalog.json'))
const routes=[...pages,...products.map(x=>'/product/?id='+x.id)]
if(new Set(routes).size!==routes.length||routes.length<8000)throw Error('URL check failed')
for(const route of pages){
 const html=fs.readFileSync(dir+route.slice(1)+'index.html','utf8')
 if(html.includes('noindex')||!html.includes('href="'+base+route+'"'))throw Error(route)
}
fs.writeFileSync(dir+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(r=>'<url><loc>'+base+r+'</loc></url>').join('\n')+'\n</urlset>')
fs.writeFileSync(dir+'robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
console.log('Verified Pages build and sitemap',pages.length,products.length,routes.length)
