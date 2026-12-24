// Bot category x timeframe professional matrix test — lane D.
// Run: node scripts/bot-category-timeframe-matrix-test.mjs
// Verifies: full 13 categories x 36 timeframes = 468 cells, no
// dupes/gaps, importance floors (risk CRITICAL everywhere, latency/
// data/fees CRITICAL at seconds+minutes, tax CRITICAL long),
// group-tailored mustKnow (not identical boilerplate), sub-minute
// NOT_CONNECTED honesty (no tick feed), no LIVE_CAPABLE overclaim,
// latency budget required-not-measured, min-edge REJECT_UNMEASURED,
// and observe-only / execution DISABLED / canExecute false /
// guaranteedProfit false gates on every cell.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

const m = await loadBundled(
  'src/bot-category-timeframe-matrix.ts',
  'bot-category-timeframe-matrix-lane-d',
);
const cats = await loadBundled(
  'src/bot-trade-knowledge-categories.ts',
  'bot-trade-knowledge-categories-lane-d',
);
const tfs = await loadBundled('src/timeframe-selector.ts', 'timeframe-selector-lane-d');
const { check, report } = makeChecks('Bot category x timeframe matrix');

const cells = m.BOT_CATEGORY_TIMEFRAME_MATRIX;
const counts = m.matrixCounts();

/* Counts: 13 x 36 = 468, derived not hardcoded in the module */
check('sources: 13 categories', cats.TRADE_KNOWLEDGE_CATEGORIES.length === 13);
check('sources: 36 timeframes', tfs.TIMEFRAMES.length === 36);
check('counts: 13x36=468 cells', counts.categories === 13 && counts.timeframes === 36 &&
  counts.cells === 468 && counts.expectedCells === 468 && cells.length === 468,
  JSON.stringify(counts));
check('counts: byGroup sums to 468',
  Object.values(counts.byGroup).reduce((a, b) => a + b, 0) === 468);
check('counts: SECONDS 13x7=91, YEARS 13x5=65',
  counts.byGroup.SECONDS === 91 && counts.byGroup.YEARS === 65 &&
  counts.subMinuteCells === 91, JSON.stringify(counts.byGroup));
check('counts: byImportance + byDataState sum to 468',
  Object.values(counts.byImportance).reduce((a, b) => a + b, 0) === 468 &&
  Object.values(counts.byDataState).reduce((a, b) => a + b, 0) === 468);

/* Completeness: every pair exactly once */
const keys = cells.map((c) => `${c.categoryId}|${c.timeframeId}`);
check('complete: no duplicate cells', new Set(keys).size === 468);
check('complete: every category x timeframe pair present',
  cats.TRADE_KNOWLEDGE_CATEGORIES.every((cat) =>
    tfs.TIMEFRAMES.every((tf) => keys.includes(`${cat.id}|${tf.id}`))));
check('complete: each category has 36 cells, each timeframe 13',
  cats.TRADE_KNOWLEDGE_CATEGORIES.every((cat) => m.cellsForCategory(cat.id).length === 36) &&
  tfs.TIMEFRAMES.every((tf) => m.cellsForTimeframe(tf.id).length === 13));

/* Helpers */
const cell = m.matrixCell('LATENCY_INFRA', '1s');
check('matrixCell: LATENCY_INFRA@1s found, SECONDS/SCALP',
  cell !== null && cell.group === 'SECONDS' && cell.band === 'SCALP');
check('matrixCell: alias 7d resolves to 1w cell',
  m.matrixCell('RISK_SIZING', '7d')?.timeframeId === '1w');
check('matrixCell: category case/space normalised',
  m.matrixCell('risk sizing', '1d')?.categoryId === 'RISK_SIZING');
check('matrixCell: unknown category/timeframe is null, never guessed',
  m.matrixCell('NOPE', '1d') === null && m.matrixCell('RISK_SIZING', '7x') === null &&
  m.matrixCell('RISK_SIZING', null) === null);
check('cellsFor*: unknown input is empty',
  m.cellsForCategory('NOPE').length === 0 && m.cellsForTimeframe('7x').length === 0);
check('cellsForCategory: fastest to slowest (1s .. max)',
  m.cellsForCategory('INDICATORS')[0].timeframeId === '1s' &&
  m.cellsForCategory('INDICATORS').at(-1).timeframeId === 'max');

/* Gates on every cell */
check('gates: observeOnly true on all 468', cells.every((c) => c.observeOnly === true));
check('gates: execution DISABLED on all 468', cells.every((c) => c.execution === 'DISABLED'));
check('gates: canExecute false on all 468', cells.every((c) => c.canExecute === false));
check('gates: guaranteedProfit false on all 468',
  cells.every((c) => c.guaranteedProfit === false));
check('gates: matrixGate observe-only/prepared-only/no live claim',
  m.matrixGate().observeOnly === true && m.matrixGate().outputCeiling === 'PREPARED' &&
  m.matrixGate().liveDataClaimed === false && m.matrixGate().subMinuteFeedConnected === false &&
  m.matrixGate().cells === 468);

/* Importance floors */
check('importance: RISK_SIZING CRITICAL at every timeframe',
  m.cellsForCategory('RISK_SIZING').every((c) => c.importance === 'CRITICAL'));
check('importance: LATENCY/MARKET_DATA/FEES CRITICAL at seconds+minutes',
  ['LATENCY_INFRA', 'MARKET_DATA_TICKS', 'FEES_SPREAD_SLIPPAGE'].every((id) =>
    m.cellsForCategory(id)
      .filter((c) => c.group === 'SECONDS' || c.group === 'MINUTES')
      .every((c) => c.importance === 'CRITICAL')));
check('importance: TAX_RECORDS CRITICAL at months+years',
  m.cellsForCategory('TAX_RECORDS')
    .filter((c) => c.group === 'MONTHS' || c.group === 'YEARS')
    .every((c) => c.importance === 'CRITICAL'));
check('importance: SECURITY_KEYS never below HIGH, CRITICAL at seconds+years',
  m.cellsForCategory('SECURITY_KEYS').every((c) =>
    ['CRITICAL', 'HIGH'].includes(c.importance)) &&
  m.cellsForCategory('SECURITY_KEYS')
    .filter((c) => c.group === 'SECONDS' || c.group === 'YEARS')
    .every((c) => c.importance === 'CRITICAL'));
check('importance: latency fades long (YEARS not CRITICAL), sentiment low at seconds',
  m.matrixCell('LATENCY_INFRA', '5y').importance === 'LOW' &&
  m.matrixCell('SENTIMENT', '1s').importance === 'LOW');

/* Tailored mustKnow, not identical boilerplate */
check('mustKnow: every cell has >=4 items incl. category base',
  cells.every((c) => c.mustKnow.length >= 4));
check('mustKnow: differs across groups within every category',
  cats.TRADE_KNOWLEDGE_CATEGORIES.every((cat) => {
    const byGroup = new Map();
    for (const c of m.cellsForCategory(cat.id)) {
      if (!byGroup.has(c.group)) byGroup.set(c.group, c.mustKnow.join('\n'));
    }
    return new Set(byGroup.values()).size === byGroup.size && byGroup.size === 7;
  }));
check('mustKnow: seconds vs years tailoring is category-specific text',
  m.matrixCell('TAX_RECORDS', '1s').mustKnow.some((s) => s.includes('automated per-disposal export')) &&
  m.matrixCell('TAX_RECORDS', '10y').mustKnow.some((s) => s.includes('survive venue closure')) &&
  m.matrixCell('LATENCY_INFRA', '1s').mustKnow.some((s) => s.includes('clock-sync')));

/* Data honesty: sub-minute + no overclaim */
const subMinute = cells.filter((c) => c.group === 'SECONDS');
check('sub-minute: all 91 cells NOT_CONNECTED (no tick feed)',
  subMinute.length === 91 && subMinute.every((c) =>
    c.dataState === 'NOT_CONNECTED' &&
    c.timeframeDataAvailability === 'NOT_CONNECTED_TICK_FEED' &&
    c.dataStateNote.includes('no tick feed')));
check('honesty: no cell claims LIVE_CAPABLE or DERIVED data',
  cells.every((c) => c.dataState === 'NOT_CONNECTED' || c.dataState === 'UNMEASURED') &&
  counts.byDataState.LIVE_CAPABLE === 0 && counts.byDataState.DERIVED_AGGREGATION === 0);
check('honesty: LIVE_CAPABLE timeframe never upgrades NOT_CONNECTED category',
  m.matrixCell('ORDER_BOOK_DEPTH', '1d').timeframeDataAvailability === 'LIVE_CAPABLE' &&
  m.matrixCell('ORDER_BOOK_DEPTH', '1d').dataState === 'NOT_CONNECTED');
check('honesty: UNMEASURED category stays UNMEASURED even at derived years',
  m.matrixCell('INDICATORS', '5y').timeframeDataAvailability === 'DERIVED_AGGREGATION' &&
  m.matrixCell('INDICATORS', '5y').dataState === 'UNMEASURED');

/* Latency budget: required, never measured */
check('latency: measuredLatencyMs null (UNMEASURED) on all cells',
  cells.every((c) => c.measuredLatencyMs === null));
check('latency: budget = 10% of window where latency decides (1s->100ms, 1m->6000ms)',
  m.matrixCell('LATENCY_INFRA', '1s').latencyBudgetMs === 100 &&
  m.matrixCell('MARKET_DATA_TICKS', '1m').latencyBudgetMs === 6000 &&
  m.matrixCell('LATENCY_INFRA', '1s').latencyBudgetState === 'REQUIRED_NOT_MEASURED');
check('latency: null/NOT_APPLICABLE where latency does not decide',
  m.matrixCell('TAX_RECORDS', '1s').latencyBudgetMs === null &&
  m.matrixCell('LATENCY_INFRA', '1y').latencyBudgetMs === null &&
  m.matrixCell('LATENCY_INFRA', '1y').latencyBudgetState === 'NOT_APPLICABLE');

/* Min-edge + risk rules */
check('minEdge: edge must exceed fees+spread+slippage+buffer on all cells',
  cells.every((c) =>
    c.minEdgeRule.rule === 'EDGE_MUST_EXCEED_FEES_PLUS_SPREAD_PLUS_SLIPPAGE_PLUS_BUFFER'));
check('minEdge: unknown costs REJECT_UNMEASURED, no numeric edge invented',
  cells.every((c) => c.minEdgeRule.unknownCosts === 'REJECT_UNMEASURED' &&
    c.minEdgeRule.numericEdge === null && c.minEdgeRule.state === 'UNMEASURED'));
check('riskRule: present and group-tailored (seconds halt vs years total-loss)',
  cells.every((c) => c.riskRule.length > 40) &&
  m.matrixCell('RISK_SIZING', '1s').riskRule.includes('automatic halt') &&
  m.matrixCell('RISK_SIZING', '10y').riskRule.includes('survivable at zero'));
check('professionalStandard: names category/timeframe/importance, ends PREPARED',
  cells.every((c) => c.professionalStandard.includes(c.categoryLabel) &&
    c.professionalStandard.includes(c.timeframeId) &&
    c.professionalStandard.includes(c.importance) &&
    c.professionalStandard.includes('PREPARED')));
check('dataNeeded+refreshCadence: present on all cells, sub-minute names missing tick source',
  cells.every((c) => c.dataNeeded.length >= 3 && c.refreshCadence.length > 20) &&
  m.matrixCell('MARKET_DATA_TICKS', '5s').dataNeeded.some((s) => s.includes('NOT_CONNECTED')));

/* validateMatrix proof + source hygiene */
const v = m.validateMatrix();
check('validateMatrix: valid, zero violations', v.valid === true && v.violations.length === 0,
  v.violations.join('; '));
check('validateMatrix: counts agree with matrixCounts', v.counts.cells === 468);

const src = readFileSync(
  path.join(WORKTREE, 'src/bot-category-timeframe-matrix.ts'), 'utf8',
);
check('source: imports both registries, no fetch/fs/secrets',
  src.includes("from './bot-trade-knowledge-categories'") &&
  src.includes("from './timeframe-selector'") &&
  !/\bfetch\s*\(|from 'node:|process\.env|localStorage/.test(src));
check('source: no profit-promise / APY language',
  !/guaranteed (profit|return)|risk[- ]free|\bAPY\b/.test(
    cells.map((c) => [...c.mustKnow, c.riskRule, c.professionalStandard].join(' ')).join(' '),
  ));

report();
