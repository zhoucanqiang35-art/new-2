import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { joyagoo } from '../../editorial/findsite-collections.mjs';
import { staticArticles } from '../../editorial/static-articles.mjs';
import { writeFindsiteLocales } from '../../editorial/static-findsite-locales.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const base = readFileSync(join(dist, 'faq/index.html'), 'utf8');
const safe = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const sitemap = join(dist, 'sitemap.xml');
const sitemapXml = readFileSync(sitemap, 'utf8').replace(/\s*<url>\s*<loc>https:\/\/joyagoosheetlab\.com\/seo-articles\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
const htmlByPage = staticArticles(joyagoo).map(page => {
  const url = 'https://joyagoosheetlab.com' + page.path;
  const title = safe(page.title);
  const description = safe(page.description);
  const content = '<main class="wrap" data-findsite-copy data-findsite-articles data-i18n-ignore data-no-i18n>' +
    '<article class="faq-item"><h1>' + title + '</h1><p>' + description + '</p>' + page.body + '</article></main>';
  const html = base
    .replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>')
    .replace(/<meta name="description" content="[^"]*"\s*\/?\s*>/, '<meta name="description" content="' + description + '">')
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?\s*>/, '<link rel="canonical" href="' + url + '">')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<main\b[\s\S]*?<\/main>/, () => content)
    .replace('</body>', '<script type="module" src="/findsite-copy.js"></script></body>');
  const target = join(dist, page.path, 'index.html');
  mkdirSync(dirname(target), {recursive: true});
  writeFileSync(target, html);
  return '<url><loc>' + url + '</loc></url>';
});
writeFileSync(sitemap, sitemapXml.replace('</urlset>', htmlByPage.join('\n') + '\n</urlset>'));
writeFindsiteLocales(dist, joyagoo);
