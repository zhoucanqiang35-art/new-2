import {copyFile} from 'node:fs/promises';

await copyFile(
  new URL('../server/main-price.mjs', import.meta.url),
  new URL('../dist/_worker.js', import.meta.url),
);
