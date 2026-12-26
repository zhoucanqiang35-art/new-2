const by=id=>document.getElementById(id)
const toggle=by('toolsTrigger'),menu=by('toolLinks')
function closeTools(){
 menu.hidden=true
 toggle.setAttribute('aria-expanded','false')
}
function place(){
 const b=toggle.getBoundingClientRect(),mid=b.left+b.width/2
 const left=Math.max(10,Math.min(innerWidth-menu.offsetWidth-10,mid-menu.offsetWidth/2))
 menu.style.left=left+'px'
 menu.style.top=(b.bottom+14)+'px'
 menu.style.setProperty('--tip',Math.max(14,Math.min(menu.offsetWidth-14,mid-left))+'px')
}
toggle.onclick=()=>{
 if(!menu.hidden)return closeTools()
 menu.hidden=false
 toggle.setAttribute('aria-expanded','true')
 place()
}
toggle.onkeydown=e=>{if(e.key==='ArrowDown'||(e.key==='Tab'&&!e.shiftKey&&!menu.hidden)){e.preventDefault();if(menu.hidden)toggle.click();menu.firstElementChild.focus()}}
document.addEventListener('click',e=>{if(!toggle.contains(e.target))closeTools()})
document.addEventListener('focusin',e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==toggle)closeTools()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeTools();toggle.focus()}})
window.addEventListener('resize',closeTools)
window.addEventListener('scroll',e=>{if(e.target!==menu&&!menu.hidden)closeTools()},true)
const itemID=value=>{
 if(/^\d{6,11}$/.test(value))return value
 try{
  const u=new URL(value)
  if(!/^https?:$/.test(u.protocol))return
  if(/(^|\.)kakobuy\.com$/i.test(u.hostname)&&u.searchParams.has('url'))return itemID(u.searchParams.get('url'))
  if(!/(^|\.)weidian\.com$/i.test(u.hostname))return
  return u.search.match(/[?&]itemid=(\d{6,16})(?:&|$)/i)?.[1]
 }catch{}
}
const lookup=q=>'/search/?q='+encodeURIComponent(q)
const utility=by('utilityForm')
if(utility){
 const input=by('toolValue'),note=by('toolNote'),track=utility.dataset.kind==='track'
 const params=new URLSearchParams(location.search)
 input.value=track?new URLSearchParams(location.hash.slice(1)).get('number')||'':params.get('id')||''
 let serial=0
 input.oninput=()=>{
  serial++
  note.textContent=''
  if(!track)by('converted').hidden=true
  else{by('trackingResult').hidden=true;by('parcelWidget').replaceChildren()}
 }
 utility.onsubmit=async e=>{
  e.preventDefault()
  const value=input.value.trim()
  if(track){
   const num=value.replace(/\s/g,'')
   if(!/^[A-Za-z0-9-]{6,50}$/.test(num)){note.textContent=tr('Check your input');return}
   const attempt=++serial
   const box=by('parcelWidget')
   by('trackingResult').hidden=false
   by('manualTrack').href='https://t.17track.net/en?nums='+encodeURIComponent(num)
   box.replaceChildren()
   note.textContent='17TRACK …'
   try{
    if(!window.YQV5)await new Promise((ok,fail)=>{
     const script=document.createElement('script')
     const timer=setTimeout(fail,12000)
     script.src='https://www.17track.net/externalcall.js'
     script.referrerPolicy='no-referrer'
     script.onload=()=>{clearTimeout(timer);ok()}
     script.onerror=()=>{clearTimeout(timer);fail()}
     document.head.append(script)
    })
    if(attempt!==serial)return
    window.YQV5.trackSingle({YQ_ContainerId:box.id,YQ_Height:580,YQ_Fc:'0',YQ_Lang:lang==='zh'?'zh-cn':lang,YQ_Num:num})
    note.textContent=''
    const frame=box.querySelector('iframe')
    if(frame)frame.title=tr('Parcel Tracker')
    else throw Error()
   }catch{if(attempt===serial)note.textContent=tr('Unable to load. Retry or open the provider manually.')}
   return
  }
  const id=itemID(value)
  if(!id){note.textContent=tr('Check your input');return}
  by('resultLink').value='https://item3.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+id)
  by('inCatalog').href=lookup(id)
  by('converted').hidden=false
  by('copyResult').onclick=async()=>{
   by('resultLink').select()
   try{await navigator.clipboard.writeText(by('resultLink').value);note.textContent='✓ '+tr('Copy product link')}catch{note.textContent='Ctrl / ⌘ + C'}
  }
  const list=by('agentRows')
  list.replaceChildren()
  for(const a of await (await fetch('/agents.json')).json()){
   const link=document.createElement('a'),img=new Image()
   link.href=a.template.replaceAll('{productId}',id);link.target='_blank';link.rel='noopener noreferrer'
   img.src=a.logo;img.alt='';link.append(img,a.name+' ↗');list.append(link)
  }
 }
 if(!track&&params.has('compare'))document.querySelector('.utility h1').textContent=tr('Agent Comparison')
 if(!track&&input.value)utility.requestSubmit()
}
const fields=[...document.querySelectorAll('input[type=search][name=q]')]
if(fields.length)setup()
function setup(){
 const modal=document.createElement('dialog')
 modal.id='palette'
 modal.setAttribute('aria-label','Search')
 const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
 const cam='<svg viewBox="0 0 24 24"><use href="#cam"/></svg>'
 const cats=[
 ['Shoes','/shoes/','M2 16l6-4 3-8 5 5 5 1 1 8H2zM2 15h19M10 8l3 2M8 11l3 2'],
 ['T-Shirts','/t-shirts/','M8 3l-6 4 3 6 3-2v10h8V11l3 2 3-6-6-4q-4 5-8 0'],
 ['Hoodies','/hoodies-sweaters/','M8 7Q8 1 12 1t4 6l4 2 2 11-4 1-2-8v9H8v-9l-2 8-4-1L4 9zM8 7l4 4 4-4M10 10v4m4-4v4'],
 ['Jackets','/jackets/','M9 3h6l1 3 5 3 1 11h-4l-2-8v9H8v-9l-2 8H2L3 9l5-3zM12 8v13M8 5l4 4 4-4'],
 ['Pants',lookup('pants'),'M6 3h12l2 18h-6L12 9l-2 12H4zM6 6h12'],
 ['Shorts',lookup('shorts'),'M6 4h12l3 15h-7l-2-8-2 8H3zM6 7h12'],
 ['Bags','/bags/','M5 8h14l2 13H3zM9 9V6a3 3 0 0 1 6 0v3'],
 ['Watches',lookup('watch'),'M8 6l1-5h6l1 5M8 18l1 5h6l1-5M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 8v4l3 2']]
 const popular=['Jordan 4','Moncler','Stone Island','Chrome Hearts','Corteiz','Ralph Lauren','Nike Tech','Trapstar']
 const links=[['Product Base','/finds/','M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10'],['Agent Comparison','/link-converter/?compare=1','M12 2v19M6 21h12M3 6h18M6 6l-4 9h8zM18 6l-4 9h8z'],['Link Converter','/link-converter/','M8 9l5-5a5 5 0 0 1 7 7l-4 4M16 15l-5 5a5 5 0 0 1-7-7l4-4M8 16l8-8']]
 if(location.pathname==='/')links[1]=['Outfits','/outfits/','M8 3 2 7l3 5 3-2v11h8V10l3 2 3-5-6-4a4 4 0 0 1-8 0']
 const tiles=items=>items.map(([name,url,d])=>'<a href="'+url+'">'+icon(d)+'<span>'+name+'</span></a>').join('')
 modal.innerHTML=`
 <form id="fastForm"><button aria-label="Search">${icon('M16 16l6 6M18 10a8 8 0 1 0-16 0 8 8 0 1 0 16 0')}</button><input type="search" id="fastQuery" placeholder="Search items, brands, categories..." aria-label="Find products" autocomplete="off" autofocus><button type="button" id="fastCam" aria-label="Choose image">${cam}</button><button type="button" id="escKey" aria-label="Close">Esc</button></form>
 <div class="fastBody">
 <div id="fastResults" hidden></div>
 <button id="fastDrop">${cam}<span><strong>Search by image</strong><small>Paste an image or drag it here</small></span><b>Choose image</b></button>
 <input hidden type="file" id="fastFile" accept="image/*">
 <button id="fastPaste">${icon('M3 6v12M7 6v9M11 6v12M15 6v9M20 6v12')}<span>Paste a link or tracking number</span></button>
 <p id="fastInfo" role="status"></p>
 <h3>Popular</h3><div class="hot">${popular.map(n=>'<a href="'+lookup(n)+'">'+n+'</a>').join('')}</div>
 <h3>Categories</h3><div class="kinds">${tiles(cats)}</div>
 <h3>Shortcuts</h3><div class="shortcuts">${tiles(links)}</div>
 </div>
 <div class="keys"><span>↑ ↓</span><span>Navigate</span><span>↵</span><span>Open</span><span>Esc</span><span>Close</span><span>Ctrl + V</span><span>Search by image</span></div>`
 document.body.append(modal)
 const q=by('fastQuery'),out=by('fastResults'),info=by('fastInfo'),file=by('fastFile')
 if(matchMedia('(max-width: 650px)').matches)q.placeholder=tr('Search products or ID')
 let origin,selected=-1,rows,task=0
 const load=()=>rows??=fetch('/catalog.json').then(r=>r.json()).catch(e=>{rows=null;throw e})
 const open=el=>{
  origin=el;modal.showModal();q.value=el.value;q.focus();q.select();info.textContent='';show()
  modal.querySelector('.fastBody').scrollTop=0
 }
 for(const field of fields){
  field.addEventListener('click',()=>{if(!modal.open)open(field)})
  field.addEventListener('keydown',e=>{if(!modal.open&&!e.ctrlKey&&!e.metaKey&&(!e.isComposing&&(e.key.length===1||e.key==='Enter'))){e.preventDefault();open(field);if(e.key.length===1){q.value=e.key;show()}}})
 }
 modal.onclose=()=>{task++;origin?.focus({preventScroll:true})}
 by('escKey').onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
 const trackURL=v=>'/parcel-tracker/#number='+encodeURIComponent(v)
 const route=v=>itemID(v)?lookup(itemID(v)):/^(?:[a-z]{1,5}\d{7,}[a-z]{0,4}|\d{12,30})$/i.test(v)?trackURL(v):lookup(v)
 let suggestion=0
 async function show(){
  const revision=++suggestion
  modal.querySelector('.pointed')?.classList.remove('pointed');selected=-1;out.replaceChildren();out.hidden=true
  const v=q.value.trim()
  if(!v)return
  const add=(name,url,img)=>{
   const a=document.createElement('a')
   if(img){const pic=new Image();pic.src=img;pic.alt='';a.append(pic)}
   a.href=url;a.append(name);out.append(a);out.hidden=false
  }
  const id=itemID(v),url=route(v)
  add(tr('Search')+' · '+(id||v),lookup(id||v))
  if(id)add(tr('Link Converter'),'/link-converter/?id='+id)
  if(/^[a-z\d-]{6,50}$/i.test(v)&&/\d/.test(v))add(tr('Parcel Tracker'),trackURL(v))
  if(url.startsWith('/parcel'))out.prepend(out.lastElementChild)
  try{
   const [data]=await Promise.all([load(),window.fitReady])
   if(q.value.trim()!==v||!modal.open||revision!==suggestion)return
   const terms=(id||v).toLowerCase().split(/\s+/)
   let count=0
   for(const [key,title,img,c,,n] of data){
    const local=window.fitTitles?.[key]||title
    const str=[key,title,c,n,local].join(' ').toLowerCase()
    if(terms.every(t=>str.includes(t))){add(local,'/product/'+key+'/',img);if(++count===4)break}
   }
  }catch{}
 }
 q.oninput=()=>{info.textContent='';show()}
 by('fastForm').onsubmit=e=>{e.preventDefault();if(q.value.trim())location.assign(route(q.value.trim()))}
 modal.addEventListener('keydown',e=>{
  if(e.isComposing)return
  if(e.key==='Enter'&&e.target===q&&selected>=0){e.preventDefault();modal.querySelector('.pointed')?.click();return}
  if(!['ArrowUp','ArrowDown'].includes(e.key)||e.target!==q)return
  e.preventDefault()
  const a=[...modal.querySelectorAll('a')]
  selected=selected<0?(e.key==='ArrowDown'?0:a.length-1):(selected+(e.key==='ArrowDown'?1:-1)+a.length)%a.length
  a.forEach((el,i)=>el.classList.toggle('pointed',i===selected));a[selected].scrollIntoView({block:'nearest'})
 })
 by('fastPaste').onclick=async()=>{
  q.focus()
  try{const v=await navigator.clipboard.readText();if(!v.trim())throw Error();q.value=v.trim();show()}catch{info.textContent='Ctrl / ⌘ + V · '+tr('Paste a link or tracking number')}
 }
 by('fastCam').onclick=by('fastDrop').onclick=()=>file.click()
 async function photo(f){
  if(!f)return
  const token=++task
  info.textContent=tr('Comparing photos…')
  try{
   const [{searchWithPicture},data]=await Promise.all([import('/photo-match.js'),load()])
   const ids=await searchWithPicture(f,data.map(([id,t,,c,,n])=>({id,t,c,n})))
   if(token!==task||!modal.open)return
   const k=Date.now().toString(36)
   sessionStorage.setItem('fit-photo-'+k,JSON.stringify(ids))
   location.assign('/search/?photo='+k)
  }catch{info.textContent=tr('Photo search failed. Try a JPEG or PNG.')}
 }
 file.onchange=()=>{photo(file.files[0]);file.value=''}
 modal.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();photo(e.clipboardData.files[0])}}
 modal.ondragover=e=>{e.preventDefault();modal.classList.add('drag')}
 modal.ondragleave=()=>modal.classList.remove('drag')
 modal.ondrop=e=>{e.preventDefault();modal.classList.remove('drag');photo(e.dataTransfer.files[0])}
}
