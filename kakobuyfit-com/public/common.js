function readFavorites(){
 try{const value=JSON.parse(localStorage.getItem('kbf')||'[]');return new Set(Array.isArray(value)?value.map(String):[])}catch{return new Set()}
}
function syncFavorites(){
 const ids=readFavorites()
 for(const b of document.querySelectorAll('[data-save]'))b.setAttribute('aria-pressed',ids.has(b.dataset.save))
 window.dispatchEvent(new CustomEvent('fit-saved',{detail:ids}))
}
function writeFavorites(ids){
 try{localStorage.setItem('kbf',JSON.stringify([...ids]))}catch{return false}
 syncFavorites()
 return true
}
function toggleFavorite(id){
 const ids=readFavorites()
 if(ids.has(id))ids.delete(id);else ids.add(id)
 writeFavorites(ids)
}
window.addEventListener('storage',e=>{if(!e.key||e.key==='kbf')syncFavorites()})
window.addEventListener('pageshow',e=>{if(e.persisted)syncFavorites()})
for(const b of document.querySelectorAll('[data-save]'))b.onclick=()=>toggleFavorite(b.dataset.save)
syncFavorites()
document.addEventListener('error',e=>{let i=e.target;if(i.tagName==='IMG'&&i.closest('main')){if(i.dataset.fallback){i.src=i.dataset.fallback;delete i.dataset.fallback}else{i.alt='Photo unavailable';i.classList.add('missing')}}},true)
