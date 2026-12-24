import platforms from './agents.js'
const select=q=>document.querySelector(q)
const clean=x=>typeof x==='string'&&(/^\/(?!\/)/.test(x)||/^https:\/\/(?:[a-z0-9.-]+\.)?(?:geilicdn\.com|findspreadsheet\.com|weidian\.com)\//i.test(x))
const safeImg=(src,alt,esc)=>'<img loading="lazy" src="'+esc(src)+'" alt="'+esc(alt)+'" referrerpolicy="no-referrer">'
export function renderItem({p,t,local,esc,name,price,saved,labels,live}){
 const id=p[1],coat=id==='7857789312',source='https://findspreadsheet.com'+p[6],original='https://weidian.com/item.html?itemID='+id
 const qc=new Set(p[8]),base=coat?['0.jpg','1.jpg','2.png','3.webp','4.webp','5.webp','6.webp'].map(n=>'/coat/'+n):[p[5]]
 const brand='https://hipobuy.com/product/weidian/'+id
 let pics=[...base,...qc],at=0
 const root=select('#item')
 root.innerHTML=`
 <div class="trail"><a href="/products/">${t('Spreadsheet')}</a> / <a href="/category/${p[3].toLowerCase()}/">${t(labels[p[3]])}</a></div>
 <div class="buybox">
  <div class="visual">
   <div class="canvas"><h1>${name(p)}</h1><a id="zoom" target="_blank" rel="noopener"><img id="big" alt="${name(p)}" referrerpolicy="no-referrer"/></a></div>
   <div class="film"><button aria-label="${t('Previous photo')}" id="prior">‹</button><div id="thumbs"></div><button aria-label="${t('Next photo')}" id="next">›</button></div><div id="position" aria-live="polite"></div>
  </div>
  <div class="order">
   <div class="orderhead"><a class="badge" href="/category/${p[3].toLowerCase()}/">${t(labels[p[3]])}</a><button class="bookmark" data-save="${id}">${t(saved.has(id)?'Saved':'Save find')}</button></div>
   <p>${t('Weidian ID')} <b>${id}</b></p>
   <strong class="amount" data-price="${id}">${price(p)}</strong>
   <a class="primary purchase" href="${brand}" target="_blank" rel="noopener sponsored">${t('Buy on Hipobuy')}</a>
   <div class="guide-jump"><a href="/guide/">${t('Shopping guide')} →</a><a href="https://app.hipobuy.com/" target="_blank" rel="noopener">${t('New user coupons')} ↗</a></div>
   <div class="pair"><button id="partners" aria-expanded="false" aria-controls="channels">${t('Other shopping agents')}</button><button id="copyproduct">${t('Copy product link')}</button></div>
   <div id="channels" hidden>${platforms.map(([,label,template,logo])=>'<a href="'+esc(template.replaceAll('{productId}',id))+'" rel="noopener sponsored" target="_blank"><img src="'+logo+'" alt="">'+label+'</a>').join('')}</div>
   <div class="phone-buy"><strong data-price="${id}">${price(p)}</strong><a class="primary" href="${brand}" rel="noopener sponsored" target="_blank">${t('Buy on Hipobuy')} ↗</a></div>
   <div id="choices"><p>${t('Checking options…')}</p></div>
   <div class="fine"><p>${t('Catalog price from FindSpreadsheet. Confirm the current price, style, size and availability on HipoBuy. Selections here are for reference only.')}</p>
    <div><a href="${esc(source)}" target="_blank" rel="noopener">${t('View original listing')}</a><a href="${original}" target="_blank" rel="noopener">${t('Open Weidian listing')}</a><a href="/guide/">${t('Shopping guide')}</a></div></div>
  </div>
 </div>
 <section class="album"><h2>${t('Product photos')}</h2><div id="photoset"></div></section>`
 document.title=local.product(p)+' · '+id+' | '+t('HipoBuy Spreadsheet Guide')
 const thumbs=select('#thumbs'),album=select('#photoset'),big=select('#big'),options=select('#choices')
 function choose(index){
  at=(index+pics.length)%pics.length
  big.src=pics[at];select('#zoom').href=pics[at]
  select('#position').textContent=(at+1)+' / '+pics.length+(qc.has(pics[at])?' · '+t('Warehouse QC'):'')
  for(const el of root.querySelectorAll('[data-pic]'))el.setAttribute('aria-pressed',String(+el.dataset.pic===at))
  const thumb=thumbs.children[at]
  thumbs.scrollLeft=thumb.offsetLeft-(thumbs.clientWidth-thumb.clientWidth)/2
 }
 function draw(){
  thumbs.innerHTML=album.innerHTML=pics.map((src,i)=>'<button data-pic="'+i+'">'+safeImg(src,t('Photo')+' '+(i+1),esc)+(qc.has(src)?'<span>QC</span>':'')+'</button>').join('')
  select('#prior').disabled=select('#next').disabled=pics.length<2
  choose(at)
 }
 big.dataset.item=id
 root.addEventListener('click',e=>{
  let el=e.target.closest('[data-pic]')
  if(!el)return
  choose(+el.dataset.pic)
  if(album.contains(el))select('#zoom').scrollIntoView({block:'center',behavior:'smooth'})
 })
 select('#prior').onclick=()=>choose(at-1)
 select('#next').onclick=()=>choose(at+1)
 let start
 big.ontouchstart=e=>{start=e.touches[0].clientX}
 big.ontouchend=e=>{let dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>55)choose(at+(dx<0?1:-1))}
 const channels=select('#channels')
 select('#partners').onclick=e=>{channels.hidden=!channels.hidden;e.currentTarget.setAttribute('aria-expanded',String(!channels.hidden))}
 select('#copyproduct').onclick=async e=>{
  const b=e.currentTarget
  try{await navigator.clipboard.writeText(original);b.textContent=t('Copied');setTimeout(()=>b.textContent=t('Copy product link'),1800)}
  catch{let input=select('#manualcopy')||document.createElement('input');input.id='manualcopy';input.readOnly=true;input.value=original;channels.after(input);input.select()}
 }
 draw()
 function hydrate(spec){
  const attrs=spec.attrs||[],images=(spec.images||[]).filter(clean)
  const extra=attrs.flatMap(a=>a.attr_values||[]).map(v=>v.img).filter(clean)
  if(!coat){
   const before=pics[at]
   pics=[...new Set([...base,...images,...(images.length<2?extra.slice(0,8):[]),...qc])]
   at=Math.max(0,pics.indexOf(before));draw()
  }
  options.replaceChildren()
  for(const a of attrs){
   if(!a.attr_values?.length)continue
   let size=/size|尺码|尺寸/i.test(a.attr_title)
   let title=size?'Size':/colou?r|颜色|款式|style/i.test(a.attr_title)?'Style':a.attr_title
   const row=document.createElement('div'),heading=document.createElement('h3'),status=document.createElement('small')
   heading.textContent=t(title)+' ';heading.append(status);row.className='variants'
   for(const v of a.attr_values){
    const b=document.createElement('button'),value=String(v.attr_value||'').trim(),src=clean(v.img)?v.img:''
    if(!value&&!src)continue
    const label=value.includes('Please leave your size as a note')?value.replace('Please leave your size as a note',t('Please leave your size as a note')):local.phrases(t(value))
    b.title=label;b.setAttribute('aria-label',label||t('Style'))
    if(src&&!size){
     b.innerHTML=safeImg(src,label,esc)
     b.firstChild.onerror=()=>b.textContent=label||t('Style')
    }else b.textContent=label
    b.setAttribute('aria-pressed','false')
    b.onclick=()=>{
     for(const x of row.children)x.setAttribute('aria-pressed',String(x===b))
     status.textContent=label
     if(!src)return
     const target=coat&&value==='Orange'?pics[0]:src
     if(!pics.includes(target)){pics.push(target);draw()}
     choose(pics.indexOf(target))
    }
    row.append(b)
   }
   if(row.childElementCount)options.append(heading,row)
  }
  if(!options.children.length){
   const msg=document.createElement('p');msg.textContent=t('Check available styles and sizes on HipoBuy.');options.append(msg)
  }
 }
 async function load(){
  try{
   const cached=await fetch('/variants/'+id.slice(-1)+'.json').then(r=>r.json())
   if(cached[id]){hydrate(cached[id]);return}
  }catch{}
  try{
   const prior=JSON.parse(sessionStorage.getItem('sku:'+id)||'null')
   if(prior&&Date.now()-prior.time<600000){hydrate(prior.spec);return}
   const res=await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{signal:AbortSignal.timeout(10000)})
   const data=await res.json()
   if(res.ok&&String(data.weidian_id)===id){const spec={images:data.images,attrs:data.specifications?.attrs};hydrate(spec);try{sessionStorage.setItem('sku:'+id,JSON.stringify({spec,time:Date.now()}))}catch{};return}
  }catch{}
  hydrate({})
 }
 load()
}
