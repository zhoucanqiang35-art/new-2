const rows=document.querySelectorAll('.prose .chapter,.prose .topics>div,.prose .definition,.prose .budgetText')
rows.forEach((row,i)=>{
 const h=row.querySelector('h3,h2')
 const intro=h.tagName==='H2'
 const panels=intro?[...row.querySelectorAll('p')].slice(1):[row.querySelector(':scope>div,:scope>p')]
 if(!panels[0])return
 panels.forEach((panel,j)=>{panel.id='copy-'+i+'-'+j;panel.classList.add('foldText')})
 const trigger=document.createElement('button')
 trigger.type='button';trigger.className='moreCopy'
 trigger.setAttribute('aria-controls',panels.map(x=>x.id).join(' '))
 trigger.setAttribute('aria-label',h.textContent)
 const change=open=>{
  panels.forEach(p=>p.classList.toggle('folded',!open))
  trigger.setAttribute('aria-expanded',String(open))
  trigger.textContent=open?'−':'+'
 }
 trigger.onclick=()=>change(trigger.getAttribute('aria-expanded')!=='true')
 h.append(trigger);change(false)
 if(!h.querySelector('a'))h.onclick=e=>{if(e.target!==trigger&&trigger.offsetWidth)trigger.click()}
})
