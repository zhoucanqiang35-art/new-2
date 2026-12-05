import { sourceUrl, type Product } from "./catalog";

// Weidian purchase links reused from the FindSpreadsheet agent configurations.
const platforms = [
  ["Joyagoo", "https://joyagoo.com/product?id={item}&platform=WEIDIAN&productUrl=&productPwd=", "/agents/joyagoo.webp"],
  ["Oopbuy", "https://oopbuy.com/product/weidian/{item}?inviteCode=U68CWQBN5", "/agents/oopbuy.webp"],
  ["Litbuy", "https://litbuy.com/product/weidian/{item}", "/agents/litbuy.webp"],
  ["LoveGoBuy", "https://www.lovegobuy.com/product?id={item}&shop_type=weidian&invite_code=161CPG", "/agents/lovegobuy.webp"],
  ["Hipobuy", "https://hipobuy.com/product/weidian/{item}", "/agents/hipobuy.webp"],
  ["Sugargoo", "https://www.sugargoo.com/#/home/productDetail?productLink=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D{item}&memberId=1771881989097259278", "/agents/sugargoo.webp"],
  ["Kakobuy", "https://kakobuy.com/item/details?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D{item}", "/agents/kakobuy.webp"],
  ["Superbuy", "https://www.superbuy.com/en/page/buy/?nTag=Home-search&from=search-input&url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D{item}&partnercode=ES7pVI", "/agents/superbuy.webp"],
  ["Loongbuy", "https://loongbuy.com/product-details?url=https://weidian.com/item.html?itemID={item}", "/agents/loongbuy.webp"],
  ["USFans", "https://usfans.com/product/3/{item}", "/agents/usfans.webp"],
  ["Mulebuy", "https://mulebuy.com/zh/product/?shop_type=weidian&id={item}&ref=200232406", "/agents/mulebuy.webp"],
  ["Hoobuy", "https://hoobuy.com/product/2/{item}?utm_source=share&utm_medium=product_details&inviteCode=vXpLpmrX", "/agents/hoobuy.webp"],
  ["Ootdbuy", "https://www.ootdbuy.com/goods/details?id={item}&channel=weidian&inviteCode=179LQ1SVA", "/agents/ootdbuy.webp"],
  ["Orientdig", "https://orientdig.com/product/?shop_type=weidian&id={item}&ref=100114240", "/agents/orientdig.webp"],
  ["Eastmallbuy", "https://eastmallbuy.com/index/weidian/itemID={item}&inviter=lianglook520", "/agents/eastmallbuy.webp"],
  ["Ponybuy", "https://www.ponybuy.com/en-gb/goods?tracking=e6cd1dcf21&product_id={item}&platform=weidian", "/agents/ponybuy.webp"],
  ["Pikobuy", "https://www.pikobuy.com/product/detail?productUrl=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D{item}", "/agents/pikobuy.webp"],
  ["Lolobuy", "https://www.lolobuy.com/productDetail/{item}?url=https://weidian.com/item.html?itemID={item}", "/agents/lolobuy.webp"],
  ["FansBuy", "https://fansbuy.com/item-micro-{item}.html?&url=https://weidian.com/item.html?itemID={item}", "/agents/fansbuy.webp"],
  ["iTaoBuy", "https://www.itaobuy.com/product-detail?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D{item}", "/agents/itaobuy.webp"],
  ["Panglobalbuy", "https://panglobalbuy.com/#/details?type=3&offerId={item}&share_id=14918", "/agents/panglobalbuy.webp"],
] as const;

const mainSiteAgent = {label: "FindSpreadsheet", logo: "", url: sourceUrl};

const mainSitePlatforms = platforms.map(([label, template, icon]) => ({
  label,
  logo: icon,
  url: (product: Product) => template.replaceAll("{item}", encodeURIComponent(product.weidianId)),
}));

export const defaultCatalogAgent = mainSitePlatforms.find(({label}) => label === "Kakobuy")!;
export const catalogAgents = [mainSiteAgent, ...mainSitePlatforms];

export function otherAgentLinks(product: Product) {
  return mainSitePlatforms.filter(agent => agent !== defaultCatalogAgent)
    .map(({label, logo, url}) => ({label, logo, url: url(product)}));
}
