/* Property catalog rows (Lane K + Lane F hunt, 2027-01-01,
 * base c32cb4ef).
 *
 * Four CATALOG link-out rows from the Lane F property hunt
 * (laneF-hunt-report-20270101.md), URLs verbatim from that
 * hunt's search results. DISCOVERED only: official link-out,
 * owner tap opens the official site and the town is entered
 * there; MTI6 holds no listings, prices or counts (NO_DATA
 * in-app), nothing scraped, signed up for, keyed or fetched.
 * Licence = no reuse claimed; terms re-read on the official
 * site before any wiring. Wired stays 0: no licensed feed.
 *
 * COUNTS (parts = sum, two series never summed together):
 *  - Base partition (property-platforms): 326 = wired 0 +
 *    catalog 249 + faded 7 + gap 70. Folding these rows in:
 *    Eswatini/Suriname/Lesotho convert gap slots to catalog
 *    (total unchanged for those three); Saint Lucia was an
 *    unmapped entity outside the 326, so it adds one slot.
 *    Folded: 327 = wired 0 + catalog 253 + faded 7 + gap 67.
 *  - Gap-fill remaining series (gap-fill-20270101): original
 *    remaining gaps 16 -> 13, unmapped-entity gaps 21 -> 20.
 * This module imports types only, so wiring it drags no
 * catalog into a chunk; the integrator folds the rows into
 * property-platforms (adding 'Saint Lucia' to
 * PROPERTY_COUNTRY_REGION — unmapped there today) and
 * re-pins counts in that commit. Execution DISABLED. */
import type {
  PropertyKind, PropertyRegion,
} from './property-platforms';

export const PROPERTY_ROWS_20270101_CAN_EXECUTE = false as const;
export const PROPERTY_ROWS_20270101_DATE = '2027-01-01' as const;
export const PROPERTY_ROWS_20270101_BASE = 'c32cb4ef' as const;

export interface PropertyCatalogRow20270101 {
  id: string;
  name: string;
  country: string;
  region: PropertyRegion;
  kind: PropertyKind;
  access: 'LINK_OUT';
  state: 'CATALOG';
  truth: 'DISCOVERED';
  /** Verbatim official URL from the Lane F hunt. */
  officialUrl: string;
  /** Which gap series this row closes; never summed across. */
  gapClass: 'ORIGINAL_GAP' | 'UNMAPPED_GAP';
  licenceTerms: string;
  note: string;
}

const LINK_TERMS =
  'Official link-out only; no scraping or automated extraction; '
  + 'listings/prices stay on the official site under its terms; '
  + 'terms re-read before any wiring';

export const PROPERTY_CATALOG_ROWS_20270101:
  readonly PropertyCatalogRow20270101[] = [
  { id: 'pam-golding-eswatini', name: 'Pam Golding Eswatini',
    country: 'Eswatini', region: 'Africa', kind: 'SALE_AND_RENT',
    access: 'LINK_OUT', state: 'CATALOG', truth: 'DISCOVERED',
    officialUrl: 'https://www.pamgolding.co.za/explore/eswatini',
    gapClass: 'ORIGINAL_GAP', licenceTerms: LINK_TERMS,
    note: 'Single-agency franchise (named lawful candidate in gap-fill); not a national portal. Link-out only, no scraping.' },
  { id: 'surihousing', name: 'SuriHousing',
    country: 'Suriname', region: 'Latin America & Caribbean',
    kind: 'SALE_AND_RENT',
    access: 'LINK_OUT', state: 'CATALOG', truth: 'DISCOVERED',
    officialUrl: 'https://surihousing.com',
    gapClass: 'ORIGINAL_GAP', licenceTerms: LINK_TERMS,
    note: 'Suriname rent & buy portal; operator listing count is its own claim, UNVERIFIED, not held in MTI6.' },
  { id: 'propmarket-lesotho', name: 'PropMarket Lesotho',
    country: 'Lesotho', region: 'Africa', kind: 'SALE_AND_RENT',
    access: 'LINK_OUT', state: 'CATALOG', truth: 'DISCOVERED',
    officialUrl: 'https://www.propmarket.co.ls/about-us',
    gapClass: 'ORIGINAL_GAP', licenceTerms: LINK_TERMS,
    note: 'Lesotho buy/rent/auction portal (Buy/Rent/Auctions tabs, agency listings); about page is the verbatim official URL verified.' },
  { id: 'remax-saint-lucia', name: 'RE/MAX Saint Lucia',
    country: 'Saint Lucia', region: 'Latin America & Caribbean',
    kind: 'SALE',
    access: 'LINK_OUT', state: 'CATALOG', truth: 'DISCOVERED',
    officialUrl: 'https://remax-caribbeanislands.com/showing-properties-in/st-lucia/any/newest-listings/home',
    gapClass: 'UNMAPPED_GAP', licenceTerms: LINK_TERMS,
    note: 'RE/MAX Caribbean Islands single-franchise Saint Lucia listings page; not a national MLS. Saint Lucia unmapped in PROPERTY_COUNTRY_REGION today — integrator adds the mapping when folding.' },
];

/** Base partition before/after folding these rows (see header). */
export const PROPERTY_PARTITION_20270101 = {
  before: { wired: 0, catalog: 249, faded: 7, gap: 70, total: 326 },
  after: { wired: 0, catalog: 253, faded: 7, gap: 67, total: 327 },
  /** Gap-fill remaining series, separate from the partition. */
  remainingOriginalGaps: { before: 16, after: 13 },
  unmappedEntityGaps: { before: 21, after: 20 },
} as const;

export function propertyRows20270101Counts() {
  const rows = PROPERTY_CATALOG_ROWS_20270101;
  return {
    rows: rows.length,
    catalog: rows.filter((r) => r.state === 'CATALOG').length,
    wired: 0,
    faded: 0,
    linkOut: rows.filter((r) => r.access === 'LINK_OUT').length,
    discovered: rows.filter((r) => r.truth === 'DISCOVERED').length,
    originalGap: rows.filter((r) => r.gapClass === 'ORIGINAL_GAP').length,
    unmappedGap: rows.filter((r) => r.gapClass === 'UNMAPPED_GAP').length,
  };
}

export function propertyRows20270101Violations(): string[] {
  const v: string[] = [];
  if (PROPERTY_ROWS_20270101_CAN_EXECUTE !== false) {
    v.push('execution enabled');
  }
  const rows = PROPERTY_CATALOG_ROWS_20270101;
  const c = propertyRows20270101Counts();
  if (c.rows !== 4 || c.catalog !== 4 || c.linkOut !== 4
    || c.discovered !== 4 || c.wired !== 0 || c.faded !== 0) {
    v.push(`row counts wrong: ${JSON.stringify(c)}`);
  }
  if (c.originalGap + c.unmappedGap !== c.rows) {
    v.push('gap-class counts do not sum to rows');
  }
  const ids = rows.map((r) => r.id);
  const urls = rows.map((r) => r.officialUrl);
  const countries = rows.map((r) => r.country);
  if (new Set(ids).size !== ids.length) v.push('duplicate row id');
  if (new Set(urls).size !== urls.length) v.push('duplicate official URL');
  if (new Set(countries).size !== countries.length) {
    v.push('duplicate country');
  }
  for (const r of rows) {
    if (!r.officialUrl.startsWith('https://')) {
      v.push(`not https: ${r.name}`);
    }
    if (!r.licenceTerms.includes('no scraping')) {
      v.push(`terms missing no-scraping: ${r.name}`);
    }
    if (r.state !== 'CATALOG' || r.access !== 'LINK_OUT'
      || r.truth !== 'DISCOVERED') {
      v.push(`${r.name}: must stay CATALOG link-out DISCOVERED`);
    }
  }
  const p = PROPERTY_PARTITION_20270101;
  for (const [name, s] of [['before', p.before], ['after', p.after]] as const) {
    if (s.wired + s.catalog + s.faded + s.gap !== s.total) {
      v.push(`partition ${name} does not sum`);
    }
  }
  if (p.after.catalog - p.before.catalog !== c.rows) {
    v.push('catalog delta != new rows');
  }
  if (p.before.gap - p.after.gap !== c.originalGap) {
    v.push('gap delta != original-gap rows');
  }
  if (p.after.total - p.before.total !== c.unmappedGap) {
    v.push('total delta != unmapped-gap rows');
  }
  if (p.remainingOriginalGaps.before - p.remainingOriginalGaps.after
    !== c.originalGap) {
    v.push('remaining-original delta != original-gap rows');
  }
  if (p.unmappedEntityGaps.before - p.unmappedEntityGaps.after
    !== c.unmappedGap) {
    v.push('unmapped delta != unmapped-gap rows');
  }
  if (p.after.wired !== 0) v.push('wired must stay 0, no licensed feed');
  return v;
}
