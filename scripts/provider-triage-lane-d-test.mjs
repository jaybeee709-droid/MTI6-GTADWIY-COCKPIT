/* Provider triage lane D (Dec 27, 2026): consolidated census
 * toward 2,100 from in-repo evidence only. Seed 794 + 43 Get-C self-hosted verified = 837, +7 get-B census rows = 904 integrated;
 * 11 deduped self-hosted candidates after get2-C UNKNOWN_TRIAGE, 0 verified;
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
check('seed 904 + shortfall 1196 = 2100 target',
  c.seedUnique === 904 && c.shortfall === 1196 && c.target === 2100,
  JSON.stringify({ seed: c.seedUnique, shortfall: c.shortfall }));
check('seed breakdowns sum: free classes and relations = 904',
  sum(c.seedByFree) === 904 && sum(c.seedByRelation) === 904
  && c.seedByRelation.FALLBACK === 246
  && c.seedByRelation.COMPLEMENT === 658
  && c.seedByFree.SELF_HOSTED_FREE === 242);
check('seed UNKNOWN_TRIAGE 217, KEYLESS_VERIFIED 74 never claimed free/verified',
  c.seedByFree.UNKNOWN_TRIAGE === 217
  && c.seedByFree.KEYLESS_VERIFIED === 74);
check('candidates sum: 11 UNKNOWN_TRIAGE + 0 verified + 80 dedupe = 91',
  c.candidatesNewUnknownTriage === 11
  && c.candidatesVerifiedFree === 0
  && c.candidatesAlreadySeededDedupe === 80
  && c.candidatesTotal === 91
  && 11 + 0 + 80 === c.candidatesTotal, JSON.stringify(c));
check('every candidate UNKNOWN_TRIAGE, 4 evidence legs missing, not counting now',
  m.LANE_D_CANDIDATES.length === 11
  && m.LANE_D_CANDIDATES.every((x) => x.freeStatus === 'UNKNOWN_TRIAGE'
    && x.verifiedFree === false && x.missingEvidence.length === 4
    && x.countsToward2100Now === false && x.installed === false));
check('projection only: 904 + 11 = 915, projected shortfall 1185, sums to 2100',
  c.projectedSeedIfTriaged === 915
  && c.shortfallAfterProjection === 1185
  && c.projectedSeedIfTriaged + c.shortfallAfterProjection === 2100
  && c.selfHostedProjectionAgrees === true);
check('byHost and byLane sum to 11 candidates',
  sum(c.byHost) === 11 && sum(c.byLane) === 11,
  JSON.stringify({ byHost: c.byHost, byLane: c.byLane }));
check('public-apis/APIs.guru/Mobility: parser+plan only, 0 stored rows, 0 verified',
  c.emptyInventories === 3 && c.emptyInventoryStoredRows === 0
  && m.LANE_D_EMPTY_INVENTORIES.every((i) => i.storedRows === 0
    && i.verifiedFree === 0 && i.status === 'PARSER_AND_PLAN_ONLY'));
check('execution disabled everywhere',
  m.laneDCanExecute() === false && c.execution === 'DISABLED'
  && m.LANE_D_CANDIDATES.every((x) => x.execution === 'DISABLED'));

console.log(`provider-triage-lane-d: ${pass} pass, ${fail} fail; seed=904 shortfall=1196 candidates=11 UNKNOWN_TRIAGE verified=0 projected=915`);
process.exit(fail ? 1 : 0);
