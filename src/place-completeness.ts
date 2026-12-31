/* Place completeness (Lane D, 2026-12-30, base 57df5d8).
 * Repo-first audit, nothing rebuilt/wired/fetched:
 *  - Place spine: js/data/world-map.js (Natural Earth + US Census,
 *    vendored, public domain) via src/world-data.ts and
 *    src/town-cameras.ts — measured 177 countries / 52 US states
 *    (50 + District of Columbia + Puerto Rico) / 292 cities.
 *    Town rows are DERIVED at runtime by buildTowns() (geo cities
 *    + live-stream towns + exchange towns, deduped by slug id);
 *    no static town count is recorded in repo, so it is UNKNOWN
 *    here, never guessed and never zero.
 *  - Country camera coverage over that spine:
 *    src/research2928-worldcams.ts (177 spine + 2 supplemental
 *    wired territories, Hong Kong + Singapore) and
 *    src/world-camera-engine.ts WORLD_TRAFFIC_COVERAGE_179:
 *    179 = 12 wired + 28 catalog + 10 faded + 129 gap.
 *    Whole-world is NOT done; the 129 are the owed list
 *    (worldCamCounts().gapCountries there, not duplicated here).
 *  - Per-country source legs: src/country-sources-data.ts —
 *    10 legs = 6 KEYLESS_LIVE + 2 CATALOG_LINK_OUT +
 *    1 EMAIL_ONLY_QUEUE + 1 LICENSED_BILLING_GATE (Google Maps,
 *    parked; never scraped). Per-country news/portal/directory/
 *    currency gaps are derived there by countryCoverage().
 * Laws: wired/catalog/faded/gap stay SEPARATE buckets, never
 * blurred into one summed claim; a bucket with no measured
 * count is 'UNKNOWN', never 0; no fabricated places; faded =
 * waiting on owner tap/key and inert; execution DISABLED. */
export const PLACE_COMPLETENESS_CAN_EXECUTE = false as const;
export const PLACE_COMPLETENESS_DATE = '2026-12-30' as const;
export const PLACE_WHOLE_WORLD_DONE = false as const;

export type PlaceLevel = 'country' | 'state' | 'city' | 'town';
export const PLACE_LEVELS: readonly PlaceLevel[] = [
  'country', 'state', 'city', 'town',
] as const;
/** A measured count, or UNKNOWN when the repo has not measured
 * it. UNKNOWN is never zero and never enters a sum as zero. */
export type PlaceCount = number | 'UNKNOWN';
export type PlaceBucket = 'WIRED' | 'CATALOG' | 'FADED' | 'GAP';

export interface LevelCompleteness {
  level: PlaceLevel;
  /** Denominator the buckets classify, UNKNOWN if unmeasured. */
  universe: PlaceCount;
  universeLabel: string;
  wired: PlaceCount;
  catalog: PlaceCount;
  faded: PlaceCount;
  gap: PlaceCount;
  evidence: string[];
  namedGaps: string[];
  note: string;
}

/* Country buckets classify traffic-camera coverage over the
 * place spine (the only per-country wired/catalog/faded/gap
 * classification in repo); state/city/town buckets classify
 * place-inventory presence in the spine. The two dimensions
 * are labelled per row and never summed across levels. */
export const PLACE_SPINE = {
  countries: 177, usStates: 52, cities: 292,
  supplemental: ['Hong Kong', 'Singapore'] as readonly string[],
  evidence: 'src/town-cameras.ts (177 countries / 52 US states / 292 cities); js/data/world-map.js measured at base 57df5d8',
} as const;

export const PLACE_LEVEL_COMPLETENESS: LevelCompleteness[] = [
  {
    level: 'country', universe: 179,
    universeLabel: '177 spine countries + 2 supplemental (Hong Kong, Singapore); traffic-camera coverage class per country',
    wired: 12, catalog: 28, faded: 10, gap: 129,
    evidence: [
      'src/research2928-worldcams.ts WORLD_CAM_SPINE_COUNT=177 + Hong Kong/Singapore supplemental WIRED_KEYLESS',
      'src/world-camera-engine.ts WORLD_TRAFFIC_COVERAGE_179 (12+28+10+129=179, wholeWorldDone false)',
    ],
    namedGaps: [
      '129 NO_DATA_GAP countries owed a verified public camera source (named list: research2928 worldCamCounts().gapCountries)',
      '10 KEYED_OR_AGREEMENT_FADED countries wait on owner-tap key/agreement, inert until then',
      'countries/territories absent from both the 177 spine and the 2 supplemental rows are uncounted, not zero',
    ],
    note: 'Place existence in spine (177) is separate from camera coverage class (179 universe); do not read wired=12 as "12 countries exist".',
  },
  {
    level: 'state', universe: 'UNKNOWN',
    universeLabel: 'world admin-1 (state/region/province) total not measured in repo; spine holds US only',
    wired: 'UNKNOWN', catalog: 52, faded: 'UNKNOWN', gap: 'UNKNOWN',
    evidence: [
      'js/data/world-map.js states=52 (50 US states + District of Columbia + Puerto Rico), measured at base 57df5d8',
      'src/town-cameras.ts buildTowns assigns state only when country is USA, else empty',
    ],
    namedGaps: [
      'non-US state/region/province polygons absent from spine (no admin-1 layer outside USA)',
      'US territories beyond Puerto Rico absent from the 52-state spine',
      'per-state wired/catalog camera counts not audited at this level (country class only)',
    ],
    note: 'catalog=52 is spine presence, not a world total; gap stays UNKNOWN until an admin-1 source is joined.',
  },
  {
    level: 'city', universe: 'UNKNOWN',
    universeLabel: 'world city total not measured in repo; spine holds a 292-city floor',
    wired: 'UNKNOWN', catalog: 292, faded: 'UNKNOWN', gap: 'UNKNOWN',
    evidence: [
      'js/data/world-map.js cities=292, measured at base 57df5d8',
      'src/town-cameras.ts buildTowns polygon/nearest-assigns each geo city to a spine country',
    ],
    namedGaps: [
      'every city beyond the 292-city spine floor (count UNKNOWN, never zero)',
      'city parent state known only inside USA; elsewhere city attaches to country directly',
      'per-city wired stream counts are runtime-derived (streamsForTown), not a recorded static count',
    ],
    note: '292 is a floor catalog, not completeness; no city is invented to fill a country.',
  },
  {
    level: 'town', universe: 'UNKNOWN',
    universeLabel: 'world town total not measured in repo; town rows derived at runtime, static count unrecorded',
    wired: 'UNKNOWN', catalog: 'UNKNOWN', faded: 'UNKNOWN', gap: 'UNKNOWN',
    evidence: [
      'src/town-cameras.ts buildTowns: geo cities + live-stream towns + exchange towns, deduped by slug(country):slug(town) id',
      'src/town-cameras.ts: unknown town = NO_DATA, never invented; counts are "in catalog", never real-world totals',
    ],
    namedGaps: [
      'runtime town catalog size unmeasured in repo (measure buildTowns() output, do not guess)',
      'towns with no lawful stream/source stay NOT_CONNECTED (country-sources-data live-feeds leg)',
      'town state empty outside USA, so town->state parent link is missing there by construction',
    ],
    note: 'All four buckets UNKNOWN is the honest state; UNKNOWN never renders as 0 towns.',
  },
];

/** Sum of the four buckets, or 'UNKNOWN' if any part is
 * UNKNOWN — an unknown part is never treated as zero. */
export function levelBucketSum(row: LevelCompleteness): PlaceCount {
  const parts = [row.wired, row.catalog, row.faded, row.gap];
  if (parts.some((p) => p === 'UNKNOWN')) return 'UNKNOWN';
  return (parts as number[]).reduce((a, b) => a + b, 0);
}
/** True only when every bucket is measured and sums to the
 * measured universe; 'UNKNOWN' when either side is unmeasured. */
export function levelSumsToUniverse(
  row: LevelCompleteness,
): boolean | 'UNKNOWN' {
  const sum = levelBucketSum(row);
  if (sum === 'UNKNOWN' || row.universe === 'UNKNOWN') return 'UNKNOWN';
  return sum === row.universe;
}
export const placeLevel = (level: PlaceLevel): LevelCompleteness | null =>
  PLACE_LEVEL_COMPLETENESS.find((r) => r.level === level) ?? null;

/* Place sources: the three named foundations. Status is repo
 * truth at base 57df5d8, not a new probe. */
export type PlaceSourceStatus = 'WIRED' | 'CATALOG' | 'FADED';
export interface PlaceSource {
  id: string; name: string; status: PlaceSourceStatus;
  licence: string; auth: string; supplies: string;
  evidence: string; gap: string;
}
export const PLACE_SOURCES: PlaceSource[] = [
  {
    id: 'natural-earth', name: 'Natural Earth (vendored spine)',
    status: 'WIRED', licence: 'public domain', auth: 'none, in-repo',
    supplies: 'country polygons (177), US state polygons (52), city points (292) — the offline floor',
    evidence: 'src/world-data.ts natural-earth-floor FLOOR; js/data/world-map.js (Natural Earth + US Census)',
    gap: 'No non-US admin-1, no towns; floor only, never a completeness claim.',
  },
  {
    id: 'openstreetmap', name: 'OpenStreetMap + Nominatim + Overpass',
    status: 'WIRED', licence: 'ODbL, © OpenStreetMap contributors',
    auth: 'keyless, tile/usage policy',
    supplies: 'streets/buildings/addresses and place search where mapped, every country',
    evidence: 'src/country-sources-data.ts mapping leg KEYLESS_LIVE; src/world-data.ts osm-raster IN_CHAIN',
    gap: 'Thin mapping in some regions, named honest; bulk use must respect ODbL/usage policy.',
  },
  {
    id: 'geonames', name: 'GeoNames', status: 'FADED',
    licence: 'UNKNOWN in repo (verify before use)',
    auth: 'free account/username = owner tap, inert until then',
    supplies: 'global place names A-Z (cities, states, countries, named features) for hierarchy join',
    evidence: 'src/gps-providers.ts GeoNames OWNER_TAP_KEY; src/country-sources-data.ts queue (GeoNames/OpenChargeMap/NREL)',
    gap: 'Username not yet owner-tapped/tested; no GeoNames rows joined, licence unverified.',
  },
];

/* Country-source legs snapshot (country-sources-data): gates
 * kept separate, summing to the 10 legs. */
export const COUNTRY_SOURCE_LEG_SNAPSHOT = {
  total: 10, keylessLive: 6, catalogLinkOut: 2,
  emailOnlyQueue: 1, licensedBillingGate: 1,
  evidence: 'src/country-sources-data.ts COUNTRY_SOURCE_LEGS (10 legs); Google Maps LICENSED_BILLING_GATE parked, never scraped',
} as const;

/* ------------------------------------------------ hierarchy
 * Pure checks over supplied place rows (the future GeoNames/
 * OSM join target). Fixtures in tests are synthetic; this
 * module itself contains no invented place rows. */
export interface PlaceNode {
  id: string; level: PlaceLevel; name: string;
  parentId: string | null; source: string;
}
/** Allowed parent levels. City/town may attach straight to a
 * country where no state layer exists (town-cameras truth);
 * that is allowed, while a null parent below country is not. */
export const ALLOWED_PARENT_LEVELS: Record<PlaceLevel, PlaceLevel[]> = {
  country: [], state: ['country'],
  city: ['state', 'country'], town: ['city', 'state', 'country'],
};
export type HierarchyProblemKind =
  | 'DUPLICATE_ID' | 'DUPLICATE_NAME_UNDER_PARENT' | 'ORPHAN'
  | 'MISSING_PARENT' | 'WRONG_LEVEL_PARENT' | 'COUNTRY_WITH_PARENT'
  | 'PARENT_CYCLE' | 'EMPTY_ID_OR_NAME' | 'MISSING_SOURCE';
export interface HierarchyProblem {
  kind: HierarchyProblemKind; id: string; detail: string;
}
const normName = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

export function validatePlaceHierarchy(nodes: PlaceNode[]): HierarchyProblem[] {
  const p: HierarchyProblem[] = [];
  const byId = new Map<string, PlaceNode>();
  for (const n of nodes) {
    if (!n.id.trim() || !n.name.trim())
      p.push({ kind: 'EMPTY_ID_OR_NAME', id: n.id, detail: 'id and name required' });
    if (!n.source.trim())
      p.push({ kind: 'MISSING_SOURCE', id: n.id, detail: 'every place row names its source' });
    if (byId.has(n.id))
      p.push({ kind: 'DUPLICATE_ID', id: n.id, detail: `duplicate id ${n.id}` });
    else byId.set(n.id, n);
  }
  const nameUnderParent = new Set<string>();
  for (const n of nodes) {
    const key = `${n.parentId ?? ''}|${n.level}|${normName(n.name)}`;
    if (nameUnderParent.has(key))
      p.push({ kind: 'DUPLICATE_NAME_UNDER_PARENT', id: n.id, detail: `${n.name} repeated under parent ${n.parentId ?? 'none'}` });
    nameUnderParent.add(key);
    if (n.level === 'country') {
      if (n.parentId !== null)
        p.push({ kind: 'COUNTRY_WITH_PARENT', id: n.id, detail: 'country is a root, parent must be null' });
      continue;
    }
    if (n.parentId === null || !n.parentId.trim()) {
      p.push({ kind: 'MISSING_PARENT', id: n.id, detail: `${n.level} ${n.name} has no parent` });
      continue;
    }
    const parent = byId.get(n.parentId);
    if (!parent) {
      p.push({ kind: 'ORPHAN', id: n.id, detail: `parent ${n.parentId} not in set` });
      continue;
    }
    if (!ALLOWED_PARENT_LEVELS[n.level].includes(parent.level))
      p.push({ kind: 'WRONG_LEVEL_PARENT', id: n.id, detail: `${n.level} parent is ${parent.level}, allowed ${ALLOWED_PARENT_LEVELS[n.level].join('/')}` });
  }
  for (const n of nodes) {
    const seen = new Set<string>([n.id]);
    let cur: PlaceNode | undefined = n;
    while (cur && cur.parentId) {
      if (seen.has(cur.parentId)) {
        p.push({ kind: 'PARENT_CYCLE', id: n.id, detail: `parent chain cycles at ${cur.parentId}` });
        break;
      }
      seen.add(cur.parentId);
      cur = byId.get(cur.parentId);
    }
  }
  return p;
}

/** Named gaps across all levels, level-prefixed, never counts
 * invented to size them. */
export const placeNamedGaps = (): string[] =>
  PLACE_LEVEL_COMPLETENESS.flatMap((r) =>
    r.namedGaps.map((g) => `${r.level}: ${g}`));

export function placeCompletenessCounts() {
  return {
    levels: PLACE_LEVEL_COMPLETENESS.length,
    spine: { ...PLACE_SPINE },
    country: placeLevel('country'),
    sources: PLACE_SOURCES.length,
    sourcesByStatus: Object.fromEntries(
      (['WIRED', 'CATALOG', 'FADED'] as PlaceSourceStatus[]).map((s) =>
        [s, PLACE_SOURCES.filter((x) => x.status === s).length])),
    countrySourceLegs: { ...COUNTRY_SOURCE_LEG_SNAPSHOT },
    namedGaps: placeNamedGaps().length,
    wholeWorldDone: PLACE_WHOLE_WORLD_DONE,
  };
}

export function placeCompletenessProblems(): string[] {
  const p: string[] = [];
  if (PLACE_LEVEL_COMPLETENESS.map((r) => r.level).join(',')
    !== PLACE_LEVELS.join(',')) p.push('levels not country/state/city/town in order');
  const c = placeLevel('country');
  if (!c || levelBucketSum(c) !== 179 || levelSumsToUniverse(c) !== true)
    p.push('country buckets do not sum to 179');
  if (c && (c.wired !== 12 || c.catalog !== 28 || c.faded !== 10 || c.gap !== 129))
    p.push('country split is not 12/28/10/129');
  if (PLACE_SPINE.countries + PLACE_SPINE.supplemental.length !== 179)
    p.push('spine 177 + supplemental does not reach 179');
  if (PLACE_SPINE.countries !== 177 || PLACE_SPINE.usStates !== 52
    || PLACE_SPINE.cities !== 292) p.push('spine is not 177/52/292');
  for (const r of PLACE_LEVEL_COMPLETENESS) {
    if (!r.evidence.length || !r.namedGaps.length || !r.note)
      p.push(`${r.level} missing evidence/gaps/note`);
    if (r.level !== 'country' && levelSumsToUniverse(r) !== 'UNKNOWN')
      p.push(`${r.level} claims a summed universe it has not measured`);
    for (const b of [r.universe, r.wired, r.catalog, r.faded, r.gap])
      if (b === 0) p.push(`${r.level} uses 0 where UNKNOWN is the honest count`);
  }
  const legs = COUNTRY_SOURCE_LEG_SNAPSHOT;
  if (legs.keylessLive + legs.catalogLinkOut + legs.emailOnlyQueue
    + legs.licensedBillingGate !== legs.total || legs.total !== 10)
    p.push('country-source legs do not sum to 10');
  if (PLACE_SOURCES.map((s) => s.id).join(',')
    !== 'natural-earth,openstreetmap,geonames')
    p.push('place sources are not Natural Earth/OSM/GeoNames');
  const geo = PLACE_SOURCES.find((s) => s.id === 'geonames');
  if (geo?.status !== 'FADED' || !/UNKNOWN/.test(geo.licence))
    p.push('GeoNames must stay FADED with UNKNOWN licence until owner tap + verify');
  for (const s of PLACE_SOURCES)
    if (!s.licence || !s.auth || !s.supplies || !s.evidence || !s.gap)
      p.push(`${s.id} missing licence/auth/supplies/evidence/gap`);
  if (PLACE_WHOLE_WORLD_DONE !== false)
    p.push('whole-world claimed done with 129 gap countries');
  return p;
}
