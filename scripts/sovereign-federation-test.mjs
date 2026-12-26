/* Sovereign Data Federation test (2026-12-13): permission matrix,
 * cache decisions, health derivation, super-fallback planner
 * parity (shared TS vs gateway table), and mocked gateway
 * super-fallback execution. No network. */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import {
  handleSovereignPermissions, handleSovereignRoute, handleSovereignHealth,
  handleSovereignCache, handleSovereignPrices, __resetSovereignState,
} from '../netlify/functions/mti6-proxy-sovereign.mjs';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const bodyOf = async (res) => JSON.parse(await res.text());

const shared = readFileSync('packages/knowledge-data/src/sovereign-federation.ts', 'utf8');
const catalog = readFileSync('packages/knowledge-data/src/federated-data.ts', 'utf8');
const gw = readFileSync('netlify/functions/mti6-proxy-sovereign.mjs', 'utf8');
const proxy = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
const strip = readFileSync('src/screens/WorkspaceLivePanels.tsx', 'utf8');

/* ---- parity: gateway table vs catalog ---- */
const catIds = [...catalog.matchAll(/\{ id: '([a-z0-9-]+)', title:/g)].map((m) => m[1]);
ok(catIds.length === 48, 'catalog 48 domains (40+)');
for (const id of catIds) ok(gw.includes(`"id": "${id}"`), `gateway parity ${id}`);
for (const action of ['sovereign.permissions', 'sovereign.route', 'sovereign.health', 'sovereign.cache', 'sovereign.prices']) {
  ok(proxy.includes(`case "${action}"`), `gateway action ${action}`);
}
ok(shared.includes('sovereignViolations') && shared.includes('forbidden-allowed'), 'shared guards');
ok(!/healthScore|confidenceScore/.test(shared + gw), 'no score anywhere');
ok(strip.includes('SovereignSection') && strip.includes('fetchSovereignPrices'), 'UI mounted');

/* ---- permission ---- */
__resetSovereignState();
let res = await handleSovereignPermissions({ role: 'STAR', action: 'EXECUTE' });
let body = await bodyOf(res);
ok(body.data.decision.allowed === false && /forbidden for every role/.test(body.data.decision.reason), 'STAR cannot EXECUTE');
res = await handleSovereignPermissions({ role: 'OWNER', action: 'SIGN' });
ok((await bodyOf(res)).data.decision.allowed === false, 'even OWNER cannot SIGN via platform');
res = await handleSovereignPermissions({ role: 'WORKER', action: 'CONFIGURE_KEY' });
ok((await bodyOf(res)).data.decision.allowed === false, 'worker cannot configure keys');
res = await handleSovereignPermissions({ role: 'OWNER', action: 'ENABLE_DISABLE' });
ok((await bodyOf(res)).data.decision.allowed === true, 'owner enable/disable');
res = await handleSovereignPermissions({ role: 'NOPE' });
ok(res.status === 400, 'bad role rejected');
res = await handleSovereignPermissions({ role: 'STAR', action: 'READ', url: 'x' });
ok(res.status === 400, 'unknown param rejected');

/* ---- route planner ---- */
res = await handleSovereignRoute({ categoryId: 'crypto-prices' });
body = await bodyOf(res);
ok(body.data.plan.firstTry === 'CoinGecko', 'prices first try CoinGecko');
ok(body.data.plan.attempts.length === 5 && body.data.plan.attempts[4].decision === 'EMERGENCY', 'plan terminates emergency');
res = await handleSovereignRoute({ categoryId: 'crypto-prices', disabled: ['CoinGecko', 'CoinMarketCap Basic'] });
body = await bodyOf(res);
ok(body.data.plan.firstTry === 'DefiLlama Coins', 'disabled lanes skipped with reason');
ok(/Disabled by owner/.test(body.data.plan.attempts[0].reason), 'skip reason stated');
res = await handleSovereignRoute({ categoryId: 'bridge-quotes' });
body = await bodyOf(res);
ok(body.data.plan.attempts[2].decision === 'SKIP' && /PLANNED/.test(body.data.plan.attempts[2].reason), 'LI.FI planned skipped honestly');
res = await handleSovereignRoute({ categoryId: 'crypto-prices', role: 'WORKER' });
body = await bodyOf(res);
ok(body.data.plan.firstTry === null, 'worker cannot route');
res = await handleSovereignRoute({ categoryId: 'wallet-positions' });
body = await bodyOf(res);
ok(body.data.privacy === 'SECRET' && body.data.ultimateFallback.terminal === 'NO_DATA', 'route carries privacy + ultimate NO_DATA');
res = await handleSovereignRoute({ categoryId: 'delivery-packages' });
body = await bodyOf(res);
ok(body.data.privacy === 'PERSONAL' && body.data.plan.firstTry === null, 'delivery honest: personal, no wired lane, NO_DATA ultimate');
res = await handleSovereignRoute({ categoryId: 'nope' });
ok(res.status === 400, 'bad category rejected');

/* ---- health/cache start honest ---- */
res = await handleSovereignHealth({});
body = await bodyOf(res);
ok(body.data.measured === 0 && /UNMEASURED/.test(body.data.note), 'health starts UNMEASURED');
res = await handleSovereignCache({});
body = await bodyOf(res);
ok(body.data.entries.length === 0 && body.data.policies['crypto-prices'].ttlMs === 60000, 'cache starts EMPTY, policies recorded');

/* ---- super fallback execution, mocked lanes ---- */
const jsonRes = (status, data) => ({ ok: status >= 200 && status < 300, status, json: async () => data });

// CoinGecko down (500), CMC serves.
__resetSovereignState();
const seen = [];
const fetchCmcServes = async (url, opts) => {
  seen.push(url);
  if (url.includes('api.coingecko.com')) return jsonRes(500, {});
  if (url.includes('pro-api.coinmarketcap.com')) {
    ok(opts.headers['X-CMC_PRO_API_KEY'] === 'cmc-test', 'CMC key header only');
    return jsonRes(200, { status: { error_code: 0 }, data: {
      BTC: { quote: { USD: { price: 100000, percent_change_24h: 1 } } },
      ETH: { quote: { USD: { price: 4000, percent_change_24h: null } } },
    } });
  }
  throw new Error('unexpected lane ' + url);
};
res = await handleSovereignPrices({ symbols: ['BTC', 'ETH', 'SOL'] },
  { coingecko: 'cg-test', coinmarketcap: 'cmc-test' }, fetchCmcServes);
body = await bodyOf(res);
ok(res.status === 200 && body.data.lane === 'CoinMarketCap Basic', 'super fallback: CMC serves after CoinGecko fails');
ok(body.data.attempts[0].state === 'UNREACHABLE' && body.data.attempts[1].state === 'LIVE', 'attempts measured');
ok(body.data.missing.join() === 'SOL' && body.data.prices.ETH.change24hPct === null, 'missing/null UNKNOWN, never zero');
ok(!JSON.stringify(body).includes('cmc-test') && !JSON.stringify(body).includes('cg-test'), 'keys never echoed');

// Fresh cache serves without new upstream calls.
let calls = 0;
res = await handleSovereignPrices({ symbols: ['BTC', 'ETH', 'SOL'] },
  { coingecko: 'cg-test', coinmarketcap: 'cmc-test' },
  async () => { calls++; return jsonRes(500, {}); });
body = await bodyOf(res);
ok(body.data.cache.state === 'FRESH' && calls === 0, 'FRESH cache inside TTL, zero upstream calls');

// Health now measured.
res = await handleSovereignHealth({});
body = await bodyOf(res);
ok(body.data.measured === 2, 'health recorded from attempts');

// All lanes down + no cache = NO_DATA with attempts.
__resetSovereignState();
res = await handleSovereignPrices({ symbols: ['BTC'] },
  { coingecko: null, coinmarketcap: null },
  async () => jsonRes(503, {}));
body = await bodyOf(res);
ok(res.status === 502 && body.error.code === 'NO_DATA' && body.error.attempts.length === 4, 'all down = NO_DATA, attempts named');
ok(body.error.attempts[0].state === 'NOT_CONNECTED', 'keyless-config lane honest NOT_CONNECTED');

// Disabled lane skipped in execution.
__resetSovereignState();
res = await handleSovereignPrices({ symbols: ['BTC'], disabled: ['CoinGecko', 'CoinMarketCap Basic', 'DefiLlama Coins'] },
  { coingecko: 'cg-test', coinmarketcap: 'cmc-test' },
  async (url) => {
    if (url.includes('coinpaprika')) return jsonRes(200, { quotes: { USD: { price: 99000, percent_change_24h: 0.5 } } });
    throw new Error('disabled lane called: ' + url);
  });
body = await bodyOf(res);
ok(body.data.lane === 'CoinPaprika' && body.data.attempts[0].state === 'SKIPPED_DISABLED', 'owner-disabled lanes never called');

// Permission: worker cannot route prices.
res = await handleSovereignPrices({ symbols: ['BTC'], role: 'WORKER' }, {}, async () => jsonRes(200, {}));
ok(res.status === 403 && (await bodyOf(res)).error.code === 'PERMISSION_DENIED', 'worker ROUTE denied');
// Validation.
res = await handleSovereignPrices({ symbols: ['DOGE2'] }, {}, async () => jsonRes(200, {}));
ok(res.status === 400, 'unlisted symbol rejected');


// 429 HARD STOP (Lane A 2026-12-26): CoinGecko 429 -> no CMC/keyless call.
__resetSovereignState();
{
  const calls = [];
  res = await handleSovereignPrices({ symbols: ['BTC'] },
    { coingecko: 'cg-test', coinmarketcap: 'cmc-test' },
    async (url) => { calls.push(url); return jsonRes(429, {}); });
  body = await bodyOf(res);
  ok(res.status === 429 && body.error.code === 'RATE_LIMITED'
    && body.error.hardStop === true && calls.length === 1
    && calls[0].includes('coingecko'), 'sovereign CG 429 hard stops chain');
}
// CoinPaprika 429 mid-loop stops further symbols.
__resetSovereignState();
{
  const calls = [];
  res = await handleSovereignPrices({ symbols: ['BTC', 'ETH'],
      disabled: ['CoinGecko', 'CoinMarketCap Basic', 'DefiLlama Coins'] },
    {}, async (url) => { calls.push(url); return jsonRes(429, {}); });
  body = await bodyOf(res);
  ok(res.status === 429 && body.error.code === 'RATE_LIMITED'
    && calls.length === 1, 'paprika 429 stops symbol loop');
}
console.log(`sovereign-federation ${n}/${n} checks passed`);
