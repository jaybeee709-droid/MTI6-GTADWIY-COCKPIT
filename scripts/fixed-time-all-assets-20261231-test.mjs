import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('fixed-time-all-assets-20261231');
const m = await loadBundled('src/fixed-time-all-assets-20261231.ts', 'fixed-time-all-assets-20261231');
const c = m.ftaCounts();
check('canExecute false, execution DISABLED', m.FTA_CAN_EXECUTE === false && c.execution === 'DISABLED');
check('problems empty', m.ftaProblems().length === 0);
check('all classes DEX/CEX/forex/stocks/etf/indices/commodities/bonds',
  ['crypto-dex','crypto-cex','forex','stocks','etf','indices','commodities','bonds']
    .every((id) => m.FTA_CLASSES.some((r) => r.id === id)));
check('payout UNKNOWN never invented', m.FTA_CLASSES.every((r) => r.payout === 'UNKNOWN'));
check('paper/prepared only every class', m.FTA_CLASSES.every((r) => r.mode === 'PAPER_PREPARED_ONLY' && r.canExecute === false));
check('fallback NO_DATA every class', m.FTA_CLASSES.every((r) => r.fallback === 'NO_DATA'));
check('Pocket Option no account/api/route', m.FTA_POCKET_OPTION === 'NO_ACCOUNT_NO_API_NO_ROUTE');
check('feed source named every class', m.FTA_CLASSES.every((r) => r.feedSource.length > 10));
check('NO_DATA classes labelled proxy/NO_DATA',
  m.FTA_CLASSES.filter((r) => r.feedState === 'NO_DATA')
    .every((r) => /NO_DATA|proxy/.test(r.feedSource + r.note)));
check('screens cover DEX/CEX/Earnings/news',
  ['CryptoWorld','MarketsWorld','EarningsWorld','NewsScan']
    .every((s) => m.FTA_SCREENS.some((x) => x.screen === s)));
check('bots STAR+Tribe prepare', c.bots === 13);
check('arena assets counted honest split', c.arenaAssets === c.arenaAssetsWithFeed + c.arenaAssetsNoData && c.arenaAssets > 60);
check('rules profits-only + Daniel signs',
  m.FTA_RULES.some((r) => r.includes('Profits-only')) && m.FTA_RULES.some((r) => r.includes('Daniel approves and signs')));
console.log(JSON.stringify(c));
finish(report);
