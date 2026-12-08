import { execFile } from 'node:child_process';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs, promisify } from 'node:util';
import { listingPrice } from '../server/index.js';

const origin = 'https://findspreadsheet.com';
const catalogFile = new URL('../public/data/catalog.json', import.meta.url);
const homepage = new URL('../src/pages/index.astro', import.meta.url);
const listingPath = /^\/[a-z0-9-]+\/[a-z0-9-]+-\d+-*\.html$/i;
const run = promisify(execFile);
const { values } = parseArgs({ options: {
  ids: { type: 'string' },
  all: { type: 'boolean' },
  apply: { type: 'boolean' },
} });
if (values.all && values.ids !== undefined) throw new Error('Use either --all or --ids.');

const baseline = await readFile(catalogFile, 'utf8');
const catalog = JSON.parse(baseline);
const known = new Map(catalog.map((item) => [item.id, item]));
const selected = values.all ? [...known.keys()] : values.ids !== undefined
  ? values.ids.split(',').map((id) => id.trim())
  : [...(await readFile(homepage, 'utf8')).matchAll(/'([0-9]{8,15})'/g)].map((m) => m[1]);
const ids = [...new Set(selected)];
if (!ids.length || ids.some((id) => !listingPath.test(known.get(id)?.path ?? ''))) {
  throw new Error('Selection contains an unknown product ID or invalid product path.');
}

const amounts = new Map();
const skipped = [];
let paused = false;
let cursor = 0;
let nextStart = 0;

async function check() {
  while (!paused && cursor < ids.length) {
    const id = ids[cursor++];
    const { path } = known.get(id);
    const start = Math.max(Date.now(), nextStart);
    nextStart = start + 400;
    await sleep(Math.max(start - Date.now(), 0));
    if (paused) return;
    try {
      const { stdout } = await run('curl', [
        '--silent', '--show-error', '--compressed', '--max-time', '12',
        '--user-agent', 'OrientDigFindHubPriceAudit/1.0',
        '--write-out', '\n%{http_code}', new URL(path, origin).href,
      ], { maxBuffer: 3_000_000 });
      const status = Number(stdout.slice(-3));
      if (status === 403 || status === 429) paused = true;
      const price = status === 200 ? listingPrice(stdout.slice(0, -4), id, path) : null;
      if (price === null) skipped.push({ id, reason: status === 200 ? 'price unverified' : 'HTTP ' + status });
      else amounts.set(id, price);
    } catch {
      skipped.push({ id, reason: 'request failed' });
    }
    const checked = amounts.size + skipped.length;
    if (checked % 100 === 0) console.error('Checked ' + checked + '/' + ids.length + ' listings.');
  }
}

await Promise.all([check(), check()]);
const differences = ids.flatMap((id) => {
  const verified = amounts.get(id);
  const item = known.get(id);
  const previous = item.detailPrice ?? item.price;
  return verified !== undefined && previous !== verified ? [{ id, previous, verified }] : [];
});
const complete = !paused && skipped.length === 0 && amounts.size === ids.length;
if (values.apply && complete && differences.length) {
  for (const { id, verified } of differences) known.get(id).detailPrice = verified;
  const temp = new URL('catalog-' + randomUUID() + '.tmp', catalogFile);
  try {
    await writeFile(temp, JSON.stringify(catalog) + (baseline.endsWith('\n') ? '\n' : ''));
    if (await readFile(catalogFile, 'utf8') !== baseline) throw new Error('Catalog changed during verification. Retry the audit.');
    await rename(temp, catalogFile);
  } finally {
    await rm(temp, { force: true });
  }
}

console.log(JSON.stringify({
  selected: ids.length, verified: amounts.size, paused, skipped, differences,
  applied: Boolean(values.apply && complete && differences.length),
}, null, 2));
if (!complete) process.exitCode = 1;
