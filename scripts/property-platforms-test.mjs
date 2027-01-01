import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('property-platforms');
const m = await loadBundled('src/property-platforms.ts', 'property-platforms');
const gps = await loadBundled('src/gps-providers.ts', 'gps-providers-pp');
const fs = await loadBundled('src/for-sale-listings.ts', 'for-sale-listings-pp');

check('validate clean', m.validatePropertyPlatforms().length === 0);
check('no scraping + execution disabled',
  m.PROPERTY_PLATFORMS_NO_SCRAPING === true && m.PROPERTY_PLATFORMS_CAN_EXECUTE === false);
check('named platforms present (Trulia/HotPads/Zillow/Realtor/Redfin/Apartments.com)',
  ['Trulia', 'HotPads', 'Zillow', 'Realtor.com', 'Redfin', 'Apartments.com']
    .every((n) => m.PROPERTY_PLATFORMS_ALL.some((p) => p.name === n)));
check('referenced derived from gps-providers, not re-typed',
  m.PROPERTY_PLATFORMS_REFERENCED.length ===
    gps.HOUSE_PORTALS_BY_COUNTRY.reduce((a, c) => a + c.portals.length, 0) &&
  m.PROPERTY_PLATFORMS_REFERENCED.every((p) => p.source === 'REFERENCED_GPS_PROVIDERS'));
check('for-sale referenced; business sources named, not counted',
  JSON.stringify(m.PROPERTY_FOR_SALE_REFERENCED.houseSourceIds) ===
    JSON.stringify(fs.FOR_SALE_SOURCES.filter((s) => s.kind === 'house').map((s) => s.id)) &&
  m.PROPERTY_FOR_SALE_REFERENCED.businessSourceIdsNotCounted.length === 3 &&
  !m.PROPERTY_PLATFORMS_ALL.some((p) => ['LoopNet', 'BizBuySell', 'BizQuest'].includes(p.name)));
check('new rows duplicate nothing existing (name or URL)',
  m.PROPERTY_PLATFORMS_NEW.every((p) =>
    !m.PROPERTY_PLATFORMS_REFERENCED.some((r) =>
      r.name.toLowerCase() === p.name.toLowerCase() || r.officialUrl === p.officialUrl) &&
    !fs.FOR_SALE_SOURCES.some((s) => s.officialUrl === p.officialUrl)));
check('all https official links, access/state/terms flags honest',
  m.PROPERTY_PLATFORMS_ALL.every((p) => p.officialUrl.startsWith('https://') &&
    ['LINK_OUT', 'KEYED', 'PARTNER', 'KEYED_OR_PARTNER'].includes(p.access) &&
    (p.access === 'LINK_OUT' ? p.state === 'CATALOG' : p.state === 'FADED') &&
    p.licenceTerms.includes('no scraping') &&
    ['TOWN_SEARCH', 'REGION_SEARCH', 'COUNTRY_ONLY'].includes(p.townScope)));
check('worldwide: every region has catalog platforms',
  ['North America', 'Latin America & Caribbean', 'Europe', 'Africa',
   'Middle East', 'Asia-Pacific', 'Oceania', 'Global']
    .every((r) => m.platformsForRegion(r).some((p) => p.state === 'CATALOG')));
const { byRegion, totals } = m.propertyPlatformCounts();
check('counts per region wired/catalog/faded/gap sum to totals',
  Object.values(byRegion).every((c) => c.wired + c.catalog + c.faded + c.gap === c.total) &&
  totals.wired + totals.catalog + totals.faded + totals.gap === totals.total &&
  Object.values(byRegion).reduce((a, c) => a + c.total, 0) === totals.total);
check('wired honestly 0; catalog+faded = all platforms; gap = gap rows',
  totals.wired === 0 &&
  totals.catalog + totals.faded === m.PROPERTY_PLATFORMS_ALL.length &&
  totals.gap === m.PROPERTY_GAP_COUNTRIES.length && totals.faded >= 5);
check('gap countries uncovered + NOT_CONNECTED, never zero',
  m.PROPERTY_GAP_COUNTRIES.every((g) => g.state === 'GAP' &&
    g.note.includes('NOT_CONNECTED') && g.note.includes('never zero') &&
    m.platformsForCountry(g.country).length === 0));
const bronx = m.searchPropertyPlatformsByTown('Bronx', { country: 'USA' });
check('search-by-town Bronx/USA: local + referenced, no foreign local, link-out instruction',
  bronx.state === 'CATALOG' &&
  ['HotPads', 'Apartments.com', 'Zillow', 'Trulia', 'Realtor.com', 'Redfin']
    .every((n) => bronx.matches.some((p) => p.name === n)) &&
  !bronx.matches.some((p) => p.name === 'Rightmove') &&
  bronx.matches.filter((p) => p.state === 'CATALOG')
    .every((p) => p.ownerTap.includes('Bronx') && p.ownerTap.includes(p.officialUrl)));
const rent = m.searchPropertyPlatformsByTown('Leeds', { country: 'United Kingdom', kind: 'RENT' });
check('search-by-town kind filter (Leeds rent: OpenRent in, sale-only out)',
  rent.matches.some((p) => p.name === 'OpenRent') &&
  !rent.matches.some((p) => p.kind === 'SALE'));
const gap = m.searchPropertyPlatformsByTown('Port-au-Prince', { country: 'Haiti' });
check('search-by-town gap country honest (global link-outs only, gap named if none)',
  gap.matches.every((p) => p.country === 'Global') &&
  m.PROPERTY_GAP_COUNTRIES.some((g) => g.country === 'Haiti'));
check('search-by-town no country narrows by instruction, empty town searches nothing',
  m.searchPropertyPlatformsByTown('Springfield').note.includes('pass a country') &&
  m.searchPropertyPlatformsByTown('  ').note.includes('nothing searched'));
const src = readFileSync('src/property-platforms.ts', 'utf8');
check('source imports owners instead of duplicating their rows',
  src.includes("from './gps-providers'") && src.includes("from './for-sale-listings'") &&
  !src.includes('fetch('));
console.log('counts', JSON.stringify({ totals, byRegion,
  newPlatforms: m.PROPERTY_PLATFORMS_NEW.length,
  referenced: m.PROPERTY_PLATFORMS_REFERENCED.length,
  countriesCovered: new Set(m.PROPERTY_PLATFORMS_ALL.map((p) => p.country)).size }));
finish(report);
