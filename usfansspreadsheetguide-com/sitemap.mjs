import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const site='https://usfansspreadsheetguide.com'
const urls=[]
for(const file of readdirSync('dist',{recursive:true})){
 if(!file.endsWith('index.html'))continue
 const html=readFileSync('dist/'+file,'utf8')
 if(html.includes('noindex'))continue
 const href=html.match(/rel="canonical" href="([^"]+)"/)?.[1]
 if(!href?.startsWith(site+'/'))throw Error(file)
 urls.push(href)
}
if(new Set(urls).size!==urls.length || urls.length<8086)throw Error('Invalid catalog')
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.sort().map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'</urlset>')
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n')
console.log(urls.length,'URLs')
