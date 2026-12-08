import { copyFile, rm, writeFile } from 'node:fs/promises';

await Promise.all([
  copyFile('server/index.js', 'dist/_worker.js'),
  rm('dist/_headers'),
  writeFile('dist/_routes.json', JSON.stringify({ version: 1, include: ['/api/main-product'], exclude: [] })),
  writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: https://oopbuyspreadsheetlab.com/sitemap.xml\n'),
]);
