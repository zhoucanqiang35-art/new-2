export const brand = {
  name: 'USFans',
  siteName: 'USFans Sheet Lab',
  origin: 'https://usfanssheetlab.com',
  join: 'https://www.usfans.com/register?ref=T2JMMC',
  buy: id => /^\d{8,16}$/.test(id) ? 'https://usfans.com/product/3/' + id : null,
};
