const viewer = document.querySelector('.qc-viewer');
if (viewer) initViewer();
function initViewer() {
const grids = document.querySelectorAll('[data-qc-results],[data-archive-refs]');
const find = selector => viewer.querySelector(selector);
const stage = find('.viewer-stage');
const image = find('img');
const prev = find('.prev-photo'), next = find('.next-photo');
const film = document.createElement('div');
film.className='qc-film';
viewer.append(film);
function buildFilm() {
  film.replaceChildren(...slides.map((link,i)=>{
    const button=document.createElement('button');
    button.type='button';
    const thumb = document.createElement('img');
    thumb.src=link.querySelector('img').src;
    thumb.alt=link.querySelector('img').alt;
    button.append(thumb);
    button.onclick=()=>show(i);
    return button;
  }));
}
let slides = [], current = 0, start;
function zoom(on) {
  stage.classList.toggle('magnified',on);
  find('[data-zoom]').setAttribute('aria-pressed',String(on));
  stage.scrollTop = (stage.scrollHeight-stage.clientHeight)/2;
  stage.scrollLeft = (stage.scrollWidth-stage.clientWidth)/2;
}
function show(index) {
  current = (index + slides.length) % slides.length;
  zoom(false);
  [...film.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
  const active=film.children[current];
  film.scrollLeft=active.offsetLeft-(film.clientWidth-active.offsetWidth)/2;
  image.alt=slides[current].querySelector('img').alt;
  image.src = slides[current].href;
  find('[data-full]').href = image.src;
  find('[data-slide-count]').textContent = (current+1)+' / '+slides.length;
  prev.hidden = next.hidden = slides.length < 2;
}
for(const grid of grids)grid.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!viewer.showModal || !link?.querySelector('img') || event.metaKey || event.ctrlKey || event.shiftKey) return;
  slides = [...grid.querySelectorAll('a')].filter(a=>a.querySelector('img'));
  event.preventDefault();
  const reference=Boolean(grid.dataset.reference)
  find('.viewer-bar strong').textContent=reference?'Archived reference photos':'QC photos'
  viewer.setAttribute('aria-label',reference?'Archived reference photos':'Warehouse QC photos')
  buildFilm();
  viewer.showModal();
  show(slides.indexOf(link));
});
image.addEventListener('error',()=>{
  const fallback=slides[current]?.querySelector('img')?.src;
  if(fallback && image.src!==fallback)image.src=fallback;
});
find('[data-dismiss]').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
prev.onclick=()=>show(current-1);
next.onclick=()=>show(current+1);
image.onclick=find('[data-zoom]').onclick=()=>zoom(!stage.classList.contains('magnified'));
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));
  }
});
stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{
  if(!start||!e.changedTouches.length||stage.classList.contains('magnified')){start=null;return}
  const dx=e.changedTouches[0].clientX-start.clientX;
  const dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy))show(current+(dx<0?1:-1));
  start=null;
},{passive:true});

}
