/* Dated Deploy Preview probes, get2 lane B keyless legs,
 * 2026-12-27 ~17:22 EST (coordinator record): gateway.status
 * ok and all 8 legs answered ok RESULTS, so all 8 are
 * CONNECTION_TESTED for that date/leg only — never LIVE,
 * never STAR-routing authorized. gateway.status probes no
 * upstream and proves no leg by itself. Execution DISABLED. */
export interface Get2BProbeResult {
  id: string; action: string; provider: string;
  state: 'CONNECTION_TESTED'; measuredAt: '2026-12-27';
  evidence: string; next: string;
}
const E = 'answered ok RESULTS on Deploy Preview 2026-12-27 ~17:22 EST (coordinator record)';
const R = (id: string, action: string, provider: string,
  detail: string, next: string): Get2BProbeResult =>
  ({ id, action, provider, state: 'CONNECTION_TESTED',
    measuredAt: '2026-12-27', evidence: `${E}: ${detail}`, next });
export const DATED_PROBES_GET2B_2026_12_27: Get2BProbeResult[] = [
  R('dbpedia-lookup','dbpedia.lookup','DBpedia Lookup','count 3',
    'CC BY-SA 3.0/GFDL, attribute DBpedia + Wikipedia; snapshot can lag; recheck dated'),
  R('musicbrainz-artists','musicbrainz.artists','MusicBrainz','count 3',
    'core CC0; 1 call/sec, 503/429 hard stop; recheck dated'),
  R('openfoodfacts-product','openfoodfacts.product','Open Food Facts','product returned',
    'ODbL/DbCL; crowd-sourced label data, absent nutrient null; recheck dated'),
  R('bls-series','bls.series','U.S. Bureau of Labor Statistics','count 3',
    'unregistered v1 only, 25 queries/day upstream; suppressed value null; recheck dated sparingly'),
  R('fcc-block','fcc.block','FCC Geo API','block returned',
    'no match = NO_DATA nulls, never guessed; vintage named; recheck dated'),
  R('census-geocode','census.geocode','U.S. Census Bureau Geocoder','count 1',
    'keyless leg inside the KEY_STORED census row (census.population keyed leg untested); TIGER interpolation, NO_MATCH never guessed; recheck dated'),
  R('wikidata-search','wikidata.search','Wikidata','count 3',
    'CC0; label search ambiguous without description; recheck dated'),
  R('tvmaze-shows','tvmaze.shows','TVmaze','count 3',
    'CC BY-SA, per-show url attribution; metadata only; recheck dated'),
];
export const DATED_PROBES_GET2B_COUNTS = (() => {
  const byState: Record<string, number> = {};
  for (const r of DATED_PROBES_GET2B_2026_12_27)
    byState[r.state] = (byState[r.state] ?? 0) + 1;
  return { total: DATED_PROBES_GET2B_2026_12_27.length, byState,
    connectionTested: byState.CONNECTION_TESTED ?? 0,
    gatewayStatus: 'ok' as const,
    liveClaims: 0, starRoutingAuthorized: 0,
    execution: 'DISABLED' as const };
})();
export function datedProbesGet2BProblems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of DATED_PROBES_GET2B_2026_12_27) {
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.measuredAt !== '2026-12-27') p.push(`undated ${r.id}`);
    if (r.state !== 'CONNECTION_TESTED') p.push(`state ${r.id}`);
    if (!/17:22 EST/.test(r.evidence) || !r.next || !r.action)
      p.push(`incomplete ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) p.push('deepseek excluded');
  }
  const c = DATED_PROBES_GET2B_COUNTS;
  if (Object.values(c.byState).reduce((a, b) => a + b, 0) !== c.total)
    p.push('counts do not sum');
  return p;
}
export function datedProbesGet2BCanExecute(): false { return false; }
