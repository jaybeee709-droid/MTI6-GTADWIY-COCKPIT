/* Property Oceania gap fill (Bot 7/30, Dec 30 2026).
 *
 * Fills the Oceania holes left by src/property-platforms.ts:
 * its GAP slots Fiji / Papua New Guinea / Samoa / Tonga /
 * Vanuatu / Solomon Islands / Kiribati, plus the Oceania
 * entities that file never mapped at all (Tuvalu, Nauru,
 * Palau, Marshall Islands, Federated States of Micronesia,
 * Cook Islands, Niue and the Pacific territories), and the
 * missing AU/NZ portals beyond Domain / realestate.com.au /
 * Rent.com.au / Flatmates / OneRoof / Trade Me Property /
 * Realestate.co.nz (those seven are REFERENCED from
 * property-platforms, never re-typed here).
 *
 * Official homepage links ONLY, owner tap opens the official
 * site and the town is entered there. NO scraping, no
 * listings, prices or counts are held in MTI6 (NO_DATA
 * in-app), nothing is fetched, signed up for, or keyed.
 * Small-island rows are labelled by scope (PORTAL vs AGENCY
 * vs AGGREGATOR vs CLASSIFIEDS) so a single agency site is
 * never dressed up as a national portal.
 *
 * States (availability law): WIRED = a licensed in-app data
 * feed is connected (none is: wired is honestly 0); CATALOG
 * = official link-out catalogued; FADED = keyed/partner/
 * paid-data route, readable but fully inert (no fetch,
 * paper, alerts, bots or analysis; tap explains what turns
 * it on); GAP = an entity with no portal catalogued in this
 * pass (NOT_CONNECTED; listings UNKNOWN, never zero — a gap
 * means "no portal found/catalogued", not "no homes").
 * Catalogue state is DISCOVERED Dec 30 2026, not
 * live-verified; terms must be re-read on the official site
 * before any wiring. Execution DISABLED. */
import {
  PROPERTY_GAP_COUNTRIES,
  PROPERTY_PLATFORMS_ALL,
  type PropertyAccess,
  type PropertyKind,
  type TownScope,
} from './property-platforms';

export const PROPERTY_OCEANIA_FILL_CAN_EXECUTE = false as const;
export const PROPERTY_OCEANIA_FILL_NO_SCRAPING = true as const;

export type OceaniaScope =
  | 'PORTAL' | 'AGENCY' | 'AGGREGATOR' | 'CLASSIFIEDS'
  | 'OFFICIAL_DATA' | 'DATA_PROVIDER';

export interface OceaniaPlatform {
  id: string;
  name: string;
  /** Oceania entity (country or territory) this row serves. */
  entity: string;
  region: 'Oceania';
  kind: PropertyKind;
  access: PropertyAccess;
  state: 'CATALOG' | 'FADED';
  townScope: TownScope;
  scope: OceaniaScope;
  officialUrl: string;
  licenceTerms: string;
  source: 'OCEANIA_FILL';
  note: string;
}

const LINK_TERMS =
  'Official link-out only; no scraping or automated extraction; listings/prices stay on the official site under its terms';
const FADED_TERMS =
  'Keyed/partner/paid licence required; faded inert until owner ruling + contract/key by owner tap + dated probe; no scraping';

/* Every Oceania entity in scope for this hunt: 14 sovereign
 * states, 2 self-governing states in free association, and
 * 9 territories. An entity is covered only if it has at
 * least one CATALOG row (existing referenced or fill); a
 * faded data route alone never covers an entity. */
export const OCEANIA_ENTITIES: Array<{
  entity: string;
  kind: 'SOVEREIGN' | 'FREE_ASSOCIATION' | 'TERRITORY';
}> = [
  ...['Australia', 'New Zealand', 'Fiji', 'Papua New Guinea',
    'Solomon Islands', 'Vanuatu', 'Samoa', 'Tonga', 'Kiribati',
    'Tuvalu', 'Nauru', 'Palau', 'Marshall Islands',
    'Federated States of Micronesia',
  ].map((entity) => ({ entity, kind: 'SOVEREIGN' as const })),
  ...['Cook Islands', 'Niue',
  ].map((entity) => ({ entity, kind: 'FREE_ASSOCIATION' as const })),
  ...['French Polynesia', 'New Caledonia', 'Wallis and Futuna',
    'Guam', 'American Samoa', 'Northern Mariana Islands',
    'Tokelau', 'Norfolk Island', 'Pitcairn Islands',
  ].map((entity) => ({ entity, kind: 'TERRITORY' as const })),
];

/* Referenced, not duplicated: derived live from the owning
 * module, so its Oceania rows are never re-typed here. */
export const OCEANIA_EXISTING_REFERENCED = PROPERTY_PLATFORMS_ALL
  .filter((p) => p.region === 'Oceania');
export const OCEANIA_ORIGINAL_GAPS = PROPERTY_GAP_COUNTRIES
  .filter((g) => g.region === 'Oceania')
  .map((g) => g.country);

/* New rows only: [name, entity, officialUrl, kind, scope,
 * access?, townScope?, note?]. Default LINK_OUT /
 * TOWN_SEARCH / CATALOG. Keyed/partner/paid rows are FADED. */
type Row = [string, string, string, PropertyKind, OceaniaScope,
  (PropertyAccess | undefined)?, (TownScope | undefined)?,
  (string | undefined)?];
const FILL_ROWS: Row[] = [
  /* Australia — portals beyond Domain / realestate.com.au */
  ['View.com.au', 'Australia', 'https://www.view.com.au/', 'SALE_AND_RENT', 'PORTAL'],
  ['Homely', 'Australia', 'https://www.homely.com.au/', 'SALE_AND_RENT', 'PORTAL'],
  ['Allhomes', 'Australia', 'https://www.allhomes.com.au/', 'SALE_AND_RENT', 'PORTAL',
    undefined, 'REGION_SEARCH', 'Canberra/ACT-strong portal (Domain group); enter the town on the official site'],
  ['reiwa.com', 'Australia', 'https://reiwa.com.au/', 'SALE_AND_RENT', 'PORTAL',
    undefined, 'REGION_SEARCH', 'Western Australia portal (REIWA); enter the town on the official site'],
  ['OnTheHouse', 'Australia', 'https://www.onthehouse.com.au/', 'HOMES', 'PORTAL',
    undefined, undefined, 'Sale/rent listings plus property research; values stay on the official site'],
  ['property.com.au', 'Australia', 'https://www.property.com.au/', 'HOMES', 'PORTAL',
    undefined, undefined, 'REA property research surface, distinct from realestate.com.au; link-out only'],
  ['CommercialRealEstate.com.au', 'Australia', 'https://www.commercialrealestate.com.au/', 'SALE_AND_RENT', 'PORTAL',
    undefined, undefined, 'Commercial/rural property portal (Domain group)'],
  ['realcommercial.com.au', 'Australia', 'https://www.realcommercial.com.au/', 'SALE_AND_RENT', 'PORTAL',
    undefined, undefined, 'Commercial property portal (REA group)'],
  ['Flatmate Finders', 'Australia', 'https://www.flatmatefinders.com.au/', 'ROOM_SHARE', 'PORTAL'],
  ['Gumtree Australia', 'Australia', 'https://www.gumtree.com.au/', 'SALE_AND_RENT', 'CLASSIFIEDS',
    undefined, undefined, 'General classifieds with a property section; private ads, verify on the official site'],
  /* New Zealand — beyond OneRoof / Trade Me / Realestate.co.nz */
  ['homes.co.nz', 'New Zealand', 'https://www.homes.co.nz/', 'SALE_AND_RENT', 'PORTAL',
    undefined, undefined, 'Trade Me-owned portal, distinct surface from Trade Me Property; link-out only'],
  ['HouGarden', 'New Zealand', 'https://www.hougarden.com/', 'SALE_AND_RENT', 'PORTAL',
    undefined, undefined, 'NZ + Australia portal (English/Chinese); filed under NZ, also searches AU towns'],
  ['myRent', 'New Zealand', 'https://www.myrent.co.nz/', 'RENT', 'PORTAL',
    undefined, undefined, 'Landlord rental listing/management platform; rentals stay on the official site'],
  /* Fiji — was GAP */
  ['Property.com.fj', 'Fiji', 'https://www.property.com.fj/', 'SALE_AND_RENT', 'PORTAL'],
  ['REALB NatPro', 'Fiji', 'https://realbfiji.com/index.php/natpro/', 'HOMES', 'OFFICIAL_DATA',
    undefined, 'REGION_SEARCH', 'Real Estate Agents Licensing Board national property sales database: historic sales data, not live listings'],
  /* Papua New Guinea — was GAP */
  ['Hausples', 'Papua New Guinea', 'https://www.hausples.com.pg/', 'SALE_AND_RENT', 'PORTAL'],
  /* Solomon Islands — was GAP */
  ['HausFinder', 'Solomon Islands', 'https://hausfinder.com.sb/', 'SALE_AND_RENT', 'PORTAL',
    undefined, 'REGION_SEARCH', 'Small/new Solomon Islands marketplace, DISCOVERED not live-verified; check listings on the official site'],
  /* Vanuatu — was GAP */
  ['Vanuatu Property Search', 'Vanuatu', 'https://vanuatupropertysearch.com/', 'SALE_AND_RENT', 'AGGREGATOR',
    undefined, 'REGION_SEARCH', 'Aggregator across Vanuatu agency sites; the listing itself stays with the original advertiser'],
  ['Island Property Vanuatu', 'Vanuatu', 'https://www.islandproperty.com/', 'SALE_AND_RENT', 'AGENCY',
    undefined, 'REGION_SEARCH', 'Port Vila agency site, not a national portal'],
  /* Samoa — was GAP */
  ['Samoa Homes', 'Samoa', 'https://samoahomes.ws/', 'SALE_AND_RENT', 'AGGREGATOR',
    undefined, 'REGION_SEARCH', 'Aggregator of Samoa agency listings, DISCOVERED not live-verified'],
  ['BuyRentSamoa', 'Samoa', 'https://buyrentsamoa.com/', 'SALE_AND_RENT', 'CLASSIFIEDS',
    undefined, 'REGION_SEARCH', 'Local marketplace incl. land/homes; also covers American Samoa'],
  ['Samoa Realty', 'Samoa', 'https://www.samoarealty.co/', 'SALE_AND_RENT', 'AGENCY',
    undefined, 'REGION_SEARCH', 'Apia agency site, not a national portal'],
  /* Tonga — was GAP */
  ['South Pacific Real Estate', 'Tonga', 'https://southpacificrealestate.to/', 'SALE', 'AGENCY',
    undefined, 'REGION_SEARCH', 'Tonga-focused agency/portal (leasehold market); not a national listings portal'],
  /* Territories / free association — never mapped before */
  ['Immobilier.pf', 'French Polynesia', 'https://www.immobilier.pf/', 'SALE_AND_RENT', 'PORTAL',
    undefined, 'REGION_SEARCH', 'Agency-listings portal for Tahiti/French Polynesia; enter the commune on the official site'],
  ['Petites-annonces.pf', 'French Polynesia', 'https://www.petites-annonces.pf/', 'SALE_AND_RENT', 'CLASSIFIEDS',
    undefined, 'REGION_SEARCH', 'General classifieds with property/rentals/flat-share sections'],
  ['Immocal.nc', 'New Caledonia', 'https://www.immocal.nc/', 'SALE_AND_RENT', 'PORTAL',
    undefined, 'REGION_SEARCH', 'New Caledonia property portal; enter the commune on the official site'],
  ['NeoImmo.nc', 'New Caledonia', 'https://neoimmo.nc/', 'SALE_AND_RENT', 'PORTAL',
    undefined, 'REGION_SEARCH', 'New Caledonia agency-listings portal, Nouméa-weighted'],
  ['Guam House Finder', 'Guam', 'https://guamhousefinder.com/', 'SALE_AND_RENT', 'AGENCY',
    undefined, 'REGION_SEARCH', 'Guam agency search site (MLS-fed claims stay on the official site); not a public MLS'],
  ['Cook Islands Real Estate', 'Cook Islands', 'https://www.cookislands-realestate.com/', 'SALE_AND_RENT', 'AGENCY',
    undefined, 'REGION_SEARCH', 'Rarotonga agency site (leasehold market), not a national portal'],
  ['Cook Islands Diaspora Investment Portal', 'Cook Islands', 'https://diasporainvestment.co.ck/', 'SALE', 'OFFICIAL_DATA',
    undefined, 'REGION_SEARCH', 'Investment-listings portal republishing agency listings; confirm with the listing agent'],
  ['Samoa Apartments', 'American Samoa', 'https://samoaapartments.com/', 'RENT', 'AGGREGATOR',
    undefined, 'REGION_SEARCH', 'Rental aggregator for Samoa + American Samoa (Apia/Pago Pago); filed under American Samoa'],
  /* Faded: paid / partner property-data routes (inert) */
  ['CoreLogic Australia', 'Australia', 'https://www.corelogic.com.au/', 'HOMES', 'DATA_PROVIDER',
    'PARTNER', 'COUNTRY_ONLY', 'RP Data property-data licence, commercial; distinct from the US CoreLogic row in property-platforms'],
  ['SQM Research', 'Australia', 'https://sqmresearch.com.au/', 'HOMES', 'DATA_PROVIDER',
    'KEYED', 'COUNTRY_ONLY', 'Property data/research subscriptions, paid'],
  ['PropertyValue.co.nz', 'New Zealand', 'https://www.propertyvalue.co.nz/', 'HOMES', 'DATA_PROVIDER',
    'KEYED_OR_PARTNER', 'COUNTRY_ONLY', 'Cotality/CoreLogic NZ values; detailed reports paid'],
  ['QV', 'New Zealand', 'https://www.qv.co.nz/', 'HOMES', 'DATA_PROVIDER',
    'KEYED_OR_PARTNER', 'COUNTRY_ONLY', 'Quotable Value rating valuations; detailed reports paid'],
  ['Relab', 'New Zealand', 'https://relab.co.nz/', 'HOMES', 'DATA_PROVIDER',
    'PARTNER', 'COUNTRY_ONLY', 'Professional property-intelligence subscription'],
];

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROPERTY_OCEANIA_FILL: OceaniaPlatform[] = FILL_ROWS.map(
  ([name, entity, officialUrl, kind, scope, access, townScope, note]) => {
    const acc = access ?? 'LINK_OUT';
    return {
      id: slug(name), name, entity, region: 'Oceania' as const,
      kind, access: acc,
      state: (acc === 'LINK_OUT' ? 'CATALOG' : 'FADED') as OceaniaPlatform['state'],
      townScope: townScope ?? 'TOWN_SEARCH',
      scope, officialUrl,
      licenceTerms: acc === 'LINK_OUT' ? LINK_TERMS : FADED_TERMS,
      source: 'OCEANIA_FILL' as const,
      note: note ?? 'Local portal; enter the town on the official site',
    };
  },
).sort((a, b) => a.entity.localeCompare(b.entity) || a.name.localeCompare(b.name));

/* Honest gaps after the fill: entities with no CATALOG row
 * (existing or fill). Each gap names why it stays a gap and
 * what would close it; listings are UNKNOWN, never zero. */
const GAP_REASONS: Record<string, string> = {
  Kiribati: 'no dedicated property portal found this pass; land/housing is largely customary/state — next pass checks classifieds + government housing notices',
  Tuvalu: 'no dedicated property portal found this pass; tiny leasehold market — next pass checks classifieds + government notices',
  Nauru: 'no dedicated property portal found this pass; land is largely customary/leased — next pass checks classifieds + government notices',
  Palau: 'agency sites only found, no national portal catalogued; next pass names a verified agency or keeps the gap',
  'Marshall Islands': 'no dedicated property portal found this pass; customary land tenure — next pass checks classifieds + government notices',
  'Federated States of Micronesia': 'no dedicated property portal found this pass across the four states; next pass checks state-level classifieds',
  Niue: 'no dedicated property portal found this pass; next pass checks NZ-portal Niue sections + local classifieds',
  'Wallis and Futuna': 'no dedicated property portal found this pass; next pass checks French overseas classifieds coverage',
  'Northern Mariana Islands': 'agency/MLS sites only found, no public portal catalogued; next pass names a verified public search or keeps the gap',
  Tokelau: 'no property market portal found this pass; housing is village-administered — gap is expected, not a data error',
  'Norfolk Island': 'agency sites only found, no portal catalogued; next pass names a verified agency or keeps the gap',
  'Pitcairn Islands': 'no property market portal found this pass; tiny administered settlement — gap is expected, not a data error',
};

export interface OceaniaEntityStatus {
  entity: string;
  kind: 'SOVEREIGN' | 'FREE_ASSOCIATION' | 'TERRITORY';
  state: 'CATALOG' | 'GAP';
  existingCatalog: number;
  fillCatalog: number;
  fillFaded: number;
  wasOriginalGap: boolean;
  note: string;
}

export function oceaniaEntityStatus(): OceaniaEntityStatus[] {
  return OCEANIA_ENTITIES.map(({ entity, kind }) => {
    const existingCatalog = OCEANIA_EXISTING_REFERENCED
      .filter((p) => p.country === entity && p.state === 'CATALOG').length;
    const fillCatalog = PROPERTY_OCEANIA_FILL
      .filter((p) => p.entity === entity && p.state === 'CATALOG').length;
    const fillFaded = PROPERTY_OCEANIA_FILL
      .filter((p) => p.entity === entity && p.state === 'FADED').length;
    const covered = existingCatalog + fillCatalog > 0;
    return {
      entity, kind,
      state: covered ? 'CATALOG' as const : 'GAP' as const,
      existingCatalog, fillCatalog, fillFaded,
      wasOriginalGap: OCEANIA_ORIGINAL_GAPS.includes(entity),
      note: covered
        ? `${existingCatalog + fillCatalog} catalog link-out(s) (${existingCatalog} existing + ${fillCatalog} fill)${fillFaded ? `, ${fillFaded} faded data route(s) inert` : ''}; listings NO_DATA in MTI6`
        : `NOT_CONNECTED: ${GAP_REASONS[entity] ?? 'no portal catalogued this pass'}; listings UNKNOWN, never zero`,
    };
  });
}

export const OCEANIA_GAP_ENTITIES = oceaniaEntityStatus()
  .filter((e) => e.state === 'GAP');

/* Counts kept in two honest buckets, never summed together:
 * platforms (wired/catalog/faded) and entities
 * (covered/gap). Wired is 0: no licensed feed is connected,
 * so in-app listings stay NO_DATA. */
export function propertyOceaniaFillCounts(): {
  platforms: { wired: number; existingCatalog: number; fillCatalog: number; catalog: number; faded: number; total: number };
  entities: { covered: number; gap: number; total: number; originalGaps: number; originalGapsFilled: number };
} {
  const existingCatalog = OCEANIA_EXISTING_REFERENCED
    .filter((p) => p.state === 'CATALOG').length;
  const fillCatalog = PROPERTY_OCEANIA_FILL
    .filter((p) => p.state === 'CATALOG').length;
  const faded = PROPERTY_OCEANIA_FILL
    .filter((p) => p.state === 'FADED').length +
    OCEANIA_EXISTING_REFERENCED.filter((p) => p.state === 'FADED').length;
  const status = oceaniaEntityStatus();
  const covered = status.filter((e) => e.state === 'CATALOG').length;
  return {
    platforms: {
      wired: 0, existingCatalog, fillCatalog,
      catalog: existingCatalog + fillCatalog, faded,
      total: existingCatalog + fillCatalog + faded,
    },
    entities: {
      covered, gap: status.length - covered, total: status.length,
      originalGaps: OCEANIA_ORIGINAL_GAPS.length,
      originalGapsFilled: status
        .filter((e) => e.wasOriginalGap && e.state === 'CATALOG').length,
    },
  };
}

export const oceaniaFillForEntity = (entity: string): OceaniaPlatform[] =>
  PROPERTY_OCEANIA_FILL
    .filter((p) => p.entity.toLowerCase() === entity.trim().toLowerCase());

/* Search-by-town helper: MTI6 holds no listings, so this
 * returns the official Oceania platforms that can search
 * that town (fill rows plus existing referenced rows for the
 * entity) and the exact owner-tap instruction. It builds no
 * unverified deep-search URL. A gap entity returns the gap,
 * honestly; an unmapped entity says so instead of guessing. */
export function searchOceaniaPropertyByTown(town: string, entity: string): {
  town: string; entity: string;
  state: 'CATALOG' | 'GAP' | 'UNMAPPED';
  matches: Array<{ name: string; officialUrl: string; state: 'CATALOG' | 'FADED'; scope: string; ownerTap: string }>;
  note: string;
} {
  const t = town.trim();
  const status = oceaniaEntityStatus()
    .find((e) => e.entity.toLowerCase() === entity.trim().toLowerCase());
  if (!status) return {
    town: t, entity, state: 'UNMAPPED', matches: [],
    note: `"${entity}" is not a mapped Oceania entity in this fill; nothing searched, no coverage claimed`,
  };
  const matches = [
    ...OCEANIA_EXISTING_REFERENCED
      .filter((p) => p.country === status.entity)
      .map((p) => ({ name: p.name, officialUrl: p.officialUrl, state: p.state as 'CATALOG' | 'FADED', scope: 'EXISTING_REFERENCED' })),
    ...oceaniaFillForEntity(status.entity)
      .map((p) => ({ name: p.name, officialUrl: p.officialUrl, state: p.state, scope: p.scope as string })),
  ]
    .sort((a, b) => (a.state === b.state
      ? a.name.localeCompare(b.name) : a.state === 'CATALOG' ? -1 : 1))
    .map((p) => ({
      ...p,
      ownerTap: p.state === 'FADED'
        ? 'Faded inert (paid/partner data): tap explains what turns it on; no search runs in MTI6'
        : `Owner tap opens ${p.officialUrl} — type "${t}" in that site's own search; MTI6 holds no listings (NO_DATA)`,
    }));
  return {
    town: t, entity: status.entity, state: status.state, matches,
    note: !t ? 'Town is empty: name a town; nothing searched'
      : status.state === 'GAP'
        ? `${status.entity} is a GAP slot (NOT_CONNECTED); listings UNKNOWN, never zero`
        : `${matches.filter((m) => m.state === 'CATALOG').length} official link-out(s) can search "${t}" in ${status.entity}; link-out only, no scraping`,
  };
}

export function validatePropertyOceaniaFill(): string[] {
  const e: string[] = [];
  const names = PROPERTY_OCEANIA_FILL.map((p) => p.name.toLowerCase());
  if (new Set(names).size !== names.length) e.push('duplicate fill name');
  const urls = PROPERTY_OCEANIA_FILL.map((p) => p.officialUrl);
  if (new Set(urls).size !== urls.length) e.push('duplicate fill URL');
  const existingNames = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.name.toLowerCase()));
  const existingUrls = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.officialUrl));
  const entityNames = new Set(OCEANIA_ENTITIES.map((x) => x.entity));
  for (const p of PROPERTY_OCEANIA_FILL) {
    if (existingNames.has(p.name.toLowerCase()))
      e.push(`fill duplicates existing name: ${p.name}`);
    if (existingUrls.has(p.officialUrl))
      e.push(`fill duplicates existing URL: ${p.name}`);
    if (!entityNames.has(p.entity)) e.push(`unmapped entity: ${p.entity}`);
    if (!p.officialUrl.startsWith('https://')) e.push(`not https: ${p.name}`);
    if (p.access === 'LINK_OUT' && p.state !== 'CATALOG')
      e.push(`link-out not catalog: ${p.name}`);
    if (p.access !== 'LINK_OUT' && p.state !== 'FADED')
      e.push(`keyed/partner not faded: ${p.name}`);
    if (!p.licenceTerms.includes('no scraping'))
      e.push(`terms missing no-scraping: ${p.name}`);
    if (p.scope === 'DATA_PROVIDER' && p.state !== 'FADED')
      e.push(`data provider not faded: ${p.name}`);
  }
  const status = oceaniaEntityStatus();
  if (status.length !== OCEANIA_ENTITIES.length) e.push('entity status count mismatch');
  for (const s of status) {
    if (s.state === 'GAP' && (s.existingCatalog + s.fillCatalog) !== 0)
      e.push(`gap entity has catalog rows: ${s.entity}`);
    if (s.state === 'CATALOG' && (s.existingCatalog + s.fillCatalog) === 0)
      e.push(`covered entity has no catalog rows: ${s.entity}`);
    if (s.state === 'GAP' && !s.note.includes('NOT_CONNECTED'))
      e.push(`gap note missing NOT_CONNECTED: ${s.entity}`);
    if (s.state === 'GAP' && !GAP_REASONS[s.entity])
      e.push(`gap entity missing a named reason: ${s.entity}`);
  }
  const { platforms, entities } = propertyOceaniaFillCounts();
  if (platforms.wired !== 0)
    e.push('wired must stay 0 until a licensed feed is connected');
  if (platforms.catalog + platforms.faded !== platforms.total)
    e.push('platform counts do not sum');
  if (platforms.fillCatalog + platforms.faded !== PROPERTY_OCEANIA_FILL.length)
    e.push('fill catalog+faded must equal fill rows');
  if (entities.covered + entities.gap !== entities.total)
    e.push('entity counts do not sum');
  if (entities.gap !== OCEANIA_GAP_ENTITIES.length) e.push('gap count mismatch');
  return e;
}
