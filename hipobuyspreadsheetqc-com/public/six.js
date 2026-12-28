import {matcher} from './match.js'
export function start({$,all,db,esc,norm,extract,titles,fmt,draw,run,lang,t,page,variants,categoryName,route}){
 filterFAQ(t)
 const text=(a,b)=>lang==='zh'?b:t(a)
 if($('#listing')){
 const id=$('#listing').dataset.id,rail=$('.thumbs'),pics=all('.thumbs button'),main=$('.bigpic img')
 let initialized=false,pos=0,mode=false,album=[],urls=[],sellerPos=0,qcPos=0
 const seller=pics.map(el=>el.firstElementChild.getAttribute('src')),params=new URLSearchParams(location.search)
 const originalAlt=main.alt
 function select(i){
 pos=(i+urls.length)%urls.length
 if(mode)qcPos=pos;else sellerPos=pos
 if(initialized){
  const u=new URL(location.href)
  if(mode){u.searchParams.set('view','qc');u.searchParams.set('photo',pos+1)}
  else{u.searchParams.delete('view');u.searchParams.delete('photo')}
  history.replaceState(history.state,'',u)
 }
 main.src=urls[pos];main.alt=mode?$('#albumMode').textContent+' · '+originalAlt:originalAlt
 const first=Math.max(0,Math.min(pos-4,urls.length-10))
 rail.replaceChildren()
 urls.slice(first,first+10).forEach((u,j)=>{
 const btn=document.createElement('button'),img=new Image()
 img.referrerPolicy='no-referrer';img.src=u;img.alt='';btn.setAttribute('aria-label',t('Photo')+' '+(first+j+1));btn.setAttribute('aria-pressed',first+j===pos);btn.append(img);btn.onclick=()=>select(first+j);rail.append(btn)
 })
 const current=rail.querySelector('[aria-pressed=true]')
 rail.scrollLeft+=current.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-current.offsetWidth)/2
 $('#counter').textContent=(pos+1)+' / '+urls.length
 $('#backpic').disabled=$('#forwardpic').disabled=urls.length===1
 }
 function change(on,index){
 mode=on;urls=mode?album:seller
 $('#listingMode')?.setAttribute('aria-pressed',!on);$('#albumMode')?.setAttribute('aria-pressed',on)
 $('#albumInfo').hidden=!on
 select(index??(on?qcPos:sellerPos))
 }
 change(false)
 initialized=true
 if($('#albumMode')){
 const ready=Promise.resolve().then(()=>{
 const info=$('#albumMode').dataset,x={refs:info.albumtype==='ref',supp:info.albumtype==='supp'}
 album=JSON.parse(info.files)
 $('#albumInfo').textContent=x.refs?text('Saved reference. Order and variant unverified.','参考图，订单与款式未核实。'):x.supp?text('Shared or packaging photo only.','仅共用或包装照片。'):text('Historical QC. Check your own order before shipping.','历史质检图，发货前请核对自己的订单。')
 })
 $('#listingMode').onclick=()=>change(false)
 $('#albumMode').onclick=async()=>{await ready;change(true)}
 if(params.get('view')==='qc')ready.then(()=>change(true,Math.max(0,Math.min(album.length-1,(parseInt(params.get('photo'))||1)-1))))
 }
 $('#backpic').onclick=()=>select(pos-1);$('#forwardpic').onclick=()=>select(pos+1)
 let x0;main.ontouchstart=e=>x0=e.touches[0].clientX
 main.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)select(pos+(dx<0?1:-1))}
 $('#others').onclick=async()=>{
 const panel=$('#platforms'),box=panel.querySelector('.agents')
 panel.showModal()
 if(box.querySelector('a'))return
 box.textContent='…'
 try{
 const agents=(await import('/agent-links.js')).default
 box.replaceChildren(...agents.map(a=>{
 const link=document.createElement('a'),icon=new Image()
 link.href=a.template.replaceAll('{productId}',id);link.rel='sponsored'
 icon.src=a.logo;icon.alt='';link.append(icon,a.name);return link
 }))
 }catch{box.textContent=text('Close and reopen to retry.','请关闭后重新打开。')}
 }
 $('#copylink').onclick=async e=>{const b=e.currentTarget,url='https://hipobuy.com/product/weidian/'+id
 try{await navigator.clipboard.writeText(url);b.textContent=text('Copied!','已复制');setTimeout(()=>b.textContent=t('Copy product link'),1700)}catch{prompt(t('Copy product link'),url)}}
 fetch('/variants/'+id.slice(-2)+'.json').then(r=>r.json()).then(data=>{
 if(!data[id]?.length){$('#options').textContent=t('Check available options on HipoBuy.');return}
 for(const [key,values] of data[id]){
 const row=document.createElement('div'),label=document.createElement('b'),value=document.createElement('span')
 row.className='optionrow';label.textContent=lang==='en'?key:variants.group(key);label.append(value)
 for(const [raw,url] of values){
 const name=variants.text(raw)
 const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed','false')
 if(url){const im=new Image();im.alt=name;im.loading='lazy';im.referrerPolicy='no-referrer';im.onerror=()=>b.textContent=name;im.src=url;b.append(im)}else b.textContent=name
 b.onclick=()=>{row.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed',false);b.setAttribute('aria-pressed',true);value.textContent=' · '+name
 if(url&&b.querySelector('img')){const index=pics.findIndex(p=>p.firstElementChild.getAttribute('src')===url)
 if(index>=0)change(false,index);else{change(false);main.src=url;all(".thumbs button").forEach(p=>p.setAttribute('aria-pressed',false));$('#counter').textContent=name}}}
 row.append(b)
 }
 $('#options').append(label,row)
 }
 }).catch(()=>$('#options').textContent=text('Check available options on HipoBuy.','请在 HipoBuy 确认可选款式。'))
 }
 const dlg=$('#palette'),input=$('#quick input'),hits=$('#hits'),note=$('#feedback'),links=$('#quicklinks'),file=$('#picfile')
 if(innerWidth<500)input.placeholder=text('Items, brands, ID…','商品、品牌、编号…')
 let converting=false,selected=-1,token=0
 function reset(){selected=-1;hits.replaceChildren();note.textContent='';links.hidden=false;$('#pcontent').scrollTop=0;token++}
 function open(){if(dlg.open)return;reset();input.value=$('#search input')?.value||'';converting=false;dlg.showModal();input.focus();input.select();if(input.value)search()}
 $('#openSearch').onclick=open
 if($('#search')){
 $('#search input').onclick=open
 $('#search .cam').onclick=e=>{e.preventDefault();open();file.click()}
 $('#search .btn').onclick=e=>{if(!$('#search input').value.trim()){e.preventDefault();open()}}
 }
 const target=x=>'/product/'+x.id+'/'+(!page||page==='qc'?'?view=qc':'')
 async function search(){
 reset();const q=input.value.trim(),id=extract(q),n=token
 if(converting){links.hidden=true;note.textContent=text('Paste a Weidian link or item ID to get a HipoBuy link.','粘贴微店链接或编号，转换为 HipoBuy 链接。')
 if(id){const items=await db();if(token!==n)return;if(!items.some(x=>x.id===id)){note.textContent=t('No results');return}const a=document.createElement('a');a.href='https://hipobuy.com/product/weidian/'+id;a.textContent=a.href;a.rel='sponsored';hits.append(a)}return}
 if(!q)return
 links.hidden=true
 const rows=await db()
 if(token!==n)return
 const list=rows.filter(matcher(id||q,titles,categoryName))
 note.textContent=list.length+' '+(list.length===1&&lang==='en'?'product':t('products'))
 hits.innerHTML=list.slice(0,8).map(x=>'<a href="'+target(x)+'"><img alt="" referrerpolicy="no-referrer" src="'+esc(x.q[0]||x.refs?.[0]||x.img)+'"><span>'+esc(titles[x.id]||x.name)+'<small>'+x.id+' · '+(x.q.length?t('QC photos'):x.refs?t('Reference'):x.supp?t('Shared & packaging'):t('Product photos'))+'</small></span><b>'+fmt(x.price,x.cny)+'</b></a>').join('')+'<a href="/spreadsheet/?q='+encodeURIComponent(id||q)+'">'+t('Search all products')+' →</a>'
 }
 window.addEventListener('catalogprices',()=>{if(dlg.open&&!converting&&input.value)search()})
 input.oninput=search
 $('#quick').onsubmit=async e=>{e.preventDefault();const id=extract(input.value.trim())
 if(selected>=0){all('#hits a')[selected]?.click();return}
 if(converting){if(id)$('#hits a')?.click();return}
 if(!input.value.trim())return
 if(id){const x=(await db()).find(x=>x.id===id)
 if(x){if(!page){dlg.close();$('#search input').value=id;$('#search').requestSubmit()}else location.assign(route(target(x)));return}}
 location.assign(route('/spreadsheet/?q='+encodeURIComponent(input.value.trim())))
 }
 input.onkeydown=e=>{const a=all('#hits a');if(!a.length||!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();selected=selected<0&&e.key==='ArrowUp'?a.length-1:(selected+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((b,i)=>b.classList.toggle('highlight',i===selected));a[selected].scrollIntoView({block:'nearest'})}
 all('[data-term]').forEach(b=>b.onclick=()=>{input.value=b.dataset.term;input.focus();search()})
 $('#convert').onclick=()=>{converting=true;input.value='';input.focus();search()}
 $('#paste').onclick=async()=>{input.focus();try{const q=(await navigator.clipboard.readText()).trim();if(!extract(q))throw Error();input.value=q;search()}catch{note.textContent=text('Paste a product link or item ID into the search box.','请在搜索框中粘贴商品链接或编号。')}}
 function photo(f){if(!f?.type.startsWith('image/'))return;reset();input.value='';converting=false;links.hidden=true
 const out=document.createElement('div'),status=document.createElement('div');out.className='cards';hits.append(status,out);run(f,status,out)}
 $('#pick').onclick=$('#upload').onclick=()=>file.click()
 file.onchange=()=>{photo(file.files[0]);file.value=''}
 document.addEventListener('paste',e=>{const f=e.clipboardData.files[0];if(f?.type.startsWith('image/')&&(dlg.open||!$('dialog[open]'))){e.preventDefault();open();photo(f)}})
 document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')&&!e.target.closest('#drop'))e.preventDefault()})
 document.addEventListener('drop',e=>{if(e.target.closest('#drop')||!e.dataTransfer.files.length)return;e.preventDefault();if(dlg.open||!$('dialog[open]')){open();photo(e.dataTransfer.files[0])}})
}
function filterFAQ(t){
const filter=document.querySelector('#faqfilter')
if(filter)filter.oninput=()=>{
 const terms=filter.value.toLowerCase().trim().split(/\s+/)
 let matches=0
 for(const group of document.querySelectorAll('.faqgroup')){
  for(const row of group.querySelectorAll('details')){
   row.hidden=!terms.every(q=>row.textContent.toLowerCase().includes(q))
   if(!row.hidden)matches++
  }
  group.hidden=!group.querySelector('details:not([hidden])')
 }
 document.querySelector('.chapters').hidden=!!filter.value
 document.querySelector('#faqcount').textContent=!filter.value?'':matches?matches+' '+t('matching answers'):t('No matches. Try “warehouse” or “shipping”.')
}
}
const guideZoom=document.querySelector('.guided')&&document.querySelector('#zoom img')
if(guideZoom){
 guideZoom.onclick=()=>guideZoom.classList.toggle('fullsize')
 document.querySelector('#zoom').addEventListener('close',()=>guideZoom.classList.remove('fullsize'))
}
