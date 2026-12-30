// Keep the headings and all three sections readable without JavaScript.
const shelf = document.querySelector('.shelf')
const bar = shelf.querySelector('.shelf-tabs')
const recent = shelf.querySelector('#recent')
const panels = [...shelf.querySelectorAll('.dsection,.recent-panel')]
const tabs = panels.map((panel, i) => {
  const heading = panel.querySelector('h2')
  const button = document.createElement('button')
  button.type = 'button'
  button.setAttribute('role','tab')
  button.id = 'shelf-tab-' + i
  panel.id ||= 'history-panel'
  button.setAttribute('aria-controls',panel.id)
  panel.setAttribute('role','tabpanel')
  panel.setAttribute('aria-labelledby',button.id)
  button.append(...heading.childNodes)
  heading.remove()
  button.onclick = () => select(i)
  bar.append(button)
  return button
})
function select(index, focus=false) {
  if (index < 0 || tabs[index].hidden) index = 0
  panels.forEach((panel,i) => {
    panel.hidden = i !== index
    tabs[i].tabIndex = i === index ? 0 : -1
    tabs[i].setAttribute('aria-selected', String(i === index))
  })
  if (focus) tabs[index].focus({preventScroll:true})
}
bar.onkeydown = e => {
  const visible = tabs.filter(t=>!t.hidden)
  const n = visible.indexOf(e.target)
  const next = {ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:visible.length-1}[e.key]
  if (next === undefined) return
  e.preventDefault()
  select(tabs.indexOf(visible[(next+visible.length)%visible.length]),true)
}
tabs[2].hidden = recent.hidden
new MutationObserver(()=>{
  tabs[2].hidden = recent.hidden
  if (recent.hidden && !panels[2].hidden) select(0,true)
}).observe(recent,{attributes:true,attributeFilter:['hidden']})
function deepLink(){
  const i = panels.findIndex(panel => '#'+panel.id === location.hash || (panel.contains(recent) && location.hash === '#recent'))
  if(i<0) return
  select(i)
  shelf.scrollIntoView({block:'start'})
}
document.querySelector('.pick-jump')?.addEventListener('click',e=>{
 if(location.hash==='#picks'){e.preventDefault();deepLink()}
})
bar.hidden = false
select(0)
deepLink()
window.addEventListener('hashchange',deepLink)
