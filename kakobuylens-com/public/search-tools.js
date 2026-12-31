const itemNumber=s=>/^\d{7,15}$/.test(s||'')?s:''
function weidianID(url){
 if(!/(^|\.)weidian\.com$/i.test(url.hostname)||url.pathname!=='/item.html')return ''
 const ids=[...url.searchParams].filter(([key])=>key.toLowerCase()==='itemid').map(([,v])=>v)
 return ids.length===1?itemNumber(ids[0]):''
}
export function listingID(raw){
 const value=raw.trim()
 if(itemNumber(value))return value
 try{
  const url=new URL(value.match(/https?:\/\/[^\s<>"，。]+/i)?.[0]||value)
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password)return ''
  const host=url.hostname.replace(/^www\./,'').toLowerCase(),path=url.pathname.replace(/\/$/,'')
  const params=url.searchParams
  const nested=v=>weidianID(new URL(v))
  const id=params.getAll('id').length===1?itemNumber(params.get('id')):''
  if(/(^|\.)kakobuy\.com$/.test(host)){
   const direct=path.match(/^\/weidian\/product\/(\d+)$/)
   return direct?itemNumber(direct[1]):nested(params.get('url'))
  }
  if(host==='kakobuylens.com'||host==='www.kakobuylens.com')return itemNumber(path.match(/^\/product\/(\d+)$/)?.[1])
  if(host==='joyagoo.com'&&path==='/product'&&params.get('platform')==='WEIDIAN')return id
  if(['lovegobuy.com','mulebuy.com','orientdig.com'].includes(host)&&/^\/(?:zh\/)?product$/.test(path)&&params.get('shop_type')==='weidian')return id
  if(['oopbuy.com','litbuy.com'].includes(host)){
   const key=itemNumber(path.match(/^\/product\/weidian\/(\d+)$/)?.[1])
   const original=params.get('originKeywordUrl')
   if(original&&nested(decodeURIComponent(original))!==key)return ''
   return key
  }
  if(host==='usfans.com')return itemNumber(path.match(/^\/product\/3\/(\d+)$/)?.[1])
  if(host==='ponybuy.com')return itemNumber(path.match(/^\/products\/3\/(\d+)$/)?.[1])
  if(host==='ootdbuy.com'&&path==='/goods/details'&&params.get('channel')==='weidian')return id
  if(host==='sugargoo.com'){
   const dest=url.hash?new URL(url.hash.slice(1),url.origin):url
   if(!['/home/productDetail','/products'].includes(dest.pathname))return ''
   return nested(dest.searchParams.get('productLink'))
  }
  if(host==='superbuy.com'&&path==='/en/page/buy'||host==='loongbuy.com'&&path==='/product-details')return nested(params.get('url'))
  if(host==='pikobuy.com'&&path==='/product/detail')return nested(params.get('productUrl'))
  if(host==='lolobuy.com'){
   const number=itemNumber(path.match(/^\/productDetail\/(\d+)$/)?.[1])
   return number&&number===nested(params.get('url'))?number:''
  }
  return weidianID(url)
 }catch{return ''}
}
export function parcelID(value){
 const code=value.trim().toUpperCase().replace(/[ -]/g,'')
 return /^(?=[A-Z0-9]{8,35}$)(?:[A-Z]*\d){5,}[A-Z]*$/.test(code)?code:''
}
export const trackUrl=code=>'https://t.17track.net/en?nums='+encodeURIComponent(code)
export const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\u00C0-\u024F\u1E00-\u1EFF]/gu,c=>c.normalize('NFD').replace(/\p{M}/gu,'')).replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,'')
export const brandAliases={'nike':['耐克','ナイキ','나이키'],'adidas':['阿迪达斯','アディダス','아디다스'],'jordan':['乔丹','ジョーダン','조던'],'newbalance':['新百伦','뉴발란스','ニューバランス'],'asics':['亚瑟士','アシックス'],'thenorthface':['北面','northface'],'moncler':['盟可睐','蒙口'],'carhartt':['卡哈特'],'stussy':['斯图西'],'stoneisland':['石头岛'],'burberry':['巴宝莉'],'arcteryx':['始祖鸟'],'salomon':['萨洛蒙'],'puma':['彪马'],'nikeairforce1':['af1']}
export function canonicalTerm(value){
 const key=norm(value)
 if(key==='abathingape'||key==='bathingape')return 'bape'
 for(const [brand,aliases] of Object.entries(brandAliases))if(aliases.includes(key))return brand==='thenorthface'?'northface':brand
 return key
}

// Short brand names must match a whole word, e.g. Vans must not match Vanson.
export function hasBrand(title,term,normalized=norm(title)){
 if(['bape','abathingape','bathingape'].includes(term))return normalized.includes('bape')||normalized.includes('bathingape')
 if(term==='ugg'||term==='vans')return new RegExp('\\b'+term+'\\b','i').test(title)
 return normalized.includes(term)
}

export function repeatedNames(rows,label=x=>x.t){
 const first=new Map(),ids=new Set()
 for(const row of rows){
  const key=label(row).trim().toLowerCase()
  if(first.has(key)){ids.add(first.get(key));ids.add(row.id)}
  else first.set(key,row.id)
 }
 return ids
}
