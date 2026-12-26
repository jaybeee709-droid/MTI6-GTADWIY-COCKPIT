/* API fallback lane 2 (CoinMarketCap) declaration test.
 * Honest states only: RECORDED_LIVE is dated, not a live claim;
 * a fallback answering never proves the primary key; stale is
 * labelled stale; NO_DATA is terminal and is not zero;
 * execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const src = readFileSync(
  `${root}src/api-fallback-lanes/lane-02-coinmarketcap.ts`, 'utf8');
const m = await import(`data:text/javascript,${encodeURIComponent(
  bundle('src/api-fallback-lanes/lane-02-coinmarketcap.ts'))}`);
const lane = m.API_FALLBACK_LANE;
const legs = lane.legs;

check('self-contained: no imports in module', !/^\s*import\s/m.test(src));
check('validator clean', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('lane 2 / id coinmarketcap', lane.lane === 2 && lane.id === 'coinmarketcap');
check('primary CoinMarketCap, cmc.keyInfo + price actions, RECORDED_LIVE',
  lane.primary.provider === 'CoinMarketCap'
  && lane.primary.gatewayActions.includes('cmc.keyInfo')
  && lane.primary.gatewayActions.includes('cmc.quotesLatest')
  && lane.primary.status === 'RECORDED_LIVE');
check('chain order: CMC -> CoinGecko -> sovereign -> stale cache -> NO_DATA',
  legs.map((l) => l.provider).join('|') ===
  'CoinMarketCap|CoinGecko|Sovereign Data Federation|Labelled stale cache|NO_DATA',
  legs.map((l) => l.provider).join('|'));
check('leg kinds honest (runtime / not-chained / not-chained / cache / no-data)',
  legs.map((l) => l.kind).join('|') ===
  'EXISTING_RUNTIME|EXISTING_LEG_NOT_CHAINED|EXISTING_LEG_NOT_CHAINED|CACHE|NO_DATA');
check('gateway actions named or null (cache/NO_DATA null)',
  legs[0].gatewayAction === 'cmc.quotesLatest'
  && legs[1].gatewayAction === 'crypto.simplePrice'
  && legs[2].gatewayAction === 'sovereign.prices'
  && legs[3].gatewayAction === null && legs[4].gatewayAction === null);
check('no duplicate provider in chain',
  new Set(legs.map((l) => l.provider.toLowerCase())).size === legs.length);
check('fallback answer never proves primary key (stated)',
  /proves nothing about/.test(legs[1].honestState)
  && /NEVER proves the primary key/.test(src));
check('sovereign leg skips already-failed CMC/CoinGecko steps (stated)',
  /must be skipped/.test(legs[2].honestState));
check('stale cache labelled STALE, never fresh',
  /STALE/.test(legs[3].honestState) && /never presented as fresh/.test(legs[3].honestState));
check('NO_DATA terminal, not zero',
  legs[4].kind === 'NO_DATA' && /not zero/.test(legs[4].honestState));
check('near-limit 80% with switch action; unknown usage is not zero',
  lane.nearLimit.thresholdPct === 80
  && /CoinGecko/.test(lane.nearLimit.action)
  && /unknown is not/.test(lane.nearLimit.action));
check('on429 hard-stop rule exact',
  lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');
check('execution DISABLED, no live claim, no revoked provider',
  lane.execution === 'DISABLED' && lane.liveClaim === false
  && !new RegExp('deep'+'seek','i').test(src));

// pickNextLeg behaviour
check('pick: fresh state -> primary (0)', m.pickNextLeg({}) === 0);
check('pick: primary failed -> CoinGecko (1)',
  m.pickNextLeg({ failedLegIndexes: [0] }) === 1);
check('pick: CMC+CoinGecko failed -> sovereign (2)',
  m.pickNextLeg({ failedLegIndexes: [0, 1] }) === 2);
check('pick: all live legs failed -> stale cache (3)',
  m.pickNextLeg({ failedLegIndexes: [0, 1, 2] }) === 3);
check('pick: cache empty too -> NO_DATA (4)',
  m.pickNextLeg({ failedLegIndexes: [0, 1, 2, 3] }) === 4);
check('pick: even NO_DATA failed -> -1',
  m.pickNextLeg({ failedLegIndexes: [0, 1, 2, 3, 4] }) === -1);
check('pick: usage 79% stays on primary; 80% switches to CoinGecko',
  m.pickNextLeg({ usagePct: 79 }) === 0
  && m.pickNextLeg({ usagePct: 80 }) === 1
  && m.pickNextLeg({ usagePct: 100 }) === 1);
check('pick: unknown usage (null) does not trigger switch',
  m.pickNextLeg({ usagePct: null }) === 0);
check('pick: 429 hard-stops primary even if not marked failed',
  m.pickNextLeg({ rateLimited: true }) === 1
  && m.pickNextLeg({ rateLimited: true, failedLegIndexes: [1] }) === 2);
check('pick: out-of-order failed indexes still walk in order',
  m.pickNextLeg({ failedLegIndexes: [2, 0] }) === 1);

// validator catches dishonest mutations
const clone = () => JSON.parse(JSON.stringify(lane));
const dup = clone(); dup.legs[1].provider = 'CoinMarketCap';
check('validator catches duplicate provider',
  m.laneProblems(dup).some((p) => /duplicate/.test(p)));
const noEnd = clone(); noEnd.legs.pop();
check('validator catches missing NO_DATA end',
  m.laneProblems(noEnd).some((p) => /NO_DATA/.test(p)));
const live = clone(); live.liveClaim = true; live.execution = 'ENABLED';
check('validator catches live claim + execution flip',
  m.laneProblems(live).length >= 2);

console.log(`\napi-fallback-lane-02: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
