import {selectedCategory} from './categories.js'
import data from './data.json'
import qc from './qc.json'
import en from './en.json'
export {data,qc,en}
export const picks='6899 8617 7357 8510 7656 4515 4861 4195 8388 5293 8944 1095 7153 4494 8397 8940 7980 236 5874 2976 8710 7976 8931 3594'.split(' ')
export const winter='1692 7368 8942 8661 6192 5931 7302 7070 5505 44 7062 7084 7128 7080 7079 7074 7050 6472 4894 2312 1878 1839 1611 1450 719'.split(' ')
export const budget='2601 7075 2306 2544 7113 2771 828 7073 4822 7637 2345 2027'.split(' ')
// Retain already published product URLs when merchandising changes.
const originalBudget='8388 8940 5293 5874 2976 8692 8264 8942 9014 7980 8165 7643'.split(' ')
export const by=Object.fromEntries(data.map(p=>[p.id,p]))
export const featured=[...new Set([...picks,...originalBudget,...Object.keys(qc),'8165',...data.filter(p=>p.local).map(p=>p.id)])].filter(id=>by[id]).slice(0,100)
for(const p of data){p.q=qc[p.id]?.length||0;p.static=featured.includes(p.id)}
export const cats={'all':'All finds',...en.cats};Object.assign(cats,{'pants-shorts':'Bottoms',jersey:'Jerseys',ShortSets:'Sets','other-stuff':'More'})
export const guides=["How to use a LitBuy spreadsheet", "LitBuy checkout or RapidShip?", "How to read LitBuy QC photos", "LitBuy finds under $30 and the real cost", "Find a LitBuy listing by image", "Open a Weidian link on LitBuy", "LitBuy shipping costs and billable weight", "Choose a sneaker size on LitBuy", "Track a LitBuy parcel from China", "Compare two LitBuy listings"]
export const slugs=['spreadsheet','ordering','warehouse-qc','budget-finds','image-search','weidian','shipping-cost','shoe-size','tracking','compare-listings']
export const pages={'':'LitBuy Spreadsheet Picks',finds:'All finds','image-search':'Image search','how-to-buy':'How to buy',faq:'FAQ',blog:'Buying guides',saved:'Saved finds',compare:'Compare',qc:'QC photos',item:'Product details','picks/new':'New arrivals','picks/popular':'Popular picks','picks/under-10':'Under $10','picks/under-20':'Under $20','picks/under-30':'Under $30','picks/weidian':'Weidian finds','picks/sets':'Matching sets','picks/sneakers':'Sneaker picks'}
for(const k of Object.keys(cats).slice(1))pages['category/'+k]=en.cats[k]

featured.forEach(id=>pages['product/'+id]=by[id].name)
export function list(path){
const [a,b]=path.split('/');
if(a==='category')return selectedCategory(data,b)
if(path==='qc')return data.filter(p=>p.q)
if(b==='new')return winter.map(i=>by[i])
if(b==='popular')return picks.map(id=>by[id])
if(b?.startsWith('under')){let limit=+b.split('-')[1];return [...new Set([...budget.map(id=>by[id]),...data])].filter(p=>p.usd<limit)}
if(b==='sets')return data.filter(p=>p.category==='ShortSets')
if(b==='sneakers')return selectedCategory(data,b)
return data
}
