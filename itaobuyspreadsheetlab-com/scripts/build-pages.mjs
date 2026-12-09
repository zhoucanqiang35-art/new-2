import { copyFile } from 'node:fs/promises';

await copyFile('server/index.js', 'dist/_worker.js');
