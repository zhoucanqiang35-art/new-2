for(const region of document.querySelectorAll('[data-roll=guide]')){
 const slides=[...region.querySelectorAll('.step-pane')]
 const dots=[...region.querySelectorAll('.step-rail button')]
 const play=region.querySelector('[data-play]')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=reduced.matches,visible=false,hover=false,touch=false,position=0,timer
 const show=i=>{
  position=(i+slides.length)%slides.length
  slides.forEach((el,n)=>{
   el.style.setProperty('--offset',n-position)
   el.inert=n!==position
   dots[n].setAttribute('aria-pressed',String(n===position))
  })
 }
 function move(delta){show(position+delta)}
 function schedule(){
  clearTimeout(timer)
  if(!visible||paused||document.hidden||hover||touch||region.querySelector(':focus-visible'))return
  timer=setTimeout(()=>{move(1);schedule()},6500)
 }
 function state(){
  play.setAttribute('aria-label',paused?'Play':'Pause')
  play.classList.toggle('paused',paused)
  schedule()
 }
 play.onclick=()=>{paused=!paused;state()}
 region.querySelector('[data-prev]').onclick=()=>{move(-1);schedule()}
 region.querySelector('[data-next]').onclick=()=>{move(1);schedule()}
 dots.forEach((b,i)=>b.onclick=()=>{show(i);schedule()})
 region.addEventListener('pointerenter',e=>{hover=e.pointerType==='mouse';schedule()})
 region.addEventListener('pointerleave',()=>{hover=false;schedule()})
 region.addEventListener('focusin',schedule)
 region.addEventListener('focusout',()=>requestAnimationFrame(schedule))
 let start=0
 region.addEventListener('touchstart',e=>{start=e.touches[0].clientY;touch=true;schedule()},{passive:true})
 region.addEventListener('touchend',e=>{
  const dy=start-e.changedTouches[0].clientY
  if(Math.abs(dy)>55)move(Math.sign(dy))
  touch=false;schedule()
 },{passive:true})
 region.addEventListener('touchcancel',()=>{touch=false;schedule()})
 document.addEventListener('visibilitychange',schedule)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(region)
 state()
}

// Reorder existing cards as each crosses the edge so prices and favorites have a single owner.
for(const region of document.querySelectorAll('[data-roll=picks]')){
 const rail=region.querySelector('.pickgrid')
 const viewport=region.querySelector('.pick-window')
 const play=region.querySelector('[data-play]')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let cards=[],step=0,offset=0,first=0,lastTime=0,frame=0,visible=false
 let paused=reduced.matches,dragging=false,keyboard=false,startX=0,dragX=0,skipClick=false
 function order(){
  cards.forEach((card,i)=>card.style.order=(i-first+cards.length)%cards.length)
 }
 function shift(distance){
  if(!step)return
  offset+=distance
  const count=Math.floor(offset/step)
  if(count){
   first=((first+count)%cards.length+cards.length)%cards.length
   offset-=count*step
   order()
  }
  rail.style.transform='translate3d('+(-offset)+'px,0,0)'
 }
 function tick(now){
  frame=0
  if(lastTime)shift(Math.min(now-lastTime,80)*0.045)
  lastTime=now
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame);frame=0;lastTime=0
  play.setAttribute('aria-label',paused?'Play':'Pause')
  play.classList.toggle('paused',paused)
  if(step&&visible&&!paused&&!dragging&&!document.hidden&&!keyboard)frame=requestAnimationFrame(tick)
 }
 function measure(){
  cards=Array.from(rail.children).filter(c=>!c.hidden)
  const gap=parseFloat(getComputedStyle(rail).columnGap)
  const width=cards[0]?.getBoundingClientRect().width||0
  step=cards.length*(width+gap)-gap>viewport.clientWidth+1?width+gap:0
  first=0;offset=0;rail.style.transform='none';order()
  region.querySelector('.rotate-tools').hidden=!step
  sync()
 }
 play.onclick=()=>{paused=!paused;sync()}
 region.querySelector('[data-prev]').onclick=()=>shift(-step)
 region.querySelector('[data-next]').onclick=()=>shift(step)
 viewport.addEventListener('focusin',e=>{
  keyboard=e.target.matches(':focus-visible')
  if(keyboard&&step){
   const card=e.target.closest('.pick')
   const box=card.getBoundingClientRect(),bounds=viewport.getBoundingClientRect()
   if(box.left<bounds.left||box.right>bounds.right){first=cards.indexOf(card);offset=0;order();shift(0)}
  }
  sync()
 })
 viewport.addEventListener('focusout',()=>{keyboard=false;sync()})
 viewport.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return
  startX=dragX=e.clientX;dragging=true;skipClick=false;sync()
 })
 viewport.addEventListener('pointermove',e=>{
  if(!dragging||!e.isPrimary||!step)return
  if(Math.abs(e.clientX-startX)>6&&!skipClick){
   skipClick=true;viewport.setPointerCapture(e.pointerId)
  }
  if(skipClick){shift(dragX-e.clientX);dragX=e.clientX}
 })
 viewport.addEventListener('dragstart',e=>e.preventDefault())
 viewport.addEventListener('click',e=>{if(skipClick&&e.detail){e.preventDefault();e.stopPropagation();skipClick=false}},true)
 for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>{if(dragging){dragging=false;sync()}})
 new ResizeObserver(measure).observe(viewport)
 new MutationObserver(measure).observe(rail,{subtree:true,attributes:true,attributeFilter:['hidden']})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(viewport)
 document.addEventListener('visibilitychange',sync)
 measure()
}
