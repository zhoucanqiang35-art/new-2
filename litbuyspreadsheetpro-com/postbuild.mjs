import fs from 'node:fs'
import assert from 'node:assert/strict'
const host='https://litbuyspreadsheetpro.com'
const urls=[]
for(const f of fs.readdirSync('dist',{recursive:true})){
 if(!/(^|\/)index\.html$/.test(f))continue
 const html=fs.readFileSync('dist/'+f,'utf8'),url=host+'/'+f.slice(0,-10)
 assert(html.includes('rel="canonical" href="'+url+'"'),url)
 assert(html.includes('msvalidate.01')&&html.includes('googletagmanager.com'))
 if(!html.includes('noindex'))urls.push(url)
}
assert.equal(urls.filter(u=>u.includes('/product/')).length,8085)
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.sort().map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>')
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+host+'/sitemap.xml\n')
fs.writeFileSync('dist/_redirects','https://www.litbuyspreadsheetpro.com/* '+host+'/:splat 301\nhttps://litbuyspreadsheetpro-com.pages.dev/* '+host+'/:splat 301\n')
console.log('Sitemap',urls.length)
