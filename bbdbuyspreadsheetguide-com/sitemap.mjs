import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
const pages=readdirSync('dist',{recursive:true}).filter(p=>/(^|\/)index\.html$/.test(p)&&!p.startsWith('product/')&&!readFileSync('dist/'+p,'utf8').includes('noindex')).map(p=>p.slice(0,-10))
const products=JSON.parse(readFileSync('dist/catalog.json')).map(p=>'product/?id='+encodeURIComponent(p.id))
const urls=new Set([...pages,...products])
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].map(p=>'<url><loc>https://bbdbuyspreadsheetguide.com/'+p+'</loc></url>').join('\n')+'\n</urlset>')
console.log('Sitemap URLs:',urls.size)
