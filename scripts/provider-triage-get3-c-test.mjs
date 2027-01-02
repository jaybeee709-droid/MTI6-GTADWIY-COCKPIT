/* Get3-C provider triage (2026-12-27): 56 licence/free-access
 * verified unique providers (42 SELF_HOSTED_FREE not installed,
 * 14 KEYLESS_VERIFIED) deduped vs 904 seed -> 966, shortfall
 * 1134 = 2100. Caveat/unverified candidates stay
 * UNKNOWN_TRIAGE and unseeded. Execution DISABLED, DeepSeek
 * absent, dead/skipped never re-added. */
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
const rows = m.VERIFIED_GET3_C_2026_12_27;
const parsed = rows.map((r) => r.split('|'));
const names = parsed.map((r) => r[0]);
const seedByName = new Map(m.PROVIDER_REGISTRY_SEED.map((p) => [p.name, p]));
const byClass = {};
for (const r of parsed) byClass[r[3]] = (byClass[r[3]] ?? 0) + 1;

check('56 additions, unique names, 9 fields each with evidence URL',
  rows.length === 56 && new Set(names).size === 56
  && parsed.every((r) => r.length === 9 && r[8].startsWith('https://')));
check('free classes: 42 SELF_HOSTED_FREE + 14 KEYLESS_VERIFIED = 56',
  byClass.SELF_HOSTED_FREE === 42 && byClass.KEYLESS_VERIFIED === 14);
check('seed 1016 (1014 pin + 2 UNKNOWN_TRIAGE/COMPLEMENT), shortfall 1084, sums to 2100',
  c.seedUnique === 1016 && c.shortfall === 1084 && c.target === 2100
  && c.seedUnique + c.shortfall === 2100);
check('breakdowns sum to 1016 (free, relation, lane)',
  [c.byFree, c.byRelation, c.byLane]
    .every((b) => Object.values(b).reduce((a, x) => a + x, 0) === 1016));
check('relations FALLBACK 279 + COMPLEMENT 737 = 1016 (additions 33 + 23)',
  c.byRelation.FALLBACK === 279 && c.byRelation.COMPLEMENT === 737
  && parsed.filter((r) => r[5] === 'FALLBACK').length === 33
  && parsed.filter((r) => r[5] === 'COMPLEMENT').length === 23);
check('free totals: SELF_HOSTED_FREE 284, KEYLESS_VERIFIED 89, UNKNOWN_TRIAGE 270',
  c.byFree.SELF_HOSTED_FREE === 284 && c.byFree.KEYLESS_VERIFIED === 89
  && c.byFree.UNKNOWN_TRIAGE === 270
  && c.byFree.FREE_REGISTRATION_CANDIDATE === 52
  && c.byFree.FREE_REGISTRATION_KEY_STORED === 54 /* 52 + 2 Dec28-29 catalog, recount 2026-12-29 */);
check('every addition seeded once with class, lane, relation, evidence, execution DISABLED',
  parsed.every((r) => {
    const p = seedByName.get(r[0]);
    return p && p.freeAccess === r[3] && p.lane === r[4]
      && p.relation === r[5] && p.fallbackGroup === r[6]
      && p.source.startsWith('get3-c-verified-2026-12-27 https://')
      && p.execution === 'DISABLED'
      && (p.function.match(/\./g) ?? []).length === 1;
  }));
check('self-hosted additions say not installed/host owed and no licence fee',
  parsed.filter((r) => r[3] === 'SELF_HOSTED_FREE')
    .every((r) => /not installed, host decision owed/.test(r[2])
      && /no licence fee/.test(r[2])));
const shc = sh.awesomeSelfHostedCounts();
check('self-hosted census: 91 total, 11 fresh UNKNOWN, 80 dedupe, 0 installed, projection 1027/1073',
  shc.candidates === 91 && shc.dedupedNew === 11
  && shc.duplicatesExcluded === 80 && shc.installed === 0
  && shc.projectedSeedIfTriaged === 1027
  && shc.shortfallAfterProjection === 1073);
check('caveat/unverified candidates remain unseeded UNKNOWN_TRIAGE',
  ['Mattermost', 'Rocket.Chat', 'Outline', 'Joplin Server',
    'Invoice Ninja', 'Portainer', 'Dokploy', 'Netdata',
    'Stirling PDF', 'OwnTracks', 'PhotoPrism',
    'Beszel', 'Bugzilla', 'Lychee', 'Domoticz', 'ioBroker',
    'Pelias', 'Tegola', 'Windmill', 'Leantime']
    .every((n) => !seedByName.has(n)));
check('validators clean, execution disabled, no excluded/dead provider added',
  m.providerRegistryProblems().length === 0
  && sh.awesomeSelfHostedProblems().length === 0
  && m.providerRegistryCanExecute() === false
  && !names.some((n) => /deepseek|ready player me|aisstream|newsapi/i.test(n)));
console.log(`provider-triage-get3-c: ${pass} pass, ${fail} fail; seed=1016 shortfall=1084 additions=56 (42 self-hosted + 14 keyless) remaining-candidates=11 UNKNOWN_TRIAGE`);
process.exit(fail ? 1 : 0);
