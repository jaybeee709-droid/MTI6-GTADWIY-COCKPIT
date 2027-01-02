/* Keys queue + verified additions, Lane D next (2026-12-27,
 * refreshed at development 9cccf45, queue unchanged): exact 19-entry queue (10 cards + 9 named no-card), one card at a time,
 * email-only-or-skip, NYT do-not-retry; 24 deduped providers
 * with official-docs evidence; Get-C self-hosted import
 * then moves seed 794 -> 837, +7 get-B census rows, +52 get2-C, +8 get2-B, +56 get3-C = 966 integrated, shortfall 1134, sums to 2100. No key values anywhere.
 * Execution DISABLED. */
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

const k = await load('src/keys-queue-next-d-1227.ts');
const q = k.KEYS_QUEUE_NEXT_D;
const expect = [
  ['anam', 'AUTH_REJECTED', 'MTI6_ANAM_API_KEY', true, true],
  ['mapbox', 'NOT_CONFIGURED', 'MTI6_MAPBOX_PUBLIC_TOKEN', false, true],
  ['assemblyai', 'NOT_CONNECTED', 'MTI6_ASSEMBLYAI_API_KEY', false, true],
  ['tomtom', 'NOT_CONFIGURED', 'MTI6_TOMTOM_API_KEY', false, true],
  ['relay', 'BLOCKED_HUMAN_CHECKBOX', 'MTI6_RELAY_API_KEY', false, true],
  ['nvidia', 'BLOCKED_PHONE', 'MTI6_NVIDIA_API_KEY', false, true],
  ['serpapi', 'BLOCKED_PHONE', 'MTI6_SERPAPI_API_KEY', false, true],
  ['ridb', 'BLOCKED_PHONE', 'MTI6_RIDB_API_KEY', false, true],
  ['finnhub-ws-relay', 'NOT_CONFIGURED', 'MTI6_WS_RELAY_TOKEN', false, true],
  ['tailscale', 'NOT_CONNECTED', null, null, true],
  ['coinbase', 'NOT_CONFIGURED', 'MTI6_COINBASE_CDP_API_KEY_NAME', false, false],
  ['arrowspace', 'NOT_CONFIGURED', null, false, false],
  ['socket', 'REQUEST_ACCESS', 'MTI6_SOCKET_API_KEY', null, false],
  ['uphold', 'UNVERIFIED_EXISTENCE', null, null, false],
  ['locationiq', 'VALIDITY_UNVERIFIED', 'MTI6_LOCATIONIQ_KEY', true, false],
  ['cesium-production', 'PRODUCTION_GATED', 'MTI6_CESIUM_ION_TOKEN', true, false],
  ['newsapi', 'SKIP_NOT_FREE', null, null, false],
  ['dune', 'SKIP_NOT_FREE', null, null, false],
  ['nyt', 'CLOSED_DO_NOT_RETRY', 'MTI6_NYT_API_KEY', false, false],
];
check('queue exact: 19 entries in card order, states, env names, presence, showCard',
  q.length === 19 && expect.every(([id, state, env, pres, card], i) =>
    q[i].id === id && q[i].state === state && q[i].envName === env
    && q[i].presence === pres && q[i].showCard === card
    && q[i].order === i + 1),
  JSON.stringify(q.map((e) => [e.id, e.state, e.envName, e.presence, e.showCard])));
check('one card at a time: 10 cards first, 9 named no-card, NYT last do-not-retry',
  k.keysQueueCounts().cardsToShow === 10
  && k.keysQueueCounts().noCard === 9
  && q.slice(0, 10).every((e) => e.showCard === true)
  && q.slice(10).every((e) => e.showCard === false)
  && q[18].gate === 'DO_NOT_RETRY');
check('presence census: 81 present + 11 absent = 92, absent all queued false, Anam present-but-rejected',
  k.KEYS_QUEUE_PRESENCE_CENSUS.present === 81
  && k.KEYS_QUEUE_PRESENCE_CENSUS.absent === 11
  && k.KEYS_QUEUE_PRESENCE_CENSUS.providersTotal === 92
  && k.KEYS_QUEUE_PRESENCE_CENSUS.absentKeys.every((key) =>
    q.some((e) => e.gatewayKey === key && e.presence === false))
  && q[0].presence === true && q[0].state === 'AUTH_REJECTED'
  && k.keysQueueCounts().presenceFalse === 11
  && k.keysQueueCounts().presenceTrue === 3
  && k.keysQueueCounts().presenceUnmeasured === 5);
check('every entry names free terms, fallback, env names canonical-first',
  q.every((e) => e.freeTerms.length > 20 && e.fallback.length > 10
    && (e.envName === null ? e.envNames.length === 0
      : e.envNames[0] === e.envName))
  && q[6].envNames.includes('MTI6_SERPAPI_KEY')
  && q[8].envNames.includes('MTI6_WS_RELAY_URL')
  && q[10].envNames.length === 8);
check('email-only-or-skip + card/phone/ID stops on every card entry',
  q.slice(0, 10).every((e) => e.stopConditions.length >= 4
    && e.stopConditions.some((s) => /card or payment/.test(s))
    && e.stopConditions.some((s) => /phone number or ID/.test(s))
    && e.stopConditions.some((s) => /429/.test(s)))
  && /[Ee]mail-only-or-skip/.test(q[3].action)
  && q.slice(5, 8).every((e) => /skip unless Daniel/.test(e.action)));
check('no key values, execution disabled, validator clean',
  q.every((e) => e.keyValueRecorded === false
    && e.execution === 'DISABLED')
  && k.keysQueueProblems().length === 0
  && k.keysQueueCanExecute() === false
  && !/deepseek/i.test(JSON.stringify(q)));

const m = await load('src/provider-registry-2100.ts');
const c = m.providerRegistryCounts();
const adds = m.VERIFIED_ADDITIONS_2026_12_27;
check('24 verified additions: 23 KEYLESS_VERIFIED + 1 free-registration',
  adds.length === 24
  && adds.filter((a) => a[3] === 'KEYLESS_VERIFIED').length === 23
  && adds.filter((a) => a[3] === 'FREE_REGISTRATION_CANDIDATE').length === 1
  && adds.every((a) => /^https:\/\//.test(a[8])));
check('seed 1016 (1014 pin + 2 UNKNOWN_TRIAGE/COMPLEMENT), shortfall 1084, sums to 2100',
  c.seedUnique === 1016 && c.shortfall === 1084
  && c.seedUnique + c.shortfall === c.target && c.target === 2100,
  JSON.stringify({ seed: c.seedUnique, shortfall: c.shortfall }));
check('breakdowns sum: relations 279+737=1016, free classes, UNKNOWN 270',
  c.byRelation.FALLBACK === 279 && c.byRelation.COMPLEMENT === 737
  && Object.values(c.byFree).reduce((a, b) => a + b, 0) === 1016
  && c.byFree.KEYLESS_VERIFIED === 89
  && c.byFree.UNKNOWN_TRIAGE === 270);
check('additions deduped in seed with evidence source, validator clean',
  adds.every((a) => m.PROVIDER_REGISTRY_SEED.some((p) =>
    (p.name === a[0] || p.name.startsWith(`${a[0]} (`))
    && p.source.includes('next-d-verified-2026-12-27')
    && p.execution === 'DISABLED'))
  && m.providerRegistryProblems().length === 0
  && m.providerRegistryCanExecute() === false);

console.log(`keys-queue-next-d: ${pass} pass, ${fail} fail; queue=19 cards=10 noCard=9 presence=81/92 seed=1016 shortfall=1084 additions=24`);
process.exit(fail ? 1 : 0);
