// The native form remains usable without the expanded picker.
function launchFinder(field){
 if(dialog.open||!db?.length)return
 const hot=['Jordan 4','Moncler','Stone Island','Chrome Hearts','Corteiz','Ralph Lauren','Nike Tech','Trapstar']
 const linkFor=q=>'/spreadsheet/?q='+encodeURIComponent(q)
 const camera=field.form.querySelector('a svg').outerHTML
 const svg=d=>`<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
 const list=[0,4,1,2,3,8,7,5]
 const routes=[['/spreadsheet/',T('allProducts'),glyph(10)],['/qc/','QC · '+T('Photos'),camera],['https://www.usfans.com/estimation',T('calcShip'),svg('M4 3h16v18H4zM8 7h8M8 12h2m4 0h2M8 16h2m4 0h2')]]
 dialog.classList.add('finding')
 const original=field.value
 show(T('Search'),`<div id="palette">
 <form id="searchNow" action="/spreadsheet/"><button aria-label="${esc(T('Search'))}">${searchArt}</button><input id="findText" name="q" type="search" required autocomplete="off" enterkeyhint="search" aria-label="${esc(T('Search'))}" placeholder="${esc(T('findHint'))}" value="${esc(original)}"><button type="button" class="pickImage" aria-label="${esc(T('Image search'))}">${camera}</button><button type="button" id="exitFind" aria-label="${esc(T('Close'))}">Esc</button></form>
 <div id="findScroll">
 <div id="quickResults"></div>
 <div id="photoDrop"><button class="pickImage" aria-label="${esc(T('Image search'))}">${camera}</button><div><strong>${esc(T('Image search'))}</strong><small>${esc(T('dropTip'))}</small></div><button class="pickImage">${esc(T('pickFile'))}</button><input type="file" accept="image/*" id="pic" hidden></div>
 <div id="matching" role="status"></div>
 <div class="pasteLine"><button id="pasteQuery">${svg('M9 14l6-6M7 10l-3 3a5 5 0 007 7l3-3M10 7l3-3a5 5 0 017 7l-3 3')}${esc(T('pasteProduct'))}</button><a href="https://www.17track.net/en" target="_blank" rel="noopener noreferrer">${esc(T('trackParcel'))} ↗</a></div>
 <h3>${esc(T('popFind'))}</h3><div class="hotTerms">${hot.map(q=>`<a href="${linkFor(q)}">${esc(localTitle(q))}</a>`).join('')}</div>
 <h3>${esc(T('findCats'))}</h3><div class="catTerms">${list.map(i=>`<a href="/spreadsheet/?c=${i}">${glyph(i)}${esc(T(keys[i]))}</a>`).join('')}</div>
 <h3>${esc(T('jumpFind'))}</h3><div class="jumpTerms">${routes.map(([href,label,art])=>`<a href="${href}" ${href.startsWith('https')?'target="_blank" rel="noopener"':''}>${art}${esc(label)}</a>`).join('')}</div>
 </div><div class="keyHelp"><span>↑ ↓　${esc(T('navKey'))}</span><span>↵　${esc(T('openKey'))}</span><span>Esc　${esc(T('Close'))}</span><span>Ctrl V　${esc(T('pasteKey'))}</span></div></div>`)
 const input=el('findText'),area=el('quickResults'),drop=el('photoDrop'),upload=el('pic')
 const resize=()=>el('palette')?.style.setProperty('--available',Math.floor((window.visualViewport?.height||innerHeight)*0.94)+'px')
 resize();window.visualViewport?.addEventListener('resize',resize)
 const close=()=>dialog.close()
 el('exitFind').onclick=close
 dialog.onclick=e=>{if(e.target===dialog)close()}
 dialog.onclose=()=>{window.visualViewport?.removeEventListener('resize',resize);dialog.classList.remove('finding');dialog.onclick=null;dialog.onclose=null;el('body').innerHTML='';dialog.onkeydown=null;dialog.onpaste=null;field.focus({preventScroll:true})}
 input.focus();input.select()
 let current=-1
 const choices=()=>[...el('findScroll').querySelectorAll('a')]
 function suggest(){
  current=-1
  for(const a of choices())a.classList.remove('moving')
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
  area.innerHTML=`<a class="fullQuery" href="${linkFor(q)}">${searchArt}${esc(T('Search'))} · ${esc(q)}</a>`+matches.map(x=>`<a href="${url(x)}"><img alt="" src="${esc(x.img)}" referrerpolicy="no-referrer"><span>${esc(x.title)}</span><b>${unit(x)}</b></a>`).join('')
 }
 input.oninput=suggest
 if(original)suggest()
 el('searchNow').onsubmit=e=>{if(!input.value.trim()||badLink(input.value)||area.querySelector('a[target]'))e.preventDefault()}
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
  try{const v=(await navigator.clipboard.readText()).trim();if(!v)throw Error();input.value=v;suggest()}
  catch{el('matching').textContent=T('pasteHelp')}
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
 if((!page||page==='spreadsheet')&&e.target.matches('.find input')&&e.key==='ArrowDown'){e.preventDefault();launchFinder(e.target)}
})
document.addEventListener('click',e=>{
 const submit=e.target.closest('.find button')
 if((!page||page==='spreadsheet')&&submit&&!submit.form.q.value.trim()){
  e.preventDefault();launchFinder(submit.form.q)
 }
})
