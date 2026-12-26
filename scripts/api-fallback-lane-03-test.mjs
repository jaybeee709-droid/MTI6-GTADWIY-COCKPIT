/* API fallback lane 3 (Finnhub): shape, leg picking, honest labels.
 * Design record only — no fetch, no key, execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/api-fallback-lanes/lane-03-finnhub.ts'))}`);
const lane = m.API_FALLBACK_LANE;
const pick = m.pickNextLeg;

check('validator clean', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('lane 3 finnhub, primary RECORDED_LIVE dated, both gateway actions',
  lane.lane === 3 && lane.id === 'finnhub'
  && lane.primary.provider === 'Finnhub'
  && lane.primary.status === 'RECORDED_LIVE'
  && lane.primary.gatewayActions.join(',') === 'finnhub.quote,finnhub.wsSnapshot');
check('legs ordered Finnhub -> Alpha Vantage -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> ')
    === 'Finnhub -> Alpha Vantage -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> '));
check('leg kinds: runtime, existing-not-chained, NO_DATA; gateway actions named',
  lane.legs.map((l) => l.kind).join(',')
    === 'EXISTING_RUNTIME,EXISTING_LEG_NOT_CHAINED,NO_DATA'
  && lane.legs.map((l) => l.gatewayAction).join(',')
    === 'finnhub.quote,alphavantage.quote,');
check('no duplicate provider or gateway action; ends NO_DATA with null gateway action',
  new Set(lane.legs.map((l) => l.provider.toLowerCase())).size === lane.legs.length
  && new Set(lane.legs.map((l) => l.gatewayAction).filter(Boolean)).size === 2
  && lane.legs.at(-1).kind === 'NO_DATA'
  && lane.legs.at(-1).gatewayAction === null);
check('wsSnapshot NOT_CONNECTED, named on primary only, never a leg to try',
  /finnhub\.wsSnapshot is NOT_CONNECTED/.test(lane.legs[0].honestState)
  && lane.legs.every((l) => l.gatewayAction !== 'finnhub.wsSnapshot'));
check('Alpha Vantage sparing: 25/day quota, DELAYED/EOD-leaning, never proves Finnhub key',
  /25\/day/.test(lane.legs[1].honestState)
  && /sparingly/.test(lane.legs[1].honestState)
  && /DELAYED/.test(lane.legs[1].honestState)
  && /never proves the Finnhub key/.test(lane.legs[1].honestState));
check('near-limit 80% switch-before-limit and 429 hard-stop rule present',
  lane.nearLimit.thresholdPct === 80
  && lane.nearLimit.action === 'switch to next leg before limit'
  && lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');
check('execution DISABLED, no live claim, NO_DATA never invents a price or zero',
  lane.execution === 'DISABLED' && lane.liveClaim === false
  && /never invent a price/.test(lane.legs.at(-1).honestState)
  && /never report zero/.test(lane.legs.at(-1).honestState));
check('module self-contained: no imports, no fetch',
  !/^\s*import\s/m.test(readFileSync(`${root}src/api-fallback-lanes/lane-03-finnhub.ts`, 'utf8'))
  && !/\bfetch\s*\(/.test(readFileSync(`${root}src/api-fallback-lanes/lane-03-finnhub.ts`, 'utf8')));

check('pick: fresh state picks primary leg 0',
  pick({ failedLegIndexes: [], usagePct: 10, rateLimited: false }) === 0);
check('pick: unknown usage (null) does not skip primary',
  pick({ failedLegIndexes: [], usagePct: null, rateLimited: false }) === 0);
check('pick: usage 79% still primary; 80% near-limit switches to Alpha Vantage leg 1',
  pick({ failedLegIndexes: [], usagePct: 79, rateLimited: false }) === 0
  && pick({ failedLegIndexes: [], usagePct: 80, rateLimited: false }) === 1);
check('pick: 429 hard-stops primary, switches to distinct provider leg 1',
  pick({ failedLegIndexes: [], usagePct: 10, rateLimited: true }) === 1);
check('pick: failed primary never retried, falls to Alpha Vantage leg 1',
  pick({ failedLegIndexes: [0], usagePct: null, rateLimited: false }) === 1);
check('pick: exhausted returns -1 NO_DATA, never the NO_DATA index',
  pick({ failedLegIndexes: [0, 1], usagePct: null, rateLimited: false }) === -1
  && pick({ failedLegIndexes: [0, 1, 2], usagePct: 100, rateLimited: true }) === -1);
check('pick: near-limit or 429 with Alpha already failed is NO_DATA, no return to primary',
  pick({ failedLegIndexes: [1], usagePct: 95, rateLimited: false }) === -1
  && pick({ failedLegIndexes: [1], usagePct: null, rateLimited: true }) === -1);

console.log(`\napi-fallback-lane-03: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
