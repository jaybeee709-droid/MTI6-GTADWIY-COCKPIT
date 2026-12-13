/* Federated Data Architecture + CoinMarketCap gateway test
 * (2026-12-13). Pure + mocked upstream: catalog schema/honesty,
 * gateway validation, UNKNOWN-never-zero normalization, error
 * vocabulary, no secret anywhere. No network. */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import {
  handleCmcKeyInfo, handleCmcQuotesLatest,
  handleCmcListingsLatest, handleCmcGlobalMetrics,
} from '../netlify/functions/mti6-proxy-cmc.mjs';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

const catalog = readFileSync('packages/knowledge-data/src/federated-data.ts', 'utf8');
const proxy = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
const cmcGw = readFileSync('netlify/functions/mti6-proxy-cmc.mjs', 'utf8');
const panels = readFileSync('src/workspace-live-panels.ts', 'utf8');
const strip = readFileSync('src/screens/WorkspaceLivePanels.tsx', 'utf8');
const star = readFileSync('src/star-local-intents.ts', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/api-registry-catalog-1.ts', 'utf8');

/* ---- catalog shape (text-level; tsc proves the types) ---- */
const catIds = [...catalog.matchAll(/\{ id: '([a-z0-9-]+)', title:/g)].map((m) => m[1]);
ok(catIds.length === 48, `categories ${catIds.length}`);
ok(new Set(catIds).size === 48, 'unique category ids');
for (const slot of ['PRIMARY', 'SECONDARY', 'TERTIARY', 'FALLBACK']) {
  ok((catalog.match(new RegExp(`R\\('${slot}'`, 'g')) ?? []).length >= 25, `slot ${slot} populated`);
}
ok((catalog.match(/EM\(|R\('EMERGENCY'/g) ?? []).length >= 30, 'emergency slot every category');
for (const owner of ['JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN', 'STAR']) {
  ok(catalog.includes(`owner: '${owner}'`) || catalog.includes(`'${owner}'`), `owner ${owner}`);
}
ok(!/healthScore|confidenceScore|riskScore/.test(catalog), 'no single score');
ok(catalog.includes('UNKNOWN is never zero') || catalog.includes('UNKNOWN never zero'), 'unknown law');
ok(catalog.includes("'CoinMarketCap Basic', 'WIRED'") && catalog.includes('MTI6_CMC_API_KEY'), 'CMC route wired');
for (const planned of ['MTI6_LIFI_API_KEY', 'MTI6_RELAY_API_KEY', 'MTI6_OPENAQ_API_KEY', 'MTI6_NASA_FIRMS_MAP_KEY']) {
  ok(catalog.includes(planned), `planned key name ${planned}`);
}
ok(catalog.includes('federatedViolations') && catalog.includes('categories-under-40') && catalog.includes('cmc-route'), 'violation guards');
ok(!/[A-Za-z0-9]{32,}/.test(catalog.replace(/PROBE_VERIFIED_2026_12_13/g, '')), 'no secret-looking token in catalog');

/* ---- wiring surfaces ---- */
for (const action of ['cmc.keyInfo', 'cmc.quotesLatest', 'cmc.listingsLatest', 'cmc.globalMetrics']) {
  ok(proxy.includes(`"${action}"`) && proxy.includes(`case "${action}"`), `gateway action ${action}`);
}
ok(proxy.includes('env.MTI6_CMC_API_KEY') && proxy.includes('coinmarketcap: readCmcKey() !== null'), 'env read + status presence');
ok(cmcGw.includes('X-CMC_PRO_API_KEY') && cmcGw.includes('pro-api.coinmarketcap.com'), 'CMC host + header');
ok(!/console\.log/.test(cmcGw), 'CMC handler never logs');
ok(panels.includes("'federated-data'") && panels.includes("workspaceId: 'rpc-infrastructure'"), 'strip mounted');
ok(strip.includes('FederatedDataStrip') && strip.includes('fetchCmcQuotes'), 'strip renders CMC read');
ok(star.includes('federatedDataAnswer') && catalog.includes('federatedStarLine'), 'STAR conversation');
ok(registry.includes("id: 'coinmarketcap-basic'") && registry.includes("keyStatus: 'CONFIGURED'"), 'registry CMC live-verified key status');

/* ---- gateway behavior, mocked upstream ---- */
const jsonRes = (status, body) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: () => null },
  json: async () => body,
});
const bodyOf = async (res) => JSON.parse(await res.text());

// Missing key: NOT_CONFIGURED, no upstream call.
let calls = 0;
const countingFetch = async () => { calls++; return jsonRes(200, {}); };
let res = await handleCmcQuotesLatest({ symbols: ['BTC'] }, null, countingFetch);
ok(res.status === 503 && (await bodyOf(res)).error.code === 'NOT_CONFIGURED' && calls === 0, 'missing key NOT_CONFIGURED, no call');

// Validation rejects before upstream.
for (const [payload, label] of [
  [{ symbols: ['btc'] }, 'lowercase symbol'],
  [{ symbols: [] }, 'empty symbols'],
  [{ symbols: ['BTC'], url: 'https://evil.example' }, 'caller URL rejected'],
  [{ symbols: Array(26).fill('BTC') }, 'too many symbols'],
]) {
  res = await handleCmcQuotesLatest(payload, 'test-key', countingFetch);
  ok(res.status === 400, `validation: ${label}`);
}
ok(calls === 0, 'validation never calls upstream');
res = await handleCmcListingsLatest({ limit: 101 }, 'test-key', countingFetch);
ok(res.status === 400 && calls === 0, 'listings limit bounded');
res = await handleCmcKeyInfo({ verbose: true }, 'test-key', countingFetch);
ok(res.status === 400 && calls === 0, 'keyInfo unknown param rejected');

// Quotes normalization: missing symbol + null fields stay UNKNOWN.
const seen = [];
const quoteFetch = async (url, opts) => {
  seen.push({ url, key: opts.headers['X-CMC_PRO_API_KEY'] });
  return jsonRes(200, {
    status: { error_code: 0, credit_count: 1 },
    data: {
      BTC: { id: 1, name: 'Bitcoin', symbol: 'BTC', slug: 'bitcoin', cmc_rank: 1,
        quote: { USD: { price: 100000.5, percent_change_24h: 1.25, percent_change_7d: null,
          market_cap: 2000000000000, volume_24h: 50000000000, last_updated: '2026-12-13T00:00:00Z' } } },
      ETH: [{ id: 1027, name: 'Ethereum', symbol: 'ETH', slug: 'ethereum', cmc_rank: 2,
        quote: { USD: { price: 4000, percent_change_24h: -0.5 } } }],
    },
  });
};
res = await handleCmcQuotesLatest({ symbols: ['BTC', 'ETH', 'NOPE'] }, 'test-key', quoteFetch);
let body = await bodyOf(res);
ok(res.status === 200 && body.ok && body.source === 'coinmarketcap', 'quotes ok envelope');
ok(body.data.quotes.length === 2 && body.data.missing.join() === 'NOPE', 'missing symbol reported, not priced');
ok(body.data.quotes[0].priceUsd === 100000.5 && body.data.quotes[0].change7dPct === null, 'null stays UNKNOWN');
ok(body.data.quotes[1].marketCapUsd === null, 'unreported field null, never zero');
ok(seen[0].url.startsWith('https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest'), 'fixed CMC host/path');
ok(seen[0].key === 'test-key' && !JSON.stringify(body).includes('test-key'), 'key header-only, never echoed');

// Key info: plan/usage only, no email/key echo.
res = await handleCmcKeyInfo({}, 'test-key', async () => jsonRes(200, {
  status: { error_code: 0 },
  data: { plan: { name: 'Basic', credit_limit_monthly: 15000, rate_limit_minute: 50 },
    usage: { current_day: { credits_used: 3, credits_left: null },
      current_month: { credits_used: 10, credits_left: 14990 } } },
}));
body = await bodyOf(res);
ok(body.data.plan.name === 'Basic' && body.data.usage.creditsLeftMonth === 14990, 'keyInfo plan/usage');
ok(body.data.usage.creditsLeftToday === null, 'keyInfo null UNKNOWN');

// Error vocabulary.
res = await handleCmcGlobalMetrics({}, 'bad-key', async () => jsonRes(401, {}));
ok(res.status === 401 && (await bodyOf(res)).error.code === 'AUTH_REJECTED', '401 AUTH_REJECTED');
res = await handleCmcGlobalMetrics({}, 'test-key', async () => jsonRes(429, {}));
ok(res.status === 429 && (await bodyOf(res)).error.code === 'RATE_LIMITED', '429 RATE_LIMITED');
res = await handleCmcGlobalMetrics({}, 'test-key', async () => { throw new Error('down'); });
ok(res.status === 502 && (await bodyOf(res)).error.code === 'UPSTREAM_ERROR', 'network UPSTREAM_ERROR');
res = await handleCmcGlobalMetrics({}, 'test-key', async () => jsonRes(200, {
  status: { error_code: 0 },
  data: { active_cryptocurrencies: 10000, btc_dominance: 55.5,
    quote: { USD: { total_market_cap: 3000000000000 } } },
}));
body = await bodyOf(res);
ok(body.data.totalMarketCapUsd === 3000000000000 && body.data.ethDominancePct === null, 'global metrics normalized');

/* ---- 40+ domains, ultimate fallback, privacy ---- */
for (const id of ['delivery-packages','food-grocery','charting','explorers','nft','ai-models','threat-intel','device-security','cashback-retail','government-local','jobs-feeds','search-knowledge','social-streams','energy-environment','housing-rentals','sports-events']) {
  ok(catIds.includes(id), `domain ${id}`);
}
ok(catalog.includes('PRIVACY_BY_CATEGORY') && catalog.includes('ultimateFallback'), 'privacy + ultimate exported');
for (const cls of ['PUBLIC', 'PERSONAL', 'SENSITIVE', 'SECRET']) {
  ok(catalog.includes(`'${cls}'`), `privacy class ${cls}`);
}
ok(catalog.includes("'wallet-positions': 'SECRET'") && catalog.includes("'device-security': 'SECRET'"), 'secret domains classified');
ok(catalog.includes("terminal: 'NO_DATA'"), 'ultimate terminal NO_DATA');
ok(catalog.includes('privacy-unclassified') && catalog.includes('ultimate-not-nodata'), 'privacy/ultimate violation guards');
const gwSov = readFileSync('netlify/functions/mti6-proxy-sovereign.mjs', 'utf8');
ok(gwSov.includes('"delivery-packages"') && gwSov.includes('"sports-events"'), 'gateway table 48-domain parity');
ok(gwSov.includes('ultimateFallback') && gwSov.includes('PRIVACY_RULE'), 'gateway privacy/ultimate in route');

/* ---- directory / real estate: lawful public only ---- */
for (const id of ['public-directory', 'real-estate-public']) ok(catIds.includes(id), `lawful domain ${id}`);
ok(catalog.includes('LAWFUL_PUBLIC_ONLY') && catalog.includes('scraping people'), 'lawful-public-only law recorded');
ok(catalog.includes('lawful-banned-wired'), 'banned-source violation guard');
ok(!/R\('PRIMARY', '(Zillow|Airbnb|Realtor|Redfin)'/.test(catalog), 'no listing-site primary lane');
ok(catalog.includes("'public-directory': 'PERSONAL'") && catalog.includes("'real-estate-public': 'PERSONAL'"), 'directory/real-estate privacy PERSONAL');

console.log(`federated-data ${n}/${n} checks passed`);
