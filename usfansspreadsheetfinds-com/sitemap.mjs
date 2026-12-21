import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
const urls=[]
for(const file of readdirSync('dist',{recursive:true}).sort()){
 if(!file.endsWith('index.html')) continue
 const page=readFileSync('dist/'+file,'utf8')
 if(page.includes('name="robots" content="noindex'))continue
 const url='https://usfansspreadsheetfinds.com/'+file.slice(0,-10)
 if(!page.includes('rel="canonical" href="'+url+'"'))throw Error(url)
 urls.push('<url><loc>'+url.replaceAll('&','&amp;')+'</loc></url>')
}
if(urls.length<8086)throw Error('Incomplete sitemap')
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('\n')+'</urlset>')
console.log(urls.length,'URLs')
