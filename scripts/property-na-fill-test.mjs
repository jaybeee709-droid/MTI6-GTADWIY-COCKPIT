import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('property-na-fill');
const m = await loadBundled('src/property-na-fill.ts', 'property-na-fill');
const base = await loadBundled('src/property-platforms.ts', 'property-platforms-na');

check('validate clean', m.validatePropertyNaFill().length === 0);
check('no scraping + execution disabled + dated verification',
  m.PROPERTY_NA_FILL_NO_SCRAPING === true &&
  m.PROPERTY_NA_FILL_CAN_EXECUTE === false &&
  m.PROPERTY_NA_FILL_VERIFIED_ON === '2026-12-30');
check('additions duplicate nothing in base (name or URL)',
  m.PROPERTY_NA_ADDITIONS.every((p) =>
    !base.PROPERTY_PLATFORMS_ALL.some((b) =>
      b.name.toLowerCase() === p.name.toLowerCase() || b.officialUrl === p.officialUrl)));
check('additions are NA-only, https, dated evidence, licence flags honest',
  m.PROPERTY_NA_ADDITIONS.every((p) =>
    m.PROPERTY_NA_COUNTRIES.includes(p.country) && p.region === 'North America' &&
    p.officialUrl.startsWith('https://') && p.evidence.includes('Dec 30 2026') &&
    p.scrapingProhibited === true && p.redistributionAllowed === false &&
    p.licenceTerms.includes('no scraping') &&
    (p.access === 'LINK_OUT'
      ? p.state === 'CATALOG' && p.licence === 'LINK_OUT_ONLY'
      : p.state === 'FADED' && ['KEYED_API', 'PARTNER_AGREEMENT'].includes(p.licence))));
check('named fills present per country',
  ['Apartment List', 'RentHop', 'StreetEasy', 'MHVillage', 'Kijiji',
   'RentFaster.ca', 'Bode', 'Segundamano.mx']
    .every((n) => m.PROPERTY_NA_ADDITIONS.some((p) => p.name === n && p.state === 'CATALOG')));
check('faded keyed/partner rows inert (RentCast/ATTOM/CREA DDF, MLS flag on DDF)',
  ['RentCast', 'ATTOM', 'REALTOR.ca DDF'].every((n) =>
    m.PROPERTY_NA_ADDITIONS.some((p) => p.name === n && p.state === 'FADED')) &&
  m.PROPERTY_NA_ADDITIONS.find((p) => p.name === 'REALTOR.ca DDF').mlsRestricted === true &&
  m.PROPERTY_NA_ADDITIONS.find((p) => p.name === 'REALTOR.ca DDF').licence === 'PARTNER_AGREEMENT');
check('Land.com referenced from gps-providers, not re-added',
  m.PROPERTY_NA_REFERENCED_NOT_ADDED.landComInGpsProviders === true &&
  !m.PROPERTY_NA_ADDITIONS.some((p) => p.name === 'Land.com'));
check('corrections name the duplicate Encuentra24 URL + liv.rent/Zumper/Guatemala',
  m.PROPERTY_NA_CORRECTIONS.some((c) => c.target === 'Encuentra24 Panama' &&
    c.corrected === 'https://www.encuentra24.com/panama-en/') &&
  m.PROPERTY_NA_CORRECTIONS.some((c) => c.target === 'liv.rent' && c.corrected === 'REGION_SEARCH') &&
  m.PROPERTY_NA_CORRECTIONS.some((c) => c.target === 'Zumper') &&
  m.PROPERTY_NA_CORRECTIONS.some((c) => c.current.includes('Guatemala absent')));
const c = m.propertyNaCounts();
check('counts: base NA pinned, additions + corrected sum, wired/gap honestly 0',
  c.base.catalog === 32 && c.base.faded === 6 && c.base.gap === 0 && c.base.total === 38 &&
  c.additions.catalog + c.additions.faded === c.additions.total &&
  c.additions.total === m.PROPERTY_NA_ADDITIONS.length &&
  c.corrected.catalog === c.base.catalog + c.additions.catalog &&
  c.corrected.faded === c.base.faded + c.additions.faded &&
  c.corrected.wired === 0 && c.corrected.gap === 0 &&
  c.corrected.catalog + c.corrected.faded === c.corrected.total &&
  Object.values(c.byCountry).reduce((a, x) => a + x.corrected, 0) === c.corrected.total &&
  Object.keys(c.byCountry).length === 5);
const bronx = m.searchPropertyNaByTown('Bronx', 'USA');
check('search-by-town Bronx/USA: base + fill town-scope, region-only excluded, link-out tap',
  ['Zillow', 'HotPads', 'Apartments.com', 'Apartment List', 'MHVillage']
    .every((n) => bronx.matches.some((p) => p.name === n)) &&
  !bronx.matches.some((p) => ['StreetEasy', 'RentHop', 'Kijiji'].includes(p.name)) &&
  bronx.matches.filter((p) => p.state === 'CATALOG')
    .every((p) => p.ownerTap.includes('Bronx') && p.ownerTap.includes(p.officialUrl)) &&
  bronx.matches.filter((p) => p.state === 'FADED')
    .every((p) => p.ownerTap.includes('Faded inert')));
check('search-by-town Toronto/Canada + empty town searches nothing',
  m.searchPropertyNaByTown('Toronto', 'Canada').matches
    .some((p) => p.name === 'Kijiji') &&
  m.searchPropertyNaByTown('  ', 'USA').note.includes('nothing searched'));
const src = readFileSync('src/property-na-fill.ts', 'utf8');
check('source imports base owners, fetches nothing, edits no shared file',
  src.includes("from './property-platforms'") && src.includes("from './gps-providers'") &&
  !src.includes('fetch('));
console.log('counts', JSON.stringify(c));
finish(report);
