// Mobile Money Radar L3 Slice A: proxy-only observation prices,
// freshness/quota/cache honesty, AUTH_REQUIRED -> NO_DATA, no execution.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const radar = await loadBundled('mobile/src/data/moneyRadar.ts', 'mobile-money-radar-l3a');
const { check, report } = makeChecks('mobile-money-radar-l3a');

let calls = 0;
const okFetcher = async (url, init) => {
  calls += 1;
  const body = JSON.parse(init.body);
  check('transport posts price action to preview proxy', url.endsWith('/api/mti6') && body.action === 'crypto.simplePrice');
  return {
    json: async () => ({
      ok: true,
      data: { prices: { bitcoin: { usd: 100000, change24h: 1.5 }, ethereum: { usd: 3000, change24h: null } } },
    }),
  };
};
const authFetcher = async () => {
  calls += 1;
  return { json: async () => ({ ok: false, error: { code: 'AUTH_REQUIRED', message: 'No key.' } }) };
};

radar.clearMoneyRadarSession();
calls = 0;
const live = await radar.fetchPrices({ fetcher: okFetcher, now: 1_000_000 });
check('LIVE prices parsed with attribution', live.freshness === 'LIVE' && live.prices.length === 2 && live.attribution === 'Powered by CoinGecko');
check('execution DISABLED, session-only labelled', live.execution === 'DISABLED' && live.storageState === 'SESSION_ONLY_NOT_PERSISTED');
check('no balance/return fields', live.prices.every((p) => !('balance' in p) && !('return' in p) && !('apy' in p)));

const cached = await radar.fetchPrices({ fetcher: okFetcher, now: 1_060_000 });
check('CACHED within TTL, no second network', cached.freshness === 'CACHED' && calls === 1, `calls=${calls}`);

const stale = await radar.fetchPrices({ fetcher: authFetcher, now: 1_000_000 + radar.PRICE_TTL_MS + 1 });
check('STALE on AUTH_REQUIRED after TTL, code kept', stale.freshness === 'STALE' && stale.code === 'AUTH_REQUIRED' && stale.prices.length === 2);

radar.clearMoneyRadarSession();
const noData = await radar.fetchPrices({ fetcher: authFetcher, now: 2_000_000 });
check('AUTH_REQUIRED without cache is NO_DATA, no zero price', noData.freshness === 'NO_DATA' && noData.code === 'AUTH_REQUIRED' && noData.prices.length === 0);

calls = 0;
const quota = await radar.fetchPrices({ fetcher: okFetcher, now: 3_000_000, limits: { monthlyBudget: 0, perMinute: 50 } });
check('QUOTA_EXHAUSTED makes no network attempt', quota.code === 'QUOTA_EXHAUSTED' && calls === 0);

let rejected = false;
try {
  await radar.proxyPost('star.chat', {}, okFetcher);
} catch (e) {
  rejected = e.code === 'UNSUPPORTED_ACTION';
}
check('non-price action rejected before network', rejected && calls === 0);
check('six price actions allowlisted', radar.PRICE_ACTIONS.length === 6);

// Import/source audit: proxy only, no direct provider, no execution code.
const src = readFileSync('mobile/src/data/moneyRadar.ts', 'utf8');
check('no direct CoinGecko API URL', !src.includes('api.coingecko.com'));
check('no transaction-preparation import', !src.includes('transaction-preparation'));
const screen = readFileSync('mobile/src/screens/CryptoWorldScreen.tsx', 'utf8');
check('screen has no buy/sell/trade affordance', !/\b(BUY|SELL|TRADE|SEND)\b/.test(screen));

finish(report);
