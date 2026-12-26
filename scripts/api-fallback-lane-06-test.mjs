/* API fallback lane 6 (Guardian): shape, leg picking, honest labels.
 * Guardian guardian.search KEY_STORED (not connected) -> GNews
 * NOT_CONNECTED (no key) -> NYT NOT_CONNECTED -> NO_DATA headlines.
 * Design record only — no fetch, no key, execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/api-fallback-lanes/lane-06-guardian.ts'))}`);
const lane = m.API_FALLBACK_LANE;
const pick = m.pickNextLeg;

check('validator clean', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('lane 6 guardian, primary KEY_STORED not connected, guardian.search action',
  lane.lane === 6 && lane.id === 'guardian'
  && lane.primary.provider === 'Guardian'
  && lane.primary.status === 'KEY_STORED'
  && lane.primary.connected === false
  && lane.primary.gatewayActions.join(',') === 'guardian.search');
check('legs ordered Guardian -> GNews -> NYT -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> ')
    === 'Guardian -> GNews -> NYT -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> '));
check('leg kinds/statuses/actions exact',
  lane.legs.map((l) => `${l.kind}/${l.status}/${l.gatewayAction}`).join(',')
    === 'EXISTING_LEG_NOT_CHAINED/KEY_STORED/guardian.search,'
    + 'CANDIDATE_NOT_CONNECTED/NOT_CONNECTED/gnews.topHeadlines,'
    + 'EXISTING_LEG_NOT_CHAINED/NOT_CONNECTED/nyt.topStories,'
    + 'NO_DATA/NO_DATA/null');
check('GNews and NYT record no key; no leg connected/callable/live',
  lane.legs[1].keyState === 'NO_KEY' && lane.legs[2].keyState === 'NO_KEY'
  && lane.connected === false && lane.liveClaim === false
  && lane.legs.every((l) => l.connected === false && l.callable === false && l.liveClaim === false));
check('no duplicate provider; ends NO_DATA with null gateway action',
  new Set(lane.legs.map((l) => l.provider.toLowerCase())).size === lane.legs.length
  && lane.legs.at(-1).kind === 'NO_DATA'
  && lane.legs.at(-1).gatewayAction === null);
check('near-limit 80 switch-before-limit and 429 hard-stop rule present',
  lane.nearLimit80 === 80
  && lane.nearLimit.thresholdPct === 80
  && lane.nearLimit.thresholdRatio === 0.8
  && lane.nearLimit.action === 'switch to next leg before limit'
  && lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');
check('execution DISABLED, no live claim',
  lane.execution === 'DISABLED' && lane.liveClaim === false);
check('honest labels: KEY_STORED not connected; fallback never proves Guardian key',
  /KEY_STORED is not connected/.test(lane.legs[0].honestState)
  && lane.legs.slice(1, 3).every((l) => /never proves the Guardian key/.test(l.honestState))
  && /never invent a headline/.test(lane.legs[3].honestState));
check('module self-contained: no imports, no fetch, no key value',
  !/^\s*import\s/m.test(readFileSync(`${root}src/api-fallback-lanes/lane-06-guardian.ts`, 'utf8'))
  && !/\bfetch\s*\(/.test(readFileSync(`${root}src/api-fallback-lanes/lane-06-guardian.ts`, 'utf8')));

check('pick: no measured legs -> -1 NO_DATA (KEY_STORED/NOT_CONNECTED never pickable)',
  pick() === -1
  && pick({ failedLegIndexes: [], usagePct: 10, rateLimited: false }) === -1);
check('pick: measured Guardian leg 0 picked below near-limit; unknown usage does not skip',
  pick({ availableLegIndexes: [0, 1, 2], usagePct: 79, rateLimited: false }) === 0
  && pick({ availableLegIndexes: [0, 1, 2], usagePct: null, rateLimited: false }) === 0);
check('pick: usage 80% near-limit switches to GNews leg 1',
  pick({ availableLegIndexes: [0, 1, 2], usagePct: 80, rateLimited: false }) === 1);
check('pick: 429 hard-stops primary, switches to distinct provider leg 1',
  pick({ availableLegIndexes: [0, 1, 2], usagePct: 10, rateLimited: true }) === 1);
check('pick: failed/hard-stopped legs never retried, walks GNews -> NYT',
  pick({ availableLegIndexes: [0, 1, 2], failedLegIndexes: [0] }) === 1
  && pick({ availableLegIndexes: [0, 1, 2], failedLegIndexes: [0, 1] }) === 2
  && pick({ availableLegIndexes: [0, 1, 2], rateLimitedLegIndexes: [0, 1] }) === 2);
check('pick: exhausted returns -1 NO_DATA, never the NO_DATA index',
  pick({ availableLegIndexes: [0, 1, 2], failedLegIndexes: [0, 1, 2] }) === -1
  && pick({ availableLegIndexes: [3] }) === -1);

console.log(`\napi-fallback-lane-06: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
