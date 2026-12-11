import faqs from '../lab-faqs.mjs';

const additional = {
  'usfanssheetlab.com': {
    receipt: ['USFans warehouse receipt help', 'https://www.usfans.com/help/HCON_STATIC_010'],
    qc: ['USFans official help on inspection and after-sales', 'https://usfans.com/help/category/all'],
  },
  'joyagoofindlist.com': {
    guide: ['JoyaGoo official shopping guide', 'https://3mgt.joyagoo.com/help-center/shopping-assistant-guidance/'],
    stored: ['JoyaGoo guide to stored warehouse items', 'https://3mgt.joyagoo.com/help-center/what-do-i-do-after-items-status-is-stored/'],
    shipping: ['JoyaGoo shipping and pickup guidance', 'https://3mgt.joyagoo.com/help-center/parcel-dispatch-pick-up-time/'],
  },
  'kakobuyspreadsheetlab.com': {
    purchase: ['KakoBuy official agent purchasing and warehouse inspection', 'https://www.kakobuy.com/service/purchasing'],
    order: ['KakoBuy official order and fee guidance', 'https://www.kakobuy.com/service/help/question?cid=35&id=74'],
  },
  'hipobuyspreadsheetlab.com': {
    home: ['HipoBuy official ordering and warehouse workflow', 'https://hipobuy.com/'],
  },
  'sugargoospreadsheetlab.com': {
    calculator: ['Sugargoo official freight calculator guide', 'https://blog.sugargoo.com/sugargoo-freight-calculator/'],
  },
  'orientdigfindhub.com': {
    status: ['OrientDig official shopping order statuses', 'https://mgt.orientdig.com/help-center/status-of-the-shopping-agent-orders/'],
  },
  'superbuyspreadsheetlab.com': {
    shopping: ['Superbuy official shopping-agent workflow', 'https://www.superbuy.com/en/page/newguide/shoppingagent/'],
  },
  'loongbuyspreadsheetlab.com': {
    process: ['LoongBuy official shopping process and My Package', 'https://service.loongbuy.com/en/content/process'],
  },
};

export function officialSources(site) {
  return { ...faqs[site].sources, ...additional[site] };
}
