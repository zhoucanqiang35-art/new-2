import {matcher} from './match.js'
export async function start({$,all,db,draw,meta,esc,extract,norm,t,titles,zoom,lang,categoryName,route}){
 const wall=$('.wall'),search=$('#search input'),viewer=$('#viewer'),topics=$('.topics'),next=$('#nextset'),line=$('.matchline'),strip=$('.strip')
 const msg=(en,cn)=>lang==='zh'?cn:t(en)
 search.placeholder=innerWidth<680?msg('Link, ID or name','链接、编号或名称'):t(search.placeholder)
 let source='',filter='',compare=false,vis=12,query='',album,position=0,split=false,rows
 const ready=db().then(items=>{rows=items;return items})
 const map=new Map(meta.gallery.map((k,i)=>[k,i]))
 const topicScroll=()=>{$('#scrollcats').hidden=topics.scrollWidth<=topics.clientWidth;$('#scrollcats').classList.toggle('back',topics.scrollLeft+topics.clientWidth>=topics.scrollWidth-3)}
 $('#scrollcats').onclick=()=>topics.scrollTo({left:$('#scrollcats').classList.contains('back')?0:topics.scrollLeft+topics.clientWidth*.7,behavior:'smooth'})
 topics.onscroll=topicScroll;window.addEventListener('resize',topicScroll);topicScroll()
 const photos=x=>x.refs||x.supp||x.q
 const tag=x=>t(x.refs?'Reference':x.supp?(x.suppKind==='box'?'Packaging only':x.suppKind==='weigh'?'Weighing photo':'Shared photo'):x.archive?'Archived QC':'Warehouse QC')
 const title=x=>titles[x.id]||x.name
 function markup(x){
 const href='/product/'+x.id+'/'
 return `<article><a class="cover" href="${href}?view=qc">${compare?'<figure><img referrerpolicy="no-referrer" loading="lazy" alt="Seller" src="'+esc(x.img)+'"><small>'+t('Seller')+'</small></figure>':''}<figure><img src="${photos(x)[0]}" loading="lazy" alt="${tag(x)} · ${esc(title(x))}">${compare?'<small>'+tag(x)+'</small>':''}</figure><span class="count" data-open="${x.id}" title="Quick view"><i data-i="images"></i>${photos(x).length}</span></a><button class="fav" data-save="${x.id}" aria-label="Save item"><i data-i="heart"></i></button><a class="titlelink" href="${href}"><b data-title="${x.id}">${esc(x.name)}</b><div><strong data-price="${x.id}" data-usd="${x.price}" data-cny="${x.cny}"></strong><span>${tag(x)}</span></div></a></article>`
 }
 async function show(append=false){
 await ready
 const accepts=matcher(query,titles,categoryName)
 const matches=rows.filter(x=>(source==='shared'?x.supp?.length:source==='reference'?x.refs?.length:source==='qc'?x.q.length:x.q.length||x.refs?.length)&&(!filter||x.cat===filter)&&accepts(x))
 const sorter={count:(a,b)=>photos(b).length-photos(a).length,asc:(a,b)=>a.price-b.price,desc:(a,b)=>b.price-a.price,new:(a,b)=>a.ix-b.ix,curated:(a,b)=>(map.get(a.id)??map.size)-(map.get(b.id)??map.size)}
 matches.sort(sorter[$('#order').value])
 wall.classList.toggle('split',compare)
 if(!append)wall.replaceChildren()
 wall.insertAdjacentHTML('beforeend',matches.slice(append?vis-12:0,vis).map(markup).join(''))
 if(!matches.length)wall.innerHTML='<div class="empty"><p>'+msg('No QC album found. Check the item ID or try the full spreadsheet.','没有找到对应质检图，请核对编号或在全部商品中查询。')+'</p><a class="btn" href="/spreadsheet/?q='+encodeURIComponent(query)+'">'+t('Search all products')+'</a></div>'
 draw(wall);line.hidden=!filter&&!query&&!source
 const params=new URLSearchParams()
 if(source)params.set('kind',source)
 if(filter)params.set('cat',filter)
 if(query)params.set('q',query)
 $('#seeall').href='/qc/'+(params.size?'?'+params:'')
 all('[data-source]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.source===source))
 line.firstElementChild.textContent=(query?query+' · ':'')+matches.length.toLocaleString(lang)+' '+(lang==='en'&&matches.length===1?'product':t('products'))
 next.hidden=matches.length<=vis
 all('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===filter))
 }
 all('[data-source]').forEach(b=>b.onclick=()=>{source=b.dataset.source;vis=12;show()})
 all('[data-topic]').forEach(b=>b.onclick=()=>{filter=b.dataset.topic;vis=12;show();b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'})})
 window.addEventListener('catalogprices',()=>{if(['asc','desc'].includes($('#order').value))show()})
 $('#order').onchange=()=>{vis=12;show()}
 $('#reset').onclick=()=>{source=filter=query=search.value='';vis=12;topics.scrollLeft=0;show()}
 next.onclick=()=>{vis+=12;show(true)}
 $('.tools .flip').onclick=e=>{compare=!compare;e.currentTarget.setAttribute('aria-pressed',compare);show()}
 $('#search').onsubmit=async e=>{
 e.preventDefault();await ready
 const q=search.value.trim(),id=extract(q),x=id&&rows.find(x=>x.id===id)
 if(x){if(photos(x).length)open(x);else location.assign(route('/product/'+id+'/#inspection'));return}
 source=filter='';query=id||q;vis=12;await show();$('#gallery').scrollIntoView({behavior:'smooth'})
 }
 document.addEventListener('click',async e=>{const el=e.target.closest('[data-open]');if(!el||e.ctrlKey||e.metaKey)return;e.preventDefault();await ready;open(rows.find(x=>x.id===el.dataset.open))})
 function open(x){
 album=x;position=0;split=compare;$('.viewerhead b').textContent=title(x)
 $('#viewitem').href='/product/'+x.id+'/';$('#sellerZoom img').src=x.img;$('#actualZoom small').textContent=tag(x)
 $('#actualZoom img').alt=tag(x)
 $('.note').textContent=msg('Weidian','微店')+' '+x.id+' · '+(x.refs?msg('Saved reference for this item ID. Warehouse, order and variant unverified.','同一商品编号的历史参考图，仓库、订单和款式未核实。'):x.supp?msg('Shared or packaging photo only. This does not verify the item.','共用或包装照片，不能核实商品。'):msg('Historical photos may show other colors or sizes.','历史图片可能包含不同颜色或尺码。'))
 if(!viewer.open)viewer.showModal()
 update()
 }
 function update(){
 const total=photos(album).length;$('#viewitem').href='/product/'+album.id+'/?view=qc&photo='+(position+1)
 $('.viewstage').classList.toggle('dual',split);$('.viewfoot .flip').setAttribute('aria-pressed',split)
 $('#actualZoom img').src=photos(album)[position]
 $('.pager span').textContent=(position+1)+' / '+total
 $('#prevshot').disabled=$('#nextshot').disabled=total===1
 const start=Math.max(0,Math.min(position-3,total-7))
 strip.innerHTML=total===1?'':photos(album).slice(start,start+7).map((url,i)=>'<button aria-label="'+esc(t('Photo'))+' '+(i+start+1)+'" data-pos="'+(start+i)+'" aria-pressed="'+(start+i===position)+'"><img src="'+url+'" alt=""></button>').join('')
 }
 const step=delta=>{position=(position+photos(album).length+delta)%photos(album).length;update()}
 $('#prevshot').onclick=()=>step(-1);$('#nextshot').onclick=()=>step(1)
 strip.onclick=e=>{let b=e.target.closest('[data-pos]');if(b){position=Number(b.dataset.pos);update()}}
 viewer.onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}
 $('.viewfoot .flip').onclick=()=>{split=!split;update()}
 $('#actualZoom').onclick=()=>zoom(photos(album)[position]);$('#sellerZoom').onclick=()=>zoom(album.img)
 let startX=0;$('.viewstage').ontouchstart=e=>startX=e.touches[0].clientX
 $('.viewstage').ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>60)step(dx>0?-1:1)}
}
