import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('fixed-time-arena');
const d = await loadBundled('src/fixed-time-arena-data.ts', 'fixed-time-arena-data');
const u = await loadBundled('src/asset-universe-data.ts', 'asset-universe-data');
const rw = await loadBundled('src/research-workforce-data.ts', 'research-workforce-data');
check('CAN_EXECUTE false', d.FT_CAN_EXECUTE === false);
check('problems empty', d.ftProblems().length === 0 && u.assetUniverseProblems().length === 0);
check('all asset classes present', ['crypto','stock','etf','index','fx','commodity','bond']
  .every((c) => d.FT_ASSETS.some((a) => a.cls === c)));
check('ETFs incl crypto spot', ['SPY','QQQ','IBIT','FBTC','ETHA','GLD','TLT']
  .every((s) => d.FT_ASSETS.some((a) => a.symbol === s && a.cls === 'etf')));
check('expiries 30s-1d', d.FT_EXPIRIES[0].sec === 30 && d.FT_EXPIRIES.at(-1).sec === 86400);
check('house edge math', d.breakEvenWinRate(80) === 55.6 && d.expectedValuePerTrade(10, 80) === -1);
const base = { id:'1', bot:'STAR', symbol:'BTC', cls:'crypto', dir:'HIGHER', stake:10, payoutPct:80,
  strike:100, source:'x', openedAt:'t', expiresAt:'t', expirySec:60, status:'OPEN', settlePrice:null, pnl:null, strategy:'s' };
check('win settle', d.settleFt(base, 101).status === 'WIN' && d.settleFt(base, 101).pnl === 8);
check('loss settle', d.settleFt(base, 99).status === 'LOSS' && d.settleFt(base, 99).pnl === -10);
check('no-data void never invented', d.settleFt(base, null).status === 'VOID_NO_DATA');
check('stats honest', d.ftStats([d.settleFt(base,101), d.settleFt(base,99)]).winRatePct === 50);
check('universe A-Z 14 classes incl NFT/REIT/mutual/tokenized',
  u.ASSET_UNIVERSE.length === 21 && ['nfts','reits','mutual-funds','tokenized','futures','prediction','art-collectibles','carbon','insurance','private-equity','retirement','savings-cd','tokenized-real-estate']
    .every((id) => u.ASSET_UNIVERSE.some((r) => r.id === id)));
check('NFT floor NO_DATA + rules', u.NFT_COLLECTIONS.every((n) => n.floor === 'NO_DATA')
  && u.NFT_RULES.includes('owner signs'));
check('legal no offshore route', d.FT_LEGAL.some((l) => l.label.includes('NO_LINK_NO_ROUTE')));
const panel = readFileSync('src/worlds/FixedTimeArenaPanel.tsx', 'utf8');
check('panel huge HIGHER/LOWER + mounted', panel.includes('▲ HIGHER') && panel.includes('▼ LOWER')
  && readFileSync('src/worlds/MarketsWorld.tsx','utf8').includes('FixedTimeArenaPanel'));
check('ingredients every category', u.ASSET_UNIVERSE.every((x) => Object.keys(u.ingredientsFor(x)).length === 9));
check('gaps named not hidden', u.ingredientGaps().length > 0);
check('research dept per category honest heartbeat', rw.researchProblems().length === 0 && rw.RESEARCH_DEPARTMENTS.length === 21);
finish(report);
