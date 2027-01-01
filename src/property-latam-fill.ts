/* Property Latin America & Caribbean gap fill (Bot 2/30 retry,
 * Dec 30 2026): hunt for the 12 Latin America & Caribbean GAP
 * countries left by src/property-platforms.ts
 * (PROPERTY_GAP_COUNTRIES, region 'Latin America & Caribbean').
 * Official homepage links ONLY; owner tap opens the official
 * site and the town is entered there. NO scraping, no
 * listings/prices/counts held in MTI6 (NO_DATA in-app), nothing
 * fetched, signed up for, or keyed in this lane. Execution
 * DISABLED.
 *
 * Result, honestly: 10 of the 12 countries get a catalogued
 * official link-out below (10 platforms, one per country).
 * Haiti and Suriname stay GAP / NOT_CONNECTED with the reason
 * named — only single agencies or brand-new unverified sites
 * were found for them this pass. A gap is never a claim of
 * zero listings: UNKNOWN, never zero.
 *
 * DEDUPE: every row is checked live against
 * PROPERTY_PLATFORMS_ALL (which already references
 * gps-providers HOUSE_PORTALS_BY_COUNTRY and for-sale-listings)
 * by name and URL in validatePropertyLatamFill(); nothing
 * already catalogued is re-typed here. In particular the base
 * Encuentra24 Costa Rica / Panama rows share the root URL
 * https://www.encuentra24.com/ — the Honduras / Nicaragua rows
 * below use their verified country category paths instead, so
 * no URL is duplicated. Integration note: this file does NOT
 * edit property-platforms.ts — the integrator merges
 * PROPERTY_LATAM_FILL into its NEW rows and drops the filled
 * countries from its gap list; until then both files stand and
 * the counts below describe this fill only.
 *
 * Evidence state: DISCOVERED Dec 30 2026 from public sources
 * (official sites / app listings / portal roundups), NOT
 * live-verified in-app. Operator listing counts are operator
 * claims, UNVERIFIED, and are not held here. General
 * classifieds (Revolico / Encuentra24) are labelled as such —
 * property is one category there, same as OLX/Jiji rows already
 * catalogued. WIRED stays 0: no licensed feed.
 *
 * UNMAPPED, NOT COUNTED: Guatemala and the smaller Caribbean
 * states named in PROPERTY_LATAM_UNMAPPED_NOT_COUNTED are absent
 * from PROPERTY_COUNTRY_REGION entirely (not even gap slots).
 * No link is catalogued for them here; the integrator must add
 * country slots first, then a later pass fills or gaps them. */
import {
  PROPERTY_COUNTRY_REGION, PROPERTY_GAP_COUNTRIES,
  PROPERTY_PLATFORMS_ALL, propertyPlatformCounts,
  type PropertyKind, type PropertyPlatform, type TownScope,
} from './property-platforms';

export const PROPERTY_LATAM_FILL_CAN_EXECUTE = false as const;
export const PROPERTY_LATAM_FILL_NO_SCRAPING = true as const;
export const PROPERTY_LATAM_FILL_DISCOVERED_ON = '2026-12-30' as const;

/* The exact 12 slots this lane was handed, derived live from
 * the owning module so the list can never drift from it. */
export const PROPERTY_LATAM_GAP_12: string[] = PROPERTY_GAP_COUNTRIES
  .filter((g) => g.region === 'Latin America & Caribbean')
  .map((g) => g.country)
  .sort((a, b) => a.localeCompare(b));

const LINK_TERMS =
  'Official link-out only; no scraping or automated extraction; listings/prices stay on the official site under its terms';

/* [name, country, officialUrl, kind, townScope?, note] */
type Row = [string, string, string, PropertyKind, TownScope | undefined, string];
const CLASSIFIEDS = 'General classifieds, property is one category; enter the town on the official site';
const ROWS: Row[] = [
  ['The Belize MLS', 'Belize', 'https://thebelizemls.com/', 'SALE_AND_RENT', undefined,
    'Belize-wide property search site; Belize has no centralised MLS, rival MLS-branded sites exist — operator coverage UNVERIFIED'],
  ['Revolico', 'Cuba', 'https://www.revolico.com/', 'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; Cuba's main classifieds portal, advertiser identity/availability must be checked on site; sanctions/terms review owed before any wiring, link-out catalog only`],
  ['Encuentra24 Honduras', 'Honduras',
    'https://www.encuentra24.com/honduras-es/bienes-raices-venta-de-propiedades',
    'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; Encuentra24 serves Panama/Costa Rica/Nicaragua/Honduras from one domain — country category path, distinct from the base root-URL rows`],
  ['Vivo Latam El Salvador', 'El Salvador', 'https://www.vivolatam.com/', 'SALE_AND_RENT', undefined,
    'Real-estate marketplace for El Salvador (sale/rent, developments); select El Salvador + town on the official site; small/new, DISCOVERED not live-verified'],
  ['Encuentra24 Nicaragua', 'Nicaragua',
    'https://www.encuentra24.com/nicaragua-es/bienes-raices-venta-de-propiedades',
    'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; Encuentra24 serves Panama/Costa Rica/Nicaragua/Honduras from one domain — country category path, distinct from the base root-URL rows`],
  ['TuNuevoInmueble', 'Venezuela', 'https://tunuevoinmueble.com/', 'SALE_AND_RENT', undefined,
    'Dedicated Venezuelan property portal (launched 2023, Caracas; chamber alliances claimed by operator); the old TuInmueble merged into Mercado Libre in 2021 and is NOT catalogued'],
  ['Prime Listings Guyana', 'Guyana', 'https://primelistingsguyana.com/', 'SALE_AND_RENT', undefined,
    'Dedicated Guyana property platform (sale/rent, all 10 regions claimed by operator); new/small, DISCOVERED not live-verified'],
  ['Bahamas Realty', 'Bahamas', 'https://www.bahamasrealty.com/', 'SALE_AND_RENT', 'REGION_SEARCH',
    'Brokerage site with Bahamas MLS (BREA) IDX cooperative search by island; the BREA MLS itself is agent-gated with no public portal — this is a public IDX window, not the MLS'],
  ['Barbados Property Search', 'Barbados', 'https://www.barbadospropertysearch.com/', 'SALE_AND_RENT', 'REGION_SEARCH',
    'Dedicated Barbados property portal (sale/long-term rent/holiday lets, search by parish); operator listing counts UNVERIFIED'],
  ['My Bunch of Keys', 'Trinidad and Tobago', 'https://mybunchofkeys.com/', 'SALE_AND_RENT', undefined,
    'Trinidad and Tobago multi-agency property portal (sale/rent by town/region); viewing pre-screening is the listing agency rule, shown on the official site'],
];

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROPERTY_LATAM_FILL: PropertyPlatform[] = ROWS.map(
  ([name, country, officialUrl, kind, townScope, note]) => ({
    id: slug(name), name, country,
    region: 'Latin America & Caribbean' as const,
    kind, access: 'LINK_OUT' as const, state: 'CATALOG' as const,
    townScope: townScope ?? 'TOWN_SEARCH',
    officialUrl, licenceTerms: LINK_TERMS,
    source: 'NEW_THIS_LANE' as const, note,
  }),
).sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));

/* Honest remaining gaps: searched Dec 30 2026, no established
 * national portal found. Leads named for the next pass are NOT
 * catalogued links. Listings UNKNOWN, never zero. */
export const PROPERTY_LATAM_REMAINING_GAPS: Array<{
  country: string; region: 'Latin America & Caribbean'; state: 'GAP'; note: string;
}> = [
  ['Haiti', 'single agencies only (e.g. Best of Haiti Real Estate, RE/MAX Haiti); leads IMMOPAM (multi-agency, http only found) and Kay Ayiti (launched Dec 2026) too new/unverified to catalogue'],
  ['Suriname', 'single agencies only (e.g. Elevate Real Estate, Surgoed); lead Property.sr (brand founded 2025) too new/unverified to catalogue'],
].map(([country, why]) => ({
  country, region: 'Latin America & Caribbean' as const, state: 'GAP' as const,
  note: `NOT_CONNECTED: ${why}; listings UNKNOWN, never zero`,
})).sort((a, b) => a.country.localeCompare(b.country));

/* Absent from PROPERTY_COUNTRY_REGION entirely — not gap slots,
 * not counted anywhere below. Integrator adds slots first. */
export const PROPERTY_LATAM_UNMAPPED_NOT_COUNTED: string[] = [
  'Antigua and Barbuda', 'Dominica', 'Grenada', 'Guatemala',
  'Saint Kitts and Nevis', 'Saint Lucia',
  'Saint Vincent and the Grenadines',
];

export const PROPERTY_LATAM_FILLED_COUNTRIES: string[] =
  [...new Set(PROPERTY_LATAM_FILL.map((p) => p.country))]
    .sort((a, b) => a.localeCompare(b));

export function propertyLatamFillCounts(): {
  gapSlots: number; filledCountries: number; platforms: number;
  remainingGaps: number; wired: number; catalog: number; faded: number;
  baseRegion: { wired: number; catalog: number; faded: number; gap: number; total: number };
  correctedRegion: { wired: number; catalog: number; faded: number; gap: number; total: number };
} {
  const base = propertyPlatformCounts().byRegion['Latin America & Caribbean'];
  const catalog = PROPERTY_LATAM_FILL.length;
  return {
    gapSlots: PROPERTY_LATAM_GAP_12.length,
    filledCountries: PROPERTY_LATAM_FILLED_COUNTRIES.length,
    platforms: PROPERTY_LATAM_FILL.length,
    remainingGaps: PROPERTY_LATAM_REMAINING_GAPS.length,
    wired: 0, catalog, faded: 0,
    baseRegion: { ...base },
    /* Corrected = base + this fill; filled gap slots move
     * gap -> catalog, so the region total is unchanged. */
    correctedRegion: {
      wired: base.wired,
      catalog: base.catalog + catalog,
      faded: base.faded,
      gap: base.gap - PROPERTY_LATAM_FILLED_COUNTRIES.length,
      total: base.total,
    },
  };
}

export const latamFillForCountry = (country: string): PropertyPlatform[] =>
  PROPERTY_LATAM_FILL.filter(
    (p) => p.country.toLowerCase() === country.trim().toLowerCase());

export function validatePropertyLatamFill(): string[] {
  const e: string[] = [];
  if (PROPERTY_LATAM_GAP_12.length !== 12)
    e.push(`expected 12 LatAm gap slots, got ${PROPERTY_LATAM_GAP_12.length}`);
  const slots = new Set(PROPERTY_LATAM_GAP_12);
  const filled = new Set(PROPERTY_LATAM_FILLED_COUNTRIES);
  const remaining = new Set(PROPERTY_LATAM_REMAINING_GAPS.map((g) => g.country));
  for (const c of filled) if (!slots.has(c)) e.push(`filled country not a gap slot: ${c}`);
  for (const c of remaining) {
    if (!slots.has(c)) e.push(`remaining gap not a gap slot: ${c}`);
    if (filled.has(c)) e.push(`country both filled and remaining gap: ${c}`);
  }
  if (filled.size + remaining.size !== slots.size)
    e.push('filled + remaining must account for all 12 slots');
  for (const c of PROPERTY_LATAM_UNMAPPED_NOT_COUNTED)
    if (PROPERTY_COUNTRY_REGION[c])
      e.push(`unmapped-not-counted country is actually mapped: ${c}`);
  /* Dedupe against everything already catalogued, and within. */
  const existingNames = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.name.toLowerCase()));
  const existingUrls = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.officialUrl));
  const names = PROPERTY_LATAM_FILL.map((p) => p.name.toLowerCase());
  const urls = PROPERTY_LATAM_FILL.map((p) => p.officialUrl);
  if (new Set(names).size !== names.length) e.push('duplicate name within fill');
  if (new Set(urls).size !== urls.length) e.push('duplicate URL within fill');
  for (const p of PROPERTY_LATAM_FILL) {
    if (existingNames.has(p.name.toLowerCase())) e.push(`duplicates existing name: ${p.name}`);
    if (existingUrls.has(p.officialUrl)) e.push(`duplicates existing URL: ${p.name}`);
    if (!p.officialUrl.startsWith('https://')) e.push(`not https: ${p.name}`);
    if (p.region !== 'Latin America & Caribbean' || p.state !== 'CATALOG' || p.access !== 'LINK_OUT')
      e.push(`fill row must be LatAm CATALOG LINK_OUT: ${p.name}`);
    if (PROPERTY_COUNTRY_REGION[p.country] !== 'Latin America & Caribbean')
      e.push(`country not mapped to LatAm in base: ${p.country}`);
    if (!p.licenceTerms.includes('no scraping')) e.push(`terms missing no-scraping: ${p.name}`);
  }
  for (const g of PROPERTY_LATAM_REMAINING_GAPS)
    if (!g.note.includes('NOT_CONNECTED') || !g.note.includes('never zero'))
      e.push(`remaining gap note dishonest: ${g.country}`);
  const c = propertyLatamFillCounts();
  if (c.wired !== 0 || c.correctedRegion.wired !== 0)
    e.push('wired must stay 0 until a licensed feed is connected');
  if (c.filledCountries + c.remainingGaps !== c.gapSlots) e.push('counts do not sum to 12');
  if (c.correctedRegion.gap !== c.remainingGaps)
    e.push('corrected region gap must equal remaining gaps');
  const r = c.correctedRegion;
  if (r.wired + r.catalog + r.faded + r.gap !== r.total)
    e.push('corrected region counts do not sum');
  if (r.total !== c.baseRegion.total)
    e.push('fill moves gap -> catalog; region total must not change');
  return e;
}
