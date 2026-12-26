// Keep the same sections and links. Only offer disclosure on short phones.
const learn=document.querySelector('.learn.compact')
const headings=learn.querySelectorAll('.sectionTitle h2')
const folded=[
 [headings[0],[learn.querySelector('.miniSteps')]],
 [headings[1],[...learn.querySelectorAll('details')]],
 [document.querySelector('.fitConvert h2'),[document.querySelector('.fitConvert form')]],
 [document.querySelector('.fitHead h2'),[...document.querySelectorAll('.fitHead>div,.fitBoard .combo')]]
]
function toggleGroup(heading,nodes,index,enabled){
 let button=heading.querySelector('button')
 if(!enabled){
  if(button)heading.replaceChildren(...button.childNodes)
  nodes.forEach(n=>n.classList.remove('homeClosed'))
  return
 }
 if(button)return
 button=document.createElement('button')
 button.type='button'
 button.className='homeFold'
 button.setAttribute('aria-controls',nodes.map((n,i)=>n.id|| (n.id='fold-'+index+'-'+i)).join(' '))
 button.append(...heading.childNodes)
 heading.append(button)
 const set=open=>{
  button.setAttribute('aria-expanded',String(open))
  nodes.forEach(n=>n.classList.toggle('homeClosed',!open))
  if(open)document.dispatchEvent(new Event('fit-total'))
 }
 set(false)
 button.onclick=()=>set(button.getAttribute('aria-expanded')!=='true')
}
let width
function setup(){
 const w=window.innerWidth
 if(width===w)return
 width=w
 const height=window.innerHeight
 folded.forEach(([h,n],i)=>toggleGroup(h,n,i,w<=700&&height<[780,700,655,610][i]))
}
setup()
window.addEventListener('resize',setup)
