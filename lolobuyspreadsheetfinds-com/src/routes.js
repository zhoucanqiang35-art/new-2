function routeHash(){
 return location.hash||'#'+(location.pathname.replace(/^\/+|\/+$/g,'')||'home')
}
function publicPath(hash){
 const path=hash.slice(1)
 if(path==='home')return '/'
 if(/^(?:catalog(?:\/[\w-]+)?|guide|faq|qc|product\/\d+(?:-\d+)?)$/.test(path))return '/'+path
 return '/'+hash
}
function refreshPage(){
 const path=publicPath(routeHash())
 if(location.hash&&path.indexOf('#')===-1)history.replaceState(null,'',path+location.search)
 render()
 for(const a of document.querySelectorAll('a[href^="#"]'))a.setAttribute('href',publicPath(a.getAttribute('href')))
 const canonical=document.querySelector('link[rel=canonical]')
 if(canonical)canonical.href='https://lolobuyspreadsheetfinds.com'+(path.includes('#')?'/':path)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!a||a.target||a.origin!==location.origin)return
 e.preventDefault()
 const next=new URL(a.href)
 if(next.pathname+next.hash!==location.pathname+location.hash)history.pushState(null,'',next.href)
 navigatePage()
})
function navigatePage(){
 sort=0;limit=30;current='';refreshPage();focusRoute()
}
