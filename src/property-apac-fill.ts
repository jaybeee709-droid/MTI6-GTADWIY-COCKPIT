/* Property Asia-Pacific verify/fill (Bot 6/30, Dec 30 2026).
 * Verifies the Asia-Pacific slice of src/property-platforms.ts
 * (which references src/gps-providers.ts HOUSE_PORTALS_BY_COUNTRY)
 * and fills it: official homepage links ONLY, owner tap opens the
 * official site and the town is entered there. NO scraping, no
 * listings/prices/counts held in MTI6 (NO_DATA in-app), nothing
 * fetched, signed up for, or keyed in this lane. Execution
 * DISABLED; wired stays honestly 0 (no licensed feed connected).
 *
 * Lane rule: only this file + its test were touched, no shared
 * file edited, so this module is standalone (no imports) and its
 * row shape mirrors PropertyPlatform in property-platforms.ts.
 * Dedupe is proven by the test, which reads the owning modules
 * as text and checks every fill name/URL/host against them.
 *
 * VERIFIED BEFORE (Dec 30 2026, from property-platforms.ts +
 * gps-providers.ts): 30 Asia-Pacific countries mapped, 47
 * platforms catalogued (33 new-this-lane rows there + 14
 * referenced), 22 countries covered, 8 GAP countries
 * (Afghanistan, Bhutan, Brunei, Laos, North Korea, Tajikistan,
 * Timor-Leste, Turkmenistan).
 * THIS FILL: 35 platforms, 5 of the 8 gaps filled (Bhutan,
 * Brunei, Laos, Tajikistan, Turkmenistan, 2 each), thin
 * countries deepened. AFTER: 82 platforms, 27/30 countries
 * covered, 3 gaps remain (below, named honestly).
 * Catalogue state is DISCOVERED Dec 30 2026, not live-verified;
 * terms must be re-read on the official site before any wiring. */

export const PROPERTY_APAC_FILL_CAN_EXECUTE = false as const;
export const PROPERTY_APAC_FILL_NO_SCRAPING = true as const;

export type ApacKind = 'SALE' | 'RENT' | 'SALE_AND_RENT' | 'ROOM_SHARE';

export interface ApacFillPlatform {
  id: string;
  name: string;
  country: string;
  region: 'Asia-Pacific';
  kind: ApacKind;
  access: 'LINK_OUT';
  state: 'CATALOG';
  townScope: 'TOWN_SEARCH';
  officialUrl: string;
  licenceTerms: string;
  source: 'APAC_FILL_THIS_LANE';
  fillsGap: boolean;
  note: string;
}

const LINK_TERMS =
  'Official link-out only; no scraping or automated extraction; listings/prices stay on the official site under its terms';

/* [name, country, officialUrl, kind, fillsGap, note] */
type Row = [string, string, string, ApacKind, boolean, string];
const ROWS: Row[] = [
  /* Gap-fill: Bhutan (was GAP) */
  ['Lagthram', 'Bhutan', 'https://www.lagthram.com/', 'SALE_AND_RENT', true, 'Bhutan buy/sell/rent portal; enter town/district on official site'],
  ['Housinng.bt', 'Bhutan', 'https://housinng.bt/', 'SALE_AND_RENT', true, 'Bhutan property listings platform (spelling as branded)'],
  /* Gap-fill: Brunei (was GAP) */
  ['Bruhome', 'Brunei', 'https://www.bruhome.com/', 'SALE_AND_RENT', true, 'Brunei portal across all four districts; foreign land-ownership limits apply, verify on site'],
  ['BruneiProperty.com.bn', 'Brunei', 'https://bruneiproperty.com.bn/', 'SALE_AND_RENT', true, 'Brunei property + construction portal; agency listings'],
  /* Gap-fill: Laos (was GAP) */
  ['Yula.la', 'Laos', 'https://www.yula.la/', 'SALE_AND_RENT', true, 'Laos classifieds with land/house category; search province/city on official site'],
  ['Dot Property Laos', 'Laos', 'https://www.dotproperty.la/', 'SALE_AND_RENT', true, 'Dot Property Laos portal; distinct host from Dot Property Philippines already catalogued'],
  /* Gap-fill: Tajikistan (was GAP) */
  ['Somon.tj', 'Tajikistan', 'https://somon.tj/', 'SALE_AND_RENT', true, 'Tajikistan classifieds, flats for sale/rent; posting needs local phone, browsing link-out only'],
  ['Lalafo Tajikistan', 'Tajikistan', 'https://lalafo.tj/', 'SALE_AND_RENT', true, 'Distinct host from Lalafo Kyrgyzstan already catalogued'],
  /* Gap-fill: Turkmenistan (was GAP) */
  ['TMCARS', 'Turkmenistan', 'https://tmcars.info/', 'SALE_AND_RENT', true, 'Turkmen classifieds with large real-estate section across velayats'],
  ['JayTap', 'Turkmenistan', 'https://jaytap.com.tm/', 'SALE_AND_RENT', true, 'Turkmenistan real-estate platform (Jay Tap); DISCOVERED, re-read terms on official site'],
  /* Central Asia thin (1 each before) */
  ['OLX Kazakhstan', 'Kazakhstan', 'https://www.olx.kz/', 'SALE_AND_RENT', false, 'Second Kazakhstan portal beside Krisha.kz'],
  ['Uybor', 'Uzbekistan', 'https://uybor.uz/', 'SALE_AND_RENT', false, 'Uzbekistan agency/owner portal beside OLX Uzbekistan'],
  ['House.kg', 'Kyrgyzstan', 'https://www.house.kg/', 'SALE_AND_RENT', false, 'Kyrgyzstan property portal beside Lalafo Kyrgyzstan'],
  /* East Asia */
  ['58.com', 'China', 'https://www.58.com/', 'SALE_AND_RENT', false, 'China classifieds property category; enter city on official site'],
  ['Centanet', 'Hong Kong', 'https://hk.centanet.com/', 'SALE_AND_RENT', false, 'Centaline Hong Kong agency portal'],
  ['Midland', 'Hong Kong', 'https://www.midland.com.hk/', 'SALE_AND_RENT', false, 'Midland Realty Hong Kong agency portal'],
  ['Rakuya', 'Taiwan', 'https://www.rakuya.com.tw/', 'SALE_AND_RENT', false, 'Taiwan portal beside 591'],
  ['HouseFun', 'Taiwan', 'https://www.housefun.com.tw/', 'SALE_AND_RENT', false, 'Taiwan portal (Haofang) beside 591'],
  ['CHINTAI', 'Japan', 'https://www.chintai.net/', 'RENT', false, 'Japan rental portal; rent depth beside SUUMO/AtHome/Homes.co.jp'],
  ['Peterpanz', 'South Korea', 'https://www.peterpanz.com/', 'RENT', false, 'South Korea rental portal beside Zigbang/Naver/Dabang'],
  /* South / Southeast Asia thin */
  ['PropTiger', 'India', 'https://www.proptiger.com/', 'SALE_AND_RENT', false, 'India portal depth'],
  ['Makaan', 'India', 'https://www.makaan.com/', 'SALE_AND_RENT', false, 'India portal depth'],
  ['House.lk', 'Sri Lanka', 'https://www.house.lk/', 'SALE_AND_RENT', false, 'Sri Lanka portal (formerly Lamudi.lk; same owner as LankaPropertyWeb, distinct portal/host)'],
  ['Basobaas', 'Nepal', 'https://www.basobaas.com/', 'SALE_AND_RENT', false, 'Nepal property marketplace beside Hamrobazaar'],
  ['iMyanmarHouse', 'Myanmar', 'https://www.imyanmarhouse.com/', 'SALE_AND_RENT', false, 'Myanmar property portal beside ShweProperty'],
  ['Khmer24', 'Cambodia', 'https://www.khmer24.com/', 'SALE_AND_RENT', false, 'Cambodia classifieds property category beside Realestate.com.kh'],
  ['Lamudi Indonesia', 'Indonesia', 'https://www.lamudi.co.id/', 'SALE_AND_RENT', false, 'Distinct host from Lamudi Philippines already catalogued'],
  ['Mamikos', 'Indonesia', 'https://mamikos.com/', 'ROOM_SHARE', false, 'Indonesia boarding-house (kos) rooms; rent/room depth'],
  ['EdgeProp Malaysia', 'Malaysia', 'https://www.edgeprop.my/', 'SALE_AND_RENT', false, 'Distinct host from EdgeProp Singapore already catalogued'],
  ['Property24 Philippines', 'Philippines', 'https://www.property24.com.ph/', 'SALE_AND_RENT', false, 'Philippines portal depth'],
  ['LivingInsider', 'Thailand', 'https://www.livinginsider.com/', 'SALE_AND_RENT', false, 'Thailand condo/house/land classifieds'],
  ['Baania', 'Thailand', 'https://www.baania.com/', 'SALE_AND_RENT', false, 'Thailand resale/rental portal'],
  ['Mogi', 'Vietnam', 'https://mogi.vn/', 'SALE_AND_RENT', false, 'Vietnam property portal beside Batdongsan/Chotot'],
  ['NhaTot', 'Vietnam', 'https://www.nhatot.com/', 'SALE_AND_RENT', false, 'Vietnam property classifieds beside Batdongsan/Chotot'],
  ['SRX', 'Singapore', 'https://www.srx.com.sg/', 'SALE_AND_RENT', false, 'Singapore portal depth beside 99.co/PropertyGuru/EdgeProp'],
];

const slug = (s: string): string =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROPERTY_APAC_FILL: ApacFillPlatform[] = ROWS.map(
  ([name, country, officialUrl, kind, fillsGap, note]) => ({
    id: slug(name), name, country, region: 'Asia-Pacific' as const,
    kind, access: 'LINK_OUT' as const, state: 'CATALOG' as const,
    townScope: 'TOWN_SEARCH' as const, officialUrl,
    licenceTerms: LINK_TERMS, source: 'APAC_FILL_THIS_LANE' as const,
    fillsGap, note,
  }),
).sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));

/* Remaining gaps: named NOT_CONNECTED slots, never zero listings.
 * Each was checked Dec 30 2026 and deliberately NOT filled. */
export const PROPERTY_APAC_REMAINING_GAPS = [
  {
    country: 'Afghanistan', region: 'Asia-Pacific' as const, state: 'GAP' as const,
    note: 'NOT_CONNECTED: Afghan classifieds exist (e.g. Leelam.af, AzadBazar) but sanctions/terms review + owner ruling owed before cataloguing; listings UNKNOWN, never zero',
  },
  {
    country: 'North Korea', region: 'Asia-Pacific' as const, state: 'GAP' as const,
    note: 'NOT_CONNECTED: no public property portal found; listings UNKNOWN, never zero',
  },
  {
    country: 'Timor-Leste', region: 'Asia-Pacific' as const, state: 'GAP' as const,
    note: 'NOT_CONNECTED: no established portal found Dec 30 2026 (market informal, land ownership citizens-only); listings UNKNOWN, never zero',
  },
] as const;

/* Counts, same shape as propertyPlatformCounts() in
 * property-platforms.ts: wired+catalog+faded+gap = total, where
 * total counts platforms plus gap slots. Before = verified
 * existing APAC slice; after = before + this fill. The test
 * re-derives "before" from the owning modules' text, so a stale
 * number here fails the test instead of drifting. */
export interface ApacCounts { wired: number; catalog: number; faded: number; gap: number; total: number; countriesCovered: number; countriesMapped: number }
export const PROPERTY_APAC_COUNTS_BEFORE: ApacCounts = {
  wired: 0, catalog: 47, faded: 0, gap: 8, total: 55,
  countriesCovered: 22, countriesMapped: 30,
};
export function propertyApacCountsAfter(): ApacCounts {
  const filledCountries = new Set(
    PROPERTY_APAC_FILL.filter((p) => p.fillsGap).map((p) => p.country),
  ).size;
  const catalog = PROPERTY_APAC_COUNTS_BEFORE.catalog + PROPERTY_APAC_FILL.length;
  const gap = PROPERTY_APAC_COUNTS_BEFORE.gap - filledCountries;
  return {
    wired: 0, catalog, faded: 0, gap, total: catalog + gap,
    countriesCovered: PROPERTY_APAC_COUNTS_BEFORE.countriesCovered + filledCountries,
    countriesMapped: PROPERTY_APAC_COUNTS_BEFORE.countriesMapped,
  };
}

export const apacFillForCountry = (country: string): ApacFillPlatform[] =>
  PROPERTY_APAC_FILL.filter(
    (p) => p.country.toLowerCase() === country.trim().toLowerCase(),
  );

/* Search-by-town over the fill rows only (existing rows stay
 * searchable via searchPropertyPlatformsByTown in
 * property-platforms.ts): returns official platforms that can
 * search that town plus the owner-tap instruction. Builds no
 * unverified deep-search URL; holds no listings. */
export function searchApacFillByTown(town: string, country?: string): {
  town: string; country: string | null;
  state: 'CATALOG' | 'GAP' | 'NO_MATCH';
  matches: Array<ApacFillPlatform & { ownerTap: string }>;
  note: string;
} {
  const t = town.trim();
  const c = country?.trim() || null;
  const pool = c ? apacFillForCountry(c) : PROPERTY_APAC_FILL;
  const matches = pool.map((p) => ({
    ...p,
    ownerTap: `Owner tap opens ${p.officialUrl} — type "${t}" in that site's own search; MTI6 holds no listings (NO_DATA)`,
  }));
  const isGap = !!c && PROPERTY_APAC_REMAINING_GAPS
    .some((g) => g.country.toLowerCase() === c.toLowerCase());
  return {
    town: t, country: c,
    state: matches.length ? 'CATALOG' : isGap ? 'GAP' : 'NO_MATCH',
    matches,
    note: !t ? 'Town is empty: name a town; nothing searched'
      : isGap ? `${c} stays a GAP slot (NOT_CONNECTED); listings UNKNOWN, never zero`
      : `${matches.length} fill platform(s) can search "${t}"${c ? ` in ${c}` : ' across Asia-Pacific'}; link-out only, no scraping`,
  };
}

/* Self-validation. existingNames/existingUrls/existingHosts are
 * supplied by the caller (the test parses them from
 * property-platforms.ts + gps-providers.ts + for-sale-listings.ts
 * text) so this module needs no shared-file import. */
export function validatePropertyApacFill(
  existingNames: string[] = [],
  existingUrls: string[] = [],
  existingHosts: string[] = [],
): string[] {
  const e: string[] = [];
  const names = PROPERTY_APAC_FILL.map((p) => p.name.toLowerCase());
  const urls = PROPERTY_APAC_FILL.map((p) => p.officialUrl);
  const hosts = urls.map((u) => new URL(u).hostname.replace(/^www\./, ''));
  if (new Set(names).size !== names.length) e.push('duplicate fill name');
  if (new Set(urls).size !== urls.length) e.push('duplicate fill URL');
  if (new Set(hosts).size !== hosts.length) e.push('duplicate fill host');
  const exNames = new Set(existingNames.map((n) => n.toLowerCase()));
  const exUrls = new Set(existingUrls);
  const exHosts = new Set(existingHosts.map((h) => h.replace(/^www\./, '')));
  PROPERTY_APAC_FILL.forEach((p, i) => {
    if (exNames.has(p.name.toLowerCase())) e.push(`fill duplicates existing name: ${p.name}`);
    if (exUrls.has(p.officialUrl)) e.push(`fill duplicates existing URL: ${p.name}`);
    if (exHosts.has(hosts[i])) e.push(`fill duplicates existing host: ${p.name}`);
    if (!p.officialUrl.startsWith('https://')) e.push(`not https: ${p.name}`);
    if (p.region !== 'Asia-Pacific') e.push(`not Asia-Pacific: ${p.name}`);
    if (p.access !== 'LINK_OUT' || p.state !== 'CATALOG') e.push(`fill must be LINK_OUT/CATALOG: ${p.name}`);
    if (!p.licenceTerms.includes('no scraping')) e.push(`terms missing no-scraping: ${p.name}`);
  });
  for (const g of PROPERTY_APAC_REMAINING_GAPS) {
    if (apacFillForCountry(g.country).length) e.push(`remaining gap also filled: ${g.country}`);
    if (!g.note.includes('NOT_CONNECTED') || !g.note.includes('never zero'))
      e.push(`gap note dishonest: ${g.country}`);
  }
  const after = propertyApacCountsAfter();
  if (after.wired + after.catalog + after.faded + after.gap !== after.total)
    e.push('after counts do not sum');
  if (after.wired !== 0) e.push('wired must stay 0 until a licensed feed is connected');
  if (after.gap !== PROPERTY_APAC_REMAINING_GAPS.length)
    e.push('after gap count must equal remaining gap rows');
  if (after.countriesCovered + after.gap !== after.countriesMapped)
    e.push('covered + gap must equal mapped countries');
  return e;
}
