import fs from 'node:fs'
import meta from './meta.json'
export const rows=JSON.parse(fs.readFileSync('public/catalog.json','utf8'))
export const byId=new Map(rows.map(x=>[x.id,x]))
export const featured=meta.feature.map(id=>byId.get(id)),picks=meta.picks.map(id=>byId.get(id))
export const qc=[...featured,...rows.filter(x=>x.q.length&&!featured.includes(x))]
const priority=JSON.parse(fs.readFileSync('public/meta.json','utf8')).priority
export const firstPage=priority.slice(0,48).map(id=>byId.get(id))
