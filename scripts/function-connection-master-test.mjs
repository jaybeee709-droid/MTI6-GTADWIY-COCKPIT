/* Function Connection Master test (lane-fn-audit).
 * Pins honest states: recorded-live-not-remeasured (Groq,
 * Finnhub, OpenWeather, CoinGecko, CoinMarketCap, NASA FIRMS),
 * KEY_STORED not connected (Alpha Vantage, LI.FI, DexPaprika),
 * NOT_CONNECTED (SerpApi, OpenAQ, Coinbase, Uphold, Tailscale,
 * Cesium, Guardian), DeepSeek excluded, execution/main/money
 * gated on every row, env NAMES only. No network, no signup. */
import { existsSync, readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Function connection master');
const M = await loadBundled('src/function-connection-master.ts', 'function-connection-master');
const rows = M.FUNCTION_CONNECTION_MASTER;
const counts = M.functionConnectionCounts();

check('validator: no errors', M.validateFunctionConnectionMaster().length === 0,
  M.validateFunctionConnectionMaster().join('; '));
check('counts derived: total = rows, family/status sums = total',
  counts.total === rows.length
  && Object.values(counts.byFamily).reduce((a, b) => a + b, 0) === counts.total
  && Object.values(counts.byStatus).reduce((a, b) => a + b, 0) === counts.total);
check('every family present with >=2 rows',
  M.FUNCTION_FAMILIES.every((f) => counts.byFamily[f] >= 2));
check('families cover APIs/wireless/sockets/RPC/HTTPS/GraphQL/SSE/webhook/auth/storage/AI/maps/data/wallet-readonly',
  ['API', 'WIRELESS', 'SOCKET', 'RPC', 'HTTPS', 'GRAPHQL', 'SSE', 'WEBHOOK',
    'AUTH', 'STORAGE', 'AI', 'MAPS', 'DATA', 'WALLET_READONLY']
    .every((f) => M.FUNCTION_FAMILIES.includes(f)));

const byProvider = (s) => rows.filter((r) => r.status === s && r.provider).map((r) => r.provider).sort();
check('recorded live not remeasured: exactly Groq/Finnhub/OpenWeather/CoinGecko/CoinMarketCap/NASA FIRMS',
  JSON.stringify(byProvider('RECORDED_LIVE_NOT_REMEASURED'))
  === JSON.stringify(['CoinGecko', 'CoinMarketCap', 'Finnhub', 'Groq', 'NASA FIRMS', 'OpenWeather']));
check('KEY_STORED (not connected): exactly Alpha Vantage/LI.FI/DexPaprika',
  JSON.stringify(byProvider('KEY_STORED'))
  === JSON.stringify(['Alpha Vantage', 'DexPaprika', 'LI.FI'])
  && counts.keyStoredNotConnected === 3);
check('NOT_CONNECTED named: exactly SerpApi/OpenAQ/Coinbase/Uphold/Tailscale/Cesium/Guardian',
  JSON.stringify(byProvider('NOT_CONNECTED'))
  === JSON.stringify(['Cesium', 'Coinbase', 'Guardian', 'OpenAQ', 'SerpApi', 'Tailscale', 'Uphold']));
check('named providers = 16 recorded states, each exactly once',
  counts.namedProviders === 16
  && Object.keys(M.RECORDED_PROVIDER_STATES).length === 16);
check('DeepSeek excluded: no row names it, exclusion list pins it',
  !rows.some((r) => /deepseek/i.test(JSON.stringify(r)))
  && M.EXCLUDED_PROVIDERS.includes('DeepSeek'));
check('gates: execution DISABLED, main FROZEN, money OWNER_ONLY on every row; canExecute false',
  counts.gatedExecutionDisabled === counts.total
  && counts.gatedMainFrozen === counts.total
  && counts.gatedMoneyOwnerOnly === counts.total
  && M.functionConnectionCanExecute() === false);
check('every row: nextAction + evidence files exist in repo',
  rows.every((r) => r.nextAction.trim().length > 0
    && r.evidence.length > 0 && r.evidence.every((f) => existsSync(f))));
check('env names only: bare NAME or null, state consistent, no values',
  rows.every((r) => (r.netlifyEnvName === null && r.envNameState === 'NONE')
    || (/^[A-Z][A-Z0-9_]*$/.test(r.netlifyEnvName) && r.envNameState !== 'NONE')));
check('free-signup/key rows carry a Netlify env name or are keyless',
  rows.filter((r) => r.signup === 'FREE_TIER_KEY')
    .every((r) => r.netlifyEnvName !== null));
check('wallet rows are read-only observation, execution gated, NO_DATA honesty kept',
  rows.filter((r) => r.family === 'WALLET_READONLY')
    .every((r) => r.gates.execution === 'DISABLED')
  && rows.some((r) => r.id === 'wallet.watch-only-address' && /NO_DATA/.test(r.fn)));
check('no status claims plain LIVE/CONNECTED',
  rows.every((r) => !['LIVE', 'CONNECTED'].includes(r.status)));

// Exclude the validator's own secret-pattern literal from the scan.
const src = readFileSync('src/function-connection-master.ts', 'utf8')
  .split('\n').filter((l) => !l.includes('secret-shaped') && !l.includes('BEGIN)')).join('\n');
check('source: no secret-shaped values, no network calls',
  !/(sk-[A-Za-z0-9]{8}|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN)/.test(src)
  && !/\bfetch\s*\(|WebSocket\s*\(|EventSource\s*\(/.test(src));

console.log(`counts: total=${counts.total} recorded=${counts.recordedLiveNotRemeasured} `
  + `keyStored=${counts.keyStoredNotConnected} notConnected=${counts.notConnected} `
  + `localOnly=${counts.localOnly} namedProviders=${counts.namedProviders}`);
console.log(`byFamily: ${JSON.stringify(counts.byFamily)}`);
report();
