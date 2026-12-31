export function setupFinder({t,esc,icon,icons,rows,match,qcId,rawTitle,photo,money,find,route,brandName}){
 const box=document.createElement('dialog')
 box.id='finder'
 const fit=()=>{if(!box.open||!window.visualViewport)return;box.style.setProperty("--keyboard-height",window.visualViewport.height+"px");box.style.setProperty("--keyboard-offset",window.visualViewport.offsetTop+"px")}
 window.visualViewport?.addEventListener("resize",fit)
 window.visualViewport?.addEventListener("scroll",fit)
 document.body.append(box)
 const get=s=>box.querySelector(s)
 let source
 function open(el){
  if(!rows().length||box.open)return
  source=el
  const txt=k=>esc(t(k))
  const link=(path,text,glyph)=>'<a href="#'+path+'">'+(glyph?icon(glyph):'')+txt(text)+'</a>'
  const tags=['Jordan 4','Moncler','Stone Island','Chrome Hearts','Corteiz','Ralph Lauren','Nike Tech','Trapstar']
  const cats=[['shoes','Shoes'],['t-shirts','T-Shirts'],['hoodies-sweaters','Hoodies'],['jackets','Jackets'],['pants-shorts','Bottoms'],['ShortSets','Sets'],['accessories','Bags'],['watches','Watches']]
  box.setAttribute('aria-label',t('Search'))
  box.innerHTML=`<div class="findHead"><button data-go aria-label="${txt('Search')}">${icon('search')}</button><input autofocus type="search" autocomplete="off" maxlength="350" aria-label="${txt('Search')}" placeholder="${txt('Search items, brands, categories…')}"><button data-camera aria-label="${txt('Search by image')}">${icon('camera')}</button><button data-exit aria-label="${txt('Close')}">Esc</button></div>
  <div class="findBody"><div id="findMatches" aria-live="polite"></div>
  <div id="findDefault"><input type="file" hidden accept="image/*">
  <button class="findDrop" data-camera>${icon('camera')}<span>${txt('Search by image')}<small>${txt('Paste an image (Ctrl+V) or drag it here')}</small></span><strong>${txt('Choose an image')}</strong></button>
  <button class="findPaste">${icon('bookmark')}<span>${txt('Got a link or a tracking number? Click to paste it')}</span></button>
  <h3>${txt('Popular')}</h3><div class="findTags">${tags.map(v=>'<a href="#search/'+encodeURIComponent(v)+'">'+esc(brandName(v))+'</a>').join('')}</div>
  <h3>${txt('Categories')}</h3><div class="findCats">${cats.map(([id,label])=>'<a href="#cat/'+id+'">'+(id==='watches'?icon('clock'):'<img alt="" src="/collection/'+id+'.webp">')+txt(label)+'</a>').join('')}</div>
  <h3>${txt('Shortcuts')}</h3><div class="findQuick">${link('all','Spreadsheet','layout-grid')}${link('compare','Compare','arrow-left-right')}${link('saved','My List','heart')}</div></div></div>`
  const input=get('input'),display=get('#findMatches'),upload=get('[type=file]'),defaults=get('#findDefault')
  let cursor=-1
  function choices(){return [...box.querySelectorAll('a')].filter(a=>!a.closest('[hidden]'))}
  function suggest(){
   const q=input.value.trim(),id=qcId(q),key=id||q.toLowerCase()
   cursor=-1;get('.findBody').scrollTop=0;defaults.hidden=!!q;display.innerHTML=''
   if(!q){icons();return}
   const hits=rows().filter(p=>match(p,key))
   if(!id)hits.sort((a,b)=>Number(b.name.toLowerCase().includes(key))-Number(a.name.toLowerCase().includes(key)))
   const direct=hits.length===1&&(id||/^#\d{1,5}$/.test(q))
   const track=!hits.length&&!q.includes('://')&&/^(?=.*\d)[a-zA-Z0-9-]{8,38}$/.test(q)
   if(!hits.length&&!track)defaults.hidden=false
   const url='search/'+encodeURIComponent(q)
   display.innerHTML=(track?'<a target="_blank" rel="noopener noreferrer" href="https://t.17track.net/en#nums='+encodeURIComponent(q)+'">'+icon('layers')+txt('Track the parcel')+' · 17TRACK ↗</a>':'')+
    (direct?'':'<a href="#'+url+'">'+icon('search')+'<span>'+txt('Search')+' · '+esc(q)+'</span><b>'+hits.length+'</b></a>')+
    hits.slice(0,6).map(p=>'<a href="#product/'+p.id+'"><img crossorigin="anonymous" alt="" src="'+esc(photo(p))+'"><span>'+esc(rawTitle(p))+'</span><b>'+money(p)+'</b></a>').join('')+
    (!hits.length&&!track?'<small>'+txt('No matching products')+'</small>':'')
   icons()
  }
  function submit(){
   if(!input.value.trim()){if(source.id==='mkSearch'){source.value='';source.dispatchEvent(new Event('input',{bubbles:true}));box.close()}else input.focus();return}
   const selected=choices()[cursor]
   if(selected)return selected.click()
   if(display.querySelector('[target]')){display.querySelector('[target]').focus();return}

   const target=display.querySelector('a:not([target])')
   target?.click()
  }
  function image(file){
   if(!file)return
   upload.value=''
   if(!file.type.startsWith('image/')||file.size>20*1024*1024){display.textContent=t('Choose an image')+' ≤ 20 MB';return}
   box.close()
   if(location.hash!=='#image')location.hash='image'
   find(file)
  }
  input.value=el.value;input.oninput=suggest;suggest()
  box.onclick=async e=>{
   const a=e.target.closest('a')
   if(a){box.close();if(a.hash===location.hash&&!a.target)route();return}
   if(e.target===box||e.target.closest('[data-exit]'))box.close()
   else if(e.target.closest('[data-go]'))submit()
   else if(e.target.closest('[data-camera]'))upload.click()
   else if(e.target.closest('.findPaste')){
    try{const v=(await navigator.clipboard.readText()).trim();if(!box.open||!input.isConnected)return;if(!v)throw Error();input.value=v.slice(0,350);suggest()}
    catch{display.textContent=t('Paste the link or number into the field above.')}
    input.focus()
   }
  }
  upload.onchange=()=>image(upload.files[0])
  box.onpaste=e=>{if(e.clipboardData.files[0]){e.stopPropagation();e.preventDefault();image(e.clipboardData.files[0])}}
  box.ondragover=e=>{e.preventDefault();box.classList.add('dragging')}
  box.ondragleave=()=>box.classList.remove('dragging')
  box.ondrop=e=>{e.preventDefault();e.stopPropagation();box.classList.remove('dragging');image(e.dataTransfer.files[0])}
  input.onkeydown=e=>{
   if(e.key==='Escape'&&!e.isComposing){e.preventDefault();box.close();return}
   if(e.isComposing)return
   if(e.key==='Enter'){e.preventDefault();submit()}
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault()
   const items=choices(),dir=e.key==='ArrowDown'?1:-1
   if(!items.length)return
   cursor=cursor<0?(dir===1?0:items.length-1):(cursor+dir+items.length)%items.length
   items.forEach((a,i)=>a.classList.toggle('active',cursor===i))
   items[cursor]?.scrollIntoView({block:'nearest'})
  }
  icons();box.showModal();fit();box.classList.remove('dragging');get('.findBody').scrollTop=0;input.select()
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('#search input,#mkSearch')
  if(el)open(el)
 })
 document.addEventListener('keydown',e=>{
  if(e.target.matches('#search input,#mkSearch')&&e.key==='ArrowDown'){e.preventDefault();open(e.target)}
 })
 window.addEventListener('hashchange',()=>box.close())
}
