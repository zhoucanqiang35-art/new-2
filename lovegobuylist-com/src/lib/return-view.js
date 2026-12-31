// Each history entry keeps its own listing state. Never store uploaded images.
export function rememberView(getView){
 if('scrollRestoration' in history)history.scrollRestoration='manual'
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link||link.target||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const view={...getView(),hash:location.hash,y:window.scrollY}
  history.replaceState({...history.state,listView:view},'')
 },true)
}
export function returnedView(){
 const v=history.state?.listView
 if(!v||v.hash!==location.hash)return {sort:'',limit:36,y:0}
 return v
}
