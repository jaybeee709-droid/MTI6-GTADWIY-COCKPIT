/* Dated probe attempt, Lane A promotions, 2026-12-29 ~11:49 EST.
 * Deploy Preview gateway (deploy-preview-1) answered HTTP 401 to
 * gateway.ping and to each of the 13 bounded leg calls below
 * (8 get3-B legs + opensky/mta/osrm + commons/loc recheck), one
 * call each, no retry. A 401 before the handler proves NO leg:
 * nothing is promoted, every status stays exactly as recorded
 * (WIRED_KEYLESS_UNTESTED / UPSTREAM_ERROR). Promotion still owes
 * one dated gateway probe per leg through an authorized preview
 * session. Direct upstream checks the same hour: commons.search
 * upstream answered HTTP 200 in 2.15s (handler shape is sound;
 * gateway recheck still owed), loc.search upstream timed out
 * >20s twice (gateway timeout 10s; LOC stays UPSTREAM_ERROR).
 * Never LIVE, never STAR-routing authorized. Execution DISABLED. */
export interface LaneAProbeAttempt {
  action: string;
  state: 'PROBE_BLOCKED_401' | 'DIRECT_UPSTREAM_OK_NOT_PROMOTED'
    | 'DIRECT_UPSTREAM_TIMEOUT_NOT_PROMOTED';
  measuredAt: '2026-12-29';
  evidence: string;
  next: string;
}
const B = 'Deploy Preview gateway HTTP 401 2026-12-29 ~11:49 EST, one bounded call, no retry; handler not reached, leg not proven, status unchanged';
const blocked = (action: string): LaneAProbeAttempt => ({
  action, state: 'PROBE_BLOCKED_401', measuredAt: '2026-12-29',
  evidence: B,
  next: 'One dated gateway probe through an authorized preview session; 429/402 hard stop',
});
export const DATED_PROBES_LANE_A_2026_12_29: LaneAProbeAttempt[] = [
  ...[
    'nager.holidays', 'openmeteo.airQuality', 'openmeteo.geocode',
    'coinpaprika.ticker', 'pokeapi.pokemon', 'datamuse.words',
    'jokeapi.joke', 'openlibrary.isbn',
    'opensky.states', 'mta.gtfsRt', 'osrm.route',
    'commons.search', 'loc.search',
  ].map(blocked),
  { action: 'commons.search', state: 'DIRECT_UPSTREAM_OK_NOT_PROMOTED',
    measuredAt: '2026-12-29',
    evidence: 'Direct Wikimedia Commons upstream HTTP 200 in 2.15s 2026-12-29 (same URL/UA as handler); direct answer is not gateway CONNECTION_TESTED',
    next: 'Dated gateway recheck through authorized preview session' },
  { action: 'loc.search', state: 'DIRECT_UPSTREAM_TIMEOUT_NOT_PROMOTED',
    measuredAt: '2026-12-29',
    evidence: 'Direct loc.gov upstream timed out >20s and >25s (at=results,pagination) 2026-12-29; gateway timeout is 10s, consistent with the dated 502',
    next: 'Dated gateway recheck only; do not raise timeout blindly or retry-loop LOC' },
];
export const DATED_PROBES_LANE_A_COUNTS = {
  total: DATED_PROBES_LANE_A_2026_12_29.length,
  probeBlocked401: DATED_PROBES_LANE_A_2026_12_29
    .filter((r) => r.state === 'PROBE_BLOCKED_401').length,
  promoted: 0,
  liveClaims: 0,
  starRoutingAuthorized: 0,
  execution: 'DISABLED' as const,
};
export function datedProbesLaneAProblems(): string[] {
  const p: string[] = [];
  if (DATED_PROBES_LANE_A_COUNTS.probeBlocked401 !== 13)
    p.push('expected 13 blocked gateway attempts');
  if (DATED_PROBES_LANE_A_COUNTS.promoted !== 0)
    p.push('a 401 must promote nothing');
  for (const r of DATED_PROBES_LANE_A_2026_12_29)
    if (r.measuredAt !== '2026-12-29' || !r.evidence || !r.next)
      p.push(`incomplete ${r.action}`);
  return p;
}
export function datedProbesLaneACanExecute(): false { return false; }
