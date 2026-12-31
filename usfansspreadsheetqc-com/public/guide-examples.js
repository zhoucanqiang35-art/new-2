// The guide uses read-only examples. Never embed account pages or create real orders.
const guideView=(()=>{
 const art={
  box:'M3 7 12 2l9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  weight:'M5 8h14l3 13H2zM15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
  pay:'M2 5h20v14H2zM2 10h20M6 15h4',
  truck:'M2 6h12v11H8M4 17H2V6M14 9h5l3 5v3h-2M14 17h2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  tick:'M4 12l5 5L20 6',tag:'M2 2h9l11 11-9 9L2 11z M7 7h.2',
  check:'M3 3h18v18H3zM7 12l3 3 7-7'
 }
 const symbol=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${art[k]}"/></svg>`
 function render(step){
  const labels=T('guideLabels').map(esc),txt=k=>esc(T(k))
  const product=esc(localTitle(T('guideProduct')))
  const top=['',txt('allProducts'),txt('Details'),txt('calcShip'),txt('buy'),labels[5]+' · QC',txt('Shopping Guide'),txt('trackParcel')][step]
  const row=(icon,k,value)=>`<div class="row">${symbol(icon)}<strong>${labels[k]}</strong><span>${value}</span></div>`
  const sizes='<div class="sizes"><i>36</i><i>37</i><i class="selected">38</i><i>39</i><i>40</i></div>'
  const variants=`<label>${txt('Color')}</label><div class="swatches"><i></i><i></i><i></i></div><label>${txt('Size')}</label>${sizes}`
  const pic='<div class="photo"><img alt="" src="/1095.webp"></div>'
  const money='<b class="money" dir="auto"></b>'
  const id=`<div class="id">${txt('Weidian ID')} · <bdi>7689279440</bdi></div>`
  const action=text=>`<div class="action">${text}</div>`
  const header=`<header><img alt="" src="/favicon.png"><bdi>USFans${step<3?' QC':''}</bdi><span>${step<3?top:labels[0]}</span></header>`
  let body=''
  if(step===1)body=`<div class="search">${searchArt}<bdi>Nike M2K</bdi><strong>${txt('Search')}</strong></div>
    <div class="product"><div class="bookmark">${pic}${icon('save')}</div><div><label>${txt('Shoes')} · #1095</label><h2>${product}</h2>${money}<small>${txt('Price excludes shipping')}</small></div></div>`
  if(step===2)body=`<div class="product">${pic}<div><label>${txt('Shoes')} · #1095</label><h2>${product}</h2>${money}${id}${variants}</div></div>${action(txt('buy'))}`
  if(step===3)body=`<h2>${top}</h2>${row('pin',1,'⌄')}${row('weight',2,'kg')}${row('box',3,'×　×　cm')}${action(txt('calcShip'))}`
  if(step===4)body=`<div class="product">${pic}<div><h2>${product}</h2>${variants}<label>${labels[4]}</label><div class="counter">−　1　＋</div></div></div>${action(txt('buy'))}`
  if(step===5)body=`<h2>${top} · #4283</h2><div class="product"><img class="qc" src="/history/7850741484-0.webp" alt=""><div>${row('tag',6,'')}${row('check',7,'')}${row('box',9,'')}</div></div><p>${txt('archiveQC')}</p>`
  if(step===6)body=`<h2>${esc(T('faqGroups')[3])}</h2>${row('person',8,'')}${row('box',9,'')}${row('pay',10,'')}${action(esc(T('faqGroups')[1]))}`
  if(step===7)body=`<h2>${top}</h2><div class="search">${symbol('truck')}<span>${labels[11]}</span>${searchArt}</div><div class="route">${[['box',5],['truck',12],['pin',13]].map(([k,n])=>`<div><i>${symbol(k)}</i>${labels[n]}</div>`).join('')}</div>`
  return header+body
 }
 let request,until=0
 async function quote(){
  const x=by?.['1095']
  if(x&&fresh(x))return x
  if(!request||Date.now()>until){
   until=Date.now()+25000
   request=priceRows([{id:'1095'}]).then(({rows})=>{
    const r=rows?.find(a=>a.id==='1095'&&a.w==='7689279440'&&Number.isFinite(a.value)&&a.value>0&&a.value!==20028)
    return r?{p:r.value,ts:r.time}:null
   }).catch(()=>null)
  }
  return await request||x||await savedOptions({id:'1095'}).then(r=>r?.item).catch(()=>null)
 }
 return {render,quote}
})()
customElements.define('guide-example',class extends HTMLElement{
 connectedCallback(){
  const root=this.shadowRoot||this.attachShadow({mode:'open'})
  this.step=Number(this.getAttribute('step'))
  root.innerHTML=`<link rel="stylesheet" href="/guide-examples.css?v=1"><section dir="${lang==='ar'?'rtl':'ltr'}">${guideView.render(this.step)}</section>`
  const panel=root.querySelector('section')
  let visible=false
  const fit=()=>{
   const width=this.clientWidth
   if(!width){visible=false;return}
   const base=window.innerWidth<=620?440:580
   panel.style.width=base+'px'
   const scale=Math.min(width/base,this.closest('.route-home')?88/panel.offsetHeight:1.15)
   panel.style.transform='translateX('+((width-base*scale)/2)+'px) scale('+scale+')'
   this.style.height=Math.ceil(panel.offsetHeight*scale)+'px'
   if(!visible&&this.step<=2)this.updatePrice()
   visible=true
  }
  this.observer=new ResizeObserver(fit)
  this.observer.observe(this);this.observer.observe(panel)
  fit()
 }
 async updatePrice(){
  if(this.step>2||!this.clientWidth)return
  const item=await guideView.quote()
  if(!this.isConnected)return
  this.shadowRoot.querySelector('.money').textContent=item?(fresh(item)?'':'≈ ')+price(item):T('Reference price')
 }
 disconnectedCallback(){this.observer?.disconnect()}
})
