import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('property-latam-fill');
const m = await loadBundled('src/property-latam-fill.ts', 'property-latam-fill');
const pp = await loadBundled('src/property-platforms.ts', 'property-platforms-la');

check('validate clean', m.validatePropertyLatamFill().length === 0);
check('no scraping + execution disabled',
  m.PROPERTY_LATAM_FILL_NO_SCRAPING === true && m.PROPERTY_LATAM_FILL_CAN_EXECUTE === false);
check('exactly the 12 LatAm gap slots, derived from property-platforms',
  m.PROPERTY_LATAM_GAP_12.length === 12 &&
  JSON.stringify(m.PROPERTY_LATAM_GAP_12) === JSON.stringify(
    pp.PROPERTY_GAP_COUNTRIES.filter((g) => g.region === 'Latin America & Caribbean')
      .map((g) => g.country).sort((a, b) => a.localeCompare(b))));
const c = m.propertyLatamFillCounts();
check('10 countries filled / 10 platforms / 2 honest remaining gaps / wired 0',
  c.gapSlots === 12 && c.filledCountries === 10 && c.platforms === 10 &&
  c.remainingGaps === 2 && c.wired === 0 && c.catalog === 10 && c.faded === 0 &&
  c.filledCountries + c.remainingGaps === c.gapSlots);
check('corrected region: gap drops to the 2 remaining, total unchanged, sums hold',
  c.correctedRegion.gap === 2 && c.correctedRegion.wired === 0 &&
  c.correctedRegion.catalog === c.baseRegion.catalog + 10 &&
  c.correctedRegion.total === c.baseRegion.total &&
  c.correctedRegion.wired + c.correctedRegion.catalog +
    c.correctedRegion.faded + c.correctedRegion.gap === c.correctedRegion.total);
check('filled and remaining are disjoint and cover all 12',
  m.PROPERTY_LATAM_FILLED_COUNTRIES.every(
    (x) => !m.PROPERTY_LATAM_REMAINING_GAPS.some((g) => g.country === x)) &&
  [...m.PROPERTY_LATAM_FILLED_COUNTRIES,
   ...m.PROPERTY_LATAM_REMAINING_GAPS.map((g) => g.country)]
    .sort((a, b) => a.localeCompare(b)).join() === m.PROPERTY_LATAM_GAP_12.join());
check('dedupe: no name or URL duplicates existing catalog or itself',
  m.PROPERTY_LATAM_FILL.every((p) =>
    !pp.PROPERTY_PLATFORMS_ALL.some((r) =>
      r.name.toLowerCase() === p.name.toLowerCase() || r.officialUrl === p.officialUrl)) &&
  new Set(m.PROPERTY_LATAM_FILL.map((p) => p.name.toLowerCase())).size === 10 &&
  new Set(m.PROPERTY_LATAM_FILL.map((p) => p.officialUrl)).size === 10);
check('every fill row LatAm CATALOG LINK_OUT https with no-scraping terms',
  m.PROPERTY_LATAM_FILL.every((p) => p.region === 'Latin America & Caribbean' &&
    p.state === 'CATALOG' && p.access === 'LINK_OUT' &&
    p.officialUrl.startsWith('https://') &&
    p.licenceTerms.includes('no scraping') && p.note.length > 10));
check('one platform per filled country, named portals present',
  m.PROPERTY_LATAM_FILLED_COUNTRIES.every((x) => m.latamFillForCountry(x).length === 1) &&
  ['The Belize MLS', 'Revolico', 'Encuentra24 Honduras', 'Vivo Latam El Salvador',
   'Encuentra24 Nicaragua', 'TuNuevoInmueble', 'Prime Listings Guyana',
   'Bahamas Realty', 'Barbados Property Search', 'My Bunch of Keys']
    .every((n) => m.PROPERTY_LATAM_FILL.some((p) => p.name === n)));
check('Encuentra24 rows use country paths, never the base root URL',
  m.PROPERTY_LATAM_FILL.filter((p) => p.name.startsWith('Encuentra24'))
    .every((p) => p.officialUrl !== 'https://www.encuentra24.com/' &&
      p.officialUrl.includes('-es/bienes-raices-venta-de-propiedades')));
check('remaining gaps honest: Haiti + Suriname NOT_CONNECTED, never zero',
  m.PROPERTY_LATAM_REMAINING_GAPS.every((g) => g.state === 'GAP' &&
    g.note.includes('NOT_CONNECTED') && g.note.includes('never zero') &&
    m.latamFillForCountry(g.country).length === 0) &&
  ['Haiti', 'Suriname'].every((x) =>
    m.PROPERTY_LATAM_REMAINING_GAPS.some((g) => g.country === x)));
check('unmapped-not-counted (incl. Guatemala) absent from base map and fill',
  m.PROPERTY_LATAM_UNMAPPED_NOT_COUNTED.includes('Guatemala') &&
  m.PROPERTY_LATAM_UNMAPPED_NOT_COUNTED.every((x) =>
    !pp.PROPERTY_COUNTRY_REGION[x] && m.latamFillForCountry(x).length === 0));
const src = readFileSync('src/property-latam-fill.ts', 'utf8');
check('source imports owner module, fetches nothing, edits no shared file',
  src.includes("from './property-platforms'") && !src.includes('fetch('));
console.log('counts', JSON.stringify(c));
console.log('filled', m.PROPERTY_LATAM_FILLED_COUNTRIES.join(', '));
console.log('remaining', m.PROPERTY_LATAM_REMAINING_GAPS.map((g) => g.country).join(', '));
finish(report);
