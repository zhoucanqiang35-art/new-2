// Only parse known product routes locally. Never request a pasted URL.
const valid = id => /^\d{8,15}$/.test(id ?? '') ? id : ''
function parse(text) {
  const url = new URL(text.includes('://') ? text : 'https://' + text)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) throw Error()
  return url
}
function host(url) { return url.hostname.replace(/^(www|m)\./, '') }
function one(params, name) {
  const values = params.getAll(name)
  return values.length === 1 ? values[0] : ''
}
function seller(url) {
  if (host(url) !== 'weidian.com') return ''
  const values = [...url.searchParams].filter(([key])=>key.toLowerCase()==='itemid')
  return values.length === 1 ? valid(values[0][1]) : ''
}
const catalogPaths=new Map()
export function indexProductLinks(rows){
 catalogPaths.clear()
 for(const p of rows)catalogPaths.set(p.path,p.id)
}
export function qcId(value) {
  const text = value.trim()
  if (valid(text)) return text
  if (/^#product\/\d+$/.test(text))return valid(text.slice(9))
  if(!text.includes('.'))return ''

  try {
    const url = parse(text), domain = host(url)
    const route = url.pathname.replace(/\/$/,'')
    const param = name => one(url.searchParams,name)
    const id = valid(param('id'))
    if(domain==='findspreadsheet.com')return catalogPaths.get(route)||''
    if(domain==='lovegobuylist.com'||url.origin===globalThis.location?.origin){
      return valid(url.hash.match(/^#product\/(\d+)$/)?.[1])
    }
    switch (domain) {
      case 'weidian.com': return seller(url)
      case 'lovegobuy.com': case 'orientdig.com':
        return route==='/product' && param('shop_type').toLowerCase()==='weidian' ? id : ''
      case 'joyagoo.com':
        return route==='/product' && param('platform').toLowerCase()==='weidian' && !param('productUrl') ? id : ''
      case 'ootdbuy.com': return route==='/goods/details' && param('channel')==='weidian' ? id : ''
      case 'cssbuy.com': return route==='/shop/goodsDetail' && param('type')==='micro' ? id : ''
      case 'oopbuy.com': case 'litbuy.com': case 'hipobuy.com':
        return valid(route.match(/^\/product\/weidian\/(\d+)$/)?.[1])
      case 'usfans.com': return valid(route.match(/^\/product\/3\/(\d+)$/)?.[1])
      case 'zentbuy.com': return valid(route.match(/^\/product\/2\/(\d+)$/)?.[1])
      case 'eastmallbuy.com': case 'sugargoo.com': {
        const hash = new URL(url.hash.slice(1),url.origin)
        if(hash.origin!==url.origin)return ''
        const get = name => one(hash.searchParams,name)
        if(domain==='eastmallbuy.com')return hash.pathname==='/item/index' && get('tp')==='micro' ? valid(get('tid')) : ''
        return hash.pathname==='/home/productDetail' ? seller(parse(get('productLink'))) : ''
      }
    }
    const routes = new Map([['kakobuy.com','/item/details'],['superbuy.com','/en/page/buy'],
      ['loongbuy.com','/product-details'],['pikobuy.com','/product/detail'],['itaobuy.com','/product-detail'],
      ['acbuy.com','/product']])
    if(!['lolobuy.com','fansbuy.com'].includes(domain) && routes.get(domain)!==route)return ''
    const nested=seller(parse(param(domain==='pikobuy.com'?'productUrl':'url')))
    if(!nested)return ''
    if(domain==='acbuy.com' && (id!==nested || param('source')!=='WD'))return ''
    if(domain==='lolobuy.com' && route!=='/productDetail/'+nested)return ''
    if(domain==='fansbuy.com' && route!=='/item-micro-'+nested+'.html')return ''
    return nested
  } catch { return '' }
}

