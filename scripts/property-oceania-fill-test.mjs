import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('property-oceania-fill');
const m = await loadBundled('src/property-oceania-fill.ts', 'property-oceania-fill');
const pp = await loadBundled('src/property-platforms.ts', 'property-platforms-oceania');

check('validate clean', m.validatePropertyOceaniaFill().length === 0,
  m.validatePropertyOceaniaFill().join('; '));
check('no scraping + execution disabled',
  m.PROPERTY_OCEANIA_FILL_NO_SCRAPING === true &&
  m.PROPERTY_OCEANIA_FILL_CAN_EXECUTE === false);
check('existing Oceania referenced from property-platforms, not re-typed',
  m.OCEANIA_EXISTING_REFERENCED.length ===
    pp.PROPERTY_PLATFORMS_ALL.filter((p) => p.region === 'Oceania').length &&
  m.OCEANIA_EXISTING_REFERENCED.length === 7 &&
  ['Domain', 'realestate.com.au', 'Rent.com.au', 'Flatmates Australia',
   'OneRoof', 'Trade Me Property', 'Realestate.co.nz']
    .every((n) => m.OCEANIA_EXISTING_REFERENCED.some((p) => p.name === n)));
check('original Oceania gaps derived (7 named slots)',
  JSON.stringify([...m.OCEANIA_ORIGINAL_GAPS].sort()) === JSON.stringify(
    ['Fiji', 'Kiribati', 'Papua New Guinea', 'Samoa',
     'Solomon Islands', 'Tonga', 'Vanuatu']));
check('fill rows duplicate nothing existing (name or URL, whole catalogue)',
  m.PROPERTY_OCEANIA_FILL.every((p) =>
    !pp.PROPERTY_PLATFORMS_ALL.some((r) =>
      r.name.toLowerCase() === p.name.toLowerCase() ||
      r.officialUrl === p.officialUrl)));
check('fill internally deduped by name, URL and id',
  new Set(m.PROPERTY_OCEANIA_FILL.map((p) => p.name.toLowerCase())).size ===
    m.PROPERTY_OCEANIA_FILL.length &&
  new Set(m.PROPERTY_OCEANIA_FILL.map((p) => p.officialUrl)).size ===
    m.PROPERTY_OCEANIA_FILL.length &&
  new Set(m.PROPERTY_OCEANIA_FILL.map((p) => p.id)).size ===
    m.PROPERTY_OCEANIA_FILL.length);
check('all https official links, access/state/terms/scope flags honest',
  m.PROPERTY_OCEANIA_FILL.every((p) => p.officialUrl.startsWith('https://') &&
    p.region === 'Oceania' && p.source === 'OCEANIA_FILL' &&
    ['PORTAL', 'AGENCY', 'AGGREGATOR', 'CLASSIFIEDS',
     'OFFICIAL_DATA', 'DATA_PROVIDER'].includes(p.scope) &&
    (p.access === 'LINK_OUT' ? p.state === 'CATALOG' : p.state === 'FADED') &&
    (p.scope !== 'DATA_PROVIDER' || p.state === 'FADED') &&
    p.licenceTerms.includes('no scraping')));
const status = m.oceaniaEntityStatus();
const byEntity = Object.fromEntries(status.map((s) => [s.entity, s]));
check('25 entities mapped: 14 sovereign + 2 free association + 9 territory',
  status.length === 25 &&
  status.filter((s) => s.kind === 'SOVEREIGN').length === 14 &&
  status.filter((s) => s.kind === 'FREE_ASSOCIATION').length === 2 &&
  status.filter((s) => s.kind === 'TERRITORY').length === 9);
check('6 of 7 original gaps filled; Kiribati stays an honest gap',
  ['Fiji', 'Papua New Guinea', 'Samoa', 'Tonga', 'Vanuatu', 'Solomon Islands']
    .every((c) => byEntity[c].state === 'CATALOG' && byEntity[c].fillCatalog >= 1) &&
  byEntity.Kiribati.state === 'GAP' && byEntity.Kiribati.wasOriginalGap);
check('newly mapped entities covered where a portal/agency was found',
  ['French Polynesia', 'New Caledonia', 'Guam', 'Cook Islands', 'American Samoa']
    .every((c) => byEntity[c].state === 'CATALOG' && !byEntity[c].wasOriginalGap));
check('gap entities: named, reasoned, NOT_CONNECTED, never zero, no catalog rows',
  m.OCEANIA_GAP_ENTITIES.length === 12 &&
  m.OCEANIA_GAP_ENTITIES.every((g) => g.state === 'GAP' &&
    g.existingCatalog + g.fillCatalog === 0 &&
    g.note.includes('NOT_CONNECTED') && g.note.includes('never zero') &&
    g.note.length > 80) &&
  ['Kiribati', 'Tuvalu', 'Nauru', 'Palau', 'Marshall Islands',
   'Federated States of Micronesia', 'Niue', 'Wallis and Futuna',
   'Northern Mariana Islands', 'Tokelau', 'Norfolk Island',
   'Pitcairn Islands']
    .every((c) => byEntity[c].state === 'GAP'));
check('small-island scope honesty: agency/aggregator never labelled PORTAL',
  m.oceaniaFillForEntity('Tonga').every((p) => p.scope !== 'PORTAL') &&
  m.oceaniaFillForEntity('Cook Islands')
    .some((p) => p.scope === 'AGENCY') &&
  m.PROPERTY_OCEANIA_FILL.filter((p) => p.scope === 'AGENCY')
    .every((p) => p.note.includes('not a national') ||
      p.note.includes('not a public') || p.note.includes('agency')));
const { platforms, entities } = m.propertyOceaniaFillCounts();
check('platform counts: wired 0, existing 7 + fill catalog, faded inert, sums',
  platforms.wired === 0 && platforms.existingCatalog === 7 &&
  platforms.catalog === platforms.existingCatalog + platforms.fillCatalog &&
  platforms.catalog + platforms.faded === platforms.total &&
  platforms.fillCatalog + platforms.faded === m.PROPERTY_OCEANIA_FILL.length &&
  platforms.faded === 5);
check('entity counts separate from platforms: covered + gap = 25',
  entities.covered + entities.gap === entities.total && entities.total === 25 &&
  entities.covered === 13 && entities.gap === 12 &&
  entities.originalGaps === 7 && entities.originalGapsFilled === 6);
check('AU/NZ depth: missing portals added, faded data routes inert',
  ['View.com.au', 'Homely', 'Allhomes', 'reiwa.com', 'OnTheHouse',
   'homes.co.nz', 'HouGarden', 'myRent']
    .every((n) => m.PROPERTY_OCEANIA_FILL
      .some((p) => p.name === n && p.state === 'CATALOG')) &&
  ['CoreLogic Australia', 'SQM Research', 'PropertyValue.co.nz', 'QV', 'Relab']
    .every((n) => m.PROPERTY_OCEANIA_FILL
      .some((p) => p.name === n && p.state === 'FADED' && p.access !== 'LINK_OUT')));
const suva = m.searchOceaniaPropertyByTown('Suva', 'Fiji');
check('search-by-town Suva/Fiji: fill link-outs with owner-tap instruction',
  suva.state === 'CATALOG' &&
  suva.matches.some((p) => p.name === 'Property.com.fj') &&
  suva.matches.filter((p) => p.state === 'CATALOG')
    .every((p) => p.ownerTap.includes('Suva') && p.ownerTap.includes(p.officialUrl)));
const sydney = m.searchOceaniaPropertyByTown('Sydney', 'Australia');
check('search-by-town Sydney/Australia: existing + fill, faded last and inert',
  sydney.matches.some((p) => p.name === 'Domain' && p.scope === 'EXISTING_REFERENCED') &&
  sydney.matches.some((p) => p.name === 'View.com.au') &&
  sydney.matches.at(-1).state === 'FADED' &&
  sydney.matches.filter((p) => p.state === 'FADED')
    .every((p) => p.ownerTap.includes('Faded inert')));
const gap = m.searchOceaniaPropertyByTown('Tarawa', 'Kiribati');
check('search-by-town gap entity honest (no matches invented)',
  gap.state === 'GAP' && gap.matches.length === 0 &&
  gap.note.includes('NOT_CONNECTED') && gap.note.includes('never zero'));
check('search-by-town unmapped entity + empty town claim nothing',
  m.searchOceaniaPropertyByTown('Nowhere', 'Atlantis').state === 'UNMAPPED' &&
  m.searchOceaniaPropertyByTown('  ', 'Fiji').note.includes('nothing searched'));
const src = readFileSync('src/property-oceania-fill.ts', 'utf8');
check('source imports owner instead of duplicating, and fetches nothing',
  src.includes("from './property-platforms'") && !src.includes('fetch(') &&
  !src.includes('https://www.domain.com.au') &&
  !src.includes('https://www.realestate.com.au'));
console.log('counts', JSON.stringify({ platforms, entities,
  fillRows: m.PROPERTY_OCEANIA_FILL.length,
  byScope: Object.fromEntries([...new Set(m.PROPERTY_OCEANIA_FILL.map((p) => p.scope))]
    .map((s) => [s, m.PROPERTY_OCEANIA_FILL.filter((p) => p.scope === s).length])),
  covered: status.filter((s) => s.state === 'CATALOG').map((s) => s.entity),
  gaps: m.OCEANIA_GAP_ENTITIES.map((g) => g.entity) }));
finish(report);
