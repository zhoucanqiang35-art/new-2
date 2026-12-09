import exchange from '../data/exchange-rates.json' with { type: 'json' };

export const languages = {
  en: 'English', 'zh-Hans': '简体中文', es: 'Español', fr: 'Français', de: 'Deutsch', it: 'Italiano',
  'pt-BR': 'Português', ja: '日本語', ko: '한국어', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe',
  id: 'Bahasa Indonesia', ms: 'Bahasa Melayu', th: 'ไทย', hi: 'हिन्दी', sv: 'Svenska',
  da: 'Dansk', nb: 'Norsk', cs: 'Čeština', hu: 'Magyar', ro: 'Română',
};
export const currencies = Object.keys(exchange.rates);
export const rateDate = exchange.date;

export function localizedPrice(usd, currency, locale, cny) {
  if (!Number.isFinite(usd) || usd <= 0) return '';
  const amount = currency === 'CNY' && Number.isFinite(cny) && cny > 0
    ? cny
    : (usd / exchange.rates.USD) * exchange.rates[currency];
  return new Intl.NumberFormat(locale, {
    currency, style: 'currency', currencyDisplay: ['USD', 'CNY'].includes(currency) ? 'symbol' : 'code',
  }).format(amount);
}
