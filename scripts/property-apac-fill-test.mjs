// Property Asia-Pacific verify/fill test (Bot 6/30, Dec 30 2026).
// Standalone: imports only src/property-apac-fill.ts (Node 24 type
// stripping, as in CI) and reads the owning modules as TEXT to
// re-derive existing APAC counts + dedupe names/URLs/hosts, so no
// shared file is edited or executed by this lane.
// Run from worktree root: node scripts/property-apac-fill-test.mjs
import { readFileSync } from 'node:fs';

let passed = 0, failed = 0;
const check = (name, cond, detail = '') => {
  if (cond) { passed++; console.log(`  PASS: ${name}`); }
  else { failed++; console.log(`  FAIL: ${name}${detail ? ` — ${detail}` : ''}`); }
};

const m = await import('../src/property-apac-fill.ts');
const pp = readFileSync('src/property-platforms.ts', 'utf8');
const gps = readFileSync('src/gps-providers.ts', 'utf8');
const fsSrc = readFileSync('src/for-sale-listings.ts', 'utf8');
const fillSrc = readFileSync('src/property-apac-fill.ts', 'utf8');

/* --- Re-derive existing state from owning modules' text --- */
const apacCountries = [...pp.matchAll(/(?:'([^']+)'|([A-Za-z]+)): 'Asia-Pacific'/g)]
  .map((x) => x[1] ?? x[2]);
const apacSet = new Set(apacCountries);
// property-platforms NEW_ROWS: ['name', 'country', 'https://...', ...]
const newRows = [...pp.matchAll(/\['([^']+)', '([^']+)', '(https:\/\/[^']+)'/g)]
  .map((x) => ({ name: x[1], country: x[2], url: x[3] }));
// gps-providers HOUSE_PORTALS_BY_COUNTRY lines
const gpsSection = gps.slice(gps.indexOf('HOUSE_PORTALS_BY_COUNTRY'),
  gps.indexOf('DIRECTORY_BY_COUNTRY'));
const refRows = [];
for (const line of gpsSection.split('\n')) {
  const cm = line.match(/^\s*\['([^']+)', \[(.*)\]\],/);
  if (!cm) continue;
  for (const pm of cm[2].matchAll(/\['([^']+)', '(https:\/\/[^']+)'\]/g))
    refRows.push({ name: pm[1], country: cm[1], url: pm[2] });
}
// for-sale-listings sources
const forSaleRows = [...fsSrc.matchAll(/S\('[^']+','([^']+)','[^']*','(?:house|business)','(https:\/\/[^']+)'/g)]
  .map((x) => ({ name: x[1], url: x[2] }));
const existingAll = [...newRows, ...refRows, ...forSaleRows];
const existingApac = [...newRows, ...refRows].filter((r) => apacSet.has(r.country));
const coveredBefore = new Set(existingApac.map((r) => r.country));
const gapSection = pp.slice(pp.indexOf('PROPERTY_GAP_COUNTRIES'));
const gapBefore = apacCountries.filter((c) =>
  gapSection.includes(`'${c}'`) && !coveredBefore.has(c));

check('parsed existing modules (sanity: rows found)',
  newRows.length > 150 && refRows.length > 50 && forSaleRows.length === 6,
  `new=${newRows.length} ref=${refRows.length} forSale=${forSaleRows.length}`);
check('verified BEFORE counts match module constants (47/22 covered/8 gap/30 mapped)',
  apacCountries.length === 30 &&
  existingApac.length === m.PROPERTY_APAC_COUNTS_BEFORE.catalog &&
  coveredBefore.size === m.PROPERTY_APAC_COUNTS_BEFORE.countriesCovered &&
  gapBefore.length === m.PROPERTY_APAC_COUNTS_BEFORE.gap &&
  m.PROPERTY_APAC_COUNTS_BEFORE.wired === 0 &&
  m.PROPERTY_APAC_COUNTS_BEFORE.total === 55,
  `apac=${existingApac.length} covered=${coveredBefore.size} gap=${gapBefore.join(',')}`);

/* --- Fill integrity + dedupe --- */
const host = (u) => new URL(u).hostname.replace(/^www\./, '');
check('validate clean vs existing names/URLs/hosts (dedupe)',
  m.validatePropertyApacFill(
    existingAll.map((r) => r.name),
    existingAll.map((r) => r.url),
    existingAll.map((r) => host(r.url)),
  ).length === 0,
  m.validatePropertyApacFill(existingAll.map((r) => r.name),
    existingAll.map((r) => r.url), existingAll.map((r) => host(r.url))).join('; '));
check('no scraping + execution disabled, no fetch in source',
  m.PROPERTY_APAC_FILL_NO_SCRAPING === true &&
  m.PROPERTY_APAC_FILL_CAN_EXECUTE === false && !fillSrc.includes('fetch('));
check('35 fill platforms, all https LINK_OUT/CATALOG Asia-Pacific, terms honest',
  m.PROPERTY_APAC_FILL.length === 35 &&
  m.PROPERTY_APAC_FILL.every((p) => p.officialUrl.startsWith('https://') &&
    p.access === 'LINK_OUT' && p.state === 'CATALOG' &&
    p.region === 'Asia-Pacific' && apacSet.has(p.country) &&
    p.licenceTerms.includes('no scraping') && p.townScope === 'TOWN_SEARCH'));
check('fill names/URLs/hosts unique within fill',
  new Set(m.PROPERTY_APAC_FILL.map((p) => p.name.toLowerCase())).size === 35 &&
  new Set(m.PROPERTY_APAC_FILL.map((p) => p.officialUrl)).size === 35 &&
  new Set(m.PROPERTY_APAC_FILL.map((p) => host(p.officialUrl))).size === 35);

/* --- Gap fill + remaining gaps --- */
const filledGapCountries = [...new Set(
  m.PROPERTY_APAC_FILL.filter((p) => p.fillsGap).map((p) => p.country))].sort();
check('5 gap countries filled, 2 platforms each, all were GAP before',
  JSON.stringify(filledGapCountries) ===
    JSON.stringify(['Bhutan', 'Brunei', 'Laos', 'Tajikistan', 'Turkmenistan']) &&
  filledGapCountries.every((c) => gapBefore.includes(c) &&
    m.apacFillForCountry(c).length === 2));
check('3 remaining gaps honest (Afghanistan/North Korea/Timor-Leste, NOT_CONNECTED, never zero)',
  JSON.stringify(m.PROPERTY_APAC_REMAINING_GAPS.map((g) => g.country).sort()) ===
    JSON.stringify(['Afghanistan', 'North Korea', 'Timor-Leste']) &&
  m.PROPERTY_APAC_REMAINING_GAPS.every((g) => g.state === 'GAP' &&
    g.note.includes('NOT_CONNECTED') && g.note.includes('never zero') &&
    gapBefore.includes(g.country) && m.apacFillForCountry(g.country).length === 0));
check('every mapped APAC country now covered or named gap (27 + 3 = 30)',
  apacCountries.every((c) => coveredBefore.has(c) ||
    m.apacFillForCountry(c).length > 0 ||
    m.PROPERTY_APAC_REMAINING_GAPS.some((g) => g.country === c)));

/* --- Counts after --- */
const after = m.propertyApacCountsAfter();
check('AFTER counts: wired 0 / catalog 82 / faded 0 / gap 3 / total 85, sums hold',
  after.wired === 0 && after.catalog === 82 && after.faded === 0 &&
  after.gap === 3 && after.total === 85 &&
  after.wired + after.catalog + after.faded + after.gap === after.total &&
  after.countriesCovered === 27 && after.countriesMapped === 30 &&
  after.catalog === existingApac.length + m.PROPERTY_APAC_FILL.length);

/* --- Search-by-town --- */
const thimphu = m.searchApacFillByTown('Thimphu', 'Bhutan');
check('search-by-town Thimphu/Bhutan: gap-fill portals, owner-tap link-out',
  thimphu.state === 'CATALOG' && thimphu.matches.length === 2 &&
  thimphu.matches.every((p) => p.ownerTap.includes('Thimphu') &&
    p.ownerTap.includes(p.officialUrl) && p.ownerTap.includes('NO_DATA')));
const kabul = m.searchApacFillByTown('Kabul', 'Afghanistan');
check('search-by-town remaining gap honest (GAP, never zero)',
  kabul.state === 'GAP' && kabul.matches.length === 0 &&
  kabul.note.includes('NOT_CONNECTED') && kabul.note.includes('never zero'));
check('search-by-town empty town searches nothing; no-country spans fill',
  m.searchApacFillByTown('  ').note.includes('nothing searched') &&
  m.searchApacFillByTown('Jakarta').matches.length === 35);

console.log('counts', JSON.stringify({
  before: m.PROPERTY_APAC_COUNTS_BEFORE, after,
  fill: m.PROPERTY_APAC_FILL.length, filledGapCountries,
  remainingGaps: m.PROPERTY_APAC_REMAINING_GAPS.map((g) => g.country),
}));
console.log(`\nproperty-apac-fill: ${passed}/${passed + failed} passed${failed ? ` — ${failed} FAILED` : ''}`);
process.exit(failed === 0 && passed > 0 ? 0 : 1);
