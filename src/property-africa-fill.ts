/* Property Africa gap fill (Bot 4/30, Dec 30 2026): hunt for
 * the 40 Africa GAP countries left by src/property-platforms.ts
 * (PROPERTY_GAP_COUNTRIES, region Africa). Official homepage
 * links ONLY; owner tap opens the official site and the town is
 * entered there. NO scraping, no listings/prices/counts held
 * in MTI6 (NO_DATA in-app), nothing fetched, signed up for, or
 * keyed in this lane. Execution DISABLED.
 *
 * Result, honestly: 30 of the 40 countries get a catalogued
 * official link-out below (31 platforms; Rwanda gets a
 * dedicated portal plus the regional classifieds). The other
 * 10 stay GAP / NOT_CONNECTED with the reason named — no
 * established national portal was found for them this pass,
 * only single agencies, international portals already
 * catalogued as Global, or brand-new unverified sites. A gap
 * is never a claim of zero listings: UNKNOWN, never zero.
 *
 * DEDUPE: every row is checked live against
 * PROPERTY_PLATFORMS_ALL (which already references
 * gps-providers HOUSE_PORTALS_BY_COUNTRY and for-sale-listings)
 * by name and URL in validatePropertyAfricaFill(); nothing
 * already catalogued is re-typed here. Integration note: this
 * file does NOT edit property-platforms.ts — the integrator
 * merges PROPERTY_AFRICA_FILL into its NEW rows and drops the
 * filled countries from its gap list; until then both files
 * stand and the counts below describe this fill only.
 *
 * Evidence state: DISCOVERED Dec 30 2026 from public sources
 * (operator app listings / company pages / portal roundups),
 * NOT live-verified in-app. CoinAfrique country subdomains
 * follow its confirmed pattern (sn/ci/bj.coinafrique.com) and
 * OpenSooq's its confirmed pattern (om/jo/iq.opensooq.com in
 * property-platforms.ts); each subdomain must be re-checked
 * on the official site before any wiring. General classifieds
 * (CoinAfrique/OpenSooq/Jiji/Dahaboo) are labelled as such —
 * property is one category there, same as Jiji/OLX/Gumtree
 * rows already catalogued. WIRED stays 0: no licensed feed. */
import {
  PROPERTY_GAP_COUNTRIES, PROPERTY_PLATFORMS_ALL,
  type PropertyKind, type PropertyPlatform, type TownScope,
} from './property-platforms';

export const PROPERTY_AFRICA_FILL_CAN_EXECUTE = false as const;
export const PROPERTY_AFRICA_FILL_NO_SCRAPING = true as const;

/* The exact 40 slots this lane was handed, derived live from
 * the owning module so the list can never drift from it. */
export const PROPERTY_AFRICA_GAP_40: string[] = PROPERTY_GAP_COUNTRIES
  .filter((g) => g.region === 'Africa')
  .map((g) => g.country)
  .sort((a, b) => a.localeCompare(b));

const LINK_TERMS =
  'Official link-out only; no scraping or automated extraction; listings/prices stay on the official site under its terms';

/* [name, country, officialUrl, kind, townScope?, note] */
type Row = [string, string, string, PropertyKind, TownScope | undefined, string];
const CLASSIFIEDS = 'General classifieds, property is one category; enter the town on the official site';
const ROWS: Row[] = [
  /* North / East — OpenSooq + Jiji country sites */
  ['OpenSooq Libya', 'Libya', 'https://ly.opensooq.com/', 'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; OpenSooq lists Libya among its 20 MENA markets`],
  ['OpenSooq Sudan', 'Sudan', 'https://sd.opensooq.com/', 'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; OpenSooq lists Sudan among its 20 MENA markets; conflict disruption UNKNOWN, never zero`],
  ['Jiji Ethiopia', 'Ethiopia', 'https://jiji.com.et/', 'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; Jiji Ethiopia property category (houses/land sale + rent)`],
  ['SomBuyandRent', 'Somalia', 'https://www.sombuyandrent.com/', 'SALE_AND_RENT', undefined,
    'Dedicated Somali property marketplace, HQ Mogadishu; its listing counts are operator claims, UNVERIFIED'],
  ['Dahaboo', 'Djibouti', 'https://www.dahaboo.com/', 'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; described by operator as Djibouti's largest marketplace, real estate a top category`],
  /* Dedicated national portals */
  ['HouseInRwanda', 'Rwanda', 'https://www.houseinrwanda.com/', 'SALE_AND_RENT', undefined,
    'Dedicated Rwanda property portal (rent/sale/auction adverts), Kigali-based'],
  ['AngoCasa', 'Angola', 'https://www.angocasa.com/', 'SALE_AND_RENT', undefined,
    'Dedicated Angola property portal (sale/rent, agencies + private); does not sell/rent itself'],
  ['Casa Mozambique', 'Mozambique', 'https://www.casamozambique.co.mz/', 'SALE_AND_RENT', undefined,
    'Dedicated Mozambique property portal, Maputo-based'],
  ['Property24 Botswana', 'Botswana', 'https://www.property24.co.bw/', 'SALE_AND_RENT', undefined,
    'Property24 Botswana edition; distinct URL from catalogued Property24 Zambia / South Africa'],
  ['Nyumba24', 'Malawi', 'https://www.nyumba24.com/', 'SALE_AND_RENT', undefined,
    'Dedicated Malawi property site (rentals + houses/plots for sale), area search'],
  ['HomeHub247', 'Sierra Leone', 'https://homehub247.com/', 'SALE_AND_RENT', undefined,
    'Dedicated Sierra Leone real-estate marketplace (buy/rent/rooms); new/small, DISCOVERED not live-verified'],
  ['AfricaHouz', 'Liberia', 'https://africahouz.com/', 'SALE_AND_RENT', 'REGION_SEARCH',
    'Monrovia/Liberia property platform (buy/sell/lease/rent); coverage beyond Monrovia UNKNOWN'],
  ['MyKunda', 'Gambia', 'https://mykunda.com/', 'SALE_AND_RENT', undefined,
    'Gambia property platform (sale/rent, diaspora reach); new/small, DISCOVERED not live-verified'],
  ['São Tomé Imobiliária', 'São Tomé and Príncipe', 'https://saotomeimmo.st/', 'SALE_AND_RENT', undefined,
    'Local São Tomé and Príncipe real-estate site; small market, coverage UNKNOWN'],
  /* CoinAfrique francophone classifieds — operator lists service
   * in exactly these 17 gap countries (app listing, Feb 2026).
   * Country subdomain = ISO code, pattern confirmed sn/ci/bj. */
  ['CoinAfrique Benin', 'Benin', 'https://bj.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Burkina Faso', 'Burkina Faso', 'https://bf.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Cameroon', 'Cameroon', 'https://cm.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Congo', 'Congo', 'https://cg.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ["CoinAfrique Côte d'Ivoire", "Côte d'Ivoire", 'https://ci.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Gabon', 'Gabon', 'https://ga.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Guinea', 'Guinea', 'https://gn.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Madagascar', 'Madagascar', 'https://mg.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Mali', 'Mali', 'https://ml.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Mauritania', 'Mauritania', 'https://mr.coinafrique.com/', 'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; OpenSooq also lists Mauritania as a market — one link catalogued, no duplicate`],
  ['CoinAfrique Niger', 'Niger', 'https://ne.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Central African Republic', 'Central African Republic', 'https://cf.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique DR Congo', 'DR Congo', 'https://cd.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Rwanda', 'Rwanda', 'https://rw.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Senegal', 'Senegal', 'https://sn.coinafrique.com/', 'SALE_AND_RENT', undefined,
    `${CLASSIFIEDS}; Jiji Senegal (jiji.sn) also exists — one link catalogued, no duplicate`],
  ['CoinAfrique Chad', 'Chad', 'https://td.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
  ['CoinAfrique Togo', 'Togo', 'https://tg.coinafrique.com/', 'SALE_AND_RENT', undefined, CLASSIFIEDS],
];

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROPERTY_AFRICA_FILL: PropertyPlatform[] = ROWS.map(
  ([name, country, officialUrl, kind, townScope, note]) => ({
    id: slug(name), name, country, region: 'Africa' as const,
    kind, access: 'LINK_OUT' as const, state: 'CATALOG' as const,
    townScope: townScope ?? 'TOWN_SEARCH',
    officialUrl, licenceTerms: LINK_TERMS,
    source: 'NEW_THIS_LANE' as const, note,
  }),
).sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));

/* Honest remaining gaps: searched Dec 30 2026, no established
 * national portal found. Leads named for the next pass are NOT
 * catalogued links. Listings UNKNOWN, never zero. */
export const PROPERTY_AFRICA_REMAINING_GAPS: Array<{
  country: string; region: 'Africa'; state: 'GAP'; note: string;
}> = [
  ['Burundi', 'only generic SEO classifieds found; no established local portal'],
  ['Cape Verde', 'no single national portal (local guide, Dec 2026); agents + international portals already catalogued as Global'],
  ['Comoros', 'only generic SEO classifieds found; no established local portal'],
  ['Equatorial Guinea', 'no local property portal found this pass'],
  ['Eritrea', 'no local property portal found this pass'],
  ['Eswatini', 'single-agency franchise sites only (e.g. Pam Golding Eswatini); no national portal'],
  ['Guinea-Bissau', 'no local property portal found; state-land concession market, mostly offline'],
  ['Lesotho', 'single-agency/international listings only; no verified national portal'],
  ['Seychelles', 'single agencies/developments only; foreign purchase needs government sanction; no national portal'],
  ['South Sudan', 'lead only: Maskan (maskanssd.com) first observed live Dec 8 2026 — too new/unverified to catalogue; re-check next pass'],
].map(([country, why]) => ({
  country, region: 'Africa' as const, state: 'GAP' as const,
  note: `NOT_CONNECTED: ${why}; listings UNKNOWN, never zero`,
})).sort((a, b) => a.country.localeCompare(b.country));

export const PROPERTY_AFRICA_FILLED_COUNTRIES: string[] =
  [...new Set(PROPERTY_AFRICA_FILL.map((p) => p.country))]
    .sort((a, b) => a.localeCompare(b));

export function propertyAfricaFillCounts(): {
  gapSlots: number; filledCountries: number; platforms: number;
  remainingGaps: number; wired: number; catalog: number; faded: number;
} {
  return {
    gapSlots: PROPERTY_AFRICA_GAP_40.length,
    filledCountries: PROPERTY_AFRICA_FILLED_COUNTRIES.length,
    platforms: PROPERTY_AFRICA_FILL.length,
    remainingGaps: PROPERTY_AFRICA_REMAINING_GAPS.length,
    wired: 0, catalog: PROPERTY_AFRICA_FILL.length, faded: 0,
  };
}

export const africaFillForCountry = (country: string): PropertyPlatform[] =>
  PROPERTY_AFRICA_FILL.filter(
    (p) => p.country.toLowerCase() === country.trim().toLowerCase());

export function validatePropertyAfricaFill(): string[] {
  const e: string[] = [];
  if (PROPERTY_AFRICA_GAP_40.length !== 40)
    e.push(`expected 40 Africa gap slots, got ${PROPERTY_AFRICA_GAP_40.length}`);
  const slots = new Set(PROPERTY_AFRICA_GAP_40);
  const filled = new Set(PROPERTY_AFRICA_FILLED_COUNTRIES);
  const remaining = new Set(PROPERTY_AFRICA_REMAINING_GAPS.map((g) => g.country));
  for (const c of filled) if (!slots.has(c)) e.push(`filled country not a gap slot: ${c}`);
  for (const c of remaining) {
    if (!slots.has(c)) e.push(`remaining gap not a gap slot: ${c}`);
    if (filled.has(c)) e.push(`country both filled and remaining gap: ${c}`);
  }
  if (filled.size + remaining.size !== slots.size)
    e.push('filled + remaining must account for all 40 slots');
  /* Dedupe against everything already catalogued, and within. */
  const existingNames = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.name.toLowerCase()));
  const existingUrls = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.officialUrl));
  const names = PROPERTY_AFRICA_FILL.map((p) => p.name.toLowerCase());
  const urls = PROPERTY_AFRICA_FILL.map((p) => p.officialUrl);
  if (new Set(names).size !== names.length) e.push('duplicate name within fill');
  if (new Set(urls).size !== urls.length) e.push('duplicate URL within fill');
  for (const p of PROPERTY_AFRICA_FILL) {
    if (existingNames.has(p.name.toLowerCase())) e.push(`duplicates existing name: ${p.name}`);
    if (existingUrls.has(p.officialUrl)) e.push(`duplicates existing URL: ${p.name}`);
    if (!p.officialUrl.startsWith('https://')) e.push(`not https: ${p.name}`);
    if (p.region !== 'Africa' || p.state !== 'CATALOG' || p.access !== 'LINK_OUT')
      e.push(`fill row must be Africa CATALOG LINK_OUT: ${p.name}`);
    if (!p.licenceTerms.includes('no scraping')) e.push(`terms missing no-scraping: ${p.name}`);
  }
  for (const g of PROPERTY_AFRICA_REMAINING_GAPS)
    if (!g.note.includes('NOT_CONNECTED') || !g.note.includes('never zero'))
      e.push(`remaining gap note dishonest: ${g.country}`);
  const c = propertyAfricaFillCounts();
  if (c.wired !== 0) e.push('wired must stay 0 until a licensed feed is connected');
  if (c.filledCountries + c.remainingGaps !== c.gapSlots) e.push('counts do not sum to 40');
  return e;
}
