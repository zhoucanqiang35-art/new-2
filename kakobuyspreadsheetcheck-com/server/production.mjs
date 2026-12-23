import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const out='dist/client'
fs.rmSync('dist',{recursive:true,force:true})
fs.cpSync('src',out,{recursive:true})
const files=fs.readdirSync('assets').filter(x=>x.startsWith('catalog.')).sort()
if(files.length!==49)throw Error('Missing media')
execFileSync('tar',['-xzf','-','-C',out],{input:Buffer.concat(files.map(x=>fs.readFileSync('assets/'+x)))})
await import('./build.mjs')
fs.copyFileSync('dist/server/index.js',out+'/_worker.js')
fs.writeFileSync(out+'/_routes.json',JSON.stringify({version:1,include:['/','/api/*','/robots.txt','/sitemap.xml','/product/*','/products/*','/spreadsheet/*','/qc-photos/*','/faq/*','/how-to-buy/*'],exclude:[]}))
