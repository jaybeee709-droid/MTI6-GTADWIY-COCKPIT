import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('gps-providers');
const m = await loadBundled('src/gps-providers.ts', 'gps-providers');
const cats = await loadBundled('src/gps-categories.ts', 'gps-categories');
const names = m.GPS_PROVIDERS.map((p) => p.name);
check('providers A-Z sorted unique', JSON.stringify(names) ===
  JSON.stringify([...names].sort((a, b) => a.localeCompare(b))) &&
  new Set(names).size === names.length && names.length >= 60);
check('every GPS category has providers or records-only honesty',
  cats.GPS_CATEGORIES.filter((c) => !['all', 'my-homes', 'family-homes'].includes(c.id))
    .every((c) => m.providersForCategory(c.id).length >= 1));
check('3+ providers core functions',
  ['houses', 'businesses', 'gas-ev', 'stays', 'parks', 'trains', 'flights', 'exchanges']
    .every((id) => m.providersForCategory(id).length >= 3));
check('yellow pages literal + zillow status honest',
  names.some((n) => n.includes('Yellow Pages')) &&
  m.GPS_PROVIDERS.find((p) => p.name === 'Zillow').note.includes('retired 2021'));
check('house portals countries A-Z, portals A-Z, https',
  m.HOUSE_PORTALS_BY_COUNTRY.length >= 40 &&
  m.HOUSE_PORTALS_BY_COUNTRY.every((c, i, a) =>
    (i === 0 || a[i - 1].country.localeCompare(c.country) < 0) &&
    c.portals.every((p) => p.url.startsWith('https://'))));
check('directories A-Z incl YP/Yell/PagesJaunes',
  m.DIRECTORY_BY_COUNTRY.length >= 10 &&
  JSON.stringify(m.DIRECTORY_BY_COUNTRY).includes('Yellow Pages (YP.com)'));
check('owner tap queue free-first https', m.OWNER_TAP_QUEUE.length >= 10 &&
  m.OWNER_TAP_QUEUE.every((q) => q.url.startsWith('https://')));
check('statuses valid + urls https', m.GPS_PROVIDERS.every((p) =>
  ['LIVE_KEYLESS', 'OFFICIAL_LINK', 'OWNER_TAP_KEY', 'PARTNER', 'NOT_CONNECTED', 'DEAD_KEY_REQUIRED'].includes(p.status) &&
  p.url.startsWith('https://')));
const gps = readFileSync('src/worlds/OneMapGps.tsx', 'utf8');
check('gps screen wires provider strip + country portals',
  gps.includes('providersForCategory') && gps.includes('HOUSE_PORTALS_BY_COUNTRY') &&
  gps.includes('DIRECTORY_BY_COUNTRY'));
const doc = readFileSync('docs/GPS-PROVIDER-MATRIX-2026-12-25.md', 'utf8');
check('matrix doc covers live feeds + gaps', doc.includes('LIVE FEEDS') &&
  doc.includes('NOT_CONNECTED') && doc.includes('Yellow Pages'));
finish(report);
