import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('exterior-towns');
const m = await loadBundled('src/exterior-towns.ts', 'exterior-towns');
const pp = await loadBundled('src/property-platforms.ts', 'property-platforms-et');

check('validate clean', m.validateExteriorTowns().length === 0);
check('no scraping + execution disabled',
  m.EXTERIOR_TOWNS_NO_SCRAPING === true && m.EXTERIOR_TOWNS_CAN_EXECUTE === false);
check('honesty note: platform counts, not listings; UNKNOWN never zero',
  m.EXTERIOR_TOWNS_NOTE.includes('not listings') &&
  m.EXTERIOR_TOWNS_NOTE.includes('NO_DATA') &&
  m.EXTERIOR_TOWNS_NOTE.includes('never zero'));

/* Panel shape + Bronx pilot first. */
check('Bronx first, panel-shaped (id/label/region/country/counts)',
  m.EXTERIOR_TOWNS[0].id === 'usa:bronx' &&
  m.EXTERIOR_TOWNS.every((t) => t.id && t.label && t.region && t.country &&
    typeof t.panelCounts.wired === 'number' &&
    typeof t.panelCounts.catalog === 'number' &&
    typeof t.panelCounts.gap === 'number'));

/* Dedupe: ids + normalized town+country unique in the seed set. */
check('seed towns deduped (unique ids and town+country keys)',
  new Set(m.EXTERIOR_TOWNS.map((t) => t.id)).size === m.EXTERIOR_TOWNS.length &&
  new Set(m.EXTERIOR_TOWNS.map((t) => m.exteriorTownKey(t.label, t.country))).size ===
    m.EXTERIOR_TOWNS.length);
const fromPlaces = m.exteriorTownsFromPlaces([
  { town: 'Bronx', country: 'United States' },      // alias + dup of seed
  { town: 'Sao Paulo', country: 'Brazil' },          // diacritic dup of São Paulo
  { town: 'são paulo', country: 'Brazil' },          // case/diacritic dup (adapter drops)
  { town: 'Yonkers', country: 'USA' },               // genuinely new
  { town: '  ', country: 'USA' },                    // blank dropped
]);
const merged = m.mergeExteriorTowns(m.EXTERIOR_TOWNS, fromPlaces.towns);
check('merge dedupes alias/diacritic/case duplicates, keeps new town, counts drops',
  fromPlaces.duplicatesDropped === 1 && merged.duplicatesDropped === 2 &&
  merged.towns.length === m.EXTERIOR_TOWNS.length + 1 &&
  merged.towns[0].id === 'usa:bronx' &&
  merged.towns.some((t) => t.id === 'usa:yonkers' && t.source === 'TOWN_CATALOG'));

/* Counts derived from property platforms by country, not typed. */
check('every town counts = platforms for its country (recomputed)',
  m.EXTERIOR_TOWNS.every((t) => {
    const local = pp.platformsForCountry(t.country);
    return t.counts.wired === local.filter((p) => p.state === 'WIRED').length &&
      t.counts.catalog === local.filter((p) => p.state === 'CATALOG').length &&
      t.counts.faded === local.filter((p) => p.state === 'FADED').length &&
      t.counts.gap === (local.length === 0 ? 1 : 0) &&
      t.counts.wired + t.counts.catalog + t.counts.faded + t.counts.gap === t.counts.total &&
      JSON.stringify(t.platformIds) === JSON.stringify(local.map((p) => p.id));
  }));
check('wired honestly 0 everywhere (no licensed feed connected)',
  m.EXTERIOR_TOWNS.every((t) => t.counts.wired === 0 && t.panelCounts.wired === 0));
check('panelCounts folds faded into catalog; counts keep faded separate',
  m.EXTERIOR_TOWNS.every((t) =>
    t.panelCounts.catalog === t.counts.catalog + t.counts.faded &&
    t.panelCounts.gap === t.counts.gap));
check('global platforms named per town, not folded into town counts',
  m.EXTERIOR_TOWNS.every((t) =>
    t.globalPlatformCount === pp.platformsForCountry('Global').length &&
    !t.platformIds.some((id) =>
      pp.platformsForCountry('Global').some((p) => p.id === id))));

/* Coverage: every mapped country has a town; gap stays gap. */
const townCountries = new Set(m.EXTERIOR_TOWNS.map((t) => t.country));
check('starter town for every mapped country except Global',
  Object.keys(pp.PROPERTY_COUNTRY_REGION)
    .filter((c) => c !== 'Global')
    .every((c) => townCountries.has(c)) && !townCountries.has('Global'));
check('gap countries: GAP towns, NOT_CONNECTED, listings UNKNOWN never zero',
  pp.PROPERTY_GAP_COUNTRIES.every((g) =>
    m.exteriorTownsForCountry(g.country).length >= 1 &&
    m.exteriorTownsForCountry(g.country).every((t) =>
      t.state === 'GAP' && t.counts.gap === 1 && t.counts.catalog === 0 &&
      t.note.includes('NOT_CONNECTED') && t.note.includes('never zero'))));
check('covered towns are CATALOG with town-searchable platforms named',
  m.EXTERIOR_TOWNS.filter((t) => t.state === 'CATALOG')
    .every((t) => t.counts.catalog > 0 && t.counts.gap === 0 &&
      t.townSearchablePlatformIds.length <= t.platformIds.length) &&
  m.exteriorTownsForCountry('USA').some((t) => t.label === 'Bronx') &&
  m.exteriorTownsForCountry('united kingdom').some((t) => t.label === 'London'));

/* Rollup honesty: platforms once per country + global once. */
const roll = m.exteriorTownCounts();
const totals = pp.propertyPlatformCounts().totals;
check('rollup towns/countries sum; covered+gap = countries',
  roll.byCountry.reduce((a, c) => a + c.towns, 0) === roll.towns &&
  roll.towns === m.EXTERIOR_TOWNS.length &&
  roll.countriesCovered + roll.countriesGap === roll.countries &&
  Object.values(roll.byRegion).reduce((a, r) => a + r.towns, 0) === roll.towns);
check('rollup platforms reconcile with property-platforms totals (no per-town multiply)',
  roll.platforms.wired === totals.wired &&
  roll.platforms.catalog + roll.platforms.faded + roll.platforms.global ===
    pp.PROPERTY_PLATFORMS_ALL.length &&
  roll.platforms.gap === pp.PROPERTY_GAP_COUNTRIES.length &&
  roll.countriesGap === pp.PROPERTY_GAP_COUNTRIES.length);

/* Search + adapter honesty for uncatalogued places. */
check('search finds towns case/diacritic-insensitively; empty query finds nothing',
  m.searchExteriorTowns('bronx')[0]?.id === 'usa:bronx' &&
  m.searchExteriorTowns('sao paulo').some((t) => t.country === 'Brazil') &&
  m.searchExteriorTowns('  ').length === 0);
const unknown = m.exteriorTownsFromPlaces([{ town: 'Nowhere', country: 'Atlantis' }]).towns[0];
check('uncatalogued country from catalog adapter is honest GAP, not zero listings',
  unknown.state === 'GAP' && unknown.counts.gap === 1 &&
  unknown.note.includes('NOT_CONNECTED') && unknown.note.includes('never zero'));

const src = readFileSync('src/exterior-towns.ts', 'utf8');
check('source derives from property-platforms; no fetch; no camera-catalog import',
  src.includes("from './property-platforms'") && !src.includes('fetch(') &&
  !src.includes("from './town-cameras'"));
console.log('counts', JSON.stringify({
  towns: roll.towns, countries: roll.countries,
  countriesCovered: roll.countriesCovered, countriesGap: roll.countriesGap,
  platforms: roll.platforms, byRegion: roll.byRegion,
}));
finish(report);
