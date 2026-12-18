function parseItem(raw,depth=0){
 if(depth>4)return
 const item=(source,id)=>/^[1-9]\d{5,19}$/.test(id||'')&&source?{source,id}:null
 if(/^\d+$/.test(raw))return item('WEIDIAN',raw)
 let u
 try{u=new URL(/^https?:/i.test(raw)?raw:'https://'+raw)}catch{return}
 const host=u.hostname,domain=d=>host===d||host.endsWith('.'+d)
 const params=new URLSearchParams([u.search.slice(1),u.hash.split('?')[1]].filter(Boolean).join('&'))
 const get=(...keys)=>[...params].find(([k])=>keys.includes(k.toLowerCase()))?.[1]
 const id=get('itemid','item_id','id','goodsid','tid','productid','goods_id')
 if(/^\/product\/?$/.test(u.pathname)&&(domain('bbdbuyspreadsheetfinds.com')||domain('bbdbuyspreadsheetfinds-preview.zhoucanqiang35.chatgpt.site')||typeof location!=='undefined'&&u.origin===location.origin))return item('WEIDIAN',id)
 if(domain('weidian.com')||domain('koudai.com'))return item('WEIDIAN',id)
 if(domain('taobao.com')||domain('tmall.com'))return item('TAOBAO',id)
 if(domain('1688.com'))return item('1688',u.pathname.match(/\/offer\/(\d+)/)?.[1]||get('offerid','id'))
 for(let [key,value] of params){
  if(!value)continue
  let decoded=value
  for(let n=0;n<2&&/^https?%/i.test(decoded);n++){try{decoded=decodeURIComponent(decoded)}catch{break}}
  if(/^https?:\/\//i.test(decoded)){const found=parseItem(decoded,depth+1);if(found)return found}
 }
 const path=u.pathname.toLowerCase()
 const kinds={weidian:'WEIDIAN',wd:'WEIDIAN',micro:'WEIDIAN',taobao:'TAOBAO',tb:'TAOBAO',tmall:'TAOBAO','1688':'1688',alibaba:'1688'}
 const m=path.match(/\/(?:product|goods|item)\/(weidian|taobao|tmall|1688|wd|tb)\/(\d+)(?:\/|$)/)
 if(m)return item(kinds[m[1]],m[2])
 const num=path.match(/^\/product\/(\d)\/(\d+)/)
 if(num&&((domain('usfans.com')&&num[1]==='3')||(domain('zentbuy.com')&&num[1]==='2')))return item('WEIDIAN',num[2])
 if(domain('rizzitgo.com')&&get('source')==='3')return item('WEIDIAN',id)
 if(domain('fansbuy.com')&&path.includes('/item-micro-'))return item('WEIDIAN',path.match(/item-micro-(\d+)/)?.[1])
 return item(kinds[get('shop_type','shoptype','platform','channel','type','tp','source','sourceplatform')?.toLowerCase()],id)
}
function convertItems(value){
 const parts=value.split(/[\s，,；;、]+/).filter(Boolean)
 return parts.map(str=>{const data=parseItem(str.replace(/[。)]+$/,''));return data?.source&&typeof data.source==='string'? 'https://www.bbdbuy.com/goods/'+data.source+'/'+data.id+'?from=search':null})
}
if(typeof document!=='undefined'){
 const modal=document.querySelector('#converter'),input=modal.querySelector('textarea'),output=modal.querySelector('#converted')
 const notice=msg=>{const p=document.createElement('p');p.textContent=msg;output.append(p)}
 function convert(){
  output.replaceChildren()
  const results=convertItems(input.value)
  if(!results.length)return notice('Could not read this link. Try the original product URL.')
  results.forEach((url,i)=>{
   const row=document.createElement('div'),id=document.createElement('small')
   id.textContent=(i+1)+'. '
   row.append(id)
   if(!url){
    const error=document.createElement('span')
    error.textContent='Could not read this link. Try the original product URL.'
    row.append(error)
   }else{
    const anchor=document.createElement('a'),copy=document.createElement('button')
    anchor.href=url;anchor.target='_blank';anchor.rel='noopener sponsored noreferrer'
    anchor.textContent='Open on BBDBuy'
    id.textContent+=url.split('/goods/')[1].split('?')[0]
    copy.textContent='Copy link'
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(url);copy.textContent='Link copied'}catch{prompt(translate('Copy this link'),url)}}
    row.append(anchor,copy)
   }
   output.append(row)
  })
  output.scrollTop=0
 }
 document.querySelector('#convert').onclick=()=>{modal.showModal();modal.scrollTop=0}
 modal.querySelector('#close').onclick=()=>modal.close()
 modal.querySelector('#tryLink').onclick=()=>{input.value='https://weidian.com/item.html?itemID=7843577233';convert()}
 modal.querySelector('#pasteLink').onclick=async()=>{
  try{const value=await navigator.clipboard.readText();if(!value.trim())throw Error();input.value=value;convert()}
  catch{output.replaceChildren();notice('Paste directly in the field below.');input.focus()}
 }
 input.oninput=()=>output.replaceChildren()
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();convert()}}
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();convert()}
}
