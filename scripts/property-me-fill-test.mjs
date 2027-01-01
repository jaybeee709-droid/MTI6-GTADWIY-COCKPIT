import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('property-me-fill');
const m = await loadBundled('src/property-me-fill.ts', 'property-me-fill');
const pp = await loadBundled('src/property-platforms.ts', 'property-platforms-me');

check('validate clean', m.validatePropertyMeFill().length === 0,
  m.validatePropertyMeFill().join('; '));
check('no scraping + execution disabled',
  m.PROPERTY_ME_NO_SCRAPING === true && m.PROPERTY_ME_CAN_EXECUTE === false);
check('scope is 17 Middle East countries incl. Palestine/Yemen/Syria',
  m.PROPERTY_ME_COUNTRIES.length === 17 &&
  ['Palestine', 'Yemen', 'Syria', 'UAE', 'Saudi Arabia', 'Turkey', 'Egypt', 'Cyprus']
    .every((c) => m.PROPERTY_ME_COUNTRIES.includes(c)));
check('existing derived from property-platforms, not re-typed',
  m.PROPERTY_ME_EXISTING.length ===
    pp.PROPERTY_PLATFORMS_ALL.filter((p) => m.PROPERTY_ME_COUNTRIES.includes(p.country)).length &&
  m.PROPERTY_ME_EXISTING.every((p) => pp.PROPERTY_PLATFORMS_ALL.includes(p) ||
    pp.PROPERTY_PLATFORMS_ALL.some((q) => q.name === p.name && q.officialUrl === p.officialUrl)));
check('new rows duplicate nothing existing (name or URL, whole catalogue)',
  m.PROPERTY_ME_NEW.every((p) =>
    !pp.PROPERTY_PLATFORMS_ALL.some((r) =>
      r.name.toLowerCase() === p.name.toLowerCase() || r.officialUrl === p.officialUrl)));
check('no internal duplicates (name or URL)',
  new Set(m.PROPERTY_ME_ALL.map((p) => p.name.toLowerCase())).size === m.PROPERTY_ME_ALL.length &&
  new Set(m.PROPERTY_ME_ALL.map((p) => p.officialUrl)).size === m.PROPERTY_ME_ALL.length);
check('all https official links, access/state/terms flags honest',
  m.PROPERTY_ME_NEW.every((p) => p.officialUrl.startsWith('https://') &&
    (p.access === 'LINK_OUT' ? p.state === 'CATALOG' : p.state === 'FADED') &&
    p.licenceTerms.includes('no scraping') && p.townScope === 'TOWN_SEARCH'));
check('faded is Iran-only (Sheypoor/Kilid, matching Divar gate)',
  m.PROPERTY_ME_NEW.filter((p) => p.state === 'FADED')
    .every((p) => p.country === 'Iran') &&
  m.PROPERTY_ME_NEW.filter((p) => p.state === 'FADED').length === 2);
check('gap countries closed: Palestine/Yemen/Syria now covered',
  ['Palestine', 'Yemen', 'Syria'].every((c) =>
    m.PROPERTY_ME_NEW.some((p) => p.country === c)) &&
  ['Yemen', 'Syria'].every((c) =>
    pp.PROPERTY_GAP_COUNTRIES.some((g) => g.country === c)));
check('verified exclusions not added (Zingat/Hurriyet redirect to Hepsiemlak)',
  !m.PROPERTY_ME_NEW.some((p) => ['Zingat', 'Hurriyet Emlak'].includes(p.name)) &&
  m.PROPERTY_ME_EXCLUDED.length === 4 &&
  m.PROPERTY_ME_EXISTING.some((p) => p.name === 'Hepsiemlak'));
const c = m.propertyMeCounts();
check('counts sum: existing + newCatalog + newFaded = totalAfter = all',
  c.existing + c.newCatalog + c.newFaded === c.totalAfter &&
  c.totalAfter === m.PROPERTY_ME_ALL.length &&
  Object.values(c.byCountry).reduce((a, r) => a + r.total, 0) === c.totalAfter);
check('wired honestly 0; gapBefore 3 (Palestine/Yemen/Syria) -> gapAfter 0',
  c.wired === 0 && c.gapBefore === 3 && c.gapAfter === 0);
check('every scope country covered after fill; Iraq/Turkey added 0 honestly',
  Object.values(c.byCountry).every((r) => r.total >= 1) &&
  c.byCountry.Iraq.added === 0 && c.byCountry.Turkey.added === 0 &&
  c.byCountry.Iraq.existing >= 1 && c.byCountry.Turkey.existing >= 1);
const src = readFileSync('src/property-me-fill.ts', 'utf8');
check('source imports owner catalogue instead of duplicating rows; no fetch',
  src.includes("from './property-platforms'") && !src.includes('fetch('));
console.log('counts', JSON.stringify(c));
finish(report);
