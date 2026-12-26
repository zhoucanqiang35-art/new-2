import fs from 'node:fs'
import {catalog} from './src/lib/data.js'
for(let p of catalog){
 const path='dist/products/'+p.id+'/index.html'
 let h=fs.readFileSync(path,'utf8')
 let fixed=h.replaceAll('="/uploads/','="https://findspreadsheet.com/uploads/')
 if(h!==fixed)fs.writeFileSync(path,fixed)
}
