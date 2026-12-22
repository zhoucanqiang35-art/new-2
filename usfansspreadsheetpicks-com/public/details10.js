const $=s=>document.querySelector(s)
const studio=$('#mediaStudio'),strip=studio.querySelector('.thumbs'),mirror=$('#photoMirror'),main=$('#mainPic')
const previous=$('.prevPic'),next=$('.nextPic'),origin=$('#origin'),pos=$('#galleryPos')
let index=0
const buttons=()=>Array.from(strip.querySelectorAll('button:not([hidden])'))
function select(n){
 const items=buttons()
 index=items.length?(n+items.length)%items.length:0
 const current=items[index]
 previous.hidden=next.hidden=items.length<2
 pos.textContent=current?(index+1)+' / '+items.length:''
 if(!current){
  main.hidden=true
  origin.textContent='Photo unavailable'
  return
 }
 main.hidden=false
 if(main.getAttribute('src')!==current.dataset.photo)main.src=current.dataset.photo
 main.alt=current.querySelector('img').alt
 origin.textContent=current.dataset.origin
 for(const b of items)b.setAttribute('aria-pressed',String(b===current))
 for(const b of mirror.children)b.setAttribute('aria-pressed',String(b.dataset.photo===current.dataset.photo))
}
function reflect(){
 const active=main.getAttribute('src')
 const items=buttons()
 mirror.replaceChildren(...items.map(b=>{
  const tile=document.createElement('button')
  tile.dataset.photo=b.dataset.photo
  const img=b.querySelector('img').cloneNode()
  img.loading='lazy'
  const label=document.createElement('span')
  label.textContent=b.dataset.origin
  tile.append(img,label)
  return tile
 }))
 select(Math.max(0,items.findIndex(b=>b.dataset.photo===active)))
}
function drop(img){
 const src=img.getAttribute('src')
 const target=buttons().find(b=>b.dataset.photo===src)
 if(!target)return
 target.remove()
 reflect()
}
studio.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)drop(e.target)},true)
for(const b of buttons())if(b.firstElementChild.complete&&!b.firstElementChild.naturalWidth)b.remove()
reflect()
for(const root of [mirror,strip])root.onclick=e=>{
 const btn=e.target.closest('button[data-photo]')
 if(!btn)return
 const ix=buttons().findIndex(b=>b.dataset.photo===btn.dataset.photo)
 if(ix<0)return
 select(ix)
 if(root===mirror)studio.scrollIntoView({block:'center',behavior:'smooth'})
}
previous.onclick=()=>select(index-1)
next.onclick=()=>select(index+1)
studio.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
}
let touch
main.ontouchstart=e=>{touch=e.touches[0]}
main.ontouchend=e=>{
 const end=e.changedTouches[0]
 if(!touch)return
 const dx=touch.clientX-end.clientX
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(touch.clientY-end.clientY))select(index+(dx>0?1:-1))
 touch=null
}
function seller(){
 const data=studio.sellerData
 if(!data||String(data.weidian_id)!==$('.productSpecs').dataset.item)return
 const known=new Set(buttons().map(b=>b.dataset.photo))
 const variants=[]
 function add(raw){
  if(typeof raw!=='string'||!raw.trim())return
  try{
   const url=new URL(raw,'https://findspreadsheet.com')
   if(!['si.geilicdn.com','img.geilicdn.com','findspreadsheet.com','www.findspreadsheet.com'].includes(url.hostname)||url.protocol!=='https:'||url.username||url.password||url.port||known.has(url.href))return
   known.add(url.href)
   const b=document.createElement('button'),img=new Image()
   b.className='plain'
   b.dataset.photo=url.href
   b.dataset.origin='Seller photo'
   img.alt='Seller photo '+known.size
   img.referrerPolicy='no-referrer'
   b.append(img)
   variants.push(b)
   img.src=url.href
  }catch{}
 }
 const groups=data.specifications?.attrs
 if(Array.isArray(groups))for(const attr of groups){
  if(!Array.isArray(attr?.attr_values))continue
  for(const opt of attr.attr_values)add(opt?.img)
  if(/^(weight|net weight|重量|商品重量|净重)$/i.test(String(attr.attr_title).trim())){
   const vals=attr.attr_values.map(v=>String(v.attr_value).trim()).filter(t=>/^\d+(?:\.\d+)?\s*(g|kg|克|千克|公斤)$/i.test(t))
   if(vals.length)$('#actualGrams').textContent=[...new Set(vals)].join(' / ')
  }
 }
 const count=variants.length
 if(variants.length>1){
   const options=document.querySelector('#picturedOptions')
   if(options)options.textContent='Compare the '+variants.length+' pictured options before choosing a variant.'
 }
 if(Array.isArray(data.images))for(const img of data.images)add(img)
 if(variants.length){
  const rest=[...strip.children]
  const names=['Choose your options','Photos']
  const parts=[variants.slice(0,count),[...rest.filter(b=>!b.classList.contains('inspect')), ...variants.slice(count), ...rest.filter(b=>b.classList.contains('inspect'))]]
  strip.replaceChildren()
  parts.forEach((items,i)=>{
   if(!items.length)return
   const box=document.createElement('div')
   box.className='tray10'
   const label=document.createElement('b')
   label.textContent=names[i]
   box.append(label,...items)
   strip.append(box)
  })
  reflect()
 }
}
studio.addEventListener('sellerloaded',seller)
seller()
const domestic=$('#localCost'),international=$('#intlCost'),total=$('#budgetTotal')
function budget(){
 const valid=[domestic,international].every(input=>input.validity.valid&&Number.isFinite(input.valueAsNumber))
 if(!valid){total.textContent='—';return}
 const sum=Number(total.dataset.base)+domestic.valueAsNumber+international.valueAsNumber
 total.textContent='CNY '+sum.toFixed(2)
}
domestic.oninput=international.oninput=budget
