import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

// Astro pre-renders all pages; the Worker only handles the QC endpoint.
await rm('dist/server', { recursive: true, force: true });
await mkdir('dist/server', { recursive: true });
const worker = await readFile('worker/index.js', 'utf8');
await writeFile('dist/server/index.js', worker.replace('../../editorial/main-catalog-price.mjs', './main-catalog-price.mjs'));
await copyFile('../editorial/main-catalog-price.mjs', 'dist/server/main-catalog-price.mjs');
await copyFile('worker/qc-last-checks.js', 'dist/server/qc-last-checks.js');
await writeFile('dist/server/wrangler.json', JSON.stringify({
 name: 'loongbuy-finds-preview',
 main: './index.js',
 compatibility_date: '2026-10-01',
 assets: { directory: '../client', binding: 'ASSETS' },
}, null, 2) + '\n');
