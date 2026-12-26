/* API fallback lane 1 (CoinGecko): shape, leg picking, honest labels.
 * Design record only — no fetch, no key, execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/api-fallback-lanes/lane-01-coingecko.ts'))}`);
const lane = m.API_FALLBACK_LANE;
const pick = m.pickNextLeg;

check('validator clean', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('lane 1 coingecko, primary RECORDED_LIVE dated, both gateway actions',
  lane.lane === 1 && lane.id === 'coingecko'
  && lane.primary.provider === 'CoinGecko'
  && lane.primary.status === 'RECORDED_LIVE'
  && lane.primary.gatewayActions.join(',') === 'crypto.simplePrice,market.prices');
check('legs ordered CoinGecko -> CoinMarketCap -> DefiLlama -> CoinPaprika -> stale cache -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> ')
    === 'CoinGecko -> CoinMarketCap -> DefiLlama -> CoinPaprika -> labelled stale cache -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> '));
check('leg kinds: runtime, existing-not-chained x3, cache, NO_DATA',
  lane.legs.map((l) => l.kind).join(',')
    === 'EXISTING_RUNTIME,EXISTING_LEG_NOT_CHAINED,EXISTING_LEG_NOT_CHAINED,EXISTING_LEG_NOT_CHAINED,CACHE,NO_DATA');
check('no duplicate provider; ends NO_DATA with null gateway action',
  new Set(lane.legs.map((l) => l.provider.toLowerCase())).size === lane.legs.length
  && lane.legs.at(-1).kind === 'NO_DATA'
  && lane.legs.at(-1).gatewayAction === null);
check('near-limit 80% switch-before-limit and 429 hard-stop rule present',
  lane.nearLimit.thresholdPct === 80
  && lane.nearLimit.action === 'switch to next leg before limit'
  && lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');
check('execution DISABLED, no live claim',
  lane.execution === 'DISABLED' && lane.liveClaim === false);
check('honest labels: fallback never proves primary key; cache stale never live',
  lane.legs.slice(1, 4).every((l) => /never proves the CoinGecko key/.test(l.honestState))
  && /stale/.test(lane.legs[4].honestState)
  && /never labelled live/.test(lane.legs[4].honestState));
check('module self-contained: no imports',
  !/^\s*import\s/m.test(readFileSync(`${root}src/api-fallback-lanes/lane-01-coingecko.ts`, 'utf8')));

check('pick: fresh state picks primary leg 0',
  pick({ failedLegIndexes: [], usagePct: 10, rateLimited: false }) === 0);
check('pick: unknown usage (null) does not skip primary',
  pick({ failedLegIndexes: [], usagePct: null, rateLimited: false }) === 0);
check('pick: usage 79% still primary; 80% near-limit switches to CoinMarketCap leg 1',
  pick({ failedLegIndexes: [], usagePct: 79, rateLimited: false }) === 0
  && pick({ failedLegIndexes: [], usagePct: 80, rateLimited: false }) === 1);
check('pick: 429 hard-stops primary, switches to distinct provider leg 1',
  pick({ failedLegIndexes: [], usagePct: 10, rateLimited: true }) === 1);
check('pick: failed legs never retried, walks the chain in order',
  pick({ failedLegIndexes: [0], usagePct: null, rateLimited: false }) === 1
  && pick({ failedLegIndexes: [0, 1], usagePct: null, rateLimited: false }) === 2
  && pick({ failedLegIndexes: [0, 1, 2], usagePct: null, rateLimited: false }) === 3
  && pick({ failedLegIndexes: [0, 1, 2, 3], usagePct: null, rateLimited: false }) === 4);
check('pick: exhausted (incl. cache) returns -1 NO_DATA, never the NO_DATA index',
  pick({ failedLegIndexes: [0, 1, 2, 3, 4], usagePct: null, rateLimited: false }) === -1
  && pick({ failedLegIndexes: [0, 1, 2, 3, 4, 5], usagePct: 100, rateLimited: true }) === -1);
check('pick: near-limit + fallback failures still lands on stale cache, then NO_DATA',
  pick({ failedLegIndexes: [1, 2, 3], usagePct: 95, rateLimited: false }) === 4
  && pick({ failedLegIndexes: [1, 2, 3, 4], usagePct: 95, rateLimited: false }) === -1);

console.log(`\napi-fallback-lane-01: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
