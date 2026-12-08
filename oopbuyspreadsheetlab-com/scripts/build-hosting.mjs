import { mkdir, readdir, readFile, rename, copyFile, writeFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile('.openai/hosting.json', 'utf8'));
delete manifest.static;
const assets = await readdir('dist');
await mkdir('dist/client');
await mkdir('dist/server');
await mkdir('dist/.openai');
await Promise.all([
  ...assets.map((name) => rename('dist/' + name, 'dist/client/' + name)),
  copyFile('server/index.js', 'dist/server/index.js'),
  writeFile('dist/.openai/hosting.json', JSON.stringify(manifest)),
]);
