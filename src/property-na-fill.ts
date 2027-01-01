/* Property North America verify/fill (Bot 1/30, Dec 30 2026):
 * verified official-link ADDITIONS + CORRECTIONS for the North
 * America slice of src/property-platforms.ts, without editing
 * that shared file. Repo-first dedupe: every addition is checked
 * by name + URL against PROPERTY_PLATFORMS_ALL (which already
 * references gps-providers HOUSE_PORTALS_BY_COUNTRY and names
 * for-sale-listings), and Land.com — already owned by
 * gps-providers GPS_PROVIDERS but absent from the house-portal
 * table — is referenced, never re-added.
 *
 * Official homepage links ONLY; owner tap opens the official
 * site and the town is entered there. NO scraping, no listings,
 * prices or counts held in MTI6 (NO_DATA in-app), nothing
 * fetched, signed up for, or keyed in this lane. Keyed/partner
 * rows are FADED inert. Wired stays honestly 0.
 * Verification: official-site/search evidence read Dec 30 2026
 * (see `evidence` per row); catalogue state DISCOVERED, terms
 * must be re-read on the official site before any wiring.
 * Execution DISABLED. */
import {
  PROPERTY_PLATFORMS_ALL, propertyPlatformCounts, platformsForRegion,
  type PropertyKind, type PropertyAccess, type TownScope,
} from './property-platforms';
import { GPS_PROVIDERS } from './gps-providers';

export const PROPERTY_NA_FILL_CAN_EXECUTE = false as const;
export const PROPERTY_NA_FILL_NO_SCRAPING = true as const;
export const PROPERTY_NA_FILL_VERIFIED_ON = '2026-12-30' as const;

/* Base NA definition in property-platforms.ts. Geographic NA
 * countries the base maps to Latin America & Caribbean (or
 * omits) are flagged in CORRECTIONS, not silently remapped. */
export const PROPERTY_NA_COUNTRIES = [
  'USA', 'Canada', 'Mexico', 'Costa Rica', 'Panama',
] as const;
export type PropertyNaCountry = (typeof PROPERTY_NA_COUNTRIES)[number];

export type PropertyLicenceFlag =
  | 'LINK_OUT_ONLY'        // browse on official site; no data licence
  | 'KEYED_API'            // API key + plan terms; faded inert
  | 'PARTNER_AGREEMENT';   // signed partner/member agreement; faded inert

export interface PropertyNaAddition {
  id: string;
  name: string;
  country: PropertyNaCountry;
  region: 'North America';
  kind: PropertyKind;
  access: PropertyAccess;
  state: 'CATALOG' | 'FADED';
  townScope: TownScope;
  officialUrl: string;
  licence: PropertyLicenceFlag;
  scrapingProhibited: true;
  redistributionAllowed: false;
  mlsRestricted: boolean;
  accountMayBeRequired: boolean;
  evidence: string;
  note: string;
}

const LINK = 'Official link-out only; no scraping or automated extraction; listings/prices stay on the official site under its terms';
const FADED = 'Keyed/partner licence required; faded inert until owner ruling + contract/key by owner tap + dated probe; no scraping';

type Row = [string, PropertyNaCountry, string, PropertyKind, PropertyAccess,
  TownScope, boolean, boolean, string, string];
/* [name, country, url, kind, access, townScope, mlsRestricted,
 *  accountMayBeRequired, evidence, note] */
const ROWS: Row[] = [
  /* USA — catalog link-outs absent from the base */
  ['Apartment List', 'USA', 'https://www.apartmentlist.com/', 'RENT', 'LINK_OUT', 'TOWN_SEARCH', false, true,
    'Dec 30 2026 search: Apartment List quiz-matched rentals, free to search, apartmentlist.com',
    'Personalized rental matching; enter town on official site'],
  ['RentHop', 'USA', 'https://www.renthop.com/', 'RENT', 'LINK_OUT', 'REGION_SEARCH', false, false,
    'Dec 30 2026 search: RentHop official homepage renthop.com; NYC five boroughs + Jersey City, HopScore ranking',
    'NYC-metro only, not nationwide; no-fee filter on official site'],
  ['StreetEasy', 'USA', 'https://streeteasy.com/', 'SALE_AND_RENT', 'LINK_OUT', 'REGION_SEARCH', false, false,
    'Dec 30 2026 search: StreetEasy is a Zillow brand built for NYC, broker/landlord rentals + sales, five boroughs',
    'NYC only; distinct portal from Zillow/Trulia already catalogued'],
  ['Rent.com', 'USA', 'https://www.rent.com/', 'RENT', 'LINK_OUT', 'TOWN_SEARCH', false, false,
    'Dec 30 2026 search: Rent.com named among general US rental aggregators (not Rent.com.au, already catalogued for Australia)',
    'US rentals; do not confuse with Rent.com.au'],
  ['NewHomeSource', 'USA', 'https://www.newhomesource.com/', 'SALE', 'LINK_OUT', 'TOWN_SEARCH', false, false,
    'Dec 30 2026 search: NewHomeSource new-home communities / builders for sale, newhomesource.com',
    'New-construction homes only'],
  ['MHVillage', 'USA', 'https://www.mhvillage.com/', 'SALE_AND_RENT', 'LINK_OUT', 'TOWN_SEARCH', false, false,
    'Dec 30 2026 search: MHVillage official marketplace to buy/sell/rent mobile/manufactured homes, search by city/state/ZIP',
    'Manufactured/mobile homes niche'],
  ['Craigslist', 'USA', 'https://www.craigslist.org/', 'SALE_AND_RENT', 'LINK_OUT', 'TOWN_SEARCH', false, false,
    'Dec 30 2026 search: Craigslist named as local classifieds housing channel requiring scam verification',
    'City chosen on official site; anyone can post — verify landlord, never wire a deposit sight-unseen'],
  /* USA — faded keyed data routes (inert, no key held) */
  ['RentCast', 'USA', 'https://www.rentcast.io/', 'HOMES', 'KEYED', 'TOWN_SEARCH', false, true,
    'Dec 30 2026 official help/docs: REST API, create API key, free plan 50 requests/mo then paid plans; US property/rent/listing records',
    'Faded: key by owner tap + plan terms + dated probe before any use; owner details in payload need privacy ruling'],
  ['ATTOM', 'USA', 'https://api.developer.attomdata.com/', 'HOMES', 'KEYED_OR_PARTNER', 'COUNTRY_ONLY', false, true,
    'Dec 30 2026 official developer docs: all endpoints require an ATTOM-assigned API key, kept private; US property API',
    'Faded: commercial licence/key by owner tap; never display key publicly'],
  /* Canada */
  ['Kijiji', 'Canada', 'https://www.kijiji.ca/', 'SALE_AND_RENT', 'LINK_OUT', 'TOWN_SEARCH', false, false,
    'Dec 30 2026 search: kijiji.ca real-estate/rentals in every Canadian town; private-landlord suites; scam ads a known problem',
    'Classifieds: verify landlord before any deposit'],
  ['RentFaster.ca', 'Canada', 'https://www.rentfaster.ca/', 'RENT', 'LINK_OUT', 'TOWN_SEARCH', false, false,
    'Dec 30 2026 official site: apartments/houses for rent in Canada, Calgary/Prairies strength, rentfaster.ca',
    'Rentals; strongest Calgary/Alberta'],
  ['Bode', 'Canada', 'https://bode.ca/', 'SALE', 'LINK_OUT', 'REGION_SEARCH', true, true,
    'Dec 30 2026 official site: Bōde licensed brokerage (AB/BC/ON, SK named for investors), MLS listings, bode.ca',
    'Sale only, limited provinces; MLS display rules apply on official site'],
  ['REALTOR.ca DDF', 'Canada', 'https://www.realtor.ca/ddf/real-estate-advertising-websites', 'HOMES', 'PARTNER', 'COUNTRY_ONLY', true, true,
    'Dec 30 2026 official REALTOR.ca/CREA: DDF is permission-based, signed agreement + eligibility review, 24h refresh, no AI-training right (June 2026 rules)',
    'Faded: partner agreement via CREA member channels only; Quebec/Manitoba pool limits; never scrape REALTOR.ca instead'],
  /* Mexico */
  ['Segundamano.mx', 'Mexico', 'https://www.segundamano.mx/', 'SALE_AND_RENT', 'LINK_OUT', 'TOWN_SEARCH', false, false,
    'Dec 30 2026 search: segundamano.mx classifieds with inmuebles section (venta/renta/vacacional/desarrollos) across Mexican towns',
    'General classifieds; verify advertiser before any payment'],
];

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROPERTY_NA_ADDITIONS: Array<PropertyNaAddition & { licenceTerms: string }> =
  ROWS.map(([name, country, officialUrl, kind, access, townScope,
    mlsRestricted, accountMayBeRequired, evidence, note]) => ({
    id: slug(name), name, country, region: 'North America' as const,
    kind, access,
    state: (access === 'LINK_OUT' ? 'CATALOG' : 'FADED') as 'CATALOG' | 'FADED',
    townScope, officialUrl,
    licence: (access === 'LINK_OUT' ? 'LINK_OUT_ONLY'
      : access === 'PARTNER' ? 'PARTNER_AGREEMENT' : 'KEYED_API') as PropertyLicenceFlag,
    scrapingProhibited: true as const, redistributionAllowed: false as const,
    mlsRestricted, accountMayBeRequired, evidence, note,
    licenceTerms: access === 'LINK_OUT' ? LINK : FADED,
  })).sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));

/* Corrections to base rows / mapping. Applied by the integrator
 * in property-platforms.ts; this module does not edit it, and
 * corrections change no counts. */
export interface PropertyNaCorrection {
  target: string;
  field: string;
  current: string;
  corrected: string;
  evidence: string;
}
export const PROPERTY_NA_CORRECTIONS: PropertyNaCorrection[] = [
  {
    target: 'Encuentra24 Panama', field: 'officialUrl',
    current: 'https://www.encuentra24.com/',
    corrected: 'https://www.encuentra24.com/panama-en/',
    evidence: 'Dec 30 2026: official Panama real-estate pages live under /panama-en/; base CR + Panama rows share the identical root URL (duplicate URL the base validator does not catch)',
  },
  {
    target: 'Encuentra24 Costa Rica', field: 'officialUrl',
    current: 'https://www.encuentra24.com/',
    corrected: 'KEEP ROOT + select Costa Rica on the official site (country path NOT verified this pass; do not guess a slug)',
    evidence: 'Dec 30 2026: Encuentra24 operates Panama/Costa Rica/Nicaragua/Honduras from one domain; only the Panama prefix was verified',
  },
  {
    target: 'liv.rent', field: 'townScope',
    current: 'TOWN_SEARCH', corrected: 'REGION_SEARCH',
    evidence: 'Dec 30 2026 Canada rental comparison: liv.rent covers four large cities, not arbitrary towns',
  },
  {
    target: 'Zumper', field: 'servesAlso',
    current: 'USA only', corrected: 'USA + Canada (keep one row, note Canada coverage; do not add a duplicate Canada row)',
    evidence: 'Dec 30 2026 Canada rental comparison: Zumper is a rental marketplace for the US and Canada',
  },
  {
    target: 'Land.com', field: 'ownership',
    current: 'absent from PROPERTY_PLATFORMS_ALL',
    corrected: 'REFERENCE gps-providers GPS_PROVIDERS row (already catalogued there); add to HOUSE_PORTALS_BY_COUNTRY only by integrator, never re-type here',
    evidence: 'Repo-first grep Dec 30 2026: Land.com in src/gps-providers.ts GPS_PROVIDERS + src/gps-categories.ts, not in HOUSE_PORTALS_BY_COUNTRY',
  },
  {
    target: 'PROPERTY_COUNTRY_REGION', field: 'North America mapping',
    current: 'USA/Canada/Mexico/Costa Rica/Panama = North America; Belize/Honduras/El Salvador/Nicaragua/Cuba/Haiti/Dominican Republic/Puerto Rico/Jamaica/Bahamas/Barbados/Trinidad and Tobago = Latin America & Caribbean; Guatemala absent from the map entirely',
    corrected: 'OWNER/INTEGRATOR RULING OWED: geographic North America includes Central America + Caribbean; either rename the base slice or remap consistently — this fill does not remap, so counts stay comparable',
    evidence: 'Read of src/property-platforms.ts Dec 30 2026; Guatemala grep = 0 hits',
  },
  {
    target: 'Honduras + Nicaragua gap slots', field: 'gap fill candidate',
    current: 'GAP (Latin America & Caribbean in base)',
    corrected: 'Encuentra24 serves both (verified Dec 30 2026) — integrator may fill those gap slots with the root link + on-site country select; not counted in this NA fill to avoid double-counting across regions',
    evidence: 'Dec 30 2026 Encuentra24 app/office evidence: Panama, Costa Rica, Nicaragua, Honduras',
  },
];

export const PROPERTY_NA_REFERENCED_NOT_ADDED = {
  landComInGpsProviders: GPS_PROVIDERS.some((p) => p.name === 'Land.com'),
  owner: 'src/gps-providers.ts GPS_PROVIDERS',
} as const;

export interface PropertyNaCounts {
  base: { wired: number; catalog: number; faded: number; gap: number; total: number };
  additions: { catalog: number; faded: number; total: number };
  corrected: { wired: number; catalog: number; faded: number; gap: number; total: number };
  byCountry: Record<string, { base: number; additions: number; corrected: number }>;
}

/* Counts: base NA from property-platforms, + this fill.
 * Corrections are count-neutral. Wired/gap unchanged (0/0). */
export function propertyNaCounts(): PropertyNaCounts {
  const base = propertyPlatformCounts().byRegion['North America'];
  const addCatalog = PROPERTY_NA_ADDITIONS.filter((p) => p.state === 'CATALOG').length;
  const addFaded = PROPERTY_NA_ADDITIONS.filter((p) => p.state === 'FADED').length;
  const byCountry: PropertyNaCounts['byCountry'] = {};
  for (const c of PROPERTY_NA_COUNTRIES) {
    const b = platformsForRegion('North America').filter((p) => p.country === c).length;
    const a = PROPERTY_NA_ADDITIONS.filter((p) => p.country === c).length;
    byCountry[c] = { base: b, additions: a, corrected: b + a };
  }
  return {
    base: { ...base },
    additions: { catalog: addCatalog, faded: addFaded, total: addCatalog + addFaded },
    corrected: {
      wired: base.wired, catalog: base.catalog + addCatalog,
      faded: base.faded + addFaded, gap: base.gap,
      total: base.total + addCatalog + addFaded,
    },
    byCountry,
  };
}

/* Town search over base NA + additions. Link-out instruction
 * only; builds no unverified deep-search URL; faded rows are
 * inert and say what turns them on. */
export function searchPropertyNaByTown(town: string, country: PropertyNaCountry) {
  const t = town.trim();
  const base = platformsForRegion('North America')
    .filter((p) => p.country === country && p.townScope === 'TOWN_SEARCH')
    .map((p) => ({ name: p.name, officialUrl: p.officialUrl, state: p.state, kind: p.kind }));
  const added = PROPERTY_NA_ADDITIONS
    .filter((p) => p.country === country && p.townScope === 'TOWN_SEARCH')
    .map((p) => ({ name: p.name, officialUrl: p.officialUrl, state: p.state, kind: p.kind }));
  const matches = [...base, ...added]
    .sort((a, b) => (a.state === b.state ? a.name.localeCompare(b.name)
      : a.state === 'CATALOG' ? -1 : 1))
    .map((p) => ({
      ...p,
      ownerTap: p.state === 'FADED'
        ? 'Faded inert (keyed/partner): tap explains what turns it on; no search runs in MTI6'
        : `Owner tap opens ${p.officialUrl} — type "${t}" in that site's own search; MTI6 holds no listings (NO_DATA)`,
    }));
  return {
    town: t, country, matches,
    note: !t ? 'Town is empty: name a town; nothing searched'
      : `${matches.length} official platform(s) can search "${t}" in ${country} (base + NA fill, town-scope only); link-out only, no scraping`,
  };
}

export function validatePropertyNaFill(): string[] {
  const e: string[] = [];
  const baseNames = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.name.toLowerCase()));
  const baseUrls = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.officialUrl));
  const names = PROPERTY_NA_ADDITIONS.map((p) => p.name.toLowerCase());
  const urls = PROPERTY_NA_ADDITIONS.map((p) => p.officialUrl);
  if (new Set(names).size !== names.length) e.push('duplicate addition name');
  if (new Set(urls).size !== urls.length) e.push('duplicate addition URL');
  for (const p of PROPERTY_NA_ADDITIONS) {
    if (baseNames.has(p.name.toLowerCase())) e.push(`addition duplicates base name: ${p.name}`);
    if (baseUrls.has(p.officialUrl)) e.push(`addition duplicates base URL: ${p.name}`);
    if (!PROPERTY_NA_COUNTRIES.includes(p.country)) e.push(`non-NA country: ${p.name}`);
    if (!p.officialUrl.startsWith('https://')) e.push(`not https: ${p.name}`);
    if (p.access === 'LINK_OUT' && (p.state !== 'CATALOG' || p.licence !== 'LINK_OUT_ONLY'))
      e.push(`link-out flags wrong: ${p.name}`);
    if (p.access !== 'LINK_OUT' && p.state !== 'FADED') e.push(`keyed/partner not faded: ${p.name}`);
    if (p.access === 'PARTNER' && p.licence !== 'PARTNER_AGREEMENT')
      e.push(`partner licence flag wrong: ${p.name}`);
    if ((p.access === 'KEYED' || p.access === 'KEYED_OR_PARTNER') && p.licence !== 'KEYED_API')
      e.push(`keyed licence flag wrong: ${p.name}`);
    if (!p.scrapingProhibited || p.redistributionAllowed) e.push(`licence flags unsafe: ${p.name}`);
    if (!p.licenceTerms.includes('no scraping')) e.push(`terms missing no-scraping: ${p.name}`);
    if (!p.evidence.includes('Dec 30 2026')) e.push(`evidence undated: ${p.name}`);
  }
  if (!PROPERTY_NA_REFERENCED_NOT_ADDED.landComInGpsProviders)
    e.push('Land.com reference premise broken: not in GPS_PROVIDERS');
  if (PROPERTY_NA_ADDITIONS.some((p) => p.name === 'Land.com'))
    e.push('Land.com re-added instead of referenced');
  const c = propertyNaCounts();
  if (c.corrected.wired !== 0) e.push('wired must stay 0 until a licensed feed is connected');
  if (c.corrected.catalog + c.corrected.faded + c.corrected.gap !== c.corrected.total)
    e.push('corrected counts do not sum');
  if (Object.values(c.byCountry).reduce((a, x) => a + x.corrected, 0) !== c.corrected.total)
    e.push('by-country corrected does not sum to total');
  if (c.additions.total !== PROPERTY_NA_ADDITIONS.length) e.push('addition count mismatch');
  return e;
}
