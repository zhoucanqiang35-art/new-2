const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const labels={en:['Play','Pause'],zh:['播放','暂停'],fr:['Lire','Pause'],de:['Start','Pause'],es:['Reproducir','Pausa'],it:['Riproduci','Pausa'],pt:['Reproduzir','Pausar'],nl:['Afspelen','Pauze'],pl:['Odtwórz','Pauza'],sv:['Spela','Pausa'],fi:['Toista','Tauko'],da:['Afspil','Pause'],no:['Spill av','Pause'],ro:['Redare','Pauză'],cs:['Přehrát','Pauza'],hu:['Lejátszás','Szünet'],el:['Αναπαραγωγή','Παύση'],tr:['Oynat','Duraklat'],uk:['Відтворити','Пауза'],ja:['再生','一時停止'],ko:['재생','일시정지'],ar:['تشغيل','إيقاف مؤقت']}
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
await window.fitReady
for(const rail of document.querySelectorAll('.reel')){
 const nav=document.createElement('div')
 nav.className='reelNav'
 if(rail.id==='grid')document.querySelector('.pickActions').append(nav)
 else rail.after(nav)
 let paused=reduced.matches,visible=false,hover=false,touched=false,timer
 const rtl=getComputedStyle(rail).direction==='rtl'
 const sign=rtl?-1:1
 function schedule(){
  clearTimeout(timer)
  if(!paused&&visible&&!hover&&!touched&&!document.hidden&&!nav.hidden&&!rail.contains(document.activeElement))
   timer=setTimeout(()=>step(1),rail.id==='grid'?3000:3400)
 }
 function step(dir){
  if(rail.children.length<2||rail.scrollWidth<=rail.clientWidth)return
  const width=Math.abs(rail.children[1].getBoundingClientRect().x-rail.children[0].getBoundingClientRect().x)
  let x=Math.abs(rail.scrollLeft)
  // Reuse the off-screen card at each end, keeping a single copy of each link.
  if(dir>0&&x+width>rail.scrollWidth-rail.clientWidth+1&&x>=width){
   rail.append(rail.firstElementChild)
   rail.scrollLeft=sign*(x-width)
  }else if(dir<0&&x<1){
   rail.prepend(rail.lastElementChild)
   rail.scrollLeft=sign*width
  }
  rail.scrollBy({left:sign*width*dir,behavior:reduced.matches?'instant':'smooth'})
  schedule()
 }
 function control(name,path,act){
  const b=document.createElement('button')
  b.type='button';b.setAttribute('aria-label',name);b.setAttribute('aria-controls',rail.id)
  b.innerHTML=icon(path);b.onclick=act;nav.append(b);return b
 }
 control(tr(rtl?'Next':'Previous'),'M15 4 7 12l8 8 2-2-6-6 6-6Z',()=>step(-sign))
 const toggle=control('','',()=>{paused=!paused;state();schedule()})
 control(tr(rtl?'Previous':'Next'),'M9 4l8 8-8 8-2-2 6-6-6-6Z',()=>step(sign))
 function state(){
  toggle.innerHTML=icon(paused?'M6 3v18l14-9Z':'M6 4h4v16H6zm8 0h4v16h-4z')
  toggle.title=(labels[lang]||labels.en)[paused?0:1]
  toggle.setAttribute('aria-label',toggle.title)
 }
 function size(){nav.hidden=rail.scrollWidth<=rail.clientWidth+1;schedule()}
 state();size()
 new ResizeObserver(size).observe(rail)
 new MutationObserver(size).observe(rail,{childList:true})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(rail)
 rail.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}})
 rail.addEventListener('pointerleave',()=>{hover=false;schedule()})
 rail.addEventListener('pointerdown',()=>{touched=true;schedule()})
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,()=>{touched=false;schedule()})
 for(const event of ['scroll','focusin','focusout'])rail.addEventListener(event,()=>requestAnimationFrame(schedule),{passive:true})
 document.addEventListener('visibilitychange',schedule)
 reduced.addEventListener('change',()=>{paused=reduced.matches;state();schedule()})
}
