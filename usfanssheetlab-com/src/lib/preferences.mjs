import rates from '../data/rates.json' with { type: 'json' };

export const languages = [
  ['en','English'], ['zh-CN','简体中文'], ['es','Español'], ['fr','Français'],
  ['de','Deutsch'], ['it','Italiano'], ['pt','Português'], ['nl','Nederlands'],
  ['pl','Polski'], ['ru','Русский'], ['uk','Українська'], ['tr','Türkçe'],
  ['ar','العربية'], ['ja','日本語'], ['ko','한국어'], ['vi','Tiếng Việt'],
  ['th','ไทย'], ['id','Bahasa Indonesia'], ['ms','Bahasa Melayu'], ['hi','हिन्दी'],
  ['sv','Svenska'], ['ro','Română'],
];
export const currencies = [
  'USD','CNY','EUR','GBP','CAD','AUD','CHF','NZD','HKD','SGD','BRL','PLN','RUB','UAH','TRY','SAR',
  'JPY','KRW','VND','THB','IDR','MYR','INR','SEK','RON',
].filter(code=>Object.hasOwn(rates.rates,code));
export const defaultLanguage = 'en';
export const defaultCurrency = 'USD';
export const ratesDate = rates.ecbDate;
export function formatPrice(amount, currency = defaultCurrency, language = defaultLanguage) {
  if (amount === '' || amount === null || amount === undefined || !Number.isFinite(Number(amount))) return '';
  const rate = rates.rates[currency];
  if (!rate) return '';
  return new Intl.NumberFormat(language,{style:'currency',currency,currencyDisplay:'narrowSymbol'}).format(Number(amount)*rate);
}
