import { editorialPaths } from './routes.mjs';

const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const link = (href, label) => `<a href="${escape(href)}">${escape(label)}</a>`;
const paragraph = copy => `<p>${escape(copy)}</p>`;
const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;

export function staticArticles({ brand, articles, sources, faqPath }) {
  return [
    {
      path: '/seo-articles/',
      title: brand + ' SEO Articles',
      description: 'Practical buying, warehouse and shipping guides for ' + brand + '.',
      body: list(articles.map(({ slug, title, description }) =>
        link('/seo-articles/' + slug + '/', title) + paragraph(description))),
    },
    ...articles.map(article => ({
      path: '/seo-articles/' + article.slug + '/',
      title: article.title,
      description: article.description,
      body: article.sections.map(([heading, ...paragraphs]) =>
        `<section><h2>${escape(heading)}</h2>${paragraphs.map(paragraph).join('')}</section>`).join('') +
        (article.links?.length ? `<section><h2>Try it on ${escape(brand)} Findsheet</h2>${list(article.links.map(([label, href]) => link(href, label)))}</section>` : '') +
        `<section><h2>Official ${escape(brand)} references</h2>${list(article.sources.map(source => Array.isArray(source) ? link(source[1], source[0]) : link(sources[source][1], sources[source][0])))}</section>`,
    })),
  ].map(page => ({
    ...page,
    body: page.body + paragraphLinks(page.path, faqPath, editorialPaths({ articles })[0], brand),
  }));
}

function paragraphLinks(path, faqPath, indexPath, brand) {
  const links = [link(faqPath, brand + ' FAQ')];
  if (path !== indexPath) links.unshift(link(indexPath, 'All SEO articles'));
  return `<nav aria-label="More reading">${list(links)}</nav>`;
}
