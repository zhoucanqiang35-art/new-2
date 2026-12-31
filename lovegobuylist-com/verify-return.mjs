import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {indexProductLinks,qcId} from './src/lib/qc-id.js'
import {rememberView,returnedView} from './src/lib/return-view.js'
const catalog=JSON.parse(readFileSync('public/data/catalog.json'))
indexProductLinks(catalog)
globalThis.location={hash:'#all',origin:'https://lovegobuylist-preview.zhoucanqiang35.chatgpt.site'}
for(const p of catalog){
 for(const url of ['https://findspreadsheet.com'+p.path+'?utm_source=test',location.origin+'/minimal/#product/'+p.id,'https://lovegobuylist.com/#product/'+p.id,'#product/'+p.id])assert.equal(qcId(url),p.id)
}
for(const url of ['https://example.org/#product/7857789312','https://findspreadsheet.com.evil.invalid'+catalog[0].path,'https://weidian.com/item.html?itemid=7857789312&itemID=7857789313'])assert.equal(qcId(url),'')
let click
globalThis.document={addEventListener(k,f){click=f}}
globalThis.window={scrollY:2755}
globalThis.history={state:null,scrollRestoration:'auto',replaceState(s){this.state=s}}
rememberView(()=>({limit:108,sort:'asc'}))
click({button:0,target:{closest:()=>({})}})
location.hash='#product/7857789312'
assert.equal(returnedView().limit,36)
location.hash='#all'
assert.deepEqual(returnedView(),{hash:'#all',limit:108,sort:'asc',y:2755})
console.log('PASS 31940 catalog links, rejected lookalike URLs, back navigation')
const {guardCovers}=await import('./src/lib/cover.js')
let online,error
globalThis.window.addEventListener=(k,fn)=>online=fn
globalThis.document.addEventListener=(k,fn)=>error=fn
globalThis.HTMLImageElement=class {isConnected=true;dataset={};getAttribute(){return this.src}}
Object.defineProperty(globalThis,'navigator',{value:{onLine:false},configurable:true})
guardCovers(catalog)
let img=new HTMLImageElement(),qc=new HTMLImageElement()
img.src=catalog[0].cached||catalog[0].image
qc.src='/history/other.webp'
error({target:img});error({target:qc});online()
assert.equal(img.src,img.dataset.cover+'?online=1')
assert.equal(qc.src,'/history/other.webp')
console.log('PASS offline cover recovery')
