/* Get-C provider triage import (2026-12-27): 43 awesome-selfhosted
 * candidates licence-verified (web check vs project repos/licence
 * listings) and imported SELF_HOSTED_FREE; seed 794 -> 837 via get-C, then +7 get-B census rows, +52 get2-C, +8 get2-B, +56 get3-C = 966 integrated,
 * shortfall 1134, sums to 2100. None installed; host decision
 * owed; remaining 11 candidates after get2-C UNKNOWN_TRIAGE. Execution DISABLED. */
/* Sweep triage 2026-12-29 recount: seed 999 (966 + 27 Dec28-29 catalog rows, all COMPLEMENT; UNKNOWN_TRIAGE 223 -> 248, SELF_HOSTED_FREE 284 and FALLBACK 279 unchanged), shortfall 1101, projection 1010/1090. Recounted via providerRegistryCounts() at 676d4b0. LaneD2 recount 2027-01-01 at c32cb4ef: seed 1014 (+15 COMPLEMENT, UNKNOWN_TRIAGE 268, KEYLESS_VERIFIED 89 (2 verified rows un-shadowed from census placeholders)), shortfall 1086, projection 1025/1075. Jan2 cycle5 LaneA recount at 306a6c9: seed 1016 (+2 UNKNOWN_TRIAGE 268->270, COMPLEMENT 735->737 since the 1014 pin), shortfall 1084, filled DISCOVERED 1084, surplus 382 (B237+C145), tap 698; 1016+1084=2100. */
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const load = async (entry) => {
  const bundle = buildSync({ entryPoints: [`${root}${entry}`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  return import(`data:text/javascript,${encodeURIComponent(bundle)}`);
};

const m = await load('src/provider-registry-2100.ts');
const sh = await load('src/awesome-selfhosted-triage.ts');
const c = m.providerRegistryCounts();
const rows = m.VERIFIED_SELFHOSTED_GET_C_2026_12_27;
const names = rows.map((r) => r.split('|')[0]);
const seedByName = new Map(m.PROVIDER_REGISTRY_SEED.map((p) => [p.name, p]));

check('43 additions, all unique names', rows.length === 43
  && new Set(names).size === 43);
check('seed 1016 (1014 pin + 2 UNKNOWN_TRIAGE/COMPLEMENT) + shortfall 1084 = 2100 target',
  c.seedUnique === 1016 && c.shortfall === 1084 && c.target === 2100
  && c.seedUnique + c.shortfall === 2100,
  JSON.stringify({ seed: c.seedUnique, shortfall: c.shortfall }));
check('breakdowns sum to 1016 (free, relation, lane)',
  Object.values(c.byFree).reduce((a, b) => a + b, 0) === 1016
  && Object.values(c.byRelation).reduce((a, b) => a + b, 0) === 1016
  && Object.values(c.byLane).reduce((a, b) => a + b, 0) === 1016);
check('relations: FALLBACK 279 + COMPLEMENT 737 = 1016',
  c.byRelation.FALLBACK === 279 && c.byRelation.COMPLEMENT === 737);
check('SELF_HOSTED_FREE 284 (180 + 43 + 19 get2-C + 42 get3-C), UNKNOWN_TRIAGE 270',
  c.byFree.SELF_HOSTED_FREE === 284 && c.byFree.UNKNOWN_TRIAGE === 270);
check('every addition seeded once, SELF_HOSTED_FREE, evidence URL in source',
  names.every((n) => {
    const p = seedByName.get(n);
    return p && p.freeAccess === 'SELF_HOSTED_FREE'
      && p.source.startsWith('get-c-awesome-selfhosted-verified-2026-12-27 https://')
      && /not installed, host decision owed/.test(p.connectionMethod)
      && /no licence fee/.test(p.connectionMethod)
      && p.execution === 'DISABLED';
  }));
check('every addition has licence, lane, relation, one-sentence function',
  rows.every((r) => r.split('|').length === 8 && r.split('|')[2].length > 2)
  && names.every((n) => {
    const p = seedByName.get(n);
    return p.lane && p.fallbackGroup
      && (p.function.match(/\./g) ?? []).length === 1;
  }));
check('additions were in-repo awesome-selfhosted candidates, now deduped',
  names.every((n) => sh.AWESOME_SELFHOSTED_TRIAGE
    .some((x) => x.name === n && x.state === 'ALREADY_SEEDED_DEDUPE')));
const shc = sh.awesomeSelfHostedCounts();
check('self-hosted census: 91 total, 11 fresh UNKNOWN, 80 dedupe, 0 installed, projection 1027/1073',
  shc.candidates === 91 && shc.dedupedNew === 11
  && shc.duplicatesExcluded === 80 && shc.installed === 0
  && shc.projectedSeedIfTriaged === 1027
  && shc.shortfallAfterProjection === 1073);
check('validators clean, execution disabled, no excluded provider',
  m.providerRegistryProblems().length === 0
  && sh.awesomeSelfHostedProblems().length === 0
  && m.providerRegistryCanExecute() === false
  && !names.some((n) => /deepseek/i.test(n)));

console.log(`provider-triage-get-c: ${pass} pass, ${fail} fail; seed=1016 shortfall=1084 additions=43 remaining-candidates=11 UNKNOWN_TRIAGE`);
process.exit(fail ? 1 : 0);
