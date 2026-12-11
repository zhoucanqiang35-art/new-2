import navigation from './navigation-locales.json';
import { messageKey } from './message-key.mjs';

export function localizeFindsite(loadLocale) {
  const roots = [...document.querySelectorAll('[data-findsite-copy]')];
  const labels = [...document.querySelectorAll('header a[href="/seo-articles/"], header a[href="/articles/"]')].map(link =>
    link.childElementCount === 1 ? link.firstElementChild : link
  );
  const originals = roots.flatMap(root => [...root.querySelectorAll(
    'h1, h2, h3, p, a, summary, dt, dd, figcaption'
  )].filter(node => !node.childElementCount).map(node => [node, node.textContent]));
  const pageMeta = roots.some(root => root.hasAttribute('data-findsite-articles'))
    ? [...document.querySelectorAll('title, meta[name="description"], meta[property="og:title"], meta[property="og:description"]')]
    : [];
  const metadata = pageMeta.map(node => [node, node.tagName === 'TITLE' ? node.textContent : node.content]);
  let requested;
  for (const label of labels) {
    label.closest('a').setAttribute('data-i18n-ignore', '');
    label.closest('a').setAttribute('data-no-i18n', '');
    label.removeAttribute('data-i18n');
    label.removeAttribute('data-copy');
  }
  for (const [el] of metadata) {
    el.setAttribute('data-i18n-ignore', '');
    el.setAttribute('data-no-i18n', '');
  }

  async function setLanguage() {
    const code = (document.documentElement.lang || 'en').toLowerCase().split('-')[0];
    const locale = ({no: 'nb', iw: 'he'})[code] ?? code;
    if (requested === locale) return;
    requested = locale;
    for (const label of labels) label.textContent = navigation[locale] || 'SEO Articles';
    if (!roots.length) return;

    let messages;
    try {
      messages = locale === 'en' ? {} : await loadLocale(locale);
    } catch {
      if (requested === locale) requested = undefined;
      return;
    }
    if (requested !== locale) return;
    const translate = text => messages[messageKey(text.trim())] ?? text;
    for (const root of roots) {
      root.lang = document.documentElement.lang || 'en';
      root.dir = locale === 'ar' || locale === 'he' ? 'rtl' : 'ltr';
    }
    for (const [node, original] of originals) node.textContent = translate(original);
    const title = originals.find(([node]) => node.tagName === 'H1')?.[1];
    for (const [node, original] of metadata) {
      const value = title && original.startsWith(title + ' |')
        ? translate(title) + original.slice(title.length)
        : translate(original);
      if (node.tagName === 'TITLE') node.textContent = value;
      else node.content = value;
    }
  }
  void setLanguage();
  new MutationObserver(setLanguage).observe(document.documentElement, {
    attributes: true, attributeFilter: ['lang'],
  });
}
