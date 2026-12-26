import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('coin-catalog');
const c = await loadBundled('src/coin-catalog-data.ts', 'coin-catalog-data');
const m = await loadBundled('src/markets-unified-data.ts', 'markets-unified-data');
const f = await loadBundled('src/fixed-time-arena-data.ts', 'fixed-time-arena-data');
check('problems empty', c.coinProblems().length === 0);
check('catalog >=110 coins', c.COIN_CATALOG.length >= 110);
check('10 categories all populated', c.COIN_CATEGORIES.length === 10
  && Object.values(c.coinCounts()).every((n) => n >= 5));
check('top coins present', ['BTC','ETH','USDT','USDC','BNB','XRP','SOL','TRX','HYPE','ZEC','DOGE','XMR','LINK','SHIB','PEPE']
  .every((s) => c.COIN_CATALOG.some((x) => x.symbol === s)));
check('stablecoins labelled', c.COIN_CATALOG.filter((x) => x.cat === 'stablecoin').length >= 14);
check('scams NO_DATA never routed', c.COIN_CATALOG.filter((x) => x.status === 'AVOID_SCAM')
  .every((x) => x.priceLeg === 'NO_DATA' && x.flags.length > 0));
check('search universe = catalog minus scams', m.CRYPTO_SEARCH_UNIVERSE.length
  === c.COIN_CATALOG.filter((x) => x.status !== 'AVOID_SCAM').length);
check('search finds PEPE + HYPE', m.unifiedSearch('PEPE', []).some((h) => h.symbol === 'PEPE')
  && m.unifiedSearch('hyperliquid', []).some((h) => h.symbol === 'HYPE'));
check('fixed-time crypto expanded >60, no stable/scam', f.FT_ASSETS.filter((a) => a.cls === 'crypto').length > 60
  && !f.FT_ASSETS.some((a) => ['USDT','USDC','LIBRA','SAFEMOON'].includes(a.symbol)));
check('price identity anchors expanded', readFileSync('src/live-data-prices.ts', 'utf8').includes("HYPE: 'hyperliquid'"));
check('UI coin catalog mounted', readFileSync('src/worlds/MarketsWorld.tsx', 'utf8').includes('Coin catalog'));
const md = await loadBundled('src/coin-market-data.ts', 'coin-market-data');
const parsed = md.parsePaprika([
  { symbol:'BTC', rank:1, last_updated:'t', quotes:{ USD:{ price:50000, market_cap:1e12, volume_24h:1e10, percent_change_24h:1.2 } } },
  { symbol:'BTC', rank:900, quotes:{ USD:{ price:1, market_cap:1, volume_24h:1 } } },
  { symbol:'PEPE', rank:40, quotes:{ USD:{ price:0.00001, market_cap:1e9, volume_24h:1e8 } } },
]);
check('paprika batch identity highest rank wins', parsed.get('BTC').price === 50000 && parsed.get('PEPE').marketCap === 1e9);
check('fmtUsd NO_DATA never $0', md.fmtUsd(null) === 'NO_DATA' && md.fmtUsd(2e9) === '$2.00B');
const legs = readFileSync('src/keyless-data-legs.ts', 'utf8');
check('keyless legs wired', ['fiscaldata.treasury.gov','frankfurter.dev','cisa.gov','eth-phishing-detect'].every((x) => legs.includes(x)));
check('UI load live coin data', readFileSync('src/worlds/MarketsWorld.tsx','utf8').includes('LOAD LIVE COIN DATA'));
finish(report);
