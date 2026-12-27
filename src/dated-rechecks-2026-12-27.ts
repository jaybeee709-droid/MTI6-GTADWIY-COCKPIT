/* Dated rechecks, run sequentially 2026-12-27 ~08:39-08:41 EST
 * (13:39-13:41 UTC), one request per leg, read/catalog only,
 * no retry, 429/402 would have been a hard stop (none seen).
 * Owed legs from dated-probes-2026-12-27 +
 * dated-probes-keyless-2026-12-27 (first pass ~04:10 / ~08:02
 * EST, same day — those records stand as history; this file is
 * the later recheck, it does not rewrite them).
 * Gateway legs via Deploy Preview POST /api/mti6 {action,
 * payload}. USGS Water and NOAA NDBC have NO gateway action;
 * their leg is the direct keyless consumer in
 * lanes1-4-keyless-consumers, probed at its exact endpoint.
 * CONNECTION_TESTED is for that date/leg only — never LIVE,
 * never STAR-routing authorized. Execution DISABLED. */
export type RecheckState =
  | 'CONNECTION_TESTED' | 'MEASURED_NO_DATA' | 'HTTP_404_NO_DATA'
  | 'TIMEOUT_UNMEASURED' | 'UPSTREAM_ERROR';
export interface RecheckResult {
  id: string; provider: string; via: string;
  state: RecheckState; measuredAt: string;
  evidence: string; next: string;
}
const D = '2026-12-27';
const R = (id: string, provider: string, via: string,
  state: RecheckState, evidence: string,
  next: string): RecheckResult =>
  ({ id, provider, via, state, measuredAt: D, evidence, next });
export const DATED_RECHECKS_2026_12_27: RecheckResult[] = [
  R('usgs-water-iv-recheck', 'USGS Water IV (site 01646500)',
    'direct keyless consumer endpoint (no gateway action)',
    'CONNECTION_TESTED',
    'HTTP 200 in ~6.2s, 2 timeSeries, Potomac River near Wash DC Little Falls: 00060 streamflow 54100, 00065 gage height 7.14, both provisional (P) at 2026-12-27T07:50-05:00; first-pass FETCH_FAILED superseded by this dated answer',
    'provisional, subject to revision; sentinel -999999 = UNKNOWN, never zero'),
  R('noaa-ndbc-41001-recheck', 'NOAA NDBC buoy 41001 (East Hatteras)',
    'direct keyless consumer endpoint (no gateway action)',
    'HTTP_404_NO_DATA',
    'HTTP 404 again for realtime2/41001.txt; NDBC activestations.xml (HTTP 200, 1358 stations) lists 41001 met=n, so no realtime met file is published for it — the consumer default station was the bug, not the parser',
    'default station changed to 44025 (below); 41001 stays NO_DATA, never invented'),
  R('noaa-ndbc-44025-recheck', 'NOAA NDBC buoy 44025 (Long Island)',
    'direct keyless consumer endpoint (no gateway action)',
    'CONNECTION_TESTED',
    'HTTP 200, realtime2 header-driven columns, newest row 2026-12-27T12:40Z: WVHT 1.0m, DPD 9s, WTMP 11.0C, wind/pressure MM = null; activestations lists 44025 met=y',
    'fetchNdbcBuoy default is now 44025; MM = UNKNOWN never 0; stale row never relabelled current'),
  R('fred-csv-direct-recheck', 'FRED public CSV direct (GDP)',
    'direct keyless consumer endpoint',
    'TIMEOUT_UNMEASURED',
    'no answer within 25s timeout from build host, same as first pass; not retried',
    'direct leg stays UNMEASURED from this host; use gateway fred.csv (below), keyed fred.series separate'),
  R('fred-csv-gateway-recheck', 'FRED public CSV via gateway (GDP)',
    'gateway fred.csv {seriesId GDP, limit 5}',
    'CONNECTION_TESTED',
    'gateway HTTP 200 ok, source fred-csv, state RESULTS, count 5 of 319 total points, latest 2026-07-01 value 33067.806, execution DISABLED',
    'per-series licence before reuse; "." = null never zero; keyless CSV only, fred.series separate'),
  R('simli-faces-recheck', 'Simli faces catalog',
    'gateway simli.faces {}',
    'MEASURED_NO_DATA',
    'gateway HTTP 200 ok, source simli, state CATALOG, count 0, items 0, connectionTested 2026-12-27, execution DISABLED — same measured zero as first pass',
    'key accepted, no faces on account; no session/minutes/credits without Daniel authorization'),
  R('opensky-states-recheck', 'OpenSky Network states (NYC bbox)',
    'gateway opensky.states {lamin 40.4, lomin -74.3, lamax 41.0, lomax -73.7}',
    'UPSTREAM_ERROR',
    'one recheck only: gateway HTTP 502 UPSTREAM_ERROR "opensky unreachable; NO_DATA, never invented" after ~10.1s (gateway upstream timeout is 10s); not retried',
    'stays UPSTREAM_ERROR; adsb.lol carries aircraft meanwhile; later single-bbox recheck only, 429/402 hard stop'),
];
export const DATED_RECHECK_COUNTS = (() => {
  const byState: Record<string, number> = {};
  for (const r of DATED_RECHECKS_2026_12_27)
    byState[r.state] = (byState[r.state] ?? 0) + 1;
  return { total: DATED_RECHECKS_2026_12_27.length, byState,
    connectionTested: byState.CONNECTION_TESTED ?? 0,
    direct: DATED_RECHECKS_2026_12_27
      .filter((r) => r.via.startsWith('direct')).length,
    gateway: DATED_RECHECKS_2026_12_27
      .filter((r) => r.via.startsWith('gateway')).length,
    liveClaims: 0, starRoutingAuthorized: 0,
    execution: 'DISABLED' as const };
})();
export function datedRecheckProblems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of DATED_RECHECKS_2026_12_27) {
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.measuredAt !== D) p.push(`undated ${r.id}`);
    if (!r.evidence || !r.next || !r.via) p.push(`incomplete ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) p.push('deepseek excluded');
  }
  const sum = Object.values(DATED_RECHECK_COUNTS.byState)
    .reduce((a, b) => a + b, 0);
  if (sum !== DATED_RECHECK_COUNTS.total) p.push('counts do not sum');
  if (DATED_RECHECK_COUNTS.direct + DATED_RECHECK_COUNTS.gateway
    !== DATED_RECHECK_COUNTS.total) p.push('via counts do not sum');
  return p;
}
export function datedRecheckCanExecute(): false { return false; }
