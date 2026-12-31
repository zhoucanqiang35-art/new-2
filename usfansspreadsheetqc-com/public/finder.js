const linkFor=q=>"/spreadsheet/?q="+encodeURIComponent(q)
function finderLayout(original,camera){
 const hint=window.innerWidth<=620?(lang==='en'?'Search items or brands':lang==='zh-CN'?'搜索商品、品牌或分类':T('Search')+'…'):T('findHint')
 const hot=['Jordan 4','Moncler','Stone Island','Chrome Hearts','Corteiz','Ralph Lauren','Nike Tech','Trapstar']
 const svg=d=>`<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
 const list=[0,4,1,2,3,5,7,6]
 const routes=[['/spreadsheet/',T('allProducts'),glyph(10)],['/qc/?origin=archive','QC '+T('Photos'),svg('M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9h2')],['https://www.usfans.com/estimation',T('calcShip'),svg('M4 3h16v18H4zM8 7h8M8 12h2m4 0h2M8 16h2m4 0h2')]]
 return `<div id="palette">
 <form id="searchNow" action="/spreadsheet/"><button aria-label="${esc(T('Search'))}">${searchArt}</button><input id="findText" name="q" type="search" required autocomplete="off" enterkeyhint="search" aria-label="${esc(T('Search'))}" placeholder="${esc(hint)}" value="${esc(original)}"><button type="button" class="pickImage" aria-label="${esc(T('Image search'))}">${camera}</button><button type="button" id="exitFind" aria-label="${esc(T('Close'))}"><span>Esc</span><b aria-hidden="true">×</b></button></form>
 <div id="findScroll">
 <div id="quickResults" aria-live="polite"></div>
 <div id="photoDrop"><button class="pickImage" aria-label="${esc(T('Image search'))}">${camera}</button><div><strong>${esc(T('Image search'))}</strong><small>${esc(T('dropTip'))}</small></div><button class="pickImage">${esc(T('pickFile'))}</button><input type="file" accept="image/*" id="pic" hidden></div>
 <div id="matching" role="status"></div>
 <div class="pasteLine"><button id="pasteQuery">${svg('M9 14l6-6M7 10l-3 3a5 5 0 007 7l3-3M10 7l3-3a5 5 0 017 7l-3 3')}${esc(T('pasteProduct'))}</button><a href="https://www.17track.net/en" target="_blank" rel="noopener noreferrer">${esc(T('trackParcel'))} ↗</a></div>
 <h3>${esc(T('popFind'))}</h3><div class="hotTerms">${hot.map(q=>`<a href="${linkFor(q)}">${esc(localTitle(q))}</a>`).join('')}</div>
 <h3>${esc(T('findCats'))}</h3><div class="catTerms">${list.map(i=>`<a href="/spreadsheet/?c=${i}">${glyph(i)}${esc(T(keys[i]))}</a>`).join('')}</div>
 <h3>${esc(T('jumpFind'))}</h3><div class="jumpTerms">${routes.map(([href,label,art])=>`<a href="${href}" ${href.startsWith('https')?'target="_blank" rel="noopener"':''}>${art}${esc(label)}</a>`).join('')}</div>
 </div><div class="keyHelp"><span><kbd>↑ ↓</kbd> ${esc(T('navKey'))}</span><span><kbd>↵</kbd> ${esc(T('openKey'))}</span><span><kbd>Esc</kbd> ${esc(T('Close'))}</span><span><kbd>Ctrl V</kbd> ${esc(T('pasteKey'))}</span></div></div>`
}
// The native form remains usable without the expanded picker.
function launchFinder(field){
 if(dialog.open||!db?.length)return
 dialog.classList.add('finding')
 dialog.setAttribute('aria-labelledby','title')
 const original=field.value
 show(T('Search'),finderLayout(original,field.form.querySelector('a svg').outerHTML))
 const input=el('findText'),area=el('quickResults'),drop=el('photoDrop'),upload=el('pic')
 const resize=()=>el('palette')?.style.setProperty('--available',Math.floor((window.visualViewport?.height||innerHeight)*0.94)+'px')
 resize();window.visualViewport?.addEventListener('resize',resize)
 let pendingQuote
 function quoteSuggestions(items){
  clearTimeout(pendingQuote)
  if(!items.length){finderItems=[];updateWatch(visibleItems);return}
  pendingQuote=setTimeout(()=>{
   if(!dialog.open||!area.isConnected)return
   finderItems=items;updateWatch([...items,...visibleItems])
  },250)
 }
 const close=()=>dialog.close()
 el('exitFind').onclick=close
 dialog.onclick=e=>{if(e.target===dialog)close()}
 dialog.onclose=()=>{quoteSuggestions([]);window.visualViewport?.removeEventListener('resize',resize);dialog.classList.remove('finding');dialog.removeAttribute('aria-labelledby');dialog.onclick=null;dialog.onclose=null;el('body').innerHTML='';dialog.onkeydown=null;dialog.onpaste=null;field.focus({preventScroll:true})}
 input.focus({preventScroll:true});input.select()
 let current=-1
 const choices=()=>[...el('findScroll').querySelectorAll('a')]
 function suggest(){
  current=-1;quoteSuggestions([])
  for(const a of choices())a.classList.remove('moving')
  el('matching').textContent=''
  const q=input.value.trim()
  el('findScroll').scrollTop=0
  if(!q){area.innerHTML='';return}
  if(badLink(q)){area.textContent=T('wrongLink');return}
  const parcel=/^[a-z0-9]{10,34}$/i.test(q)&&(!/^\d{9,12}$/.test(q))&&!db.some(x=>x.w===q)&&/\d{5}/.test(q)
  if(parcel){
   area.innerHTML='<a href="https://www.17track.net/en#nums='+encodeURIComponent(q)+'" target="_blank" rel="noreferrer noopener">'+esc(T('trackParcel'))+' · '+esc(q)+' ↗</a>'
   return
  }
  const test=textMatcher(q),matches=[]
  for(const x of db)if(test(x)){matches.push(x);if(matches.length===4)break}
  quoteSuggestions(matches)
  area.innerHTML=`<a class="fullQuery" href="${linkFor(q)}">${searchArt}${esc(T('Search'))} · ${esc(q)}</a>`+matches.map(x=>`<a href="${url(x)}"><img alt="" src="${esc(x.img)}" referrerpolicy="no-referrer"><span>${esc(x.title)}</span><b><span data-est="${x.id}" title="${esc(T('Reference price'))}">${fresh(x)?'':'≈'}</span>${unit(x)}</b></a>`).join('')
 }
 input.oninput=suggest
 if(original)suggest()
 el('searchNow').onsubmit=e=>{const q=input.value.trim(),track=area.querySelector('a[target]')
  if(!q||badLink(q)||track){e.preventDefault();track?.click()}}
 dialog.onkeydown=e=>{
  if(e.isComposing||e.target!==input)return
  const a=choices()
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault()
   current=current<0?(e.key==='ArrowDown'?0:a.length-1):(current+(e.key==='ArrowDown'?1:-1)+a.length)%a.length
   a.forEach((n,i)=>n.classList.toggle('moving',i===current))
   a[current].scrollIntoView({block:'nearest'})
  }else if(e.key==='Enter'&&current>=0){e.preventDefault();a[current]?.click()}
 }
 el('pasteQuery').onclick=async()=>{
  try{const v=(await navigator.clipboard.readText()).trim();if(!dialog.open||!input.isConnected)return;if(!v)throw Error();input.value=v;suggest()}
  catch{if(input.isConnected)el('matching').textContent=T('pasteHelp')}
  input.focus()
 }
 const read=file=>{if(!file)return;if(!file.type.startsWith('image/')){el('matching').textContent=T('Could not read this photo. Try a JPG or PNG.');return}match(file,true)}
 upload.onchange=()=>read(upload.files[0])
 for(const b of dialog.querySelectorAll('.pickImage'))b.onclick=()=>upload.click()
 dialog.onpaste=e=>{const f=e.clipboardData.files[0];if(f){e.preventDefault();read(f)}}
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
 drop.ondragleave=()=>drop.classList.remove('over')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');read(e.dataTransfer.files[0])}
}
document.addEventListener('click',e=>{
 if(!page||page==='spreadsheet'){
  const field=e.target.closest('.find input')
  if(field)launchFinder(field)
 }
})
document.addEventListener('keydown',e=>{
 if((!page||page==='spreadsheet')&&e.target.matches('.find input')&&['ArrowDown','Enter'].includes(e.key)&&!e.target.value.trim()&&!e.isComposing){e.preventDefault();launchFinder(e.target)}
})
document.addEventListener('click',e=>{
 const submit=e.target.closest('.find button')
 if((!page||page==='spreadsheet')&&submit&&!submit.form.q.value.trim()){
  e.preventDefault();launchFinder(submit.form.q)
 }
})

// Render a read-only copy, isolated from the live search form and its IDs.
if(typeof customElements!=='undefined')customElements.define('finder-example',class extends HTMLElement{
 connectedCallback(){
  const root=this.shadowRoot||this.attachShadow({mode:'open'})
  const sample=document.createElement('template')
  sample.innerHTML=form()
  const camera=sample.content.querySelector('a svg').outerHTML
  root.innerHTML=`<link rel="stylesheet" href="/finder.css?v=48"><style>
  :host{display:block;position:relative;overflow:hidden;pointer-events:none;--ink:#191b20;--muted:#63666e;--line:#e8e8ec;--warm:#fff3eb;--action:#bc3809}
  #palette{position:absolute;left:0;top:0;transform-origin:0 0;max-height:none;background:white;color:var(--ink);text-align:start}
  #palette button{color:var(--ink)}
  #findScroll{overflow:visible}
  #palette #photoDrop button:last-of-type{background:var(--brand,#ff4918)}
  </style>${finderLayout('',camera)}`
  const panel=root.querySelector('#palette')
  panel.inert=true
  const fit=()=>{
   const width=this.clientWidth
   if(!width)return
   const base=window.innerWidth<=620?370:692
   panel.style.width=base+'px'
   const scale=Math.min(width/base,(this.closest('.route-home')?88:Infinity)/panel.offsetHeight)
   panel.style.transform='translateX('+((width-base*scale)/2)+'px) scale('+scale+')'
   this.style.height=Math.ceil(panel.offsetHeight*scale)+'px'
  }
  this.observer=new ResizeObserver(fit)
  this.observer.observe(this)
  this.observer.observe(panel)
  fit()
 }
 disconnectedCallback(){this.observer?.disconnect()}
})
