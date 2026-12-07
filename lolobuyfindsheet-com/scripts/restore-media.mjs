import { spawn } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { once } from 'node:events';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const media = new URL('../assets/', import.meta.url);
const parts = (await readdir(media)).filter(file => /^catalog-media\.tar\.gz\.part-\d+$/.test(file)).sort();
if (!parts.length) throw new Error('Catalog image archive is missing.');

async function* archive() {
  for (const part of parts) yield* createReadStream(new URL(part, media));
}

const tar = spawn('tar', ['-xz', '-f', '-'], { cwd: project, stdio: ['pipe', 'inherit', 'inherit'] });
const [code] = await Promise.all([once(tar, 'close').then(([status]) => status), pipeline(Readable.from(archive()), tar.stdin)]);
if (code !== 0) throw new Error(`Catalog image extraction failed (tar exit code ${code}).`);
