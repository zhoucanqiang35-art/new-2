import {defineConfig} from 'astro/config'
import {readdirSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const chunks={name:'catalog-chunks',hooks:{'astro:build:done':({dir})=>{
 for(const folder of ['specs','locales']){
  const base=new URL(folder+'/',dir)
  for(const name of readdirSync(base).filter(n=>n.endsWith('.json'))){
   const source=new URL(name,base),dest=new URL(name.slice(0,-5)+'.bin',base)
   const raw=readFileSync(source)
   writeFileSync(dest,gzipSync(raw,{level:8}))
   if(!gunzipSync(readFileSync(dest)).equals(raw))throw Error(name)
   unlinkSync(source)
  }
 }
}}}
export default defineConfig({output:'static',site:'https://lovegobuylist.com',integrations:[chunks]})
