import {writeFileSync,readFileSync} from 'node:fs'
import {sections} from './src/sections.js'
const pages=['',...sections.map(s=>s.slug+'/')]
const urls=pages.map(path=>{
 const html=readFileSync('dist/'+path+'index.html','utf8')
 const loc='https://lovegobuylist.com/'+path
 if(!html.includes('rel="canonical" href="'+loc+'"')||!html.includes('msvalidate.01')||!html.includes('G-QCG0SEGS55')||html.includes('noindex'))throw Error(path)
 return '<url><loc>'+loc+'</loc></url>'
})
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>')
