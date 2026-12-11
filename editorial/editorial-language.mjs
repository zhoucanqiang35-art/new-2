import navigation from './navigation-locales.json';
import { messageKey } from './message-key.mjs';

const articleLocales = import.meta.glob('./locales/*.json', { import: 'default' });
const siteLocales = import.meta.glob('./article-locales/*.json', { import: 'default' });
const root = document.querySelector('[data-editorial-brand]');
const navLinks = [...document.querySelectorAll('header a[href="/seo-articles/"], header a[href^="/seo-articles/?"]')];
const nodes = root ? [...root.querySelectorAll('h1, h2, p, a, figcaption')].filter(node => !node.childElementCount) : [];
const sourceText = nodes.map(node => [node, node.textContent]);
const breadcrumb = root?.querySelector('nav[aria-label]');
const titleElements = root ? [...document.querySelectorAll('title, meta[name="description"], meta[property="og:title"], meta[property="og:description"]')] : [];
const sources = titleElements.map(node => [node, node.tagName === 'TITLE' ? node.textContent : node.content]);
const brand = root?.dataset.editorialBrand;
const hubHeading = brand + ' SEO Articles';
const hubDescription = 'Independent ' + brand + ' articles on product links, warehouse QC, packing, shipping and order support.';
const originalTitle = root?.querySelector('h1')?.textContent;
let pendingLanguage;
for (const node of [...navLinks, ...titleElements]) {
  node.setAttribute('data-i18n-ignore', '');
  node.setAttribute('data-no-i18n', '');
}

function localeCode(value) {
  const base = value.toLowerCase().split('-')[0];
  return base === 'no' ? 'nb' : base === 'iw' ? 'he' : base;
}

function translateText(text, messages, siteMessages) {
  const localized = siteMessages[messageKey(text)];
  if (localized !== undefined) return localized;
  if (Object.hasOwn(messages, text)) return messages[text];
  if (!brand) return text;
  if (text === hubDescription) {
    return (messages['Practical guides for comparing items, checking warehouse photos and preparing an order or parcel on USFans.'] ?? text).replace('USFans', brand);
  }
  if (text === hubHeading || text.startsWith(hubHeading + ' |')) {
    return (messages['USFans SEO Articles'] ?? text).replace('USFans', brand);
  }
  const localizedTitle = originalTitle && (siteMessages[messageKey(originalTitle)] ?? messages[originalTitle]);
  if (localizedTitle && text.startsWith(originalTitle + ' |')) {
    return localizedTitle + text.slice(originalTitle.length);
  }
  const generic = text.replace(brand, 'USFans');
  return Object.hasOwn(messages, generic) ? messages[generic].replace('USFans', brand) : text;
}

async function setEditorialLanguage() {
  const language = document.documentElement.lang;
  const code = localeCode(language);
  const label = navigation[code] ?? 'SEO Articles';
  for (const link of navLinks) if (link.textContent !== label) link.textContent = label;
  if (!root || pendingLanguage === language) return;
  pendingLanguage = language;
  const baseLoader = articleLocales['./locales/' + code + '.json'];
  const siteLoader = root.hasAttribute('data-site-articles') ? siteLocales['./article-locales/' + code + '.json'] : undefined;
  let messages;
  let siteMessages;
  try {
    [messages, siteMessages] = await Promise.all([baseLoader?.() ?? {}, siteLoader?.() ?? {}]);
  } catch {
    if (pendingLanguage === language) pendingLanguage = undefined;
    return;
  }
  if (pendingLanguage !== language) return;
  root.lang = language;
  root.dir = code === 'ar' || code === 'he' ? 'rtl' : 'ltr';
  for (const [node, source] of sourceText) node.textContent = translateText(source, messages, siteMessages);
  if (breadcrumb) breadcrumb.setAttribute('aria-label', messages.Breadcrumb ?? 'Breadcrumb');
  for (const [node, source] of sources) {
    const value = translateText(source, messages, siteMessages);
    if (node.tagName === 'TITLE') node.textContent = value;
    else node.content = value;
  }
}

void setEditorialLanguage();
new MutationObserver(setEditorialLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
