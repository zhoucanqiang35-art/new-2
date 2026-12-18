(()=>{
 const root=document.querySelector('.offers'),slides=[...root.querySelectorAll('.offer')],modal=root.querySelector('dialog'),terms=[...modal.querySelectorAll('.terms')]
 let selected=-1
 function refresh(){
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
  slides.forEach((s,i)=>{
   const available=!s.dataset.end||day>=s.dataset.start&&day<=s.dataset.end
   terms[i].hidden=!available||selected!==i
   s.hidden=!available
   if(!available&&selected===i&&modal.open)modal.close()
  })
 }
 refresh()
 setInterval(refresh,60000)
 document.addEventListener('visibilitychange',refresh)
 slides.forEach((s,i)=>s.onclick=()=>{
  selected=i
  refresh()
  if(s.hidden)return
  terms.forEach((item,j)=>item.classList.toggle('picked',i===j))
  modal.showModal()
  modal.scrollTop=0
 })
 modal.querySelector('.exit').onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}}
})()
