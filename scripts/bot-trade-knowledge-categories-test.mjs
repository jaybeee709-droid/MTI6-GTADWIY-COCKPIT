// Bot trade-knowledge categories. Pins: 13 categories x 5 timeframes,
// per-timeframe importance (latency critical for scalp, low long-term;
// tax the reverse), honest NOT_CONNECTED/UNMEASURED data states,
// prepare-only PREPARED output, canExecute/guaranteedProfit hard false,
// unknown input -> UNKNOWN_* with empty checklist, never guessed.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('bot-trade-knowledge-categories');
const m = await loadBundled('src/bot-trade-knowledge-categories.ts', 'bot-trade-knowledge-categories');

const EXPECTED = [
  'MARKET_DATA_TICKS', 'ORDER_BOOK_DEPTH', 'INDICATORS', 'FEES_SPREAD_SLIPPAGE',
  'LIQUIDITY', 'RISK_SIZING', 'NEWS_EVENTS', 'ON_CHAIN', 'SENTIMENT',
  'BACKTEST_PAPER', 'LATENCY_INFRA', 'TAX_RECORDS', 'SECURITY_KEYS',
];
const TFS = ['SCALP', 'INTRADAY', 'SWING', 'POSITION', 'LONG_TERM'];

check('exactly the 13 required categories, in order, unique',
  JSON.stringify(m.TRADE_KNOWLEDGE_CATEGORIES.map((c) => c.id)) === JSON.stringify(EXPECTED));
check('5 timeframes SCALP..LONG_TERM',
  JSON.stringify(m.TRADE_TIMEFRAMES.map((t) => t.id)) === JSON.stringify(TFS));
check('every category: mustKnow>=3, importance for all 5 timeframes, honest dataState, PREPARED output',
  m.TRADE_KNOWLEDGE_CATEGORIES.every((c) =>
    c.mustKnow.length >= 3
    && TFS.every((tf) => ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(c.importance[tf]))
    && ['NOT_CONNECTED', 'UNMEASURED'].includes(c.dataState)
    && c.dataStateNote.length > 20
    && c.prepareOnlyOutput.startsWith('PREPARED')));
check('indicators cover trend/momentum/volatility/volume families',
  (() => { const t = m.TRADE_KNOWLEDGE_CATEGORIES.find((c) => c.id === 'INDICATORS').mustKnow.join(' ').toLowerCase();
    return ['trend', 'momentum', 'volatility', 'volume'].every((w) => t.includes(w)); })());
check('risk sizing covers stop + max loss; fees cover spread + slippage; security forbids seed/private keys',
  (() => { const by = (id) => m.TRADE_KNOWLEDGE_CATEGORIES.find((c) => c.id === id).mustKnow.join(' ').toLowerCase();
    return by('RISK_SIZING').includes('max loss') && by('RISK_SIZING').includes('stop')
      && by('FEES_SPREAD_SLIPPAGE').includes('spread') && by('FEES_SPREAD_SLIPPAGE').includes('slippage')
      && by('SECURITY_KEYS').includes('seed') && by('SECURITY_KEYS').includes('never'); })());

// Classifier: happy path, every cell of the 13x5 grid
let gridOk = true;
for (const id of EXPECTED) for (const tf of TFS) {
  const r = m.requiredKnowledge(id, tf);
  const cat = m.TRADE_KNOWLEDGE_CATEGORIES.find((c) => c.id === id);
  if (!(r.state === 'PREPARED_CHECKLIST' && r.category === id && r.timeframe === tf
    && r.importance === cat.importance[tf]
    && r.checklist.length === cat.mustKnow.length + (cat.timeframeExtras[tf]?.length ?? 0) + 2
    && r.checklist.every((i) => i.required === true && i.item.length > 10)
    && r.dataState === cat.dataState
    && r.prepareOnlyOutput.startsWith('PREPARED')
    && r.canExecute === false && r.guaranteedProfit === false && r.execution === 'DISABLED'
    && /prepare-only/.test(r.label))) gridOk = false;
}
check('all 65 category x timeframe cells -> PREPARED_CHECKLIST, hard-false flags', gridOk);

check('latency CRITICAL for SCALP, LOW for LONG_TERM; tax records the reverse',
  m.requiredKnowledge('LATENCY_INFRA', 'SCALP').importance === 'CRITICAL'
  && m.requiredKnowledge('LATENCY_INFRA', 'LONG_TERM').importance === 'LOW'
  && m.requiredKnowledge('TAX_RECORDS', 'LONG_TERM').importance === 'CRITICAL'
  && m.requiredKnowledge('TAX_RECORDS', 'SWING').importance === 'MEDIUM');
check('risk sizing CRITICAL at every trading timeframe, HIGH long-term',
  ['SCALP', 'INTRADAY', 'SWING', 'POSITION'].every((tf) => m.requiredKnowledge('RISK_SIZING', tf).importance === 'CRITICAL')
  && m.requiredKnowledge('RISK_SIZING', 'LONG_TERM').importance === 'HIGH');
check('timeframe extras actually differ: scalp ticks vs long-term tax lots',
  (() => { const scalp = m.requiredKnowledge('MARKET_DATA_TICKS', 'SCALP').checklist.filter((i) => i.scope === 'TIMEFRAME');
    const lt = m.requiredKnowledge('TAX_RECORDS', 'LONG_TERM').checklist.filter((i) => i.scope === 'TIMEFRAME');
    return scalp.length >= 1 && /tick/i.test(scalp.map((i) => i.item).join(' '))
      && lt.length >= 1 && /basis|export/i.test(lt.map((i) => i.item).join(' ')); })());
check('guard items on every checklist name DISABLED + no guaranteed profit',
  TFS.every((tf) => m.requiredKnowledge('SENTIMENT', tf).checklist
    .filter((i) => i.scope === 'GUARD').length === 2));
check('mattersMost derives from CRITICAL timeframes',
  JSON.stringify(m.requiredKnowledge('ORDER_BOOK_DEPTH', 'SWING').mattersMost) === JSON.stringify(['SCALP'])
  && m.requiredKnowledge('SECURITY_KEYS', 'SWING').mattersMost.includes('LONG_TERM'));
check('input normalisation: lowercase/hyphen/space forms resolve, ids stay canonical',
  m.requiredKnowledge('order-book depth', 'intraday').category === 'ORDER_BOOK_DEPTH'
  && m.requiredKnowledge(' risk_sizing ', 'swing').timeframe === 'SWING');

// Unknown input: named, empty, never guessed
check('unknown category -> UNKNOWN_CATEGORY, empty checklist, flags still hard-false',
  (() => { const r = m.requiredKnowledge('ASTROLOGY', 'SCALP');
    return r.state === 'UNKNOWN_CATEGORY' && r.checklist.length === 0 && r.category === null
      && r.canExecute === false && r.guaranteedProfit === false; })());
check('unknown timeframe -> UNKNOWN_TIMEFRAME, empty checklist, category data state still honest',
  (() => { const r = m.requiredKnowledge('LIQUIDITY', 'HOURLYISH');
    return r.state === 'UNKNOWN_TIMEFRAME' && r.checklist.length === 0 && r.dataState === 'NOT_CONNECTED'; })());
check('null/number/empty input -> UNKNOWN_*, no throw',
  m.requiredKnowledge(null, null).state === 'UNKNOWN_CATEGORY'
  && m.requiredKnowledge(42, 'SCALP').state === 'UNKNOWN_CATEGORY'
  && m.requiredKnowledge('ON_CHAIN', '').state === 'UNKNOWN_TIMEFRAME'
  && m.isTradeKnowledgeCategoryId('on-chain') === true && m.isTradeTimeframe('weekly') === false);

// Ranking + census + gate
const scalpRank = m.categoriesForTimeframe('SCALP');
check('scalp ranking: 13 ranked, CRITICAL first (latency/fees/risk), sentiment last-ish LOW',
  scalpRank.state === 'PREPARED_RANKING' && scalpRank.ranked.length === 13
  && scalpRank.ranked[0].importance === 'CRITICAL'
  && scalpRank.ranked.find((r) => r.category === 'LATENCY_INFRA').importance === 'CRITICAL'
  && scalpRank.ranked[scalpRank.ranked.length - 1].importance === 'LOW'
  && scalpRank.canExecute === false && scalpRank.guaranteedProfit === false);
check('long-term ranking: tax + security CRITICAL, latency LOW',
  (() => { const r = m.categoriesForTimeframe('LONG_TERM').ranked;
    const imp = (id) => r.find((x) => x.category === id).importance;
    return imp('TAX_RECORDS') === 'CRITICAL' && imp('SECURITY_KEYS') === 'CRITICAL' && imp('LATENCY_INFRA') === 'LOW'; })());
check('unknown timeframe ranking -> UNKNOWN_TIMEFRAME, empty',
  m.categoriesForTimeframe('DAILY').state === 'UNKNOWN_TIMEFRAME'
  && m.categoriesForTimeframe('DAILY').ranked.length === 0);
const census = m.tradeKnowledgeCensus();
check('census counts the map only: 13 categories, 5 timeframes, data states sum to 13',
  census.categories === 13 && census.timeframes === 5
  && census.byDataState.NOT_CONNECTED + census.byDataState.UNMEASURED === 13
  && census.criticalByTimeframe.SCALP.includes('LATENCY_INFRA')
  && !census.criticalByTimeframe.LONG_TERM.includes('LATENCY_INFRA')
  && /no market measured/.test(census.label));
const gate = m.tradeKnowledgeGate();
check('gate: DISABLED, PREPARED ceiling, no live data, no keys held',
  gate.execution === 'DISABLED' && gate.canExecute === false && gate.guaranteedProfit === false
  && gate.outputCeiling === 'PREPARED' && gate.liveDataClaimed === false && gate.keysHeld === false);
check('honesty self-check clean', m.tradeKnowledgeHonestyViolations().length === 0,
  m.tradeKnowledgeHonestyViolations().join('; '));

const src = readFileSync(path.join(WORKTREE, 'src/bot-trade-knowledge-categories.ts'), 'utf8');
check('source is pure: no fetch/fs/storage/key material, no imports at all',
  !/^import /m.test(src) && !/fetch\(|node:fs|localStorage|sessionStorage|child_process/.test(src));
check('no APY / guaranteed-return language in category data; no order-placement API in source',
  !/\bAPY\b|guaranteed (profit|return)/i.test(JSON.stringify(m.TRADE_KNOWLEDGE_CATEGORIES))
  && !/placeOrder|submitOrder|signTransaction/.test(src));
check('no fetch calls made', fetchCalls === 0);

finish(report());
