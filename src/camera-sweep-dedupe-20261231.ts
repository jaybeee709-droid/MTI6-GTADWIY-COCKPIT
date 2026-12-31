/* Camera sweep dedupe 2026-12-31 (Daniel: keep sweeping; integrator
 * dedupe owed from camera-source-sweep-20261231). Derived by import
 * only: every one of the 68 sweep rows classified against
 * WORLD_CAM_ROWS (179 = 12 WIRED_KEYLESS + 28 CATALOG_OFFICIAL_LINK
 * + 10 KEYED_OR_AGREEMENT_FADED + 129 NO_DATA_GAP).
 * Verdicts:
 *  DUPLICATE — same provider/portal already catalogued for that
 *    country (exact URL, same host, or distinctive provider-token
 *    match). Never counted as new coverage.
 *  VARIANT — country already covered (wired/catalog/faded), sweep
 *    row is a different/sub-national/adjacent source. Deepens a
 *    covered country; covers NO gap country.
 *  NEW — country is NO_DATA_GAP (or absent from the 179 spine,
 *    flagged notIn179) and no catalogued provider matches. Only
 *    NEW rows in gap countries count as gap coverage, and only
 *    as CATALOG: not connected, licence unverified, stills
 *    NEAR-LIVE at best. A volcano/park/port source in a gap
 *    country does not close its traffic-camera gap — traffic-
 *    category NEW rows are named separately, honestly.
 * Private/enforcement/credential cameras stay refused (sweep
 * already excluded them). Execution DISABLED. */
import { CAMERA_SOURCE_SWEEP_20261231 } from './camera-source-sweep-20261231.ts';
import { WORLD_CAM_ROWS, type WorldCamClass } from './research2928-worldcams.ts';
import { GAP_COUNTRIES_BY_REGION } from './camera-gap-hunts.ts';

export const CAMERA_SWEEP_DEDUPE_EXECUTION = 'DISABLED' as const;
export type CameraDedupeVerdict = 'NEW' | 'DUPLICATE' | 'VARIANT';

export interface CameraDedupeRow {
  sweepId: string;
  name: string;
  country: string;
  catalogCountry: string;
  category: string;
  verdict: CameraDedupeVerdict;
  catalogClass: WorldCamClass | 'NOT_IN_179';
  catalogProvider: string;
  matchEvidence: string;
  fallback: string[];
  canExecute: false;
}

const COUNTRY_ALIAS: Record<string, string> = {
  USA: 'United States of America',
  'Türkiye': 'Turkey',
};

/* Generic words never prove same-provider. */
const GENERIC = new Set([
  'traffic', 'camera', 'cameras', 'cctv', 'webcam', 'webcams', 'live',
  'road', 'roads', 'transport', 'information', 'service', 'services',
  'national', 'public', 'data', 'portal', 'map', 'maps', 'updates',
  'authority', 'department', 'ministry', 'centre', 'center', 'city',
  'state', 'online', 'real', 'time', 'open', 'api', 'via', 'the',
  'and', 'for', '511', 'monitoring', 'management', 'journey', 'travel',
]);

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase();
const tokens = (s: string) => norm(s).split(/[^a-z0-9]+/)
  .filter((t) => t.length >= 3 && !GENERIC.has(t));
const hostOf = (url: string) => {
  const m = norm(url).match(/^https?:\/\/(?:www\.)?([^/:]+)/);
  return m ? m[1] : '';
};
const urlKey = (url: string) => norm(url)
  .replace(/^https?:\/\/(?:www\.)?/, '').replace(/\/$/, '');

const catalogByCountry = new Map(WORLD_CAM_ROWS.map((r) => [r.country, r]));

function classify(sweep: (typeof CAMERA_SOURCE_SWEEP_20261231)[number]): CameraDedupeRow {
  const catalogCountry = COUNTRY_ALIAS[sweep.country] ?? sweep.country;
  const cat = catalogByCountry.get(catalogCountry);
  const base = {
    sweepId: sweep.id, name: sweep.name, country: sweep.country,
    catalogCountry, category: sweep.category,
    fallback: ['catalog row only, UNMEASURED', 'NO_DATA'],
    canExecute: false as const,
  };
  if (!cat) {
    return { ...base, verdict: 'NEW', catalogClass: 'NOT_IN_179',
      catalogProvider: 'UNKNOWN — country absent from 179 spine',
      matchEvidence: 'notIn179: no WORLD_CAM_ROWS row; counts toward no gap' };
  }
  const countryTokens = new Set(tokens(catalogCountry));
  const nameTokens = tokens(sweep.name).filter((t) => !countryTokens.has(t));
  const providerTokens = new Set(
    tokens(cat.provider).filter((t) => !countryTokens.has(t)));
  const shared = nameTokens.filter((t) => providerTokens.has(t));
  const sameUrl = cat.url !== 'UNKNOWN'
    && urlKey(sweep.officialUrl) === urlKey(cat.url);
  const sameHost = cat.url !== 'UNKNOWN'
    && hostOf(sweep.officialUrl) !== ''
    && hostOf(sweep.officialUrl) === hostOf(cat.url);
  /* "Madrid ... via DGT NAP": rides a catalogued portal, is not it. */
  const viaPortal = /\bvia\b/i.test(sweep.name) && shared.length > 0;
  if (!viaPortal && (sameUrl || sameHost || shared.length > 0)) {
    return { ...base, verdict: 'DUPLICATE', catalogClass: cat.cls,
      catalogProvider: cat.provider,
      matchEvidence: sameUrl ? 'exact catalog URL'
        : sameHost ? `same host ${hostOf(sweep.officialUrl)} as catalog URL`
        : `provider token match: ${shared.join(', ')}` };
  }
  if (cat.cls === 'NO_DATA_GAP') {
    return { ...base, verdict: 'NEW', catalogClass: cat.cls,
      catalogProvider: cat.provider,
      matchEvidence: viaPortal
        ? 'gap country; rides named portal, source itself new'
        : 'gap country; no catalogued provider match' };
  }
  return { ...base, verdict: 'VARIANT', catalogClass: cat.cls,
    catalogProvider: cat.provider,
    matchEvidence: viaPortal
      ? `sub-portal via catalogued ${shared.join(', ')}`
      : 'covered country; different/sub-national source, no provider match' };
}

export const CAMERA_SWEEP_DEDUPE_20261231: CameraDedupeRow[] =
  CAMERA_SOURCE_SWEEP_20261231.map(classify);

const gapCountries = WORLD_CAM_ROWS
  .filter((r) => r.cls === 'NO_DATA_GAP').map((r) => r.country);
const newGapRows = CAMERA_SWEEP_DEDUPE_20261231
  .filter((r) => r.verdict === 'NEW' && r.catalogClass === 'NO_DATA_GAP');
export const CAMERA_GAP_COVERED_BY_SWEEP: string[] =
  [...new Set(newGapRows.map((r) => r.catalogCountry))].sort();
export const CAMERA_GAP_TRAFFIC_COVERED_BY_SWEEP: string[] =
  [...new Set(newGapRows.filter((r) => r.category === 'traffic')
    .map((r) => r.catalogCountry))].sort();
export const CAMERA_GAP_ROAD_COVERED_BY_SWEEP: string[] =
  [...new Set(newGapRows
    .filter((r) => ['traffic', 'transit', 'city'].includes(r.category))
    .map((r) => r.catalogCountry))].sort();
export const CAMERA_GAP_REMAINING: string[] = gapCountries
  .filter((c) => !CAMERA_GAP_COVERED_BY_SWEEP.includes(c)).sort();
export const CAMERA_SWEEP_NOT_IN_179: string[] =
  [...new Set(CAMERA_SWEEP_DEDUPE_20261231
    .filter((r) => r.catalogClass === 'NOT_IN_179')
    .map((r) => r.country))].sort();

export function cameraSweepDedupeCounts() {
  const by = (k: 'verdict' | 'catalogClass' | 'category') =>
    CAMERA_SWEEP_DEDUPE_20261231.reduce<Record<string, number>>((m, r) => {
      m[r[k]] = (m[r[k]] ?? 0) + 1; return m;
    }, {});
  const coveredBefore = WORLD_CAM_ROWS
    .filter((r) => r.cls !== 'NO_DATA_GAP').length;
  return {
    sweepTotal: CAMERA_SWEEP_DEDUPE_20261231.length,
    byVerdict: by('verdict'),
    byCatalogClass: by('catalogClass'),
    catalogTotal: WORLD_CAM_ROWS.length,
    gapTotal: gapCountries.length,
    gapByRegion: Object.fromEntries(GAP_COUNTRIES_BY_REGION
      .map((g) => [g.region, g.gapCountries.length])),
    gapCovered: CAMERA_GAP_COVERED_BY_SWEEP.length,
    gapCoveredCountries: CAMERA_GAP_COVERED_BY_SWEEP,
    gapTrafficCovered: CAMERA_GAP_TRAFFIC_COVERED_BY_SWEEP.length,
    gapTrafficCoveredCountries: CAMERA_GAP_TRAFFIC_COVERED_BY_SWEEP,
    gapRoadCovered: CAMERA_GAP_ROAD_COVERED_BY_SWEEP.length,
    gapRoadCoveredCountries: CAMERA_GAP_ROAD_COVERED_BY_SWEEP,
    gapRemaining: CAMERA_GAP_REMAINING.length,
    gapRemainingCountries: CAMERA_GAP_REMAINING,
    notIn179: CAMERA_SWEEP_NOT_IN_179,
    /* Honest post-dedupe coverage: named catalog source only,
       connected/live still 0 for sweep rows. */
    countriesWithNamedSourceAfter: coveredBefore
      + CAMERA_GAP_COVERED_BY_SWEEP.length,
    connected: 0,
    live: 0,
    execution: CAMERA_SWEEP_DEDUPE_EXECUTION,
  };
}

export function cameraSweepDedupeProblems(): string[] {
  const p: string[] = [];
  const rows = CAMERA_SWEEP_DEDUPE_20261231;
  if (rows.length !== CAMERA_SOURCE_SWEEP_20261231.length)
    p.push('row count != sweep count');
  const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.sweepId)) p.push(`dup ${r.sweepId}`);
    ids.add(r.sweepId);
    if (!['NEW', 'DUPLICATE', 'VARIANT'].includes(r.verdict))
      p.push(`verdict ${r.sweepId}`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA')
      p.push(`fallback ${r.sweepId}`);
    if (r.canExecute !== false) p.push(`exec ${r.sweepId}`);
    if (!r.matchEvidence) p.push(`evidence ${r.sweepId}`);
    if (r.verdict === 'NEW' && r.catalogClass !== 'NO_DATA_GAP'
      && r.catalogClass !== 'NOT_IN_179')
      p.push(`NEW in covered country ${r.sweepId}`);
    if (r.verdict === 'VARIANT' && (r.catalogClass === 'NO_DATA_GAP'
      || r.catalogClass === 'NOT_IN_179'))
      p.push(`VARIANT without covered country ${r.sweepId}`);
  }
  const c = cameraSweepDedupeCounts();
  const verdictSum = Object.values(c.byVerdict).reduce((a, b) => a + b, 0);
  if (verdictSum !== c.sweepTotal) p.push('verdicts do not sum to sweep total');
  if (c.gapCovered + c.gapRemaining !== c.gapTotal)
    p.push('gap covered + remaining != gap total');
  if (c.countriesWithNamedSourceAfter + c.gapRemaining !== c.catalogTotal)
    p.push('named-source + remaining != catalog total');
  for (const country of CAMERA_GAP_COVERED_BY_SWEEP)
    if (!gapCountries.includes(country))
      p.push(`covered country was not a gap: ${country}`);
  return p;
}
export const CAMERA_SWEEP_DEDUPE_CAN_EXECUTE = false as const;
