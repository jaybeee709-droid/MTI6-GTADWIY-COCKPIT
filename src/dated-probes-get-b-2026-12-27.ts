/* Dated Deploy Preview probes, get lane B keyless legs,
 * 2026-12-27 ~10:01 EST (parent record): 6 legs answered
 * CONNECTION_TESTED for that date/leg only — never LIVE,
 * never STAR-routing authorized. commons.search and
 * loc.search answered 502 UPSTREAM_ERROR: not retried, no
 * fallback hop; they are NOT connection-tested and no media/
 * catalogue rows are claimed. No row counts are claimed
 * beyond "answered": the parent record named the legs and
 * states, not counts. Execution DISABLED. */
export type GetBProbeState = 'CONNECTION_TESTED' | 'UPSTREAM_ERROR';
export interface GetBProbeResult {
  id: string; action: string; provider: string;
  state: GetBProbeState; measuredAt: '2026-12-27';
  evidence: string; next: string;
}
const E = 'answered on Deploy Preview 2026-12-27 ~10:01 EST (parent record)';
const R = (id: string, action: string, provider: string,
  state: GetBProbeState, next: string): GetBProbeResult =>
  ({ id, action, provider, state, measuredAt: '2026-12-27',
    evidence: state === 'UPSTREAM_ERROR'
      ? 'gateway 502 UPSTREAM_ERROR on Deploy Preview 2026-12-27 ~10:01 EST (parent record); not retried, no fallback hop'
      : E, next });
export const DATED_PROBES_GET_B_2026_12_27: GetBProbeResult[] = [
  R('commons-search','commons.search','Wikimedia Commons','UPSTREAM_ERROR','502 UPSTREAM_ERROR: not connection-tested, no retry/fallback hop; per-file licence/artist, null = UNKNOWN; later dated recheck only'),
  R('openverse-images','openverse.images','Openverse','CONNECTION_TESTED','anonymous tier; per-work licence as reported, not verified by Openverse; attribution per row'),
  R('openfda-enforcement','openfda.enforcement','openFDA','CONNECTION_TESTED','no key used, answered; unvalidated reports, not medical advice; CC0'),
  R('loc-search','loc.search','Library of Congress','UPSTREAM_ERROR','502 UPSTREAM_ERROR: not connection-tested, no retry/fallback hop; per-item rights, null = UNKNOWN; later dated recheck only'),
  R('sunrise-times','sunrise.times','Sunrise-Sunset.org','CONNECTION_TESTED','computed UTC sun times; attribution link required wherever shown'),
  R('usgs-volcanoes','usgs.volcanoes','USGS Volcano Hazards (HANS)','CONNECTION_TESTED','elevated-only list; empty = measured zero elevated, not an all-clear'),
  R('swpc-kp','swpc.kp','NOAA SWPC','CONNECTION_TESTED','3-hour Kp, recent preliminary/revisable; absent Kp null, reported 0 real'),
  R('grants-search','grants.search','Grants.gov','CONNECTION_TESTED','search2, no authentication used; eligibility/amount null = UNKNOWN; no application'),
];
export const DATED_PROBES_GET_B_COUNTS = (() => {
  const byState: Record<string, number> = {};
  for (const r of DATED_PROBES_GET_B_2026_12_27)
    byState[r.state] = (byState[r.state] ?? 0) + 1;
  return { total: DATED_PROBES_GET_B_2026_12_27.length, byState,
    connectionTested: byState.CONNECTION_TESTED ?? 0,
    upstreamError: byState.UPSTREAM_ERROR ?? 0,
    liveClaims: 0, starRoutingAuthorized: 0,
    execution: 'DISABLED' as const };
})();
export function datedProbesGetBProblems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of DATED_PROBES_GET_B_2026_12_27) {
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.measuredAt !== '2026-12-27') p.push(`undated ${r.id}`);
    if (!r.evidence || !r.next || !r.action) p.push(`incomplete ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) p.push('deepseek excluded');
  }
  const c = DATED_PROBES_GET_B_COUNTS;
  if (Object.values(c.byState).reduce((a, b) => a + b, 0) !== c.total)
    p.push('counts do not sum');
  for (const a of ['commons.search', 'loc.search']) {
    const r = DATED_PROBES_GET_B_2026_12_27.find((x) => x.action === a);
    if (!r || r.state !== 'UPSTREAM_ERROR'
      || !/502/.test(r.evidence) || !/not retried/.test(r.evidence))
      p.push(`${a} must stay UPSTREAM_ERROR 502, not retried`);
  }
  return p;
}
export function datedProbesGetBCanExecute(): false { return false; }
