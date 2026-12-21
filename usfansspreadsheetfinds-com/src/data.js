import {readFileSync} from 'node:fs'
export const all=JSON.parse(readFileSync('public/catalog.json','utf8'))
export const cats={shoes:'Shoes','hoodies-sweaters':'Hoodies & Knits',jackets:'Jackets',belts:'Belts','t-shirts':'T-Shirts','pants-shorts':'Pants & Shorts',headwear:'Headwear',accessories:'Accessories',electronics:'Electronics',jersey:'Jerseys',shortsets:'Matching Sets','other-stuff':'More Finds'}
export const brandNames=['Nike','Air Jordan','Adidas','Ralph Lauren','New Balance','Louis Vuitton','Supreme','Stüssy','Burberry','Moncler','Stone Island','Gucci']
export const slug=b=>b.toLowerCase().replaceAll('ü','u').replaceAll(' ','-')
export const byViews=[...all].sort((a,b)=>b.v-a.v)
export const top=[3820,2610,73,369,1282,4522,410,1786,1815,2670,1766,1784].map(i=>all[i])
export const low=[3598,5207,1244,1791,2939,6134].map(i=>all[i]).filter(x=>x.u<30)
export const qc=byViews.filter(x=>x.q.length)
const recommended=[...byViews].sort((a,b)=>(a.rank??99)-(b.rank??99))
export const lists={'spreadsheet':['All products',recommended],'best-finds':['Most viewed',byViews],'under-30':['Under $30',byViews.filter(x=>x.u<30)],'new-arrivals':['Latest additions',all],'qc-finder':['QC Finder',[...qc,...byViews.filter(x=>!x.q.length)]],saved:['Saved finds',[]],'image-search':['Image search',[]],search:['Search results',[]]}
for(const [c,n] of Object.entries(cats))lists['category/'+c]=[n,byViews.filter(x=>x.c===c)]
lists['category/belts']=['Belts',byViews.filter(x=>x.belt)]
lists['category/bags']=['Bags',byViews.filter(x=>/bag|backpack|tote|purse/i.test(x.t))]
lists['category/shorts']=['Shorts',byViews.filter(x=>x.c==='pants-shorts'&&/shorts/i.test(x.t))]
for(const b of brandNames)lists['brands/'+slug(b)]=[b,byViews.filter(x=>x.b.includes(b))]
export const advice={shoes:'Check the tongue label and compare the insole length with a pair you wear. Ask for both shoes in one frame to compare the heel height and toe shape.',jackets:'Compare shoulder width and sleeve length with a jacket that fits over your usual layers. Look for gaps in the fill and misaligned closures.',headwear:'Check the inner circumference and the adjustment range. Look at the front embroidery and the angle of the brim.',electronics:'Confirm the connector, region and included accessories. Check battery restrictions for your destination before ordering.',accessories:'Check the measurements against what you plan to carry or wear. Inspect the seams and closures in close-up photos.','pants-shorts':'Compare waist, rise and inseam with a pair you own. Check the fabric and hem in a flat photo.'}
export const reg='https://www.usfans.com/register?ref=T2JMMC'
export const product=x=>'/product/'+x.id+'/'
export const medians=Object.fromEntries(Object.keys(cats).map(k=>{const prices=lists['category/'+k][1].map(x=>x.d).sort((a,b)=>a-b);return [k,(prices[Math.floor(prices.length/2)]+prices[Math.floor((prices.length-1)/2)])/2]}))

import {families} from '../public/families.js'
for (const [slug, [label, matches]] of Object.entries(families)) lists['category/'+slug]=[label,byViews.filter(matches)]
