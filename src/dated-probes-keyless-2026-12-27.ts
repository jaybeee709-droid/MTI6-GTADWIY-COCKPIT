/* Dated keyless probes, run sequentially 2026-12-27 ~08:02 EST
 * (13:02 UTC), one request per leg, read-only, no retry.
 * Named legs (Wikipedia/Wikidata/World Bank/Overpass/USGS
 * Water/NOAA buoy + FRED CSV) are direct keyless consumers in
 * lanes1-4-keyless-consumers / fifty-lanes1-10 — no gateway
 * action exists for them, so each was probed once at its exact
 * consumer endpoint. Remaining WIRED_KEYLESS_UNTESTED gateway
 * legs (api-full-hookup-matrix: NWS, Open-Meteo, USGS quakes,
 * DefiLlama; OpenSky/MTA/OSRM already dated earlier today) plus
 * CONFIGURED_UNTESTED osm.geocode were probed once via Deploy
 * Preview POST /api/mti6 {action, payload}.
 * CONNECTION_TESTED is for that date/leg only — never LIVE,
 * never STAR-routing authorized. Failures named exactly and
 * NOT retried: USGS Water fetch failed (no HTTP answer),
 * NDBC station 41001 answered HTTP 404, FRED CSV timed out
 * at 25s. Execution DISABLED. */
export type KeylessProbeState =
  | 'CONNECTION_TESTED' | 'HTTP_404_NO_DATA'
  | 'FETCH_FAILED_UNMEASURED' | 'TIMEOUT_UNMEASURED';
export interface KeylessProbeResult {
  id: string; provider: string; via: string;
  state: KeylessProbeState; measuredAt: string;
  evidence: string; next: string;
}
const D = '2026-12-27';
const R = (id: string, provider: string, via: string,
  state: KeylessProbeState, evidence: string,
  next: string): KeylessProbeResult =>
  ({ id, provider, via, state, measuredAt: D, evidence, next });
export const DATED_PROBES_KEYLESS_2026_12_27: KeylessProbeResult[] = [
  R('wikipedia-summary', 'Wikipedia REST summary', 'direct keyless consumer endpoint',
    'CONNECTION_TESTED',
    'HTTP 200, type standard, extract 516 chars, pageUrl en.wikipedia.org/wiki/Bitcoin, revision timestamp 2026-12-13',
    'CC BY-SA link-back; encyclopedia text, not verified truth'),
  R('wikidata-entity', 'Wikidata entity Q131723', 'direct keyless consumer endpoint',
    'CONNECTION_TESTED',
    'HTTP 200, label Bitcoin, description present, 155 sitelinks, enwiki title Bitcoin',
    'CC0 identity anchor only; QID never promotes VERIFIED'),
  R('worldbank-population', 'World Bank population SP.POP.TOTL (USA)', 'direct keyless consumer endpoint',
    'CONNECTION_TESTED',
    'HTTP 200, 10 non-null years, latest 2025 value 341784857, source updated 2026-12-16',
    'CC BY 4.0; latest reported year lags calendar, shown as-is'),
  R('worldbank-country', 'World Bank country metadata (USA)', 'direct keyless consumer endpoint',
    'CONNECTION_TESTED',
    'HTTP 200, United States, region North America, High income, capital Washington D.C.',
    'CC BY 4.0; classification is not a risk/return claim'),
  R('overpass-poi', 'OSM Overpass public POI (600m, NYC)', 'direct keyless consumer endpoint',
    'CONNECTION_TESTED',
    'HTTP 200, elements array answered at 50 cap; parser drops access=private/no',
    'ODbL attribution; owner-tap scale only, unmapped = NO_DATA'),
  R('usgs-water-iv', 'USGS Water IV (site 01646500)', 'direct keyless consumer endpoint',
    'FETCH_FAILED_UNMEASURED',
    'fetch failed after ~10.5s, no HTTP answer; not retried (earlier probes also timed out)',
    'stays UNMEASURED; recheck on a later dated pass, sentinel -999999 = UNKNOWN'),
  R('noaa-ndbc-buoy', 'NOAA NDBC buoy 41001', 'direct keyless consumer endpoint',
    'HTTP_404_NO_DATA',
    'HTTP 404 Not Found for realtime2/41001.txt; not retried with another station',
    'station file absent = NO_DATA; pick a reporting station on a later dated pass, MM = null'),
  R('fred-csv', 'FRED public CSV (GDP)', 'direct keyless consumer endpoint',
    'TIMEOUT_UNMEASURED',
    'no answer within 25s timeout; not retried',
    'direct probe stays TIMEOUT_UNMEASURED; gateway fred.csv answered later 2026-12-27 ~08:35 EST (dated-probes-preview record); keyed fred.series separate'),
  R('nws-forecast', 'NOAA/NWS forecast', 'gateway nws.forecast {lat 40.71, lon -74.01}',
    'CONNECTION_TESTED',
    'gateway ok, source noaa-nws, state PREDICTED, 4 periods, connectionTested 2026-12-27',
    'forecast is predicted, never observed weather'),
  R('openmeteo-current', 'Open-Meteo current', 'gateway openmeteo.current {lat 40.71, lon -74.01}',
    'CONNECTION_TESTED',
    'gateway ok, source open-meteo, temperatureF 33.7 answered, connectionTested 2026-12-27',
    'CC BY 4.0 attribution carried'),
  R('usgs-quakes', 'USGS Earthquakes significant-day', 'gateway usgs.quakes {}',
    'CONNECTION_TESTED',
    'gateway ok, source usgs, measured count 0 (real measured zero, not UNKNOWN)',
    'zero is measured; feed shape matched'),
  R('defillama-chains', 'DefiLlama chains', 'gateway defillama.chains {}',
    'CONNECTION_TESTED',
    'gateway ok, source defillama, count 426 chains, connectionTested 2026-12-27',
    'observation only; TVL is not a return promise'),
  R('osm-geocode', 'OpenStreetMap geocode (Nominatim)', 'gateway osm.geocode {q New York}',
    'CONNECTION_TESTED',
    'gateway ok, source openstreetmap, 2 results, first New York, United States 40.7127281,-74.0060152',
    'single small query per OSM policy; no bulk/autocomplete'),
];
export const DATED_PROBES_KEYLESS_COUNTS = (() => {
  const byState: Record<string, number> = {};
  for (const r of DATED_PROBES_KEYLESS_2026_12_27)
    byState[r.state] = (byState[r.state] ?? 0) + 1;
  return { total: DATED_PROBES_KEYLESS_2026_12_27.length, byState,
    connectionTested: byState.CONNECTION_TESTED ?? 0,
    direct: DATED_PROBES_KEYLESS_2026_12_27
      .filter((r) => r.via.startsWith('direct')).length,
    gateway: DATED_PROBES_KEYLESS_2026_12_27
      .filter((r) => r.via.startsWith('gateway')).length,
    liveClaims: 0, starRoutingAuthorized: 0,
    execution: 'DISABLED' as const };
})();
export function datedProbesKeylessProblems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of DATED_PROBES_KEYLESS_2026_12_27) {
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.measuredAt !== D) p.push(`undated ${r.id}`);
    if (!r.evidence || !r.next || !r.via) p.push(`incomplete ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) p.push('deepseek excluded');
  }
  const sum = Object.values(DATED_PROBES_KEYLESS_COUNTS.byState)
    .reduce((a, b) => a + b, 0);
  if (sum !== DATED_PROBES_KEYLESS_COUNTS.total) p.push('counts do not sum');
  if (DATED_PROBES_KEYLESS_COUNTS.direct
    + DATED_PROBES_KEYLESS_COUNTS.gateway
    !== DATED_PROBES_KEYLESS_COUNTS.total) p.push('via counts do not sum');
  return p;
}
export function datedProbesKeylessCanExecute(): false { return false; }
