import {readFileSync as read,writeFileSync as write,renameSync,mkdirSync,cpSync} from 'node:fs'
const data=JSON.parse(read('public/catalog.json'))
const paths=Object.fromEntries(data.map(x=>[x.id,x.path]))
if(data.length!==Object.keys(paths).length||data.some(x=>!/^\/[\w-]+\/[\w-]+\.html$/.test(x.path)||!(x.detailPrice>0)||x.usd!==(x.detailPrice/7.26).toFixed(2)))throw Error('Check catalog identities and price conversion')
const origin='https://bbdbuyspreadsheetfinds.com'
const urls=['/','/finds/','/image-search/','/how-to-buy/','/faq/','/guides/',...data.map(x=>'/product/?id='+x.id)]
write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'<url><loc>'+origin+u+'</loc></url>').join('\n')+'\n</urlset>')
write('dist/_routes.json',JSON.stringify({version:1,include:['/api/*','/product','/product/'],exclude:[]}))
write('dist/404.html','<!doctype html><title>Not found</title><a href="/">Back to BBDBuy Spreadsheet</a>')
write('dist/_worker.js','const mainRate=7.26,catalogPaths='+JSON.stringify(paths)+',names='+JSON.stringify(Object.fromEntries(data.map(x=>[x.id,x.name])))+';\n'+read('scripts/price-worker.mjs','utf8'))
