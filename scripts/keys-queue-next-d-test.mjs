/* Keys queue + verified additions, Lane D next (2026-12-27,
 * base 07cd126): exact 9-entry queue, one card at a time,
 * email-only-or-skip, NYT do-not-retry; 24 deduped providers
 * with official-docs evidence move seed 763 -> 794,
 * shortfall 1306, sums to 2100. No key values anywhere.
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

const k = await load('src/keys-queue-next-d-1227.ts');
const q = k.KEYS_QUEUE_NEXT_D;
const expect = [
  ['anam', 'AUTH_REJECTED', 'MTI6_ANAM_API_KEY'],
  ['mapbox', 'NOT_CONFIGURED', 'MTI6_MAPBOX_PUBLIC_TOKEN'],
  ['assemblyai', 'NOT_CONNECTED', 'MTI6_ASSEMBLYAI_API_KEY'],
  ['tomtom', 'NOT_CONFIGURED', 'MTI6_TOMTOM_API_KEY'],
  ['relay', 'BLOCKED_HUMAN_CHECKBOX', 'MTI6_RELAY_API_KEY'],
  ['nvidia', 'BLOCKED_PHONE', 'MTI6_NVIDIA_API_KEY'],
  ['serpapi', 'BLOCKED_PHONE', 'MTI6_SERPAPI_API_KEY'],
  ['ridb', 'BLOCKED_PHONE', 'MTI6_RIDB_API_KEY'],
  ['nyt', 'CLOSED_DO_NOT_RETRY', 'MTI6_NYT_API_KEY'],
];
check('queue exact: 9 entries in order with states and env names',
  q.length === 9 && expect.every(([id, state, env], i) =>
    q[i].id === id && q[i].state === state && q[i].envName === env
    && q[i].order === i + 1),
  JSON.stringify(q.map((e) => [e.id, e.state, e.envName])));
check('one card at a time: 8 cards, NYT never shows a card',
  k.keysQueueCounts().cardsToShow === 8
  && q[8].showCard === false && q[8].gate === 'DO_NOT_RETRY'
  && q.slice(0, 8).every((e) => e.showCard === true));
check('email-only-or-skip + stop conditions on every card entry',
  q.slice(0, 8).every((e) => e.stopConditions.length >= 4
    && e.stopConditions.some((s) => /card or payment/.test(s))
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
check('seed 763 + 24 = 794, shortfall 1306, sums to 2100',
  c.seedUnique === 794 && c.shortfall === 1306
  && c.seedUnique + c.shortfall === c.target && c.target === 2100,
  JSON.stringify({ seed: c.seedUnique, shortfall: c.shortfall }));
check('breakdowns sum: relations 202+592, free classes, UNKNOWN 202 kept',
  c.byRelation.FALLBACK === 202 && c.byRelation.COMPLEMENT === 592
  && Object.values(c.byFree).reduce((a, b) => a + b, 0) === 794
  && c.byFree.KEYLESS_VERIFIED === 48
  && c.byFree.UNKNOWN_TRIAGE === 202);
check('additions deduped in seed with evidence source, validator clean',
  adds.every((a) => m.PROVIDER_REGISTRY_SEED.some((p) =>
    p.name === a[0] && p.source.includes('next-d-verified-2026-12-27')
    && p.execution === 'DISABLED'))
  && m.providerRegistryProblems().length === 0
  && m.providerRegistryCanExecute() === false);

console.log(`keys-queue-next-d: ${pass} pass, ${fail} fail; queue=9 cards=8 seed=794 shortfall=1306 additions=24`);
process.exit(fail ? 1 : 0);
