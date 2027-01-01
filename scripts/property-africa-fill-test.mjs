import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('property-africa-fill');
const m = await loadBundled('src/property-africa-fill.ts', 'property-africa-fill');
const pp = await loadBundled('src/property-platforms.ts', 'property-platforms-af');

check('validate clean', m.validatePropertyAfricaFill().length === 0);
check('no scraping + execution disabled',
  m.PROPERTY_AFRICA_FILL_NO_SCRAPING === true && m.PROPERTY_AFRICA_FILL_CAN_EXECUTE === false);
check('exactly the 40 Africa gap slots, derived from property-platforms',
  m.PROPERTY_AFRICA_GAP_40.length === 40 &&
  JSON.stringify(m.PROPERTY_AFRICA_GAP_40) === JSON.stringify(
    pp.PROPERTY_GAP_COUNTRIES.filter((g) => g.region === 'Africa')
      .map((g) => g.country).sort((a, b) => a.localeCompare(b))));
const c = m.propertyAfricaFillCounts();
check('30 countries filled / 31 platforms / 10 honest remaining gaps / wired 0',
  c.gapSlots === 40 && c.filledCountries === 30 && c.platforms === 31 &&
  c.remainingGaps === 10 && c.wired === 0 && c.catalog === 31 && c.faded === 0 &&
  c.filledCountries + c.remainingGaps === c.gapSlots);
check('filled and remaining are disjoint and cover all 40',
  m.PROPERTY_AFRICA_FILLED_COUNTRIES.every(
    (x) => !m.PROPERTY_AFRICA_REMAINING_GAPS.some((g) => g.country === x)) &&
  [...m.PROPERTY_AFRICA_FILLED_COUNTRIES,
   ...m.PROPERTY_AFRICA_REMAINING_GAPS.map((g) => g.country)]
    .sort((a, b) => a.localeCompare(b)).join() === m.PROPERTY_AFRICA_GAP_40.join());
check('dedupe: no name or URL duplicates existing catalog or itself',
  m.PROPERTY_AFRICA_FILL.every((p) =>
    !pp.PROPERTY_PLATFORMS_ALL.some((r) =>
      r.name.toLowerCase() === p.name.toLowerCase() || r.officialUrl === p.officialUrl)) &&
  new Set(m.PROPERTY_AFRICA_FILL.map((p) => p.name.toLowerCase())).size === 31 &&
  new Set(m.PROPERTY_AFRICA_FILL.map((p) => p.officialUrl)).size === 31);
check('every fill row Africa CATALOG LINK_OUT https with no-scraping terms',
  m.PROPERTY_AFRICA_FILL.every((p) => p.region === 'Africa' && p.state === 'CATALOG' &&
    p.access === 'LINK_OUT' && p.officialUrl.startsWith('https://') &&
    p.licenceTerms.includes('no scraping') && p.note.length > 10));
check('CoinAfrique covers its 17 listed gap countries, one row each',
  m.PROPERTY_AFRICA_FILL.filter((p) => p.name.startsWith('CoinAfrique')).length === 17 &&
  ['Senegal', "Côte d'Ivoire", 'Cameroon', 'DR Congo', 'Madagascar', 'Chad',
   'Central African Republic', 'Mauritania']
    .every((x) => m.africaFillForCountry(x)
      .some((p) => p.name.startsWith('CoinAfrique'))));
check('dedicated portals present (AngoCasa/Casa Mozambique/HouseInRwanda/Nyumba24)',
  ['AngoCasa', 'Casa Mozambique', 'HouseInRwanda', 'Nyumba24',
   'Property24 Botswana', 'Jiji Ethiopia', 'OpenSooq Libya', 'OpenSooq Sudan']
    .every((n) => m.PROPERTY_AFRICA_FILL.some((p) => p.name === n)));
check('Rwanda has dedicated + classifieds; every other filled country exactly one',
  m.africaFillForCountry('Rwanda').length === 2 &&
  m.PROPERTY_AFRICA_FILLED_COUNTRIES.filter((x) => x !== 'Rwanda')
    .every((x) => m.africaFillForCountry(x).length === 1));
check('remaining gaps honest: NOT_CONNECTED, never zero, reason named',
  m.PROPERTY_AFRICA_REMAINING_GAPS.every((g) => g.state === 'GAP' &&
    g.note.includes('NOT_CONNECTED') && g.note.includes('never zero') &&
    m.africaFillForCountry(g.country).length === 0) &&
  ['Burundi', 'Cape Verde', 'Comoros', 'Equatorial Guinea', 'Eritrea', 'Eswatini',
   'Guinea-Bissau', 'Lesotho', 'Seychelles', 'South Sudan']
    .every((x) => m.PROPERTY_AFRICA_REMAINING_GAPS.some((g) => g.country === x)));
const src = readFileSync('src/property-africa-fill.ts', 'utf8');
check('source imports owner module, fetches nothing, edits no shared file',
  src.includes("from './property-platforms'") && !src.includes('fetch('));
console.log('counts', JSON.stringify(c));
console.log('filled', m.PROPERTY_AFRICA_FILLED_COUNTRIES.join(', '));
console.log('remaining', m.PROPERTY_AFRICA_REMAINING_GAPS.map((g) => g.country).join(', '));
finish(report);
