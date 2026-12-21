import {defineConfig} from 'astro/config'
import {readFileSync,readdirSync} from 'node:fs'

// Ship the interface with the picker so it works independently of remote product titles.
const translations={
 name:'sg-interface',
 resolveId(id){if(id==='virtual:sg-interface')return '\0'+id},
 load(id){
  if(id!=='\0virtual:sg-interface')return
  const data={}
  for(const file of readdirSync('public/lang').filter(f=>f.endsWith('.json'))){
   const path='public/lang/'+file
   this.addWatchFile(path)
   data[file.slice(0,-5)]=JSON.parse(readFileSync(path,'utf8'))
  }
  // Store shared English keys once and retain synchronous language switching.
  const keys=[...new Set(Object.values(data).flatMap(Object.keys))]
  const rows=Object.entries(data).map(([code,dict])=>[code,keys.map(key=>dict[key])])
  return `const keys=${JSON.stringify(keys)};
   const rows=${JSON.stringify(rows)};
   export default Object.fromEntries(rows.map(([code,values])=>[code,
    Object.fromEntries(values.flatMap((value,i)=>value==null?[]:[[keys[i],value]]))
   ]));`
 }
}
export default defineConfig({site:'https://sugargoospreadsheetfinds.com',output:'static',vite:{plugins:[translations]}})
