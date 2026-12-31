import fs from 'node:fs'
import assert from 'node:assert/strict'
import {setupFinder} from './src/lib/finder.js'
import {qcId,indexProductLinks} from './src/lib/qc-id.js'
import {localText} from './src/lib/list-copy.js'
import {departments} from './src/lib/detail-copy.js'
import {languages} from './src/lib/locales.js'
const data=p=>JSON.parse(fs.readFileSync('public/'+p+'.json'))
const catalog=data('data/catalog')
indexProductLinks(catalog)
const events={},els={},dialog={classList:{remove(){}},
 querySelector:s=>els[s]??={select(){}},setAttribute(){},showModal(){this.open=true},close(){this.open=false}
}
globalThis.window={addEventListener(){}}
globalThis.document={createElement:()=>dialog,body:{append(){}},addEventListener:(k,fn)=>events[k]=fn}
let lang,dict
setupFinder({t:k=>departments[lang]?.[k]||localText(k,lang,dict),esc:String,icon:()=>'',icons(){},rows:()=>catalog,
 match:(p,k)=>p.id===k||p.name.toLowerCase().includes(k),qcId,rawTitle:p=>p.name,photo:p=>p.cached||p.image,money:p=>p.price,find(){},route(){},brandName:s=>s})
for(lang of Object.keys(languages)){
 dict=lang==='en'?{}:data('locales/'+lang)
 for(const id of ['','mkSearch']){
  events.click({target:{closest:()=>({id,value:''})}})
  assert(dialog.open&&!dialog.innerHTML.includes('undefined'))
  assert.equal(dialog.innerHTML.match(/href="#cat\//g).length,8)
  assert(dialog.innerHTML.includes('href="#all"')&&dialog.innerHTML.includes('href="#saved"'))
  for(const q of ['Jordan 4','https://findspreadsheet.com'+catalog[1].path,'https://lovegobuylist.com/#product/'+catalog[2].id,'https://weidian.com/item.html?itemID=7857111044','https://www.lovegobuy.com/product?id=7869183484&shop_type=weidian','AB123456789CN']){
   els.input.value=q;els.input.oninput()
   const html=els['#findMatches'].innerHTML
   assert(!html.includes('/history/')&&!html.includes('/album/'))
   assert(html.includes(q.startsWith('AB')?'17TRACK':'#product/'+qcId(q)))
  }
  els.input.value='zzzz-no-match';els.input.oninput()
  assert(!els['#findDefault'].hidden)
  els.input.onkeydown({key:'Escape',preventDefault(){}})
  assert.equal(dialog.open,false)
 }
}
console.log('PASS 22 languages, both search boxes, 8 categories, links, product suggestions and tracking')
