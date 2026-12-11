
function localizeFindsite(loadLocale) {
  const roots = [...document.querySelectorAll('[data-findsite-copy]')];
  const labels = [...document.querySelectorAll('header a[href="/seo-articles/"]')].map(link =>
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

const navigation = {
  "ar": "مقالات SEO",
  "cs": "SEO články",
  "da": "SEO-artikler",
  "de": "SEO-Artikel",
  "el": "Άρθρα SEO",
  "es": "Artículos SEO",
  "fi": "SEO-artikkelit",
  "fr": "Articles SEO",
  "he": "מאמרי SEO",
  "hi": "SEO लेख",
  "hu": "SEO-cikkek",
  "id": "Artikel SEO",
  "it": "Articoli SEO",
  "ja": "SEO記事",
  "ko": "SEO 글",
  "ms": "Artikel SEO",
  "nb": "SEO-artikler",
  "nl": "SEO-artikelen",
  "pl": "Artykuły SEO",
  "pt": "Artigos SEO",
  "ro": "Articole SEO",
  "ru": "SEO-статьи",
  "sv": "SEO-artiklar",
  "th": "บทความ SEO",
  "tr": "SEO yazıları",
  "uk": "SEO-статті",
  "vi": "Bài viết SEO",
  "zh": "SEO 文章"
};
function messageKey(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return (hash >>> 0).toString(36);
}
localizeFindsite(async code => {
  const response = await fetch("/findsite-copy/" + code + ".json");
  if (!response.ok) throw Error("Editorial language unavailable");
  return response.json();
});
