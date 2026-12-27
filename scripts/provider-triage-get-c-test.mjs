/* Get-C provider triage import (2026-12-27): 43 awesome-selfhosted
 * candidates licence-verified (web check vs project repos/licence
 * listings) and imported SELF_HOSTED_FREE; seed 794 -> 837 via get-C, then +7 get-B census rows, +52 get2-C, +8 get2-B, +56 get3-C = 966 integrated,
 * shortfall 1134, sums to 2100. None installed; host decision
 * owed; remaining 11 candidates after get2-C UNKNOWN_TRIAGE. Execution DISABLED. */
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
check('seed 966 (837 get-C + 7 get-B + 52 get2-C + 8 get2-B + 56 get3-C) + shortfall 1134 = 2100 target',
  c.seedUnique === 966 && c.shortfall === 1134 && c.target === 2100
  && c.seedUnique + c.shortfall === 2100,
  JSON.stringify({ seed: c.seedUnique, shortfall: c.shortfall }));
check('breakdowns sum to 966 (free, relation, lane)',
  Object.values(c.byFree).reduce((a, b) => a + b, 0) === 966
  && Object.values(c.byRelation).reduce((a, b) => a + b, 0) === 966
  && Object.values(c.byLane).reduce((a, b) => a + b, 0) === 966);
check('relations: FALLBACK 279 + COMPLEMENT 687 = 966 (after get2-C +52 and get3-C +56)',
  c.byRelation.FALLBACK === 279 && c.byRelation.COMPLEMENT === 687);
check('SELF_HOSTED_FREE 284 (180 + 43 + 19 get2-C + 42 get3-C), UNKNOWN_TRIAGE 223 (202 + 7 get-B census rows + Openverse deduped into census-named row)',
  c.byFree.SELF_HOSTED_FREE === 284 && c.byFree.UNKNOWN_TRIAGE === 223);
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
check('self-hosted census: 91 total, 11 fresh UNKNOWN, 80 dedupe, 0 installed',
  shc.candidates === 91 && shc.dedupedNew === 11
  && shc.duplicatesExcluded === 80 && shc.installed === 0
  && shc.projectedSeedIfTriaged === 977
  && shc.shortfallAfterProjection === 1123);
check('validators clean, execution disabled, no excluded provider',
  m.providerRegistryProblems().length === 0
  && sh.awesomeSelfHostedProblems().length === 0
  && m.providerRegistryCanExecute() === false
  && !names.some((n) => /deepseek/i.test(n)));

console.log(`provider-triage-get-c: ${pass} pass, ${fail} fail; seed=966 shortfall=1134 additions=43 remaining-candidates=11 UNKNOWN_TRIAGE`);
process.exit(fail ? 1 : 0);
