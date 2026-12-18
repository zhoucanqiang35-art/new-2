import {optionLabel} from './localize.js'
export function variants(data,id){
 if(String(data?.weidian_id)!==id||!Array.isArray(data.specifications?.attrs))return []
 for(const group of data.specifications.attrs){
  if(!Array.isArray(group?.attr_values))continue
  const rows=group.attr_values.filter(x=>typeof x?.img==='string'&&/^https:\/\//i.test(x.img)).map(x=>[String(x.attr_value||''),x.img])
  if(rows.length)return rows
 }
 return []
}
export function sizeOptions(data,id){
 if(String(data?.weidian_id)!==id||!Array.isArray(data.specifications?.attrs))return []
 const g=data.specifications.attrs.find(x=>/size|尺寸|尺码|码数|鞋码/i.test(x?.attr_title))
 if(!Array.isArray(g?.attr_values))return []
 return [...new Set(g.attr_values.map(x=>String(x?.attr_value??'').trim()).filter(Boolean))]
}
export async function loadStyles(p,t,buy,photos){
 const slot=document.querySelector('.styles'),id=p.weidianId
 const hint=slot.querySelector('a'),grid=slot.querySelector('.swatches'),heading=slot.querySelector('strong'),label=slot.querySelector('output')
 hint.href=buy(p)
 hint.dataset.t='';hint.dataset.orig='Check available styles on LitBuy';hint.textContent=t(hint.dataset.orig)
 const sizes=slot.querySelector('.sizes'),box=sizes.querySelector('div')
 function showSizes(values){
  if(!values?.length||box.querySelector('[aria-pressed=true]'))return
  box.replaceChildren()
  for(const size of values){
   const button=document.createElement('button')
   button.type='button';button.dataset.size=size;button.textContent=optionLabel(size,t);button.setAttribute('aria-pressed','false')
   button.onclick=()=>{for(const b of box.children)b.setAttribute('aria-pressed',String(button===b))}
   box.append(button)
  }
  sizes.hidden=false
 }
 fetch('/styles/sizes.json').then(r=>r.json()).then(d=>{if(!box.childElementCount)showSizes(d[id])}).catch(()=>{})
 let cache={}
 try{cache=await (await fetch('/styles/cache.json')).json()}catch{}
 let rows=cache[id]||[]
 const draw=(items,fallback=false)=>{
  if(!fallback)items=items.filter(([label])=>!/(whatsapp|more colou?rs? advice|联系客服|更多颜色咨询)/i.test(label))
  if(!items.length){if(!fallback)draw(photos.map(url=>['',url]),true);return}
  heading.hidden=false
  heading.dataset.t='';heading.dataset.orig=fallback?'Product photos':'Colour and style';heading.textContent=t(heading.dataset.orig)
  hint.dataset.orig=fallback?'Check available styles on LitBuy':'Confirm your selection on LitBuy.';hint.textContent=t(hint.dataset.orig)
  grid.replaceChildren();label.textContent=''
  for(const [index,[text,image]] of items.entries()){
   const btn=document.createElement('button'),img=new Image()
   const local=id==='7861505882'&&cache[id]?.[index]?.[1]===image
   btn.type='button'
   btn.dataset.variant=text||String(index+1);btn.title=img.alt=optionLabel(btn.dataset.variant,t)
   btn.dataset.thumb=local?'/styles/'+id+'/'+index+'.jpg':image
   btn.setAttribute('aria-pressed','false')
   img.referrerPolicy='no-referrer'
   img.onerror=()=>{
    if(!grid.contains(btn))return
    if(local&&btn.dataset.thumb!==image){img.src=btn.dataset.thumb=image;return}
    btn.remove()
    if(!grid.childElementCount&&!fallback){draw(photos.map(url=>['',url]),true);return}
    if(!grid.childElementCount){heading.hidden=true;label.textContent='';hint.dataset.t='';hint.dataset.orig='Check available styles on LitBuy';hint.textContent=t(hint.dataset.orig)}
   }
   img.src=btn.dataset.thumb
   btn.append(img);grid.append(btn)
  }

 }
 if(rows.length)draw(rows)
 try{
  const res=await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+encodeURIComponent(id),{credentials:'omit',signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error()
  const result=await res.json(),live=variants(result,id)
  showSizes(sizeOptions(result,id))
  if(live.length){
   if(!slot.dataset.used&&JSON.stringify(live)!==JSON.stringify(rows))draw(live)
  }else if(!rows.length)draw(photos.map(url=>['',url]),true)
 }catch{if(!rows.length)draw(photos.map(url=>['',url]),true)}
}
