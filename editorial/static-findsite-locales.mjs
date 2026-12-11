import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { messageKey } from './message-key.mjs';
import { articleStrings } from './findsite-strings.mjs';

export function writeFindsiteLocales(dist, collection, extra = []) {
  const locales = new URL('./findsite-locales/', import.meta.url);
  const runtime = readFileSync(new URL('./findsite-language.mjs', import.meta.url), 'utf8');
  const navigation = readFileSync(new URL('./navigation-locales.json', import.meta.url), 'utf8').trim();
  const keys = [...new Set([...articleStrings(collection), ...extra].map(messageKey))];
  const dest = join(dist, 'findsite-copy');
  mkdirSync(dest, {recursive: true});
  for (const file of readdirSync(locales).filter(name => name.endsWith('.json'))) {
    const messages = JSON.parse(readFileSync(new URL(file, locales), 'utf8'));
    const subset = Object.fromEntries(keys.filter(key => Object.hasOwn(messages, key)).map(key => [key, messages[key]]));
    writeFileSync(join(dest, file), JSON.stringify(subset) + '\n');
  }
  writeFileSync(join(dist, 'findsite-copy.js'), runtime
    .replace(/^import .*\n/gm, '')
    .replace('export function localizeFindsite', 'function localizeFindsite') +
    '\nconst navigation = ' + navigation + ';\n' + messageKey.toString() +
    '\nlocalizeFindsite(async code => {\n' +
    '  const response = await fetch("/findsite-copy/" + code + ".json");\n' +
    '  if (!response.ok) throw Error("Editorial language unavailable");\n' +
    '  return response.json();\n});\n');
}
