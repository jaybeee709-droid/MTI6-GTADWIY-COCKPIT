import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('property-europe-fill');
const m = await loadBundled('src/property-europe-fill.ts', 'property-europe-fill');
const base = await loadBundled('src/property-platforms.ts', 'property-platforms-ef');

check('validate clean', m.validatePropertyEuropeFill().length === 0,
  m.validatePropertyEuropeFill().join('; '));
check('no scraping + execution disabled',
  m.PROPERTY_EUROPE_FILL_NO_SCRAPING === true &&
  m.PROPERTY_EUROPE_FILL_CAN_EXECUTE === false);
check('fill dedupes vs property-platforms (name, URL and id)',
  m.PROPERTY_EUROPE_FILL.every((p) =>
    !base.PROPERTY_PLATFORMS_ALL.some((b) =>
      b.name.toLowerCase() === p.name.toLowerCase() ||
      b.officialUrl === p.officialUrl || b.id === p.id)));
check('fill internally unique (name, URL, id)',
  ['name', 'officialUrl', 'id'].every((k) =>
    new Set(m.PROPERTY_EUROPE_FILL.map((p) => p[k])).size ===
    m.PROPERTY_EUROPE_FILL.length));
check('all https official link-out catalog, Europe only, terms honest',
  m.PROPERTY_EUROPE_FILL.every((p) => p.officialUrl.startsWith('https://') &&
    p.region === 'Europe' && p.access === 'LINK_OUT' && p.state === 'CATALOG' &&
    p.townScope === 'TOWN_SEARCH' && p.licenceTerms.includes('no scraping') &&
    p.verified === 'DISCOVERED_2026-12-30'));
check('base Europe GAP (Iceland) filled with 2 portals',
  base.PROPERTY_GAP_COUNTRIES.some((g) => g.country === 'Iceland') &&
  m.europePlatformsForCountry('Iceland').length === 2);
check('countries missing from base now covered (Andorra/Kosovo/Monaco)',
  ['Andorra', 'Kosovo', 'Monaco'].every((c) =>
    !(c in base.PROPERTY_COUNTRY_REGION) &&
    m.europePlatformsForCountry(c).length >= 1));
check('microstate gaps stay named GAP, uncovered, never zero',
  m.PROPERTY_EUROPE_GAP_COUNTRIES.length === 3 &&
  m.PROPERTY_EUROPE_GAP_COUNTRIES.every((g) => g.state === 'GAP' &&
    g.note.includes('NOT_CONNECTED') && g.note.includes('never zero') &&
    m.europePlatformsForCountry(g.country).length === 0));
const counts = m.propertyEuropeCounts();
check('counts: wired 0, catalog after = before + fill, sums hold',
  counts.wired === 0 &&
  counts.catalogAfter === counts.catalogBefore + counts.fill &&
  counts.byCountry.reduce((a, c) => a + c.after, 0) ===
    counts.catalogAfter + counts.fadedBefore &&
  counts.countriesCoveredAfter + counts.gapAfter === counts.countries &&
  counts.byCountry.every((c) => c.before + c.fill === c.after));
check('counts match base module Europe row (90 catalog / 0 faded / 1 gap)',
  counts.catalogBefore === base.propertyPlatformCounts().byRegion.Europe.catalog &&
  counts.fadedBefore === base.propertyPlatformCounts().byRegion.Europe.faded &&
  counts.gapBefore === base.propertyPlatformCounts().byRegion.Europe.gap);
check('every fill country gains portals; merged view deduped by URL',
  [...new Set(m.PROPERTY_EUROPE_FILL.map((p) => p.country))].every((c) => {
    const merged = m.europePlatformsForCountry(c);
    return merged.length ===
      counts.byCountry.find((x) => x.country === c).after &&
      new Set(merged.map((p) => p.officialUrl)).size === merged.length;
  }));
check('thin-after countries named, not padded (Slovenia/North Macedonia/Moldova in)',
  ['Slovenia', 'North Macedonia', 'Moldova'].every((c) =>
    counts.thinAfter.includes(c)) &&
  counts.thinAfter.every((c) =>
    counts.byCountry.find((x) => x.country === c).after < 3));
const src = readFileSync('src/property-europe-fill.ts', 'utf8');
check('source imports base module, holds no listings, runs no fetch',
  src.includes("from './property-platforms'") && !src.includes('fetch('));
console.log('counts', JSON.stringify({
  wired: counts.wired, catalogBefore: counts.catalogBefore,
  fadedBefore: counts.fadedBefore, gapBefore: counts.gapBefore,
  fill: counts.fill, catalogAfter: counts.catalogAfter,
  gapAfter: counts.gapAfter, countries: counts.countries,
  countriesCoveredAfter: counts.countriesCoveredAfter,
  fillCountries: new Set(m.PROPERTY_EUROPE_FILL.map((p) => p.country)).size,
  thinAfter: counts.thinAfter,
}));
finish(report);
