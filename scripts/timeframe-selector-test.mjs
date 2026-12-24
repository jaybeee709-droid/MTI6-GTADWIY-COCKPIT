// Timeframe selector registry test — lane A.
// Run: node scripts/timeframe-selector-test.mjs
// Verifies: the exhaustive 1s..max ladder, honest NOT_CONNECTED
// sub-minute state (no tick feed exists), gateway-legal CoinGecko
// days {1,7,30,90,365}, valid Coinbase granularities, the preserved
// '7d' default and existing fetchHistory mappings, observe-only /
// execution DISABLED / no guaranteed profit on every entry + plan.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

const t = await loadBundled('src/timeframe-selector.ts', 'timeframe-selector-lane-a');
const { check, report } = makeChecks('Timeframe selector');

const all = t.TIMEFRAMES;
const ids = all.map((e) => e.id);

/* Ladder shape + counts */
check('count: 36 timeframes', all.length === 36, String(all.length));
const groupCounts = Object.fromEntries(
  t.TIMEFRAME_GROUP_ORDER.map((g) => [g, t.timeframesByGroup(g).length]),
);
check(
  'groups: SECONDS7 MINUTES8 HOURS7 DAYS4 WEEKS2 MONTHS3 YEARS5',
  JSON.stringify(groupCounts) ===
    JSON.stringify({ SECONDS: 7, MINUTES: 8, HOURS: 7, DAYS: 4, WEEKS: 2, MONTHS: 3, YEARS: 5 }),
  JSON.stringify(groupCounts),
);
check(
  'ladder: starts 1s,2s,3s,5s and ends 10y,max',
  ids.slice(0, 4).join(',') === '1s,2s,3s,5s' && ids.slice(-2).join(',') === '10y,max',
  ids.join(','),
);
check(
  'ladder: every required id present',
  ['1s','2s','3s','5s','10s','15s','30s','1m','2m','3m','5m','10m','15m','30m','45m',
   '1h','2h','3h','4h','6h','8h','12h','1d','2d','3d','5d','1w','2w','1mo','3mo','6mo',
   '1y','2y','5y','10y','max'].every((id) => ids.includes(id)),
);
check('ids+aliases unique', new Set([...ids, ...all.flatMap((e) => e.aliases)]).size ===
  ids.length + all.reduce((n, e) => n + e.aliases.length, 0));
check(
  'order: seconds strictly increase, max last with null',
  all.slice(0, -1).every((e, i) => e.seconds > 0 && (i === 0 || e.seconds > all[i - 1].seconds)) &&
    all[all.length - 1].seconds === null,
);
check('windowSeconds mirrors seconds', all.every((e) => e.windowSeconds === e.seconds));

/* Roles by group */
check(
  'roles: SECONDS SCAN, MINUTES CONFIRM, HOURS TREND, rest CONTEXT',
  all.every((e) => e.role === {
    SECONDS: 'SCAN', MINUTES: 'CONFIRM', HOURS: 'TREND',
    DAYS: 'CONTEXT', WEEKS: 'CONTEXT', MONTHS: 'CONTEXT', YEARS: 'CONTEXT',
  }[e.group]),
);

/* Honest availability */
const subMinute = t.timeframesByGroup('SECONDS');
check(
  'sub-minute: all NOT_CONNECTED_TICK_FEED, no granularity, no CoinGecko days',
  subMinute.every((e) => e.dataAvailability === 'NOT_CONNECTED_TICK_FEED' &&
    e.coinbaseGranularity === null && e.coinGeckoDays === null),
);
check('truth: subMinuteFeedConnected false', t.TIMEFRAME_SELECTOR_TRUTH.subMinuteFeedConnected === false);
const derived = all.filter((e) => e.dataAvailability === 'DERIVED_AGGREGATION').map((e) => e.id);
check('derived: exactly 2y,5y,10y,max', derived.join(',') === '2y,5y,10y,max', derived.join(','));
const live = all.filter((e) => e.dataAvailability === 'LIVE_CAPABLE');
check('live-capable: 25 entries (1m..1y)', live.length === 25, String(live.length));
check(
  'granularity: always a valid Coinbase value or null, non-decreasing up the ladder',
  all.every((e) => e.coinbaseGranularity === null ||
    t.COINBASE_GRANULARITIES.includes(e.coinbaseGranularity)) &&
    all.filter((e) => e.coinbaseGranularity !== null)
      .every((e, i, arr) => i === 0 || e.coinbaseGranularity >= arr[i - 1].coinbaseGranularity),
);
check(
  'coinGeckoDays: always gateway-legal {1,7,30,90,365} or null',
  all.every((e) => e.coinGeckoDays === null || t.COINGECKO_GATEWAY_DAYS.includes(e.coinGeckoDays)),
);

/* Preserved default + existing fetchHistory contract */
check("default: '7d' preserved", t.DEFAULT_TIMEFRAME_ID === '7d');
check("default: resolves to 1w entry", t.DEFAULT_TIMEFRAME.id === '1w' &&
  t.DEFAULT_TIMEFRAME.seconds === 7 * 86400);
check(
  'existing mappings exact: 1d/3600/1, 7d/21600/7, 30d/86400/30, all wired',
  [['1d', 3600, 1], ['7d', 21600, 7], ['30d', 86400, 30]].every(([id, g, d]) => {
    const e = t.getTimeframe(id);
    return e.coinbaseGranularity === g && e.coinGeckoDays === d && e.wiredInFetchHistory === true;
  }),
);
check(
  'wired: fetchHistory accepts every id (sub-minute = honest NO_DATA)',
  all.every((e) => e.wiredInFetchHistory),
);

/* Aliases + lookup honesty */
check("aliases: 7d->1w, 30d->1mo, all->max",
  t.resolveTimeframeId('7d') === '1w' && t.resolveTimeframeId('30d') === '1mo' &&
  t.resolveTimeframeId('all') === 'max');
check('isTimeframeId: ids+aliases true, junk false',
  t.isTimeframeId('1s') && t.isTimeframeId('7d') && t.isTimeframeId('max') &&
  !t.isTimeframeId('4s') && !t.isTimeframeId('') && !t.isTimeframeId(null) && !t.isTimeframeId(60));
check('unknown: getTimeframe/resolve/fetchPlan/nearest all null, never a fake default',
  t.getTimeframe('4s') === null && t.resolveTimeframeId('nope') === null &&
  t.fetchPlanFor('nope') === null && t.nearestSupported('nope') === null &&
  t.nearestSupported(0) === null && t.nearestSupported(Number.NaN) === null);

/* Fetch plans */
const plan1s = t.fetchPlanFor('1s');
check('plan 1s: NOT_CONNECTED, no source, no granularity',
  plan1s.state === 'NOT_CONNECTED' && plan1s.source === 'NONE_NOT_CONNECTED' &&
  plan1s.granularity === null && plan1s.windowSeconds === 1);
const plan7d = t.fetchPlanFor('7d');
check('plan 7d: LIVE_CAPABLE Coinbase 21600, canonical 1w, wired',
  plan7d.state === 'LIVE_CAPABLE' && plan7d.source === 'COINBASE_CANDLES' &&
  plan7d.granularity === 21600 && plan7d.timeframeId === '1w' &&
  plan7d.requestedId === '7d' && plan7d.wiredInFetchHistory === true);
const planMax = t.fetchPlanFor('all');
check('plan max: DERIVED daily aggregation, window null, no CoinGecko days',
  planMax.state === 'DERIVED' && planMax.source === 'COINBASE_DAILY_AGGREGATED' &&
  planMax.granularity === 86400 && planMax.windowSeconds === null &&
  planMax.coinGeckoDays === null);
check(
  'plans: every entry yields a plan matching its availability',
  all.every((e) => {
    const p = t.fetchPlanFor(e.id);
    return p && p.timeframeId === e.id &&
      p.state === { NOT_CONNECTED_TICK_FEED: 'NOT_CONNECTED', LIVE_CAPABLE: 'LIVE_CAPABLE', DERIVED_AGGREGATION: 'DERIVED' }[e.dataAvailability];
  }),
);

/* nearestSupported */
check('nearest: sub-minute ids resolve up to 1m',
  t.nearestSupported('1s').id === '1m' && t.nearestSupported('30s').id === '1m');
check('nearest: supported id returns itself (alias canonicalised)',
  t.nearestSupported('7d').id === '1w' && t.nearestSupported('max').id === 'max');
check('nearest: numeric windows use ratio-nearest supported',
  t.nearestSupported(30).id === '1m' && t.nearestSupported(90).id === '2m' &&
  t.nearestSupported(86400).id === '1d');

/* Selector options cover everything, labelled */
const options = t.timeframeSelectorOptions();
check('options: 7 groups, 36 options, sub-minute labelled NOT_CONNECTED',
  options.length === 7 &&
  options.reduce((n, g) => n + g.options.length, 0) === 36 &&
  options[0].group === 'SECONDS' &&
  options[0].options.every((o) => o.dataAvailability === 'NOT_CONNECTED_TICK_FEED'));

/* Observe-only / execution gate / no profit promise, everywhere */
check(
  'gate: every entry observeOnly, execution DISABLED, guaranteedProfit false, frozen',
  all.every((e) => e.observeOnly === true && e.execution === 'DISABLED' &&
    e.guaranteedProfit === false && Object.isFrozen(e)),
);
check(
  'gate: every plan observeOnly, execution DISABLED, guaranteedProfit false',
  all.every((e) => {
    const p = t.fetchPlanFor(e.id);
    return p.observeOnly === true && p.execution === 'DISABLED' && p.guaranteedProfit === false;
  }),
);
check('gate: timeframeExecutionEnabled() false, truth canExecute false',
  t.timeframeExecutionEnabled() === false && t.TIMEFRAME_SELECTOR_TRUTH.canExecute === false &&
  t.TIMEFRAME_SELECTOR_TRUTH.execution === 'DISABLED' &&
  t.TIMEFRAME_SELECTOR_TRUTH.guaranteedProfit === false);

/* Source hygiene: no network, no secrets in the module itself */
const src = readFileSync(path.join(WORKTREE, 'src/timeframe-selector.ts'), 'utf8');
check('source: no fetch/network calls', !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src));
check('source: no secret shapes', !/api[_-]?key|seed phrase|private key|password/i.test(src));

report();
