import { categories, origin, parseList, parseProduct, safeImage, sourcePath } from './source.mjs';
import { catalogPageSize } from './paging.mjs';
import { normalizeSpecs } from './specs.mjs';
import { usfansListing, weidianId } from './purchase-options.mjs';
import { renderCatalogPage, renderLandingPage, renderProductPage } from './first-render.mjs';
import { brand } from './platform.mjs';
import { landingPaths, sitemap } from './seo.mjs';
const catalogPath = '/AllProducts/';
const json = (data, status = 200) => Response.json(data, {
  status, headers: { 'cache-control': status === 200 ? 'public, max-age=120' : 'no-store', 'x-robots-tag':'noindex, nofollow' },
});
async function upstream(path, params = {}, accept = 'text/html', cacheTtl = 120) {
  const url = new URL(path, origin);
  for (const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
  const response = await fetch(url, {headers:{Accept:accept},signal:AbortSignal.timeout(6500),cf:{cacheTtl,cacheEverything:true}});
  if (!response.ok) throw new Error('FindSpreadsheet returned ' + response.status);
  return response;
}
async function browse(url, env) {
  const q = (url.searchParams.get('q') ?? '').trim().slice(0,120);
  const cat = url.searchParams.get('category') ?? 'all';
  const page = Number(url.searchParams.get('page') ?? 1);
  const sort = url.searchParams.get('sort') ?? 'latest';
  if (!Object.hasOwn(categories,cat) || !Number.isInteger(page) || page < 1 || page > 1000 ||
      !['latest','popular','price-low','price-high'].includes(sort)) return json({error:'Invalid filters'},400);
  if (/^\d{8,16}$/.test(q)) return json({error:'Use the product ID index'},422);
  if (q && cat !== 'all') return json({error:'Use the catalog index for category-specific search'},422);
  const catalog = await readCatalog(env,url);
  if (!catalog) throw new Error('Catalog snapshot unavailable');
  const offset = (page-1)*catalogPageSize;
  if (!q && cat==='all' && sort==='latest') {
    const products=[...catalog.values()].slice(offset,offset+catalogPageSize);
    const pages=[...new Set(products.map(item=>item.pricePage).filter(Number.isInteger))];
    const live=await Promise.allSettled(pages.map(page=>readBrowsePage({q,cat,page,sort})));
    const prices=new Map(live.flatMap(result=>result.status==='fulfilled'?result.value.products.map(item=>[item.path,item.price]):[]));
    return json({
      products:products.map(item=>({...item,price:validPrice(prices.get(item.path))?prices.get(item.path):item.price})),
      hasNext:offset+catalogPageSize<catalog.size,
      hasPrev:page>1,
      snapshot:live.some(result=>result.status==='rejected'),
    });
  }
  const sourceSize = 60;
  const first = Math.floor(offset/sourceSize)+1;
  const drop = offset%sourceSize;
  const rows = [];
  let more = false;
  for (let upstreamPage=first; rows.length<drop+catalogPageSize; upstreamPage++) {
    const batch = await readBrowsePage({q,cat,page:upstreamPage,sort});
    if (batch.next && batch.products.length !== sourceSize) throw new Error('Main-site page size changed');
    rows.push(...batch.products);
    more = !!batch.next;
    if (!more) break;
  }
  const products=rows.slice(drop,drop+catalogPageSize).flatMap(item=>{
    const recorded=catalog.get(item.path);
    return recorded?[{...item,productId:recorded.productId}]:[];
  });
  return json({products,hasNext:more||rows.length>drop+catalogPageSize,hasPrev:page>1});
}
async function readBrowsePage({q,cat,page,sort}) {
  const path = cat === 'all' ? catalogPath : '/'+cat+'/';
  const sortKey = sort === 'popular' ? 'click' : sort.startsWith('price') ? 'price' : 'new';
  const sortOrder = sort === 'price-low' ? 'asc' : 'desc';
  let response;
  if (q || sort !== 'latest') {
    const params = {m:'home',c:q?'Search':'Lists',a:q?'lists':'index',sort:sortKey,sort_asc:sortOrder,ZXljbXM:'1'};
    if (q) Object.assign(params,{channelid:'2',keywords:q});
    else {
      const listing = await (await upstream(path)).text();
      const tid = listing.match(/a=index&(?:amp;)?tid=(\d+)&(?:amp;)?sort=new/)?.[1];
      if (!tid) throw new Error('Category ID is unavailable');
      params.tid = tid;
    }
    if (page > 1) params.page = String(page);
    if (q && sort === 'latest' && page === 1) response = await upstream('/search.html',{channelid:'2',keywords:q});
    else response = await upstream('/index.php',params);
  } else if (page === 1) response = await upstream(path);
  else {
    const listing = await (await upstream(path)).text();
    const next = parseList(listing).next;
    const pattern = next?.match(/^\/[a-z0-9-]+\/list_(\d+)_2\/$/i);
    if (!pattern) return {products:[],next:false};
    response = await upstream(path+'list_'+pattern[1]+'_'+page+'/');
  }
  const html = await response.text();
  const result = parseList(html);
  if (sort === 'popular' && result.products.length > 1 && result.products.some((item,index) => index > 0 && item.views > result.products[index-1].views)) {
    throw new Error('Main-site popularity sort unavailable');
  }
  if (sort.startsWith('price') && result.products.length > 1) {
    const prices = result.products.map(item => Number(item.price)).filter(Number.isFinite);
    if (prices.some((price,index) => index > 0 && (sortOrder === 'asc' ? price < prices[index-1] : price > prices[index-1]))) {
      throw new Error('Main-site price sort unavailable');
    }
  }
  if (page>1 && !new RegExp('class=["\']active["\'][^>]*>\\s*<a[^>]*>\\s*'+page+'\\s*<').test(html)) {
    throw new Error('Main-site pagination unavailable');
  }
  return result;
}
// The main catalog listing is the reference for prices, even when detail HTML still displays an older amount.
const validPrice=value=>/^\d+(?:\.\d+)?$/.test(value ?? '');
let catalogPromise;
function readCatalog(env, url) {
  if (!catalogPromise) {
    const asset=new URL('/data/catalog.json',url);
    catalogPromise=env.ASSETS.fetch(new Request(asset)).then(async response=>{
      if (!response.ok) throw new Error('Price snapshot unavailable');
      const {products}=await response.json();
      return new Map(products.filter(product=>weidianId(product.productId)).map(product=>[product.path,product]));
    }).catch(()=>{
      catalogPromise=undefined;
      return null;
    });
  }
  return catalogPromise;
}
async function detail(url, env) {
  const path = sourcePath(url.searchParams.get('source'));
  if (!path) return json({error:'Invalid product'},400);
  const catalog=await readCatalog(env,url);
  if (!catalog) throw new Error('Catalog snapshot unavailable');
  const recorded=catalog.get(path);
  if (!recorded) return json({error:'Product not found in the USFans spreadsheet'},404);
  const item = parseProduct(await (await upstream(path)).text());
  if (!item) return json({error:'Product not found'},404);
  item.productId=recorded.productId;
  const listingLink=usfansListing(item.purchase);
  if (listingLink?.channel!=='3' || listingLink.id!==item.productId) delete item.purchase;
  item.price=recorded.price;
  if (Number.isInteger(recorded.pricePage) && recorded.pricePage>0) {
    const listing=recorded.pricePage===1 ? catalogPath : catalogPath+'list_42_'+recorded.pricePage+'/';
    try {
      const matches=parseList(await (await upstream(listing)).text()).products;
      const current=matches.find(product=>product.path===path)?.price;
      if (validPrice(current)) item.price=current;
    } catch { /* Use the checked catalog price if the reference page is unavailable. */ }
  }
  return json(item);
}
async function specs(url) {
  const id = url.searchParams.get('id') ?? '';
  if (!/^\d{8,16}$/.test(id)) return json({error:'Invalid Weidian ID'},400);
  const payload = await (await upstream('/api/Goods/getSkuData',{weidian_id:id},'application/json')).json();
  const parsed = normalizeSpecs(payload,id);
  return parsed ? json(parsed) : json({error:'Product options unavailable'},404);
}
async function qc(url, env) {
  const id = url.searchParams.get('id') ?? '';
  if (!/^\d{8,16}$/.test(id)) return json({error:'Invalid Weidian ID'},400);

  try {
    const response = await upstream('/qcradar-qc.php', { item: id }, 'application/json', 0);
    if (!(response.headers.get('content-type') ?? '').includes('application/json')) {
      throw new Error('Unexpected FindSpreadsheet QC content type');
    }
    const result = await response.json();
    if (String(result.itemId) !== id || !Array.isArray(result.images) ||
        !['ready', 'none', 'pending'].includes(result.status)) {
      throw new Error('Unexpected FindSpreadsheet QC response');
    }
    return json({
      source: 'live',
      status: result.status,
      images: result.images.slice(0, 24).map(image => ({
        url: safeImage(image.display),
        label: [image.skuLabel, image.agentPlatform, image.takenAt].filter(Boolean).join(' · '),
        video: !!image.isVideo || String(image.mimeType).startsWith('video/'),
      })).filter(image => image.url),
    });
  } catch (error) {
    console.warn('FindSpreadsheet QC request failed', String(error));
    const snapshot = await env.ASSETS.fetch(new Request(new URL('/data/qc.json', url)));
    if (!snapshot.ok) throw error;
    const { checked, items } = await snapshot.json();
    const saved = items[id];
    if (!saved) throw error;
    return json({ ...saved, checkedAt: saved.checkedAt ?? checked, source: 'snapshot' });
  }
}
const handlers = {'/api/catalog':browse, '/api/product':detail, '/api/specs':specs, '/api/qc':qc};

async function siteResponse(request, url, env) {
  const canRead = request.method === 'GET' || request.method === 'HEAD';
  if (!canRead) return env.ASSETS.fetch(request);

  const primary = url.origin === brand.origin;
  if (url.hostname === 'www.' + new URL(brand.origin).hostname) {
    return Response.redirect(brand.origin + url.pathname + url.search, 301);
  }
  if (url.pathname === '/robots.txt' && primary) {
    return new Response('User-agent: *\nAllow: /\n\nSitemap: ' + brand.origin + '/sitemap.xml\n', {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
  if (url.pathname === '/sitemap.xml') {
    if (!primary) return new Response('Not found', { status: 404 });
    const catalog = await readCatalog(env, url);
    return catalog ? sitemap(catalog) : new Response('Catalog snapshot unavailable', { status: 503 });
  }

  const page = url.pathname === '/catalog/' ? renderCatalogPage
    : url.pathname === '/product/' ? renderProductPage : null;
  const landing = primary && landingPaths.includes(url.pathname);
  if (!page && !landing) return env.ASSETS.fetch(request);

  const assetRequest = request.method === 'HEAD' ? new Request(url) : request;
  const [template, catalog] = await Promise.all([
    env.ASSETS.fetch(assetRequest),
    page ? readCatalog(env, url) : null,
  ]);
  if (template.ok) {
    try {
      if (page && catalog) return await page(template.clone(), url, catalog, env);
      if (landing && !page) return await renderLandingPage(template.clone(), url);
    } catch (error) {
      console.warn('Could not render catalog content', String(error));
    }
  }
  return template;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const handler = Object.hasOwn(handlers, url.pathname) ? handlers[url.pathname] : null;
    if (!handler) {
      const response = await siteResponse(request, url, env);
      return request.method === 'HEAD'
        ? new Response(null, { status: response.status, headers: response.headers })
        : response;
    }
    if (request.method !== 'GET') return json({error:'Method not allowed'},405);
    try { return await handler(url, env); }
    catch { return json({error:'FindSpreadsheet is temporarily unavailable'},502); }
  },
};
