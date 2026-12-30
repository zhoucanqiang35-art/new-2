import fs from 'node:fs'
import assert from 'node:assert/strict'
import {articles} from './src/data/articles.js'
import {guides,faqs} from './src/data/help.js'
import {languages,copyKey,translateCopy} from './src/lib/locales.js'

const {answers,sections}=JSON.parse(fs.readFileSync('src/data/detail.json'))
const fields = [
  ...articles.flatMap(x=>sections[x.slug]),
  ...faqs.flatMap(([id,,items])=>items.map((_,i)=>answers[id+'-'+i][0])),
  ...articles.flatMap(x=>[x.title,x.first,x.summary,x.a,x.second,x.b]),
  ...guides.flatMap(x=>[x[1],x[2],x[4],x[6]]),
  ...faqs.flatMap(x=>[x[1],...x[2].flat(Infinity)])
].filter(x=>typeof x==='string'&&!x.startsWith('/')&&!x.startsWith('https:'))
for(const code of Object.keys(languages)){
  const d=code==='en'?{}:JSON.parse(fs.readFileSync('public/locales/'+code+'.json'))
  for(const text of fields){
    const out=translateCopy(text,d)
    assert(out.trim()&&!/undefined|\[V\d+\]/.test(out),code+' '+text)
    if(code==='en')assert.equal(out,text)
    else {
      assert(d[copyKey(text)],code+' '+text)
      if(text.length>40)assert.notEqual(out,text,code+' '+text)
    }
  }
}
console.log(fields.length,'fields checked in',Object.keys(languages).length,'languages')
