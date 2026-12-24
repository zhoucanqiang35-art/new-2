import {brands} from '../../public/localize.js'
import {collections,brandSlug} from '../../public/find.js'
import {sections} from '../content.js'
import fs from 'node:fs'
export function GET(){
 const paths=process.env.LIVE?['','products/','guide/','faq/','qc/','under-30/',...brands.map(b=>'brand/'+brandSlug(b)+'/'),...Array.from({length:Math.ceil(JSON.parse(fs.readFileSync('public/items.json','utf8')).length/100)},(_,i)=>'catalog/'+(i+1)+'/'),...Object.keys({...sections,...collections}).map(k=>'category/'+k.toLowerCase()+'/'),...JSON.parse(fs.readFileSync('public/items.json','utf8')).map(p=>'product/'+p[1]+'/')]:[]
 return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>https://hipobuyspreadsheetguide.com/'+p+'</loc></url>').join('')+'</urlset>')
}
