const categoryArt=[
'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'M2 17v-6l2-2q3 3 6-2l2-2 2 4q2 3 6 4 2 1 2 4v2H2z M2 15q6-1 10 1h10 M10 10l3-2m0 5 3-2',
'M7 8Q6 2 12 2t5 6l4 2 1 10-4 1-2-8v9H8v-9l-2 8-4-1 1-10z M8 7l4 3 4-3 M10 17h4 M11 10v3m2-3v4',
'M8 3Q12 8 16 3l6 4-3 5-3-2v11H8V10l-3 2-3-5z',
'M9 3h6l1 3 4 2 2 12-4 1-2-10v10H8V11L6 21l-4-1L4 8l4-2z M12 7v14M8 6l4 2 4-2M9 16l1-1m4 0 1 1',
'M6 3h12l2 18h-6l-2-12-2 12H4z M6 6h12m-9 0-3 4m9-4 3 4',
'M4 8h16l1 12H3z M8 9V6a4 4 0 0 1 8 0v3 M9 13h6',
'M3 14C3 2 19 2 19 14l3 3c-2 2-6 2-11 0l-8-1z M3 14h16M12 5q-4 2-4 9 M11 4h2',
'M3 14v-3a9 9 0 0 1 18 0v3 M3 13h4v8H5a2 2 0 0 1-2-2z M21 13h-4v8h2a2 2 0 0 0 2-2z',
'M9 3q3 5 6 0l3 1q-1 5 2 7l-1 10H5L4 11q3-2 2-7z M10 11h4l-2 6',
'M5 3q3 3 6 0l4 3-2 3-2-1v6H5V8L3 9 1 6z M14 12h7l2 9h-4l-1.5-4-1.5 4h-4z',
'M3 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M17 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
]
function buildCategories(){
 const rail=$('quickLinks')
 rail.innerHTML=labels.map((label,i)=>'<button type="button" value="'+i+'">'+svg(categoryArt[i])+'<span>'+esc(i?label:t('All'))+'</span></button>').join('')
 rail.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  cat=+b.value;limit=initialLimit
  if(!cat){mode='';q='';history.replaceState(null,'',location.pathname)}
  paint()
  b.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 $('lens').textContent=t('Search')
 $('sort').title=t('Sort products')
}
