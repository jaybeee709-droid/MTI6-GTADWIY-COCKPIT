/* Dated Deploy Preview probes, next lane C keyless
 * knowledge/nature legs, 2026-12-27 ~09:25 EST (parent
 * record): 7 legs answered CONNECTION_TESTED for that
 * date/leg only — never LIVE, never STAR-routing authorized.
 * Semantic Scholar answered RATE_LIMITED (upstream 429):
 * hard stop, not retried, no fallback hop; it is NOT
 * connection-tested and no paper rows are claimed. No row
 * counts are claimed beyond "answered": the parent record
 * named the legs and states, not counts. Execution DISABLED. */
export type NextCProbeState = 'CONNECTION_TESTED' | 'RATE_LIMITED';
export interface NextCProbeResult {
  id: string; action: string; provider: string;
  state: NextCProbeState; measuredAt: '2026-12-27';
  evidence: string; next: string;
}
const E = 'answered on Deploy Preview 2026-12-27 ~09:25 EST (parent record)';
const R = (id: string, action: string, provider: string,
  state: NextCProbeState, next: string): NextCProbeResult =>
  ({ id, action, provider, state, measuredAt: '2026-12-27',
    evidence: state === 'RATE_LIMITED'
      ? 'upstream 429 RATE_LIMITED on Deploy Preview 2026-12-27 ~09:25 EST (parent record); hard stop, not retried, no fallback hop'
      : E, next });
export const DATED_PROBES_NEXT_C_2026_12_27: NextCProbeResult[] = [
  R('nasa-eonet','nasa.eonet','NASA EONET','CONNECTION_TESTED','curated/dated events, never a warning; polygon lat/lon null = UNKNOWN'),
  R('gbif-occurrences','gbif.occurrences','GBIF','CONNECTION_TESTED','historical occurrences, not live presence; per-dataset licence, coords/recorder dropped'),
  R('inaturalist-observations','inaturalist.observations','iNaturalist','CONNECTION_TESTED','community observations, not verified presence; observer/coords/photos dropped'),
  R('openlibrary-search','openlibrary.search','Open Library','CONNECTION_TESTED','community catalogue metadata; null year/count = UNKNOWN'),
  R('archive-search','archive.search','Internet Archive','CONNECTION_TESTED','metadata only, per-item rights; null licenceUrl = UNKNOWN'),
  R('europepmc-search','europepmc.search','Europe PMC','CONNECTION_TESTED','metadata only, not medical advice; cited-by Europe PMC-reported only'),
  R('pubmed-search','pubmed.search','PubMed E-utilities','CONNECTION_TESTED','IDs/count only, not medical advice; tool sent, no email'),
  R('semanticscholar-search','semanticscholar.search','Semantic Scholar','RATE_LIMITED','429 hard stop: not connection-tested, no retry/fallback hop; unauthenticated shared pool, later dated recheck only'),
];
export const DATED_PROBES_NEXT_C_COUNTS = (() => {
  const byState: Record<string, number> = {};
  for (const r of DATED_PROBES_NEXT_C_2026_12_27)
    byState[r.state] = (byState[r.state] ?? 0) + 1;
  return { total: DATED_PROBES_NEXT_C_2026_12_27.length, byState,
    connectionTested: byState.CONNECTION_TESTED ?? 0,
    rateLimited: byState.RATE_LIMITED ?? 0,
    liveClaims: 0, starRoutingAuthorized: 0,
    execution: 'DISABLED' as const };
})();
export function datedProbesNextCProblems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of DATED_PROBES_NEXT_C_2026_12_27) {
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.measuredAt !== '2026-12-27') p.push(`undated ${r.id}`);
    if (!r.evidence || !r.next || !r.action) p.push(`incomplete ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) p.push('deepseek excluded');
  }
  const c = DATED_PROBES_NEXT_C_COUNTS;
  if (Object.values(c.byState).reduce((a, b) => a + b, 0) !== c.total)
    p.push('counts do not sum');
  const sem = DATED_PROBES_NEXT_C_2026_12_27
    .find((r) => r.action === 'semanticscholar.search');
  if (!sem || sem.state !== 'RATE_LIMITED'
    || !/429/.test(sem.evidence) || !/not retried/.test(sem.evidence))
    p.push('semanticscholar must stay RATE_LIMITED 429 hard stop');
  return p;
}
export function datedProbesNextCCanExecute(): false { return false; }
