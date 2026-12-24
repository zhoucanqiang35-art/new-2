function showRail(home){
 const rail=document.getElementById('featuredRail')
 rail.hidden=!home
 if(!home)return
 const track=document.getElementById('railTrack')
 document.getElementById('railTitle').textContent=bonus(1)
 if(!track.dataset.day){
  const day=Math.floor(Date.now()/86400000)
  track.dataset.day=String(day)
  const pool=data.filter(x=>x.pic)
  const selected=new Set()
  for(const [i,card] of [...track.children].entries()){
   const bucket=pool.filter(x=>!selected.has(x.id)&&(i%2===0?x.category==='shoes':['hoodies-sweaters','jackets','t-shirts'].includes(x.category)))
   const row=bucket[(day*17+i*7)%bucket.length]
   if(!row)continue
   selected.add(row.id);card.href=productPath(row.id)
   card.querySelector('img').src=photo(row.pic)
  }
 }
 for(const card of track.children){
  const x=byID(itemFromLink(card))
  card.querySelector('span').innerHTML=label(x)
  card.title=card.querySelector('span').textContent
  card.querySelector('strong').textContent=money(x)
 }
 if(!rail.setLabels)startRail(rail,track)
 rail.setLabels()
}
function startRail(rail,track){
 const [prev,toggle,next]=rail.querySelectorAll('button')
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 let visible=false,hover=false,touch=false,hold=0,last=0,delta=0,step=0
 rail.setLabels=()=>{
  prev.ariaLabel=translate('Previous')
  next.ariaLabel=translate('Next')
  toggle.ariaLabel=translate(paused?'Play':'Pause')
  toggle.textContent=paused?'▶':'Ⅱ'
 }
 toggle.onclick=()=>{paused=!paused;rail.setLabels()}
 const measure=()=>{step=track.children[1].getBoundingClientRect().left-track.firstElementChild.getBoundingClientRect().left}
 new ResizeObserver(measure).observe(track)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)measure()}).observe(track)
 function move(dir){
  hold=performance.now()+1200
  if(dir<0&&track.scrollLeft<step){
   const x=track.scrollLeft
   track.prepend(track.lastElementChild)
   track.scrollLeft=x+step
  }
  track.scrollBy({left:dir*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 track.onpointermove=e=>{hover=e.pointerType==='mouse'}
 track.onpointerleave=()=>{hover=false}
 track.ontouchstart=()=>{touch=true}
 track.ontouchend=track.ontouchcancel=()=>{touch=false;hold=performance.now()+1500}
 track.onwheel=()=>{hold=performance.now()+1200}
 function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.min(50,now-last)
  last=now
  if(!visible||rail.hidden||!step||touch||now<hold||document.hidden||dialog.open||track.querySelector(':focus-visible'))return
  // Keep the native scroll area away from either end without copying cards.
  let x=track.scrollLeft
  if(x>=step*2){
   track.append(track.firstElementChild)
   track.scrollLeft=x-step
   refreshPrices()
  }else if(x<step/2){
   track.prepend(track.lastElementChild)
   track.scrollLeft=x+step
  }
  if(paused||hover)return
  delta+=dt*.035
  if(delta>=1){track.scrollLeft+=Math.floor(delta);delta%=1}
 }
 requestAnimationFrame(frame)
}
