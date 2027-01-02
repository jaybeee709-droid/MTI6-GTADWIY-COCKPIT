/* Get2-C provider triage (2026-12-27): 52 licence/free-access
 * verified unique providers (19 SELF_HOSTED_FREE not installed,
 * 27 KEYLESS_VERIFIED, 6 FREE_REGISTRATION_CANDIDATE no account
 * created) deduped vs 844 seed -> 896 lane-local; integrated with get2-B 8 legs and get3-C 56 seed 966, shortfall 1134 = 2100.
 * 11 caveat self-hosted candidates stay UNKNOWN_TRIAGE.
 * Execution DISABLED, DeepSeek absent. */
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
const rows = m.VERIFIED_GET2_C_2026_12_27;
const parsed = rows.map((r) => r.split('|'));
const names = parsed.map((r) => r[0]);
const seedByName = new Map(m.PROVIDER_REGISTRY_SEED.map((p) => [p.name, p]));
const byClass = {};
for (const r of parsed) byClass[r[3]] = (byClass[r[3]] ?? 0) + 1;

check('52 additions, unique names, 9 fields each with evidence URL',
  rows.length === 52 && new Set(names).size === 52
  && parsed.every((r) => r.length === 9 && r[8].startsWith('https://')));
check('free classes: 19 SELF_HOSTED_FREE + 27 KEYLESS_VERIFIED + 6 FREE_REGISTRATION_CANDIDATE = 52',
  byClass.SELF_HOSTED_FREE === 19 && byClass.KEYLESS_VERIFIED === 27
  && byClass.FREE_REGISTRATION_CANDIDATE === 6);
check('integrated seed 1016 (1014 pin + 2 UNKNOWN_TRIAGE/COMPLEMENT), shortfall 1084, sums to 2100',
  c.seedUnique === 1016 && c.shortfall === 1084 && c.target === 2100
  && c.seedUnique + c.shortfall === 2100);
check('breakdowns sum to 1016 (free, relation, lane)',
  [c.byFree, c.byRelation, c.byLane]
    .every((b) => Object.values(b).reduce((a, x) => a + x, 0) === 1016));
check('relations FALLBACK 279 + COMPLEMENT 737 = 1016 (get2-C additions 22 + 30, get3-C 33 + 23)',
  c.byRelation.FALLBACK === 279 && c.byRelation.COMPLEMENT === 737
  && parsed.filter((r) => r[5] === 'FALLBACK').length === 22
  && parsed.filter((r) => r[5] === 'COMPLEMENT').length === 30);
check('free totals: SELF_HOSTED_FREE 284, KEYLESS_VERIFIED 89, FREE_REGISTRATION_CANDIDATE 52, UNKNOWN_TRIAGE 270',
  c.byFree.SELF_HOSTED_FREE === 284 && c.byFree.KEYLESS_VERIFIED === 89
  && c.byFree.FREE_REGISTRATION_CANDIDATE === 52
  && c.byFree.UNKNOWN_TRIAGE === 270);
check('every addition seeded once with class, lane, relation, evidence, execution DISABLED',
  parsed.every((r) => {
    const p = seedByName.get(r[0]);
    return p && p.freeAccess === r[3] && p.lane === r[4]
      && p.relation === r[5] && p.fallbackGroup === r[6]
      && p.source.includes('get2-c-verified-2026-12-27 https://') // merged census+verified source keeps dated evidence tag
      && p.execution === 'DISABLED'
      && (p.function.match(/\./g) ?? []).length === 1;
  }));
check('self-hosted additions say not installed/host owed; free-reg say no account created',
  parsed.filter((r) => r[3] === 'SELF_HOSTED_FREE')
    .every((r) => /not installed, host decision owed/.test(r[2])
      && /no licence fee/.test(r[2]))
  && parsed.filter((r) => r[3] === 'FREE_REGISTRATION_CANDIDATE')
    .every((r) => /no (account|token)/.test(r[2])));
const shc = sh.awesomeSelfHostedCounts();
check('self-hosted census: 91 total, 11 fresh UNKNOWN, 80 dedupe, 0 installed, projection 1027/1073',
  shc.candidates === 91 && shc.dedupedNew === 11
  && shc.duplicatesExcluded === 80 && shc.installed === 0
  && shc.projectedSeedIfTriaged === 1027
  && shc.shortfallAfterProjection === 1073);
check('caveat candidates remain UNKNOWN_TRIAGE, not seeded',
  ['Mattermost', 'Rocket.Chat', 'Outline', 'Joplin Server',
    'Invoice Ninja', 'Portainer', 'Dokploy', 'Netdata',
    'Stirling PDF', 'OwnTracks', 'PhotoPrism']
    .every((n) => !seedByName.has(n)
      && sh.AWESOME_SELFHOSTED_TRIAGE
        .some((x) => x.name === n && x.state === 'NOT_INSTALLED_TRIAGE')));
check('validators clean, execution disabled, no excluded/dead provider',
  m.providerRegistryProblems().length === 0
  && sh.awesomeSelfHostedProblems().length === 0
  && m.providerRegistryCanExecute() === false
  && !names.some((n) => /deepseek/i.test(n)));
console.log(`provider-triage-get2-c: ${pass} pass, ${fail} fail; seed=1016 shortfall=1084 additions=52 (19 self-hosted + 27 keyless + 6 free-reg) remaining-candidates=11 UNKNOWN_TRIAGE`);
process.exit(fail ? 1 : 0);
