import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('markets-unified');
const d = await loadBundled('src/markets-unified-data.ts', 'markets-unified-data');
const dv = await loadBundled('src/stock-derivatives-data.ts', 'stock-derivatives-data');
const pp = await loadBundled('src/profit-pipeline-data.ts', 'profit-pipeline-data');
const co = await loadBundled('src/cashout-center-data.ts', 'cashout-center-data');
const pv = await loadBundled('src/privacy-architecture-data.ts', 'privacy-architecture-data');
check('CAN_EXECUTE false everywhere', d.MARKETS_CAN_EXECUTE === false && pp.PIPELINE_CAN_EXECUTE === false);
check('data problems empty', d.marketsUnifiedProblems().length === 0);
check('derivatives problems empty', dv.stockDerivProblems().length === 0);
check('pipeline problems empty', pp.profitPipelineProblems().length === 0);
check('cashout problems empty + routes', co.cashoutProblems().length === 0 && co.CASHOUT_ROUTES.length === 6
  && co.PINNED_FINANCE_TABS.every((t) => t.status === 'NOT_CONNECTED'));
check('privacy problems empty + flows', pv.privacyProblems().length === 0 && pv.DATA_FLOWS.length === 10
  && pv.CASHOUT_PRIVACY_RANK[0].intermediaries === 2);
check('filter kinds', d.filterKinds('both').length === 2 && d.filterKinds('crypto')[0] === 'crypto' && d.filterKinds('stocks')[0] === 'stock');
const hits = d.unifiedSearch('BTC', [{ id: 'staking', title: 'Staking' }]);
check('one search crypto+stock+screen', hits.some((h) => h.symbol === 'BTC')
  && d.unifiedSearch('AAPL', []).some((h) => h.kind === 'stock')
  && d.unifiedSearch('staking', [{ id: 'staking', title: 'Staking' }]).some((h) => h.kind === 'screen'));
const trades = [
  { id: '1', bot: 'JUDAH', symbol: 'BTC', kind: 'crypto', side: 'BUY', usd: 10, price: 100, source: 'x', quotedAt: 't', status: 'FILLED_PAPER', at: 't' },
  { id: '2', bot: 'JUDAH', symbol: 'AAPL', kind: 'stock', side: 'BUY', usd: 10, price: 50, source: 'x', quotedAt: 't', status: 'FILLED_PAPER', at: 't' },
  { id: '3', bot: 'REUBEN', symbol: 'ETH', kind: 'crypto', side: 'BUY', usd: 10, price: null, source: '', quotedAt: null, status: 'PENDING_NO_DATA', at: 't' },
];
const pf = d.unifiedHoldings(trades, { BTC: 110, AAPL: 50 });
check('unified portfolio value/pnl/alloc', pf.totalValue === 21 && pf.totalPnl === 1
  && pf.byClass.crypto === 11 && pf.byClass.stock === 10
  && pf.holdings.every((h) => h.allocPct !== null));
check('unpriced portfolio UNKNOWN never $0', d.unifiedHoldings(trades, {}).totalValue === null);
check('correlation real series', d.correlation([1,2,3,4,5,6,7,8],[2,4,6,8,10,12,14,16]) === 1);
check('correlation NO_DATA short/one-sided', d.correlation([1,2,3],[1,2,3]) === null && d.correlation([1,2,3,4,5,6,7,8],[]) === null);
check('heat NO_DATA grey', d.heatTone(null) === '#334155' && d.heatTone(3) !== d.heatTone(-3));
const arena = d.unifiedArena(trades, { BTC: 110, AAPL: 50 });
check('arena STAR+12 combined', arena.length === 13 && arena[0].bot === 'JUDAH' && arena[0].pnlUsd === 1);
check('tax forms', d.taxFormFor('stock') === '1099-B' && d.taxFormFor('crypto') === '1099-DA');
check('derivatives 5 kinds US flagged', new Set(dv.STOCK_DERIVATIVES.map((x) => x.kind)).size === 5
  && dv.STOCK_DERIVATIVES.every((x) => x.status === 'DISCOVERED' && x.usAvailability.length > 10));
check('pipeline 8 steps fees/tax/gate', pp.PROFIT_PIPELINE.length === 8
  && pp.PROFIT_PIPELINE.every((s) => s.fees && s.taxEvent && s.gate));
check('pipeline estimate labelled', pp.pipelineEstimate(100).netToCrypto === 84 && pp.pipelineEstimate(0) === null);
const globe = readFileSync('src/worlds/OneMapCryptoGlobe.tsx', 'utf8');
check('globe CRYPTO/STOCKS/BOTH toggle', globe.includes('🪙 CRYPTO') && globe.includes('📈 STOCKS') && globe.includes('🌐 BOTH'));
check('globe 58+19 outer screens', globe.includes('CRYPTO_WORKSPACES.map') && globe.includes('STOCK_SCREENS.map')
  && globe.includes('data-testid="work-screen-toggles"'));
check('globe currencies remain', globe.includes('COUNTRY_CURRENCIES') && globe.includes('CURRENCIES'));
const world = readFileSync('src/worlds/MarketsWorld.tsx', 'utf8');
check('markets sections', ['One search', 'Cross analysis', 'One paper arena', 'One tax center',
  'Derivatives in crypto that use stocks', 'Profit pipeline', 'Cash-out center', 'Privacy — nobody in your business'].every((t) => world.includes(t)));
check('email-only + DEX no-signup labels', world.includes('EMAIL-ONLY OR NOTHING') && world.includes('DEX no-signup'));
check('no watchPosition', !world.includes('watchPosition') && !globe.includes('watchPosition'));
const types = readFileSync('src/app-types.tsx', 'utf8');
check('nav markets together group', types.includes('MARKETS — STOCKS + CRYPTO TOGETHER') && types.includes("'markets'"));
finish(report);
