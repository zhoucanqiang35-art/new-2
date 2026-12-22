import {setup,t} from './locale.js'
import {createIcons,ArrowRight,ArrowUpRight,Camera,ChevronLeft,ChevronRight,Pause,Play,Search,Globe,Heart,ChevronDown} from 'lucide'
const byId=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
if(['cat','saved','q','all'].some(key=>params.has(key))||['#photos','#finds'].includes(location.hash))
 location.replace('/finds/'+location.search+location.hash)
createIcons({icons:{ArrowRight,ArrowUpRight,Camera,ChevronLeft,ChevronRight,Pause,Play,Search,Globe,Heart,ChevronDown}})
setup()

byId('saved').classList.toggle('on',JSON.parse(localStorage.hipofaves||'[]').length>0)
if(byId('camera'))byId('camera').onclick=()=>byId('upload').click()
if(byId('upload'))byId('upload').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 try{
  const image=await createImageBitmap(file)
  const c=document.createElement('canvas')
  c.width=c.height=8
  const ctx=c.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,8,8);ctx.drawImage(image,0,0,8,8);image.close()
  sessionStorage.hipoPhoto=c.toDataURL()
  location.assign('/finds/?image=1')
 }catch{byId('feedback').textContent=t('Could not match this photo. Try a JPG or PNG.')}
}

const track=byId('showTrack')
if(track){
 const toggle=byId('showPlay'),cards=Array.from(track.children),count=cards.length
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // A small buffer on either side keeps the join outside the visible row.
 const buffer=8
 function copy(card){
  const clone=card.cloneNode(true)
  clone.tabIndex=-1
  clone.setAttribute('aria-hidden','true')
  return clone
 }
 track.prepend(...cards.slice(-buffer).map(copy))
 track.append(...cards.slice(0,buffer).map(copy))
 let paused=reduced.matches,visible=false,drag=false,raf=0,last=0,hold=0
 let x=0,stride=0,origin=0,cycle=0,previous=-1
 const wrap=n=>((n%cycle)+cycle)%cycle
 function label(){
  const i=Math.round(wrap(track.scrollLeft-origin)/stride)%count
  if(i===previous)return
  previous=i
  byId('showCount').textContent=(i+1)+' / '+count
 }
 function write(){
  track.scrollLeft=x
  label()
 }
 function measure(){
  const fraction=stride?(x-origin)/stride:0
  const start=cards[0].getBoundingClientRect().left
  stride=cards[1].getBoundingClientRect().left-start
  origin=start-track.firstElementChild.getBoundingClientRect().left
  cycle=track.children[buffer+count].getBoundingClientRect().left-start
  x=origin+wrap(fraction*stride)
  write()
 }
 function frame(now){
  if(last&&now>hold){
   x+=Math.min(50,now-last)*Math.min(.045,stride/5000)
   if(x>=origin+cycle||x<origin)x=origin+wrap(x-origin)
   write()
  }
  last=now;raf=requestAnimationFrame(frame)
 }
 function schedule(){
  cancelAnimationFrame(raf);last=0
  if(visible&&!paused&&!drag&&!document.hidden&&!track.matches(':focus-within'))raf=requestAnimationFrame(frame)
 }
 function setPause(v){
  paused=v
  toggle.firstElementChild.hidden=v
  toggle.lastElementChild.hidden=!v
  toggle.setAttribute('aria-labelledby',v?'playLabel':'pauseLabel')
  schedule()
 }
 function move(delta){
  const index=Math.round((track.scrollLeft-origin)/stride)
  x=origin+wrap((index+delta)*stride)
  hold=performance.now()+1600;write()
 }
 toggle.onclick=()=>setPause(!paused)
 byId('showPrev').onclick=()=>move(-1)
 byId('showNext').onclick=()=>move(1)
 track.addEventListener('scroll',()=>{
  if(Math.abs(track.scrollLeft-x)>1){
   x=track.scrollLeft;hold=performance.now()+1800
   if(!drag&&(x<origin-2*stride||x>=origin+cycle)){
    x=origin+wrap(x-origin);write()
   }
  }
  label()
 },{passive:true})
 track.addEventListener('pointerdown',()=>{drag=true;schedule()})
 function release(){if(drag){drag=false;hold=performance.now()+1800;schedule()}}
 window.addEventListener('pointerup',release)
 window.addEventListener('pointercancel',release)
 track.addEventListener('focusin',schedule)
 track.addEventListener('focusout',()=>requestAnimationFrame(schedule))
 document.addEventListener('visibilitychange',schedule)
 reduced.addEventListener('change',()=>setPause(reduced.matches))
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(track)
 new ResizeObserver(measure).observe(track)
 measure();setPause(paused)
}
