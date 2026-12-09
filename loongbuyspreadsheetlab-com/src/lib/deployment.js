export const productionOrigin = 'https://loongbuyspreadsheetlab.com';
export const isPublicBuild = process.env.SITE_PUBLIC === '1'
  || (process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'main');
