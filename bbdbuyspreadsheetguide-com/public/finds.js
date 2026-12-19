const overlappingGroups=Object.fromEntries(Object.entries(JSON.parse(document.querySelector('#overlap').textContent)).map(([k,v])=>[k,new Set(v)]))
const pantsRank=new Map([...overlappingGroups['pants-shorts']].map((n,i)=>[n,i]))
let lengthFilter=''
function matchesDepartment(x){
 if(cat==='pants-shorts'&&lengthFilter)return overlappingGroups[lengthFilter].has(x.n)
 return !cat || (Object.hasOwn(overlappingGroups,cat)?overlappingGroups[cat].has(x.n):x.section===cat)
}
function initFinds(){
 if(cat==='pants-shorts'&&['Pants','Shorts'].includes(params.get('length')))lengthFilter=params.get('length')
 const row=$('#catRow'),toggle=$('#brandToggle'),panel=$('#brandPicker'),query=$('#brandQuery')
 const zh=lang==='zh-CN',everyone=translate('All brands')
 toggle.querySelector('span').textContent=everyone
 query.placeholder=translate('Search brands')
 const counts=new Map()
 for(const x of items)for(const b of x.brands)counts.set(b,(counts.get(b)||0)+1)
 const brands=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a))
 if(!brands.includes(brand))brand=''
 if(!all('[data-dept-filter]').some(b=>b.dataset.deptFilter===cat))cat=''
 const mark=(b,on)=>b.setAttribute('aria-pressed',String(on))
 const move=()=>{$('#prevCats').disabled=row.scrollLeft<=1;$('#nextCats').disabled=row.scrollLeft+row.clientWidth>=row.scrollWidth-2}
 row.onscroll=move
 if('ResizeObserver' in window)new ResizeObserver(move).observe(row)
 else window.addEventListener('resize',move)
 $('#prevCats').onclick=()=>row.scrollBy({left:-row.clientWidth*.75,behavior:'smooth'})
 $('#nextCats').onclick=()=>row.scrollBy({left:row.clientWidth*.75,behavior:'smooth'})
 const chips=(list,num=false)=>list.map(b=>'<button data-label="'+safe(b)+'" aria-pressed="'+(brand===b)+'">'+safe(b?brandLabel(b):translate('All'))+(num&&b?' <small>'+counts.get(b)+'</small>':'')+'</button>').join('')
 function brandList(){
  const term=query.value.toLowerCase().trim()
  const keys=brands.filter(b=>(brandSearch.get(b)||foldBrand(b)).includes(foldBrand(term))).sort((a,b)=>brandLabel(a).localeCompare(brandLabel(b),lang))
  $('#brandList').innerHTML=keys.length?chips(keys,true):t('No matching items.')
 }
 if(zh)$('[data-length=Pants]').textContent='长裤'
 function paint(){
  $('#pantsTypes').hidden=cat!=='pants-shorts'
  for(const b of all('[data-length]'))mark(b,b.dataset.length===lengthFilter)
  for(const b of all('[data-dept-filter]'))mark(b,b.dataset.deptFilter===cat)
  const selected=row.querySelector('[aria-pressed=true]')
  const diff=selected.getBoundingClientRect().left-row.getBoundingClientRect().left
  if(diff<0||diff+selected.offsetWidth>row.clientWidth)row.scrollLeft+=diff-row.clientWidth/2+selected.offsetWidth/2
  move()
  const top=brands.slice(0,8)
  if(brand&&!top.includes(brand))top.unshift(brand)
  $('#brandPicks').innerHTML=chips(['',...top])
  const active=$('#brandPicks [aria-pressed=true]')
  $('#brandPicks').scrollLeft=active.offsetLeft-$('#brandPicks').clientWidth/2
  if(!panel.hidden)brandList()
 }
 function apply(){
  pg=1
  for(const [key,value] of Object.entries({cat,brand,length:lengthFilter,q:$('[name=q]').value.trim()}))value?params.set(key,value):params.delete(key)
  paint();catalog()
 }
 function closePanel(){panel.hidden=true;toggle.setAttribute('aria-expanded','false')}
 toggle.onclick=()=>{
  if(!panel.hidden)return closePanel()
  query.value='';panel.hidden=false;toggle.setAttribute('aria-expanded','true');brandList();query.focus({preventScroll:true})
 }
 query.oninput=brandList
 panel.onkeydown=e=>{if(e.key==='Escape'){closePanel();toggle.focus()}}
 $('.catalogPanel').onclick=e=>{
  const dept=e.target.closest('[data-dept-filter]'),chip=e.target.closest('[data-label]')
  const lengthButton=e.target.closest('[data-length]')
  if(lengthButton){lengthFilter=lengthButton.dataset.length;closePanel();apply()}
  if(dept){lengthFilter='';cat=dept.dataset.deptFilter;closePanel();apply()}
  if(chip){brand=chip.dataset.label;closePanel();apply()}
 }
 $('.filters form').onsubmit=e=>{e.preventDefault();apply()}
 paint()
}

// Use stable listing IDs so a catalog refresh cannot move a different product into a slot.
const featuredOrder=new Map([
 '7850787020','7852377842','7501101265','7848368817','7855439856','7845199161',
 '7583195408','7848421845','7689279450','7846963535','7607226626','7686330583',
 '7847292986','7869292086','7869174143','7847832161','7851000871','7869184103',
 '7683476478','7680433461','7869014371','7700091725','7852809194','7872110536'
].map((id,index)=>[id,index]))
function featuredSort(a,b){
 if(cat==='pants-shorts')return pantsRank.get(a.n)-pantsRank.get(b.n)
 return (featuredOrder.get(a.id)??Infinity)-(featuredOrder.get(b.id)??Infinity)||b.date-a.date
}
