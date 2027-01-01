/* REPLAY 2027-01-01 onto c27e294: 210 starter towns overlap c27 town batches (towns189); dedupe by town id, never sum 210+189. */
/* Exterior towns for ExteriorSearchPanel (Bot 10/30, Dec 30 2026):
 * starter towns by country, each carrying counts DERIVED from
 * src/property-platforms.ts (never hand-typed, never listing
 * counts). A town's counts say how many official property
 * platforms can search that town's country — wired / catalog /
 * faded / gap — because MTI6 holds no listings or exterior
 * photos: those stay NO_DATA in-app and UNKNOWN on the official
 * site until the owner taps through and types the town there.
 * UNKNOWN is never zero; a gap town is a named NOT_CONNECTED
 * slot, not a claim of zero homes.
 *
 * DEDUPE, NOT DUPLICATE: town ids use the exact
 * `${slug(country)}:${slug(town)}` form of src/town-cameras.ts
 * buildTowns(), so seed towns merge with the runtime town
 * catalog (geo cities + stream towns + exchange towns) instead
 * of duplicating it — feed those places through
 * exteriorTownsFromPlaces() and mergeExteriorTowns(). The slug
 * is copied (1 line) rather than imported so this module does
 * not pull the camera/stream catalogs into the lazy panel chunk;
 * the test pins the id form. Dedupe keys are case- and
 * diacritic-insensitive, so "São Paulo" / "Sao Paulo" in the
 * same country collapse to one town (first record wins).
 *
 * Global platforms are counted ONCE in the rollup, never folded
 * into every town (that would inflate each town and double-count
 * across towns); each town names the global count separately.
 * Platform counts in rollups are counted once per country for
 * the same reason — summing per-town counts would multiply a
 * country's platforms by its town count.
 *
 * Panel shape: records carry id / label / region / country /
 * counts compatible with ExteriorSearchPanel's ExteriorTown.
 * The panel has no faded bucket and already folds faded into
 * catalog in its defaults, so `panelCounts` mirrors that fold
 * while `counts` keeps faded separate and honest.
 * No fetch, no scraping, no sign-up, no key. Execution DISABLED. */
import {
  PROPERTY_COUNTRY_REGION, PROPERTY_GAP_COUNTRIES, PROPERTY_PLATFORMS_ALL,
  platformsForCountry, propertyPlatformCounts,
  type PropertyRegion,
} from './property-platforms';

export const EXTERIOR_TOWNS_CAN_EXECUTE = false as const;
export const EXTERIOR_TOWNS_NO_SCRAPING = true as const;
export const EXTERIOR_TOWNS_NOTE =
  'Counts are official property platforms for the town\'s country (wired/catalog/faded/gap), '
  + 'not listings or exterior photos: listings stay NO_DATA in MTI6 and UNKNOWN until the '
  + 'owner taps a platform and types the town on its official site. Gap = NOT_CONNECTED, never zero.';

/* Must match src/town-cameras.ts slug() so ids dedupe against
 * buildTowns() output. */
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const exteriorTownId = (town: string, country: string) =>
  `${slug(country)}:${slug(town)}`;

/* Country aliases as in town-cameras canonCountry(), so places
 * from the runtime catalog land on the platform country names. */
const COUNTRY_ALIAS: Record<string, string> = {
  'United States of America': 'USA', 'United States': 'USA',
  UK: 'United Kingdom', 'Türkiye': 'Turkey',
};
export const canonExteriorCountry = (c: string) => COUNTRY_ALIAS[c.trim()] ?? c.trim();

const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export const exteriorTownKey = (town: string, country: string) =>
  `${norm(canonExteriorCountry(country))}|${norm(town)}`;

export type ExteriorTownState = 'CATALOG' | 'FADED_ONLY' | 'GAP';
export interface ExteriorTownCounts {
  wired: number; catalog: number; faded: number; gap: number; total: number;
}
export interface ExteriorTownRecord {
  id: string;
  /** Town name; panel renders "label, country". */
  label: string;
  country: string;
  region: PropertyRegion;
  /** CATALOG = local link-out platform(s); FADED_ONLY = only
   * keyed/partner (inert); GAP = no local platform catalogued. */
  state: ExteriorTownState;
  /** Local platform counts for this town's country. */
  counts: ExteriorTownCounts;
  /** Panel buckets: faded folded into catalog (panel has no
   * faded bucket); use `counts` for the honest split. */
  panelCounts: { wired: number; catalog: number; gap: number };
  /** Local platforms that can search this town on their site. */
  platformIds: string[];
  townSearchablePlatformIds: string[];
  /** Global platforms, counted once in rollups, not per town. */
  globalPlatformCount: number;
  source: 'SEED' | 'TOWN_CATALOG';
  note: string;
}

const GAP_COUNTRIES = new Set(PROPERTY_GAP_COUNTRIES.map((g) => g.country));
const GLOBAL_COUNT = platformsForCountry('Global').length;

function countsForCountry(country: string): ExteriorTownCounts {
  const local = platformsForCountry(country);
  const c: ExteriorTownCounts = {
    wired: local.filter((p) => p.state === 'WIRED').length,
    catalog: local.filter((p) => p.state === 'CATALOG').length,
    faded: local.filter((p) => p.state === 'FADED').length,
    gap: local.length === 0 ? 1 : 0,
    total: 0,
  };
  c.total = c.wired + c.catalog + c.faded + c.gap;
  return c;
}

function makeTown(town: string, rawCountry: string, source: ExteriorTownRecord['source']): ExteriorTownRecord {
  const country = canonExteriorCountry(rawCountry);
  const local = platformsForCountry(country);
  const counts = countsForCountry(country);
  const state: ExteriorTownState = counts.catalog + counts.wired > 0
    ? 'CATALOG' : counts.faded > 0 ? 'FADED_ONLY' : 'GAP';
  return {
    id: exteriorTownId(town, country),
    label: town.trim(),
    country,
    region: PROPERTY_COUNTRY_REGION[country] ?? 'Global',
    state,
    counts,
    panelCounts: { wired: counts.wired, catalog: counts.catalog + counts.faded, gap: counts.gap },
    platformIds: local.map((p) => p.id),
    townSearchablePlatformIds: local.filter((p) => p.townScope === 'TOWN_SEARCH').map((p) => p.id),
    globalPlatformCount: GLOBAL_COUNT,
    source,
    note: state === 'GAP'
      ? `NOT_CONNECTED: no local platform catalogued for ${country} yet`
        + `${GAP_COUNTRIES.has(country) ? ' (named gap slot)' : ' (uncatalogued country)'}; `
        + 'listings UNKNOWN, never zero; global platforms only'
      : state === 'FADED_ONLY'
        ? `Only keyed/partner platforms for ${country}: faded inert until owner ruling + key by owner tap`
        : `${counts.catalog} catalog platform(s) can search ${town.trim()} in ${country}; `
          + 'owner tap opens the official site, town typed there; MTI6 holds no listings (NO_DATA)',
  };
}

/* Starter towns: at least one per country in
 * PROPERTY_COUNTRY_REGION except Global (covered and gap alike,
 * so the panel can show the gap honestly), extra towns where
 * platform coverage is deep. Bronx first: the pilot town and
 * the panel's initial selection. This is a starter set, NOT the
 * whole world — the full catalog comes from buildTowns()
 * places via exteriorTownsFromPlaces(). */
type Seed = [string, string];
const SEEDS: Seed[] = [
  ['Bronx', 'USA'],
  /* North America */
  ['New York', 'USA'], ['Los Angeles', 'USA'], ['Chicago', 'USA'],
  ['Houston', 'USA'], ['Miami', 'USA'],
  ['Toronto', 'Canada'], ['Vancouver', 'Canada'], ['Montreal', 'Canada'],
  ['Mexico City', 'Mexico'], ['Guadalajara', 'Mexico'],
  ['San José', 'Costa Rica'], ['Panama City', 'Panama'],
  /* Latin America & Caribbean */
  ['Santo Domingo', 'Dominican Republic'], ['San Juan', 'Puerto Rico'],
  ['Buenos Aires', 'Argentina'], ['Córdoba', 'Argentina'],
  ['São Paulo', 'Brazil'], ['Rio de Janeiro', 'Brazil'],
  ['Santiago', 'Chile'], ['Bogotá', 'Colombia'], ['Medellín', 'Colombia'],
  ['Kingston', 'Jamaica'], ['Lima', 'Peru'], ['Quito', 'Ecuador'],
  ['Montevideo', 'Uruguay'], ['Asunción', 'Paraguay'], ['La Paz', 'Bolivia'],
  ['Belize City', 'Belize'], ['Havana', 'Cuba'], ['Port-au-Prince', 'Haiti'],
  ['Tegucigalpa', 'Honduras'], ['San Salvador', 'El Salvador'],
  ['Managua', 'Nicaragua'], ['Caracas', 'Venezuela'], ['Georgetown', 'Guyana'],
  ['Paramaribo', 'Suriname'], ['Nassau', 'Bahamas'], ['Bridgetown', 'Barbados'],
  ['Port of Spain', 'Trinidad and Tobago'],
  /* Europe */
  ['Vienna', 'Austria'], ['Brussels', 'Belgium'], ['Copenhagen', 'Denmark'],
  ['Helsinki', 'Finland'], ['Paris', 'France'], ['Lyon', 'France'],
  ['Berlin', 'Germany'], ['Munich', 'Germany'], ['Hamburg', 'Germany'],
  ['Athens', 'Greece'], ['Dublin', 'Ireland'], ['Rome', 'Italy'],
  ['Milan', 'Italy'], ['Amsterdam', 'Netherlands'], ['Oslo', 'Norway'],
  ['Warsaw', 'Poland'], ['Kraków', 'Poland'], ['Lisbon', 'Portugal'],
  ['Madrid', 'Spain'], ['Barcelona', 'Spain'], ['Stockholm', 'Sweden'],
  ['Zurich', 'Switzerland'], ['London', 'United Kingdom'],
  ['Leeds', 'United Kingdom'], ['Manchester', 'United Kingdom'],
  ['Luxembourg City', 'Luxembourg'], ['Reykjavik', 'Iceland'],
  ['Prague', 'Czechia'], ['Bratislava', 'Slovakia'], ['Budapest', 'Hungary'],
  ['Bucharest', 'Romania'], ['Sofia', 'Bulgaria'], ['Zagreb', 'Croatia'],
  ['Belgrade', 'Serbia'], ['Sarajevo', 'Bosnia and Herzegovina'],
  ['Podgorica', 'Montenegro'], ['Skopje', 'North Macedonia'],
  ['Tirana', 'Albania'], ['Ljubljana', 'Slovenia'], ['Tallinn', 'Estonia'],
  ['Riga', 'Latvia'], ['Vilnius', 'Lithuania'], ['Valletta', 'Malta'],
  ['Nicosia', 'Cyprus'], ['Kyiv', 'Ukraine'], ['Minsk', 'Belarus'],
  ['Chișinău', 'Moldova'], ['Moscow', 'Russia'], ['Tbilisi', 'Georgia'],
  ['Yerevan', 'Armenia'], ['Baku', 'Azerbaijan'],
  /* Middle East */
  ['Dubai', 'UAE'], ['Abu Dhabi', 'UAE'], ['Riyadh', 'Saudi Arabia'],
  ['Istanbul', 'Turkey'], ['Ankara', 'Turkey'], ['Tel Aviv', 'Israel'],
  ['Doha', 'Qatar'], ['Kuwait City', 'Kuwait'], ['Muscat', 'Oman'],
  ['Manama', 'Bahrain'], ['Amman', 'Jordan'], ['Beirut', 'Lebanon'],
  ['Baghdad', 'Iraq'], ['Tehran', 'Iran'], ['Sanaa', 'Yemen'],
  ['Damascus', 'Syria'],
  /* Africa */
  ['Cairo', 'Egypt'], ['Accra', 'Ghana'], ['Nairobi', 'Kenya'],
  ['Lagos', 'Nigeria'], ['Abuja', 'Nigeria'],
  ['Johannesburg', 'South Africa'], ['Cape Town', 'South Africa'],
  ['Casablanca', 'Morocco'], ['Tunis', 'Tunisia'], ['Algiers', 'Algeria'],
  ['Dar es Salaam', 'Tanzania'], ['Kampala', 'Uganda'], ['Lusaka', 'Zambia'],
  ['Harare', 'Zimbabwe'], ['Windhoek', 'Namibia'], ['Port Louis', 'Mauritius'],
  ['Tripoli', 'Libya'], ['Khartoum', 'Sudan'], ['Addis Ababa', 'Ethiopia'],
  ['Kigali', 'Rwanda'], ['Luanda', 'Angola'], ['Maputo', 'Mozambique'],
  ['Gaborone', 'Botswana'], ['Antananarivo', 'Madagascar'],
  ['Yaoundé', 'Cameroon'], ['Dakar', 'Senegal'], ['Abidjan', "Côte d'Ivoire"],
  ['Bamako', 'Mali'], ['Niamey', 'Niger'], ["N'Djamena", 'Chad'],
  ['Mogadishu', 'Somalia'], ['Kinshasa', 'DR Congo'], ['Brazzaville', 'Congo'],
  ['Libreville', 'Gabon'], ['Porto-Novo', 'Benin'], ['Lomé', 'Togo'],
  ['Conakry', 'Guinea'], ['Freetown', 'Sierra Leone'], ['Monrovia', 'Liberia'],
  ['Nouakchott', 'Mauritania'], ['Banjul', 'Gambia'],
  ['Ouagadougou', 'Burkina Faso'], ['Juba', 'South Sudan'],
  ['Asmara', 'Eritrea'], ['Djibouti City', 'Djibouti'], ['Moroni', 'Comoros'],
  ['Victoria', 'Seychelles'], ['Praia', 'Cape Verde'],
  ['Malabo', 'Equatorial Guinea'], ['Bangui', 'Central African Republic'],
  ['Bissau', 'Guinea-Bissau'], ['São Tomé', 'São Tomé and Príncipe'],
  ['Lilongwe', 'Malawi'], ['Maseru', 'Lesotho'], ['Mbabane', 'Eswatini'],
  ['Bujumbura', 'Burundi'],
  /* Asia-Pacific */
  ['Almaty', 'Kazakhstan'], ['Tashkent', 'Uzbekistan'],
  ['Bishkek', 'Kyrgyzstan'], ['Dushanbe', 'Tajikistan'],
  ['Ashgabat', 'Turkmenistan'],
  ['Mumbai', 'India'], ['Delhi', 'India'], ['Bengaluru', 'India'],
  ['Jakarta', 'Indonesia'], ['Tokyo', 'Japan'], ['Osaka', 'Japan'],
  ['Kuala Lumpur', 'Malaysia'], ['Karachi', 'Pakistan'], ['Lahore', 'Pakistan'],
  ['Manila', 'Philippines'], ['Singapore', 'Singapore'], ['Seoul', 'South Korea'],
  ['Bangkok', 'Thailand'], ['Hanoi', 'Vietnam'], ['Ho Chi Minh City', 'Vietnam'],
  ['Beijing', 'China'], ['Shanghai', 'China'], ['Hong Kong', 'Hong Kong'],
  ['Taipei', 'Taiwan'], ['Dhaka', 'Bangladesh'], ['Colombo', 'Sri Lanka'],
  ['Kathmandu', 'Nepal'], ['Yangon', 'Myanmar'], ['Phnom Penh', 'Cambodia'],
  ['Ulaanbaatar', 'Mongolia'], ['Kabul', 'Afghanistan'], ['Thimphu', 'Bhutan'],
  ['Bandar Seri Begawan', 'Brunei'], ['Vientiane', 'Laos'],
  ['Pyongyang', 'North Korea'], ['Dili', 'Timor-Leste'],
  /* Oceania */
  ['Sydney', 'Australia'], ['Melbourne', 'Australia'],
  ['Auckland', 'New Zealand'], ['Wellington', 'New Zealand'],
  ['Suva', 'Fiji'], ['Port Moresby', 'Papua New Guinea'], ['Apia', 'Samoa'],
  ["Nuku'alofa", 'Tonga'], ['Port Vila', 'Vanuatu'],
  ['Honiara', 'Solomon Islands'], ['Tarawa', 'Kiribati'],
];

/* Dedupe by normalized town+country (first wins), reporting how
 * many duplicates were dropped so merges stay auditable. */
export function dedupeExteriorTowns(
  towns: ExteriorTownRecord[],
): { towns: ExteriorTownRecord[]; duplicatesDropped: number } {
  const seen = new Set<string>();
  const out: ExteriorTownRecord[] = [];
  let duplicatesDropped = 0;
  for (const t of towns) {
    const key = exteriorTownKey(t.label, t.country);
    if (seen.has(key)) { duplicatesDropped++; continue; }
    seen.add(key);
    out.push(t);
  }
  return { towns: out, duplicatesDropped };
}

export const EXTERIOR_TOWNS: ExteriorTownRecord[] =
  dedupeExteriorTowns(SEEDS.map(([town, country]) => makeTown(town, country, 'SEED'))).towns;

/* Adapter for the runtime town catalog (town-cameras
 * buildTowns() places, structurally typed so this module does
 * not import the camera catalogs). Deduped; counts attached
 * from property platforms by country. */
export function exteriorTownsFromPlaces(
  places: Array<{ town: string; country: string }>,
): { towns: ExteriorTownRecord[]; duplicatesDropped: number } {
  return dedupeExteriorTowns(
    places
      .filter((p) => p.town?.trim() && p.country?.trim())
      .map((p) => makeTown(p.town, p.country, 'TOWN_CATALOG')),
  );
}

/* Merge seed + catalog (or any lists): earlier lists win, so
 * pass EXTERIOR_TOWNS first to keep Bronx pinned first. */
export function mergeExteriorTowns(
  ...lists: ExteriorTownRecord[][]
): { towns: ExteriorTownRecord[]; duplicatesDropped: number } {
  return dedupeExteriorTowns(lists.flat());
}

export const exteriorTownsForCountry = (
  country: string, towns: ExteriorTownRecord[] = EXTERIOR_TOWNS,
): ExteriorTownRecord[] =>
  towns.filter((t) => t.country.toLowerCase() ===
    canonExteriorCountry(country).toLowerCase());

export function searchExteriorTowns(
  query: string, towns: ExteriorTownRecord[] = EXTERIOR_TOWNS, limit = 40,
): ExteriorTownRecord[] {
  const q = norm(query);
  if (!q) return [];
  return towns
    .filter((t) => norm(`${t.label} ${t.country} ${t.region}`).includes(q))
    .slice(0, Math.max(0, limit));
}

/* Honest rollup: towns counted per town; platforms counted once
 * per country (plus Global once), so totals reconcile exactly
 * with propertyPlatformCounts() instead of multiplying by the
 * number of towns in each country. */
export function exteriorTownCounts(towns: ExteriorTownRecord[] = EXTERIOR_TOWNS): {
  towns: number;
  countries: number;
  countriesCovered: number;
  countriesGap: number;
  byCountry: Array<{
    country: string; region: PropertyRegion; towns: number;
    state: ExteriorTownState; counts: ExteriorTownCounts;
  }>;
  byRegion: Record<string, { towns: number; countries: number }>;
  platforms: ExteriorTownCounts & { global: number };
} {
  const byCountryMap = new Map<string, ExteriorTownRecord[]>();
  for (const t of towns) {
    const list = byCountryMap.get(t.country) ?? [];
    list.push(t);
    byCountryMap.set(t.country, list);
  }
  const byCountry = [...byCountryMap.entries()]
    .map(([country, list]) => ({
      country, region: list[0].region, towns: list.length,
      state: list[0].state, counts: countsForCountry(country),
    }))
    .sort((a, b) => a.region.localeCompare(b.region) || a.country.localeCompare(b.country));
  const byRegion: Record<string, { towns: number; countries: number }> = {};
  for (const c of byCountry) {
    const r = byRegion[c.region] ?? { towns: 0, countries: 0 };
    r.towns += c.towns; r.countries++;
    byRegion[c.region] = r;
  }
  const platforms: ExteriorTownCounts & { global: number } = {
    wired: 0, catalog: 0, faded: 0, gap: 0, total: 0, global: GLOBAL_COUNT,
  };
  for (const c of byCountry) {
    platforms.wired += c.counts.wired;
    platforms.catalog += c.counts.catalog;
    platforms.faded += c.counts.faded;
    platforms.gap += c.counts.gap;
  }
  platforms.total = platforms.wired + platforms.catalog + platforms.faded + platforms.gap;
  return {
    towns: towns.length,
    countries: byCountry.length,
    countriesCovered: byCountry.filter((c) => c.state !== 'GAP').length,
    countriesGap: byCountry.filter((c) => c.state === 'GAP').length,
    byCountry, byRegion, platforms,
  };
}

export function validateExteriorTowns(
  towns: ExteriorTownRecord[] = EXTERIOR_TOWNS,
): string[] {
  const e: string[] = [];
  const ids = towns.map((t) => t.id);
  if (new Set(ids).size !== ids.length) e.push('duplicate town id');
  const keys = towns.map((t) => exteriorTownKey(t.label, t.country));
  if (new Set(keys).size !== keys.length) e.push('duplicate town+country (dedupe failed)');
  if (towns[0]?.id !== 'usa:bronx') e.push('Bronx pilot town must be first');
  for (const t of towns) {
    if (t.id !== exteriorTownId(t.label, t.country)) e.push(`id form mismatch: ${t.id}`);
    if (!PROPERTY_COUNTRY_REGION[t.country]) e.push(`unmapped country: ${t.country}`);
    if (t.region !== (PROPERTY_COUNTRY_REGION[t.country] ?? 'Global'))
      e.push(`region mismatch: ${t.id}`);
    const want = countsForCountry(t.country);
    if (JSON.stringify(t.counts) !== JSON.stringify(want))
      e.push(`counts not derived from platforms: ${t.id}`);
    if (t.counts.wired + t.counts.catalog + t.counts.faded + t.counts.gap !== t.counts.total)
      e.push(`counts do not sum: ${t.id}`);
    if (t.panelCounts.catalog !== t.counts.catalog + t.counts.faded ||
        t.panelCounts.wired !== t.counts.wired || t.panelCounts.gap !== t.counts.gap)
      e.push(`panelCounts fold mismatch: ${t.id}`);
    if (t.platformIds.length !== t.counts.wired + t.counts.catalog + t.counts.faded)
      e.push(`platformIds/count mismatch: ${t.id}`);
    if (t.state === 'GAP' && !t.note.includes('NOT_CONNECTED'))
      e.push(`gap town not NOT_CONNECTED: ${t.id}`);
    if (t.state !== 'GAP' && t.counts.gap !== 0) e.push(`covered town with gap: ${t.id}`);
  }
  /* Every mapped country (covered or gap) has a starter town;
   * Global is not a town country. */
  const townCountries = new Set(towns.map((t) => t.country));
  for (const country of Object.keys(PROPERTY_COUNTRY_REGION)) {
    if (country === 'Global') continue;
    if (!townCountries.has(country)) e.push(`no starter town for country: ${country}`);
  }
  for (const g of PROPERTY_GAP_COUNTRIES)
    if (!towns.some((t) => t.country === g.country && t.state === 'GAP'))
      e.push(`gap country without GAP town: ${g.country}`);
  /* Rollup reconciles with property-platforms totals: local
   * platforms + global counted once = all platforms; gap slots
   * = gap countries present. */
  const roll = exteriorTownCounts(towns);
  const totals = propertyPlatformCounts().totals;
  if (roll.platforms.catalog + roll.platforms.faded + roll.platforms.global !==
      PROPERTY_PLATFORMS_ALL.length)
    e.push('rollup platforms + global != all platforms');
  if (roll.platforms.wired !== totals.wired) e.push('rollup wired != platform totals wired');
  if (roll.platforms.gap !== PROPERTY_GAP_COUNTRIES.length)
    e.push('rollup gap != gap country count');
  if (roll.byCountry.reduce((a, c) => a + c.towns, 0) !== towns.length)
    e.push('byCountry towns do not sum to towns');
  return e;
}
