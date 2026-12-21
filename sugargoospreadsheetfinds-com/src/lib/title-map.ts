import {readFileSync} from 'node:fs'
import langs from './languages.json'

// Include just the displayed products' translations in static HTML.
const catalogs=Object.keys(langs).filter(k=>k!=='en').map(k=>[k,JSON.parse(readFileSync('public/names/'+k+'.json','utf8'))] as const)
export function titleMap(id:string){
 return JSON.stringify(Object.fromEntries(catalogs.map(([k,rows])=>{
  if(!rows[id]?.trim())throw new Error('Missing product title '+k+' '+id)
  return [k,rows[id]]
 })))
}
