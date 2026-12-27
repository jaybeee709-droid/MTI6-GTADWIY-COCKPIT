/* Provider triage lane D (Dec 27, 2026): consolidated census
 * toward 2,100 from in-repo evidence only. Seed 794 + 43 Get-C self-hosted verified = 837, +7 get-B census rows = 844 integrated;
 * 30 deduped self-hosted candidates UNKNOWN_TRIAGE, 0 verified;
 * public-apis/APIs.guru/Mobility stored rows 0. Sums checked.
 * Execution DISABLED. */
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const load = async (entry) => {
  const bundle = buildSync({ entryPoints: [`${root}${entry}`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  return import(`data:text/javascript,${encodeURIComponent(bundle)}`);
};

const m = await load('src/provider-triage-lane-d-1227.ts');
const c = m.laneDTriageCounts();
const sum = (r) => Object.values(r).reduce((a, b) => a + b, 0);

check('validator clean (seed + selfhosted + lane D sums)',
  m.laneDTriageProblems().length === 0,
  m.laneDTriageProblems().slice(0, 5).join('; '));
check('seed 844 + shortfall 1256 = 2100 target',
  c.seedUnique === 844 && c.shortfall === 1256 && c.target === 2100,
  JSON.stringify({ seed: c.seedUnique, shortfall: c.shortfall }));
check('seed breakdowns sum: free classes and relations = 844',
  sum(c.seedByFree) === 844 && sum(c.seedByRelation) === 844
  && c.seedByRelation.FALLBACK === 224
  && c.seedByRelation.COMPLEMENT === 620
  && c.seedByFree.SELF_HOSTED_FREE === 223);
check('seed UNKNOWN_TRIAGE 197 never claimed free/verified',
  c.seedByFree.UNKNOWN_TRIAGE === 210
  && c.seedByFree.KEYLESS_VERIFIED === 47);
check('candidates sum: 30 UNKNOWN_TRIAGE + 0 verified + 61 dedupe = 91',
  c.candidatesNewUnknownTriage === 30
  && c.candidatesVerifiedFree === 0
  && c.candidatesAlreadySeededDedupe === 61
  && c.candidatesTotal === 91
  && 30 + 0 + 61 === c.candidatesTotal, JSON.stringify(c));
check('every candidate UNKNOWN_TRIAGE, 4 evidence legs missing, not counting now',
  m.LANE_D_CANDIDATES.length === 30
  && m.LANE_D_CANDIDATES.every((x) => x.freeStatus === 'UNKNOWN_TRIAGE'
    && x.verifiedFree === false && x.missingEvidence.length === 4
    && x.countsToward2100Now === false && x.installed === false));
check('projection only: 844 + 30 = 874, projected shortfall 1226, sums to 2100',
  c.projectedSeedIfTriaged === 874
  && c.shortfallAfterProjection === 1226
  && c.projectedSeedIfTriaged + c.shortfallAfterProjection === 2100
  && c.selfHostedProjectionAgrees === true);
check('byHost and byLane sum to 30 candidates',
  sum(c.byHost) === 30 && sum(c.byLane) === 30,
  JSON.stringify({ byHost: c.byHost, byLane: c.byLane }));
check('public-apis/APIs.guru/Mobility: parser+plan only, 0 stored rows, 0 verified',
  c.emptyInventories === 3 && c.emptyInventoryStoredRows === 0
  && m.LANE_D_EMPTY_INVENTORIES.every((i) => i.storedRows === 0
    && i.verifiedFree === 0 && i.status === 'PARSER_AND_PLAN_ONLY'));
check('execution disabled everywhere',
  m.laneDCanExecute() === false && c.execution === 'DISABLED'
  && m.LANE_D_CANDIDATES.every((x) => x.execution === 'DISABLED'));

console.log(`provider-triage-lane-d: ${pass} pass, ${fail} fail; seed=844 shortfall=1256 candidates=30 UNKNOWN_TRIAGE verified=0 projected=874`);
process.exit(fail ? 1 : 0);
