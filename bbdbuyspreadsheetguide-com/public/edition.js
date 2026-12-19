const copySet=['Shop the look','Compare','Total','Showing similar styles. See product photos for item details.']
const wordsByLang={'zh-CN':['查看整套穿搭','对比','合计','穿搭图仅供参考，请以商品详情照片为准。'],es:['Ver conjunto','Comparar','Total'],de:['Zum Outfit','Vergleichen','Summe'],fr:['Voir la tenue','Comparer','Total'],it:['Scopri il look','Confronta','Totale'],pt:['Ver look','Comparar','Total'],ja:['コーデを見る','比較','合計'],ko:['스타일 보기','비교','합계'],nl:['Bekijk de look','Vergelijk','Totaal'],pl:['Zobacz zestaw','Porównaj','Razem'],tr:['Kombini gör','Karşılaştır','Toplam'],id:['Lihat gaya','Bandingkan','Total'],ms:['Lihat gaya','Bandingkan','Jumlah'],th:['ดูชุด','เปรียบเทียบ','รวม'],hi:['लुक देखें','तुलना','कुल'],sv:['Se stilen','Jämför','Totalt'],da:['Se sættet','Sammenlign','I alt'],no:['Se antrekk','Sammenlign','Totalt'],cs:['Zobrazit outfit','Porovnat','Celkem'],hu:['Teljes szett','Összevetés','Összesen'],ro:['Vezi ținuta','Compară','Total']}
const label=i=>wordsByLang[lang]?.[i]||(i===3&&lang!=='en'?translate('Check available options on BBDBuy.'):copySet[i]),compareSet=new Set(JSON.parse(localStorage.getItem('guide-shortlist')||'[]').filter(n=>Number.isInteger(n)&&n>=0&&n<8086)),dialog=$('#drawer')
let pickCat='',tabIndex=0,qcOnly=false,amount=12
const highlights=cards?.dataset.highlights?.split(',').map(Number)??[]
function syncPicks(){
 all('[data-pick]').forEach(b=>{b.classList.toggle('added',compareSet.has(+b.dataset.pick));b.title=label(1);b.setAttribute('aria-pressed',String(compareSet.has(+b.dataset.pick)))})
 $('#compare').hidden=!compareSet.size||!items.length
 $('#compare').innerHTML=icon('columns-2')+' '+label(1)+' ('+compareSet.size+')'
}
function summary(look){
 const list=(look?all("[data-piece]").map(el=>+el.dataset.piece):[...compareSet]).map(i=>items[i])
 if(!list.length)return dialog.close()
 $('#drawerTitle').textContent=label(look?0:1)
 $('#entries').innerHTML=(look?'<p>'+label(3)+'</p>':'')+list.map(x=>'<div class="entry"><a href="/product/?id='+x.id+'"><img src="'+safe(x.image)+'"><div>'+safe(look?document.querySelector('[data-piece="'+x.n+'"] .caption span').textContent:localizedName(x.name,x.category,x))+'<small>'+x.id+' · '+x.qc.length+' '+t('QC photos')+'</small></div><b>'+money(x)+'</b></a>'+(look?'<a aria-label="'+t('Product details')+'" href="/product/?id='+x.id+'">'+icon('arrow-up-right')+'</a>':'<button data-remove="'+x.n+'" aria-label="'+t('Remove')+'">'+icon('x')+'</button>')+'</div>').join('')
 const sum=list.reduce((a,x)=>a+displayedAmount(x),0)
 $('#total').innerHTML='<b>'+label(2)+' · '+priceFormat.format(sum)+'</b><p>'+t('Catalog prices exclude shipping and service charges. Check the final price of your chosen variant on BBDBuy.')+'</p>'
 if(!dialog.open)dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
$('#compare').onclick=()=>summary(false)
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-pick],[data-remove]');if(!b)return
 let n=+(b.dataset.pick??b.dataset.remove)
 if(compareSet.has(n))compareSet.delete(n);else compareSet.add(n)
 localStorage.setItem('guide-shortlist',JSON.stringify([...compareSet]));syncPicks();if(dialog.open)summary(false)
})
if(cards)new MutationObserver(syncPicks).observe(cards,{childList:true})
window.homeCatalog=function(){
 let tier=+$('#range').value
 let pool=items.filter(x=>(!pickCat||x.category===pickCat)&&(!qcOnly||x.qc.length)&&[true,+x.usd<30,+x.usd>=30&&+x.usd<=60,+x.usd>60][tier])
 if(!tabIndex){let rank=new Map(highlights.map((n,i)=>[n,i]));pool.sort((a,b)=>(rank.get(a.n)??100)-(rank.get(b.n)??100)||b.views-a.views)}
 else pool.sort((a,b)=>tabIndex===1?b.date-a.date:b.views-a.views)
 render(pool.slice(0,amount))
 $('#pager').innerHTML=pool.length>amount?'<button>'+t('View more')+' '+icon('plus')+'</button>':''
 if($('#pager button'))$('#pager button').onclick=()=>{amount+=12;homeCatalog()}
 syncPicks()
}
if(page==='home'){

 const update=()=>{amount=12;homeCatalog()}
 all('[data-tab]').forEach(b=>b.onclick=()=>{tabIndex=+b.dataset.tab;all('[data-tab]').forEach(a=>a.classList.toggle('selected',b===a));update()})
 $('#only').onclick=()=>{qcOnly=!qcOnly;$('#only').classList.toggle('selected',qcOnly);update()}
 $('#range').onchange=update
 for(let id of ['rows','tiles'])$('#'+id).onclick=()=>{cards.classList.toggle('table',id==='rows');all('#rows,#tiles').forEach(b=>b.classList.toggle('selected',b.id===id))}
}
if(page==='home'){
 if(lang==='de'){for(let [i,b] of all('[data-tab]').entries())b.textContent=['Auswahl','Neu','Beliebt'][i];$('#only').innerHTML=icon('scan-line')+' Mit QC'}
 const paintModels=()=>{if(items.length)all('[data-model]').forEach(el=>{const x=items[el.dataset.model];el.querySelector('strong').textContent=localizedName(x.name,x.category,x)})}
 new MutationObserver(paintModels).observe(cards,{childList:true});paintModels()
}
if($('#openLook')){
 const trigger=$('#openLook')
 trigger.querySelector('strong').textContent=label(0)
 trigger.onclick=async()=>{
   if(!items.length) {
     try{items=await (await fetch('/catalog.json')).json()}catch{location.href=$('[data-piece]').href;return}
   }
   summary(true)
 }
}
// Use the same translated text and guide links at both breakpoints.
if(page==='home'){
 for(const list of all('.pathList')){
  list.querySelectorAll('li>div').forEach((row,i)=>{
   const panel=row.firstElementChild,button=document.createElement('button')
   panel.id=list.id+'-description-'+i
   button.type='button'
   button.className='pathToggle'
   button.textContent=panel.querySelector('.stepTitle').textContent
   button.setAttribute('aria-controls',panel.id)
   button.setAttribute('aria-expanded',String(i===0&&innerHeight>=690))
   button.onclick=()=>button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'))
   row.prepend(button)
  })
 }
}
for(const trigger of all('.perks button')){
 const benefit=document.getElementById(trigger.getAttribute('aria-controls'))
 trigger.onclick=()=>benefit.showModal()
 benefit.querySelector('button').onclick=()=>benefit.close()
 benefit.addEventListener('click',event=>{
  const r=benefit.getBoundingClientRect()
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)benefit.close()
 })
}
