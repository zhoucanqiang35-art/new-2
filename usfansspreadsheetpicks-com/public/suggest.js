export function suggestions(local){
 let catalog
 for(const input of document.querySelectorAll('form:is(.finder,.search) input[name=q]')){
  const form=input.form,shoe=!!input.closest('#shoeArchive'),box=document.createElement('div')
  box.className='matches25';box.hidden=true
  form.classList.add('suggest25');form.append(box)
  input.autocomplete='off'
  box.id='matches'+[...document.forms].indexOf(form)
  input.setAttribute('aria-controls',box.id)
  input.setAttribute('aria-autocomplete','list')
  let seq=0
  function close(){seq++;box.hidden=true;input.setAttribute('aria-expanded','false')}
  function add(label,url,x){
   const a=document.createElement('a');a.href=url
   if(x){
    const img=document.createElement('img');img.src=x.i;img.referrerPolicy='no-referrer';img.alt='';a.append(img)
   }
   const span=document.createElement('span');span.textContent=label;a.append(span)
   if(x){
    const price=document.createElement('b')
    Object.assign(price.dataset,{itemPrice:x.id,usd:x.d,cny:x.detail})
    price.textContent='$'+x.d.toFixed(2);a.append(price)
   }
   box.append(a)
  }
  async function show(){
   const run=++seq,q=input.value.trim(),v=q.toLowerCase()
   box.replaceChildren()
   box.hidden=false;input.setAttribute('aria-expanded','true')
   if(!q){
    for(const key of shoe?['Air Jordan','Nike','Adidas','New Balance']:['Sneakers','Hoodies','Jackets','T-Shirts','Accessories']){
     add(key,(shoe?'/category/shoes-qc/':'/search/')+'?q='+encodeURIComponent(key))
    }
    return
   }
   const dest=(shoe?'/category/shoes-qc/':'/search/')+'?q='+encodeURIComponent(q)+(form.elements.namedItem('qc')?'&qc=1':'')
   const more=()=>add('Search all products for “'+q.slice(0,42)+'”',dest)
   more()
   if(q.length<2&&!/[^\x00-\x7f]/.test(q))return
   try{
    const rows=await (catalog??=fetch('/catalog.json?v=live25').then(r=>r.json()))
    if(run!==seq)return
    const id=v.match(/(?:product\/(?:3\/)?|itemid=|^)(\d{7,})/)?.[1],terms=v.replace(/sneakers/g,'sneaker').replace(/hoodies/g,'hoodie').split(/\s+/)
    box.replaceChildren()
    for(const x of rows){
     if(shoe&&x.c!=='shoes'&&!x.s.startsWith('/shoes/'))continue
     if(id?x.id!==id:!(v.includes(x.s.toLowerCase())||terms.every(k=>[x.t,local(x.t),x.id,x.c,...x.b,x.s].join(' ').toLowerCase().includes(k))))continue
     add(x.t,shoe?'/category/shoes-qc/?q='+x.id:'/product/'+x.id+'/',x)
     if(box.childElementCount===4)break
    }
    more()
   }catch{catalog=null}
  }
  input.addEventListener('focus',show)
  input.addEventListener('click',()=>{if(box.hidden)show()})
  input.addEventListener('input',e=>{if(!e.isComposing)show()})
  form.addEventListener('submit',close)
  form.addEventListener('keydown',e=>{
   if(e.key==='Escape'){input.focus();close();return}
   if(box.hidden||!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault()
   const options=[input,...box.children],i=options.indexOf(document.activeElement)
   options[(i+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus()
  })
  document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))close()})
  form.addEventListener('focusout',e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget))close()})
  document.addEventListener('findslanguage',close)
 }
}
