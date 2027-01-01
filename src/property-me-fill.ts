/* Property Middle East fill (Bot 5/30, Dec 30 2026): verifies and
 * fills the Middle East rows of src/property-platforms.ts.
 * Official homepage links ONLY, owner tap opens the official site
 * and the town is entered there. NO scraping, no listings, prices
 * or counts are held in MTI6 (NO_DATA in-app), nothing here is
 * fetched, signed up for, or keyed in this lane.
 *
 * REFERENCE, NOT DUPLICATE: platforms already catalogued in
 * property-platforms.ts (which itself references gps-providers /
 * for-sale-listings) are imported and counted, never re-typed.
 * PROPERTY_ME_NEW holds only platforms absent from that catalogue
 * (test-pinned by name + URL). Egypt and Cyprus are included as
 * Middle East-adjacent; their region mapping in the owning file
 * (Africa / Europe) is unchanged. Palestine, Yemen and Syria had
 * no platform at all (Yemen/Syria were GAP slots); this fill
 * closes those gaps. Iraq and Turkey get no new row: no second
 * verified portal was found for Iraq, and Turkey's Zingat /
 * Hurriyet Emlak now redirect to Hepsiemlak, already catalogued
 * (see PROPERTY_ME_EXCLUDED — verified Dec 30 2026, not added).
 *
 * States (availability law): WIRED = a licensed in-app data feed
 * is connected (none is: wired is honestly 0); CATALOG = official
 * link-out catalogued, bright as a link only; FADED = review-
 * gated, readable but fully inert (Iran rows: sanctions/terms
 * review + owner ruling before any use beyond naming, matching
 * the Divar row in the owning file). Catalogue state is
 * DISCOVERED Dec 30 2026, not live-verified; terms must be
 * re-read on the official site before any wiring.
 * Execution DISABLED. */
import {
  PROPERTY_COUNTRY_REGION, PROPERTY_PLATFORMS_ALL, type PropertyPlatform,
} from './property-platforms';

export const PROPERTY_ME_CAN_EXECUTE = false as const;
export const PROPERTY_ME_NO_SCRAPING = true as const;

export const PROPERTY_ME_COUNTRIES = [
  'UAE', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman',
  'Jordan', 'Lebanon', 'Israel', 'Palestine', 'Turkey', 'Cyprus',
  'Egypt', 'Iraq', 'Iran', 'Yemen', 'Syria',
] as const;
export type PropertyMeCountry = (typeof PROPERTY_ME_COUNTRIES)[number];

const LINK_TERMS =
  'Official link-out only; no scraping or automated extraction; listings/prices stay on the official site under its terms';
const FADED_TERMS =
  'Sanctions/terms review + owner ruling required; faded inert until then; no scraping';

/* New rows only: [name, country, officialUrl, kind, faded?, note?].
 * Default CATALOG link-out; faded rows are FADED inert. */
type Row = [string, PropertyMeCountry, string, PropertyPlatform['kind'],
  (boolean | undefined)?, (string | undefined)?];
const NEW_ROWS: Row[] = [
  /* UAE (Bayut / Dubizzle Property / Property Finder already referenced) */
  ['Houza', 'UAE', 'https://houza.com/', 'SALE_AND_RENT'],
  ['Zoom Property', 'UAE', 'https://www.zoomproperty.com/', 'SALE_AND_RENT'],
  ['JustProperty', 'UAE', 'https://www.justproperty.com/', 'SALE_AND_RENT', undefined,
    'Property Finder group (JRD) portal; separate official site, not a duplicate row'],
  ['PropSearch', 'UAE', 'https://propsearch.ae/', 'SALE_AND_RENT'],
  /* Saudi Arabia (Bayut Saudi referenced; Aqar already new in owner file) */
  ['Wasalt', 'Saudi Arabia', 'https://wasalt.sa/', 'SALE_AND_RENT'],
  ['Property Finder Saudi', 'Saudi Arabia', 'https://www.propertyfinder.sa/', 'SALE_AND_RENT'],
  ['Haraj', 'Saudi Arabia', 'https://haraj.com.sa/', 'SALE_AND_RENT', undefined,
    'General classifieds with a large property vertical'],
  ['Sakani', 'Saudi Arabia', 'https://sakani.sa/', 'HOMES', undefined,
    'Government housing platform; eligibility/programme rules on the official site'],
  ['Ejar', 'Saudi Arabia', 'https://www.ejar.sa/', 'RENT', undefined,
    'Government rental-contract network + rental index via Sakani; not a listings search'],
  /* Qatar / Kuwait / Bahrain (Property Finder + Qatar Living / 4Sale already in) */
  ['OpenSooq Qatar', 'Qatar', 'https://qa.opensooq.com/', 'SALE_AND_RENT'],
  ['OpenSooq Kuwait', 'Kuwait', 'https://kw.opensooq.com/', 'SALE_AND_RENT'],
  ['OpenSooq Bahrain', 'Bahrain', 'https://bh.opensooq.com/', 'SALE_AND_RENT'],
  /* Oman / Jordan / Lebanon (OpenSooq Oman+Jordan, OLX Lebanon already in) */
  ['Mawa', 'Oman', 'https://mawa.om/', 'SALE_AND_RENT', undefined,
    'Local specialist portal; DISCOVERED, re-verify live before wiring'],
  ['Bayut Jordan', 'Jordan', 'https://www.bayut.jo/', 'SALE_AND_RENT'],
  ['RealEstate.com.lb', 'Lebanon', 'https://www.realestate.com.lb/', 'SALE_AND_RENT'],
  /* Israel (Madlan / Yad2 already in) */
  ['Homeless', 'Israel', 'https://www.homeless.co.il/', 'SALE_AND_RENT'],
  ['Komo', 'Israel', 'https://www.komo.co.il/', 'SALE_AND_RENT'],
  ['Nadlan', 'Israel', 'https://www.nadlan.gov.il/', 'SALE', undefined,
    'Government recorded-transaction database; official sold prices, not listings'],
  /* Palestine (was absent from the catalogue entirely) */
  ['OpenSooq Palestine', 'Palestine', 'https://ps.opensooq.com/', 'SALE_AND_RENT'],
  /* Cyprus (Bazaraki already in; region stays Europe in owner file) */
  ['BuySell Cyprus', 'Cyprus', 'https://www.buysellcyprus.com/', 'SALE_AND_RENT'],
  ['INDEX.cy', 'Cyprus', 'https://index.cy/', 'SALE_AND_RENT'],
  /* Egypt (Bayut Egypt referenced; Aqarmap / OLX Egypt already in) */
  ['Property Finder Egypt', 'Egypt', 'https://www.propertyfinder.eg/', 'SALE_AND_RENT'],
  ['Nawy', 'Egypt', 'https://www.nawy.com/', 'SALE_AND_RENT', undefined,
    'Listings + brokerage platform; any fee/terms on the official site'],
  ['Egyptian Real Estate Platform', 'Egypt', 'https://realestate.gov.eg/', 'SALE_AND_RENT',
    undefined, 'Government-backed MLS platform (launched Feb 2025); agent-mediated listing'],
  /* Iran (Divar already in as FADED; these match that gate) */
  ['Sheypoor', 'Iran', 'https://www.sheypoor.com/', 'SALE_AND_RENT', true,
    'Faded: sanctions/terms review + owner ruling before any use beyond naming'],
  ['Kilid', 'Iran', 'https://kilid.com/', 'SALE_AND_RENT', true,
    'Faded: sanctions/terms review + owner ruling before any use beyond naming'],
  /* Yemen / Syria (were GAP slots in the owner file; this closes them) */
  ['OpenSooq Yemen', 'Yemen', 'https://ye.opensooq.com/', 'SALE_AND_RENT'],
  ['OpenSooq Syria', 'Syria', 'https://sy.opensooq.com/', 'SALE_AND_RENT'],
];

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROPERTY_ME_NEW: PropertyPlatform[] = NEW_ROWS.map(
  ([name, country, officialUrl, kind, faded, note]) => ({
    id: slug(name), name, country,
    /* Owner-file region mapping wins (Egypt=Africa, Cyprus=Europe);
     * Palestine is unmapped there, so it lands in Middle East. */
    region: PROPERTY_COUNTRY_REGION[country] ?? 'Middle East',
    kind,
    access: (faded ? 'PARTNER' : 'LINK_OUT') as PropertyPlatform['access'],
    state: (faded ? 'FADED' : 'CATALOG') as PropertyPlatform['state'],
    townScope: 'TOWN_SEARCH' as const,
    officialUrl,
    licenceTerms: faded ? FADED_TERMS : LINK_TERMS,
    source: 'NEW_THIS_LANE' as const,
    note: note ?? 'Local equivalent portal; enter the town on the official site',
  }),
).sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));

/* Already catalogued for these countries in the owning file
 * (referenced + new there); counted here, never re-typed. */
export const PROPERTY_ME_EXISTING: PropertyPlatform[] = PROPERTY_PLATFORMS_ALL
  .filter((p) => (PROPERTY_ME_COUNTRIES as readonly string[]).includes(p.country));

export const PROPERTY_ME_ALL: PropertyPlatform[] = [
  ...PROPERTY_ME_EXISTING, ...PROPERTY_ME_NEW,
];

/* Verified Dec 30 2026 and deliberately NOT added: duplicates,
 * redirects into an already-catalogued portal, or country sites
 * that do not exist. Naming them stops the next lane re-adding. */
export const PROPERTY_ME_EXCLUDED = [
  { name: 'Zingat', country: 'Turkey',
    reason: 'Shut down/merged into Hepsiemlak (already catalogued); zingat.com redirects there' },
  { name: 'Hurriyet Emlak', country: 'Turkey',
    reason: 'No longer separate; hurriyetemlak.com redirects to Hepsiemlak (already catalogued)' },
  { name: 'Property Finder Kuwait/Oman/Jordan/Lebanon', country: 'Kuwait/Oman/Jordan/Lebanon',
    reason: 'No such country sites: Property Finder operates UAE, Saudi Arabia, Egypt, Qatar, Bahrain (+ Turkey via Hepsiemlak stake) per its own app listing' },
  { name: 'Bayut Qatar / dubizzle country sites', country: 'Qatar/Oman/Kuwait/Bahrain',
    reason: 'Portals exist but official country domains were not verified this pass; held, not guessed' },
] as const;

export interface PropertyMeCounts {
  wired: number; existing: number; newCatalog: number; newFaded: number;
  gapBefore: number; gapAfter: number; totalAfter: number;
  byCountry: Record<string, { existing: number; added: number; total: number }>;
}

/* Counts: wired honestly 0 (no licensed feed connected, in-app
 * listings stay NO_DATA). gapBefore = scope countries with no
 * platform in the owner catalogue; gapAfter = still uncovered
 * after this fill. totalAfter = existing + newCatalog + newFaded. */
export function propertyMeCounts(): PropertyMeCounts {
  const byCountry: PropertyMeCounts['byCountry'] = {};
  for (const c of PROPERTY_ME_COUNTRIES) {
    const existing = PROPERTY_ME_EXISTING.filter((p) => p.country === c).length;
    const added = PROPERTY_ME_NEW.filter((p) => p.country === c).length;
    byCountry[c] = { existing, added, total: existing + added };
  }
  const newCatalog = PROPERTY_ME_NEW.filter((p) => p.state === 'CATALOG').length;
  const newFaded = PROPERTY_ME_NEW.filter((p) => p.state === 'FADED').length;
  return {
    wired: 0,
    existing: PROPERTY_ME_EXISTING.length,
    newCatalog, newFaded,
    gapBefore: PROPERTY_ME_COUNTRIES.filter((c) => byCountry[c].existing === 0).length,
    gapAfter: PROPERTY_ME_COUNTRIES.filter((c) => byCountry[c].total === 0).length,
    totalAfter: PROPERTY_ME_EXISTING.length + newCatalog + newFaded,
    byCountry,
  };
}

export function validatePropertyMeFill(): string[] {
  const e: string[] = [];
  const names = PROPERTY_ME_ALL.map((p) => p.name.toLowerCase());
  if (new Set(names).size !== names.length) e.push('duplicate platform name');
  const urls = PROPERTY_ME_ALL.map((p) => p.officialUrl);
  if (new Set(urls).size !== urls.length) e.push('duplicate official URL');
  const existingNames = new Set(PROPERTY_ME_EXISTING.map((p) => p.name.toLowerCase()));
  const existingUrls = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.officialUrl));
  for (const p of PROPERTY_ME_NEW) {
    if (existingNames.has(p.name.toLowerCase())) e.push(`new duplicates existing name: ${p.name}`);
    if (existingUrls.has(p.officialUrl)) e.push(`new duplicates existing URL: ${p.name}`);
    if (!p.officialUrl.startsWith('https://')) e.push(`not https: ${p.name}`);
    if (!(PROPERTY_ME_COUNTRIES as readonly string[]).includes(p.country))
      e.push(`out of scope country: ${p.country}`);
    if (p.access === 'LINK_OUT' && p.state !== 'CATALOG') e.push(`link-out not catalog: ${p.name}`);
    if (p.access !== 'LINK_OUT' && p.state !== 'FADED') e.push(`gated not faded: ${p.name}`);
    if (p.state === 'FADED' && p.country !== 'Iran') e.push(`faded outside Iran gate: ${p.name}`);
    if (!p.licenceTerms.includes('no scraping')) e.push(`terms missing no-scraping: ${p.name}`);
  }
  for (const x of PROPERTY_ME_EXCLUDED)
    if (PROPERTY_ME_NEW.some((p) => p.name === x.name)) e.push(`excluded row added: ${x.name}`);
  const c = propertyMeCounts();
  if (c.wired !== 0) e.push('wired must stay 0 until a licensed feed is connected');
  if (c.existing + c.newCatalog + c.newFaded !== c.totalAfter) e.push('counts do not sum');
  if (c.totalAfter !== PROPERTY_ME_ALL.length) e.push('totalAfter must equal all ME platforms');
  if (c.gapAfter !== 0) e.push('every scope country must be covered after the fill');
  const countrySum = Object.values(c.byCountry).reduce((a, r) => a + r.total, 0);
  if (countrySum !== c.totalAfter) e.push('by-country totals do not sum');
  return e;
}
