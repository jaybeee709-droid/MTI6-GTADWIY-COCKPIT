/* Property Europe verify/fill (Bot 3/30, Dec 30 2026): second
 * official portals for thin European countries in
 * src/property-platforms.ts, plus the countries that module
 * missed entirely. Verified Dec 30 2026 by web search against
 * portal/market sources naming each domain (DISCOVERED, not
 * live-verified in-app; re-read terms on the official site
 * before any wiring).
 *
 * Audit of the base module before this fill: Europe wired 0,
 * catalog 90, faded 0, gap 1 (Iceland). Andorra, Kosovo and
 * Monaco had no slot at all; Liechtenstein, San Marino and
 * Vatican City still have none and stay named GAP below.
 * Single-portal countries were Luxembourg, Slovakia, Croatia,
 * Bosnia and Herzegovina, Montenegro, Albania, Slovenia,
 * Malta, Cyprus, Belarus, Moldova, Georgia, Armenia and
 * Azerbaijan (North Macedonia, Slovenia and Moldova get no
 * second portal here: none was verified this pass, so they
 * stay honestly thin rather than padded with a guessed URL).
 *
 * Official homepage links ONLY, owner tap opens the official
 * site and the town is entered there. NO scraping, no
 * listings, prices or counts held in MTI6 (NO_DATA in-app),
 * nothing fetched, signed up for, or keyed. Every row is
 * LINK_OUT / CATALOG; wired stays honestly 0 (no licensed
 * feed connected). Execution DISABLED.
 *
 * DEDUPE: rows below are only platforms absent from
 * PROPERTY_PLATFORMS_ALL (which already references
 * gps-providers + for-sale-listings); validate + test pin
 * no duplicate name, URL or id against the base module. */
import {
  PROPERTY_COUNTRY_REGION, PROPERTY_GAP_COUNTRIES, PROPERTY_PLATFORMS_ALL,
  type PropertyKind, type PropertyPlatform, type TownScope,
} from './property-platforms';

export const PROPERTY_EUROPE_FILL_CAN_EXECUTE = false as const;
export const PROPERTY_EUROPE_FILL_NO_SCRAPING = true as const;

export interface PropertyEuropeFillPlatform
  extends Omit<PropertyPlatform, 'source' | 'region'> {
  region: 'Europe';
  source: 'EUROPE_FILL_THIS_LANE';
  verified: 'DISCOVERED_2026-12-30';
}

const LINK_TERMS =
  'Official link-out only; no scraping or automated extraction; listings/prices stay on the official site under its terms';

/* [name, country, officialUrl, kind, note]. All LINK_OUT /
 * CATALOG / TOWN_SEARCH unless the note says otherwise. */
type Row = [string, string, string, PropertyKind, string];
const ROWS: Row[] = [
  /* Base-module GAP country, filled */
  ['Fasteignir.is', 'Iceland', 'https://fasteignir.visir.is/', 'SALE',
    'Visir property portal; fills the base Europe GAP slot'],
  ['MBL Fasteignir', 'Iceland', 'https://www.mbl.is/fasteignir/', 'SALE_AND_RENT',
    'Morgunbladid property section'],
  /* Countries with no slot in the base module */
  ['MerrJep Kosovo', 'Kosovo', 'https://www.merrjep.com/', 'SALE_AND_RENT',
    'Kosovo classifieds property section; distinct from MerrJep Albania'],
  ['Kosova Estate', 'Kosovo', 'https://www.kosovaestate.com/', 'SALE_AND_RENT',
    'Kosovo property portal'],
  ['Livein.mc', 'Monaco', 'https://livein.mc/', 'SALE_AND_RENT',
    'Monaco-only property portal'],
  ['AndorraListings', 'Andorra', 'https://andorralistings.com/', 'SALE_AND_RENT',
    'Andorra listings aggregator; agency stock also on Spanish portals already catalogued'],
  /* Thin single-portal countries, second/third portal */
  ['Immotop.lu', 'Luxembourg', 'https://www.immotop.lu/', 'SALE_AND_RENT',
    'Second Luxembourg portal beside athome.lu'],
  ['Wortimmo', 'Luxembourg', 'https://www.wortimmo.lu/', 'SALE_AND_RENT',
    'Luxemburger Wort property portal'],
  ['Reality.sk', 'Slovakia', 'https://www.reality.sk/', 'SALE_AND_RENT',
    'Professional-agency portal beside Nehnutelnosti.sk'],
  ['TOP Reality', 'Slovakia', 'https://topreality.sk/', 'SALE_AND_RENT',
    'Slovak property classifieds portal'],
  ['CentarNekretnina', 'Croatia', 'https://www.centarnekretnina.net/', 'SALE_AND_RENT',
    'Croatian property portal beside Njuskalo'],
  ['Crozilla', 'Croatia', 'https://www.crozilla.com/', 'SALE_AND_RENT',
    'Croatian property portal'],
  ['Nekretnine.ba', 'Bosnia and Herzegovina', 'https://www.nekretnine.ba/', 'SALE_AND_RENT',
    'Bosnian property portal beside OLX.ba'],
  ['Nekretnina.me', 'Montenegro', 'https://www.nekretnina.me/', 'SALE',
    'Montenegro agency/portal beside Realitica; agency stock, not whole market'],
  ['Duashpi.al', 'Albania', 'https://duashpi.al/', 'SALE_AND_RENT',
    'Albanian property portal beside MerrJep Albania'],
  ['njoftime.com', 'Albania', 'https://njoftime.com/', 'SALE_AND_RENT',
    'Albanian classifieds; property threads, town typed on site'],
  ['PropertyMarket.com.mt', 'Malta', 'https://www.propertymarket.com.mt/', 'SALE_AND_RENT',
    'Long-running Malta multi-agency portal beside MaltaPark'],
  ['Dhalia', 'Malta', 'https://www.dhalia.com/', 'SALE_AND_RENT',
    'Malta agency portal; own stock only'],
  ['BuySell Cyprus', 'Cyprus', 'https://www.buysellcyprus.com/', 'SALE_AND_RENT',
    'Cyprus property portal beside Bazaraki'],
  ['Spitogatos Cyprus', 'Cyprus', 'https://www.spitogatos.com.cy/', 'SALE_AND_RENT',
    'Cyprus sister portal of Spitogatos Greece, distinct domain/stock'],
  ['Kufar', 'Belarus', 'https://www.kufar.by/', 'SALE_AND_RENT',
    'Belarus classifieds real-estate section beside Realt.by; terms/sanctions review before any wiring'],
  ['Onliner Realty', 'Belarus', 'https://r.onliner.by/', 'SALE_AND_RENT',
    'Onliner property section; terms/sanctions review before any wiring'],
  ['SS.ge Home', 'Georgia', 'https://home.ss.ge/', 'SALE_AND_RENT',
    'SS.ge property section beside MyHome.ge'],
  ['Place.ge', 'Georgia', 'https://place.ge/', 'SALE_AND_RENT',
    'Georgian property portal'],
  ['MyRealty.am', 'Armenia', 'https://www.myrealty.am/', 'SALE_AND_RENT',
    'Armenian property portal beside List.am'],
  ['Estate.am', 'Armenia', 'https://www.estate.am/', 'SALE_AND_RENT',
    'Armenian property/rental marketplace'],
  ['Tap.az', 'Azerbaijan', 'https://tap.az/', 'SALE_AND_RENT',
    'Azerbaijan classifieds property section beside Bina.az'],
  ['Ev10.az', 'Azerbaijan', 'https://ev10.az/', 'SALE_AND_RENT',
    'Azerbaijan property portal'],
  /* Depth for two-portal countries */
  ['Booli', 'Sweden', 'https://www.booli.se/', 'SALE',
    'Swedish for-sale aggregator beside Hemnet/Blocket Bostad'],
  ['Immovlan', 'Belgium', 'https://www.immovlan.be/', 'SALE_AND_RENT',
    'Belgian portal, strong Brussels/Wallonia, beside Immoweb/Zimmo'],
  ['Realo', 'Belgium', 'https://www.realo.be/', 'SALE_AND_RENT',
    'Belgian portal (Immoweb-owned since 2024; overlap expected, named not hidden)'],
  ['SUPERCASA', 'Portugal', 'https://supercasa.pt/', 'SALE_AND_RENT',
    'Portuguese portal; same group/database family as Casa Sapo, distinct official site'],
  ['Property.ie', 'Ireland', 'https://www.property.ie/', 'SALE_AND_RENT',
    'Irish portal covering Republic + Northern Ireland, beside Daft/MyHome/Rent.ie'],
  ['Boliga', 'Denmark', 'https://www.boliga.dk/', 'SALE',
    'Danish for-sale portal beside Boligsiden/Home.dk/BoligPortal'],
];

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROPERTY_EUROPE_FILL: PropertyEuropeFillPlatform[] = ROWS.map(
  ([name, country, officialUrl, kind, note]) => ({
    id: slug(name), name, country, region: 'Europe' as const,
    kind, access: 'LINK_OUT' as const, state: 'CATALOG' as const,
    townScope: 'TOWN_SEARCH' as TownScope, officialUrl,
    licenceTerms: LINK_TERMS, source: 'EUROPE_FILL_THIS_LANE' as const,
    verified: 'DISCOVERED_2026-12-30' as const, note,
  }),
).sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));

/* Europe universe for counts: every Europe country in the base
 * module, plus the three filled here that it missed, plus the
 * three microstates with no portal catalogued (named GAP). */
export const PROPERTY_EUROPE_NEW_COUNTRIES = ['Andorra', 'Kosovo', 'Monaco'] as const;
export const PROPERTY_EUROPE_GAP_COUNTRIES = [
  'Liechtenstein', 'San Marino', 'Vatican City',
].map((country) => ({
  country, region: 'Europe' as const, state: 'GAP' as const,
  note: 'NOT_CONNECTED: no local platform catalogued this pass; listings UNKNOWN, never zero; agency/neighbour-country portals only until verified',
}));
export const PROPERTY_EUROPE_COUNTRIES: string[] = [
  ...Object.entries(PROPERTY_COUNTRY_REGION)
    .filter(([, r]) => r === 'Europe').map(([c]) => c),
  ...PROPERTY_EUROPE_NEW_COUNTRIES,
  ...PROPERTY_EUROPE_GAP_COUNTRIES.map((g) => g.country),
].sort((a, b) => a.localeCompare(b));

export const europeBasePlatforms = (): PropertyPlatform[] =>
  PROPERTY_PLATFORMS_ALL.filter((p) => p.region === 'Europe');

/* Merged, deduped Europe view for one country (base + fill). */
export function europePlatformsForCountry(
  country: string,
): Array<PropertyPlatform | PropertyEuropeFillPlatform> {
  const c = country.trim().toLowerCase();
  const seen = new Set<string>();
  return [...europeBasePlatforms(), ...PROPERTY_EUROPE_FILL]
    .filter((p) => p.country.toLowerCase() === c)
    .filter((p) => (seen.has(p.officialUrl) ? false : (seen.add(p.officialUrl), true)))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export interface EuropeCountryCount {
  country: string; before: number; fill: number; after: number;
  state: 'CATALOG' | 'GAP';
}
export function propertyEuropeCounts(): {
  wired: number; catalogBefore: number; fadedBefore: number;
  gapBefore: number; fill: number; catalogAfter: number;
  gapAfter: number; countries: number; countriesCoveredAfter: number;
  byCountry: EuropeCountryCount[]; thinAfter: string[];
} {
  const base = europeBasePlatforms();
  const byCountry = PROPERTY_EUROPE_COUNTRIES.map((country) => {
    const before = base.filter((p) => p.country === country).length;
    const fill = PROPERTY_EUROPE_FILL.filter((p) => p.country === country).length;
    return {
      country, before, fill, after: before + fill,
      state: (before + fill > 0 ? 'CATALOG' : 'GAP') as 'CATALOG' | 'GAP',
    };
  });
  const gapBefore = PROPERTY_GAP_COUNTRIES.filter((g) => g.region === 'Europe').length;
  return {
    wired: 0,
    catalogBefore: base.filter((p) => p.state === 'CATALOG').length,
    fadedBefore: base.filter((p) => p.state === 'FADED').length,
    gapBefore,
    fill: PROPERTY_EUROPE_FILL.length,
    catalogAfter: base.filter((p) => p.state === 'CATALOG').length
      + PROPERTY_EUROPE_FILL.length,
    gapAfter: byCountry.filter((c) => c.state === 'GAP').length,
    countries: byCountry.length,
    countriesCoveredAfter: byCountry.filter((c) => c.state === 'CATALOG').length,
    byCountry,
    /* Covered but still under 3 portals: named, not padded. */
    thinAfter: byCountry.filter((c) => c.after > 0 && c.after < 3)
      .map((c) => c.country),
  };
}

export function validatePropertyEuropeFill(): string[] {
  const e: string[] = [];
  const baseNames = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.name.toLowerCase()));
  const baseUrls = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.officialUrl));
  const baseIds = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.id));
  const names = PROPERTY_EUROPE_FILL.map((p) => p.name.toLowerCase());
  const urls = PROPERTY_EUROPE_FILL.map((p) => p.officialUrl);
  const ids = PROPERTY_EUROPE_FILL.map((p) => p.id);
  if (new Set(names).size !== names.length) e.push('duplicate fill name');
  if (new Set(urls).size !== urls.length) e.push('duplicate fill URL');
  if (new Set(ids).size !== ids.length) e.push('duplicate fill id');
  for (const p of PROPERTY_EUROPE_FILL) {
    if (baseNames.has(p.name.toLowerCase())) e.push(`fill duplicates base name: ${p.name}`);
    if (baseUrls.has(p.officialUrl)) e.push(`fill duplicates base URL: ${p.name}`);
    if (baseIds.has(p.id)) e.push(`fill duplicates base id: ${p.name}`);
    if (!p.officialUrl.startsWith('https://')) e.push(`not https: ${p.name}`);
    if (p.region !== 'Europe' || !PROPERTY_EUROPE_COUNTRIES.includes(p.country))
      e.push(`not a Europe-universe country: ${p.name} (${p.country})`);
    if (p.access !== 'LINK_OUT' || p.state !== 'CATALOG')
      e.push(`fill must stay link-out catalog: ${p.name}`);
    if (!p.licenceTerms.includes('no scraping')) e.push(`terms missing no-scraping: ${p.name}`);
  }
  const counts = propertyEuropeCounts();
  if (counts.wired !== 0) e.push('wired must stay 0 until a licensed feed is connected');
  if (counts.catalogAfter !== counts.catalogBefore + counts.fill)
    e.push('catalog after must equal before + fill');
  if (counts.byCountry.reduce((a, c) => a + c.after, 0)
    !== counts.catalogAfter + counts.fadedBefore)
    e.push('per-country after counts do not sum to Europe catalog+faded');
  if (counts.countriesCoveredAfter + counts.gapAfter !== counts.countries)
    e.push('covered + gap must equal Europe countries');
  if (europePlatformsForCountry('Iceland').length === 0)
    e.push('Iceland base GAP not filled');
  for (const g of PROPERTY_EUROPE_GAP_COUNTRIES)
    if (europePlatformsForCountry(g.country).length !== 0)
      e.push(`gap country also covered: ${g.country}`);
  return e;
}
