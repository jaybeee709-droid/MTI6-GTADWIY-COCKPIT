/* Mining Sources / APIs / RPC registry — single home, shared
 * web + Expo mobile (owner Dec 14, 2026: "Get all the real
 * mining source and mining apps apis wireless RPCs all mining
 * stuff"). Feeds Mining Store (Earnings + Crypto) and DEX
 * mining. Every entry DISCOVERED unless probe evidence below
 * says LIVE_PROBED (keyless HTTP 200 + CORS *, probed
 * 2026-12-14 from this workspace; limits UNKNOWN where no
 * rate-limit headers returned). Pool account APIs are
 * KEY_REQUIRED seams — no keys fetched, no sign-ups, no
 * mining execution, no wallet. Guaranteed-return cloud mining
 * is the documented scam shape: flagged, zero catalogued.
 * UNKNOWN never zero; profitability never computed here. */

export type MiningSourceKind =
  | 'NETWORK_API' | 'POOL_PUBLIC_API' | 'POOL_ACCOUNT_API'
  | 'PUBLIC_RPC' | 'MINING_APP' | 'PROFITABILITY_INPUT' | 'AGGREGATOR';

export type MiningSourceState =
  | 'LIVE_PROBED' | 'DISCOVERED' | 'KEY_REQUIRED'
  | 'NOT_MOUNTED' | 'UNREACHABLE_FROM_PROBE';

export interface MiningSource {
  id: string;
  /** Canonical catalogue id in earning-sources / mining-gift-discovery
   *  (Lane mining-refs, 2026-12-15) when this row is a surface of a
   *  catalogued entity (app/API/pool facet). The row keeps its own
   *  probe/auth/endpoint facts; identity lives in the catalogue.
   *  Absent = source-only row with no catalogue entity. */
  catalogueId?: string;
  name: string;
  kind: MiningSourceKind;
  coins: string[];
  officialUrl: string;
  endpoint: string | null;
  auth: 'NONE' | 'API_KEY' | 'ACCOUNT' | 'UNKNOWN';
  state: MiningSourceState;
  probe: string;
  data: string;
  risk: string | null;
}

const P = 'Probed 2026-12-14 keyless with Origin header.';
const LIVE = `${P} HTTP 200, CORS *, no rate-limit headers (limits UNKNOWN).`;

export const MINING_SOURCES: MiningSource[] = [
  // ---- Network / explorer APIs (keyless) ----
  { id: 'mempool-space', name: 'mempool.space', kind: 'NETWORK_API', coins: ['BTC'], officialUrl: 'https://mempool.space/docs/api', endpoint: 'https://mempool.space/api/v1/mining/pools/1w', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'BTC pool distribution, hashrate, difficulty adjustment, fees, tip height', risk: null },
  { id: 'litecoinspace', name: 'Litecoin Space', kind: 'NETWORK_API', coins: ['LTC'], officialUrl: 'https://litecoinspace.org/docs', endpoint: 'https://litecoinspace.org/api/v1/mining/pools/1w', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'LTC pool distribution, mempool, fees, blocks', risk: null },
  { id: 'blockchair-btc', name: 'Blockchair Bitcoin', kind: 'NETWORK_API', coins: ['BTC'], officialUrl: 'https://blockchair.com', endpoint: 'https://api.blockchair.com/bitcoin/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Height, difficulty, circulation, mempool (free tier limits apply)', risk: null },
  { id: 'blockchair-ltc', name: 'Blockchair Litecoin', kind: 'NETWORK_API', coins: ['LTC'], officialUrl: 'https://blockchair.com', endpoint: 'https://api.blockchair.com/litecoin/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Height, difficulty, circulation, mempool', risk: null },
  { id: 'blockchair-doge', name: 'Blockchair Dogecoin', kind: 'NETWORK_API', coins: ['DOGE'], officialUrl: 'https://blockchair.com', endpoint: 'https://api.blockchair.com/dogecoin/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Height, difficulty (retargets every block — timestamp it), circulation', risk: null },
  { id: 'kaspa-api', name: 'Kaspa API', kind: 'NETWORK_API', coins: ['KAS'], officialUrl: 'https://api.kaspa.org/docs', endpoint: 'https://api.kaspa.org/info/blockdag', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'KAS difficulty, DAA score, blockdag info', risk: null },
  { id: 'xmrchain', name: 'xmrchain', kind: 'NETWORK_API', coins: ['XMR'], officialUrl: 'https://xmrchain.net', endpoint: 'https://xmrchain.net/api/networkinfo', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'XMR hash rate, difficulty, height', risk: null },
  { id: 'ergoplatform-api', name: 'Ergo Platform API', kind: 'NETWORK_API', coins: ['ERG'], officialUrl: 'https://api.ergoplatform.com', endpoint: 'https://api.ergoplatform.com/api/v1/info', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'ERG network info, height, difficulty inputs', risk: null },
  { id: 'etc-blockscout', name: 'ETC Blockscout', kind: 'NETWORK_API', coins: ['ETC'], officialUrl: 'https://etc.blockscout.com', endpoint: 'https://etc.blockscout.com/api/v2/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'ETC chain stats, blocks, difficulty inputs', risk: null },
  { id: 'blockstream-esplora', name: 'Blockstream Esplora', kind: 'NETWORK_API', coins: ['BTC'], officialUrl: 'https://github.com/Blockstream/esplora/blob/master/API.md', endpoint: 'https://blockstream.info/api/blocks/tip/height', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'BTC tip height/hash, blocks, fees (no pool aggregation)', risk: null },
  { id: 'blockchain-charts', name: 'Blockchain.com Charts', kind: 'NETWORK_API', coins: ['BTC'], officialUrl: 'https://www.blockchain.com/explorer/charts/hash-rate', endpoint: 'https://api.blockchain.info/charts/hash-rate?format=json', auth: 'NONE', state: 'NOT_MOUNTED', probe: `${P} Not mounted: prior lane found inconsistent values (miners_revenue 0, negative fees, stale height).`, data: 'BTC hashrate/difficulty series (backup only, terms restrict caching)', risk: 'Inconsistent values observed; cross-check before any use' },

  // ---- Pool public APIs (keyless) ----
  { id: 'ocean-pool', name: 'OCEAN Pool', kind: 'POOL_PUBLIC_API', coins: ['BTC'], officialUrl: 'https://ocean.xyz', endpoint: 'https://api.ocean.xyz/v1/pool_stat', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Pool hashrate, network difficulty, blocks; per-address stats by payout address', risk: 'Undocumented API — may change; cache + fallback' },
  { id: '2miners-etc', name: '2Miners ETC', kind: 'POOL_PUBLIC_API', coins: ['ETC'], officialUrl: 'https://etc.2miners.com', endpoint: 'https://etc.2miners.com/api/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Pool hashrate, miners, blocks, network difficulty', risk: null },
  { id: '2miners-rvn', name: '2Miners RVN', kind: 'POOL_PUBLIC_API', coins: ['RVN'], officialUrl: 'https://rvn.2miners.com', endpoint: 'https://rvn.2miners.com/api/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Pool hashrate, miners, blocks, network difficulty', risk: null },
  { id: '2miners-kas', name: '2Miners KAS', kind: 'POOL_PUBLIC_API', coins: ['KAS'], officialUrl: 'https://kas.2miners.com', endpoint: 'https://kas.2miners.com/api/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Pool hashrate, miners, blocks, network difficulty', risk: null },
  { id: '2miners-erg', name: '2Miners ERG', kind: 'POOL_PUBLIC_API', coins: ['ERG'], officialUrl: 'https://erg.2miners.com', endpoint: 'https://erg.2miners.com/api/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Pool hashrate, miners, blocks, network difficulty', risk: null },
  { id: '2miners-zec', name: '2Miners ZEC', kind: 'POOL_PUBLIC_API', coins: ['ZEC'], officialUrl: 'https://zec.2miners.com', endpoint: 'https://zec.2miners.com/api/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Pool hashrate, miners, blocks, network difficulty', risk: null },
  { id: 'herominers-etc', name: 'HeroMiners ETC', kind: 'POOL_PUBLIC_API', coins: ['ETC'], officialUrl: 'https://etc.herominers.com', endpoint: 'https://etc.herominers.com/api/stats', auth: 'NONE', state: 'LIVE_PROBED', probe: `${P} HTTP 200, CORS *.`, data: 'Pool hashrate, miners, blocks, network difficulty', risk: null },
  { id: 'bcmonster', name: 'BCMonster', kind: 'POOL_PUBLIC_API', coins: ['BTC'], officialUrl: 'https://bcmonster.com/api.html', endpoint: 'https://bcmonster.com/api/v1/pool_info/btc', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Small-pool hashrate/workers/fee/network difficulty; CORS documented, poll ≤1/min', risk: 'Small pool; shape example, not a major pool' },
  { id: 'moneroocean', name: 'MoneroOcean', kind: 'POOL_PUBLIC_API', coins: ['XMR'], officialUrl: 'https://moneroocean.stream', endpoint: 'https://moneroocean.stream/api/pool/stats', auth: 'NONE', state: 'DISCOVERED', probe: `${P} HTTP 200, no CORS header — browser-direct not proven; proxy seam only.`, data: 'XMR pool stats, hashrate, miners', risk: null },
  { id: 'supportxmr', name: 'SupportXMR', kind: 'POOL_PUBLIC_API', coins: ['XMR'], officialUrl: 'https://supportxmr.com', endpoint: 'https://supportxmr.com/api/pool/stats', auth: 'NONE', state: 'DISCOVERED', probe: `${P} HTTP 301 redirect; final target/CORS not verified.`, data: 'XMR pool stats (claimed)', risk: null },
  { id: 'herominers-alt', name: 'HeroMiners RVN/ERG/KAS', kind: 'POOL_PUBLIC_API', coins: ['RVN', 'ERG', 'KAS'], officialUrl: 'https://herominers.com', endpoint: null, auth: 'NONE', state: 'UNREACHABLE_FROM_PROBE', probe: `${P} Probe timed out from this egress; not claimed dead.`, data: 'Pool stats per coin subdomain (pattern of ETC leg)', risk: null },
  { id: 'ethermine', name: 'Ethermine / Flypool', kind: 'POOL_PUBLIC_API', coins: ['ETC', 'ZEC'], officialUrl: 'https://ethermine.org', endpoint: 'https://api.ethermine.org/poolStats', auth: 'NONE', state: 'NOT_MOUNTED', probe: `${P} HTTP 403 from this egress.`, data: 'Pool stats (blocked to probe)', risk: null },
  { id: 'nanopool', name: 'Nanopool', kind: 'POOL_PUBLIC_API', coins: ['ETC', 'ZEC', 'XMR'], officialUrl: 'https://nanopool.org', endpoint: null, auth: 'UNKNOWN', state: 'DISCOVERED', probe: `${P} Legacy /v1/eth path HTTP 404; current API shape unverified.`, data: 'Pool/account stats (shape UNKNOWN)', risk: null },
  { id: 'hiveon-pool', catalogueId: 'hive-os', name: 'Hiveon Pool', kind: 'POOL_PUBLIC_API', coins: ['ETC', 'RVN', 'ERG'], officialUrl: 'https://hiveon.net', endpoint: null, auth: 'UNKNOWN', state: 'UNREACHABLE_FROM_PROBE', probe: `${P} Probe timed out; endpoint shape unverified.`, data: 'Pool stats (UNKNOWN)', risk: null },
  { id: 'kaspa-pool', name: 'Kaspa Pool (pool.kaspa.org)', kind: 'POOL_PUBLIC_API', coins: ['KAS'], officialUrl: 'https://pool.kaspa.org', endpoint: null, auth: 'UNKNOWN', state: 'UNREACHABLE_FROM_PROBE', probe: `${P} Probe timed out; API shape unverified.`, data: 'KAS pool stats (UNKNOWN)', risk: null },

  // ---- Pool account APIs (key-required seams, no keys) ----
  { id: 'f2pool-api', name: 'F2Pool API', kind: 'POOL_ACCOUNT_API', coins: ['BTC', 'LTC', 'DOGE'], officialUrl: 'https://api.f2pool.com/v2/doc/en.html', endpoint: 'https://api.f2pool.com/v2/mining_user/get', auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Documented; not probed with credentials (none held).', data: 'Account hashrate, workers, revenue, balance, payments', risk: 'Token can hold WRITE permissions (wallet/withdrawal) — read-only scope required' },
  { id: 'viabtc-api', name: 'ViaBTC Pool API', kind: 'POOL_ACCOUNT_API', coins: ['BTC', 'LTC', 'DOGE'], officialUrl: 'https://github.com/viabtc/viapool_api/wiki', endpoint: 'https://www.viabtc.net/res/openapi/v1/hashrate?coin=BTC', auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Documented; X-API-KEY + mandatory IP whitelist.', data: 'Account/worker hashrate, profit, payments', risk: 'Cloud-hashrate SKU sold separately — not endorsed' },
  { id: 'braiins-api', name: 'Braiins Pool API', kind: 'POOL_ACCOUNT_API', coins: ['BTC'], officialUrl: 'https://academy.braiins.com/braiins-pool/monitoring', endpoint: 'https://pool.braiins.com/stats/json/btc', auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Documented; Pool-Auth-Token header, ~1 req/5s.', data: 'Pool + account hashrate, workers, rewards, FPPS rate', risk: null },
  { id: 'luxor-api', name: 'Luxor Pool API', kind: 'POOL_ACCOUNT_API', coins: ['BTC', 'LTC', 'DOGE'], officialUrl: 'https://docs.luxor.tech', endpoint: null, auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Documented Bearer key; real base host UNKNOWN from fetched docs.', data: 'Pool hashrate, workers, hashprice, subaccounts', risk: null },
  { id: 'antpool-api', name: 'AntPool API', kind: 'POOL_ACCOUNT_API', coins: ['BTC', 'LTC', 'DOGE'], officialUrl: 'https://www.antpool.com/userApiGuide', endpoint: null, auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Account key+secret documented; claimed public JSON paths unverified.', data: 'Account/worker/earnings; pool share via mempool.space attribution', risk: 'Cloud-hashrate SKU sold separately — not endorsed' },
  { id: 'foundry-api', name: 'Foundry USA Pool', kind: 'POOL_ACCOUNT_API', coins: ['BTC'], officialUrl: 'https://www.foundryusapool.com', endpoint: null, auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Official public endpoint UNKNOWN; third-party claims unverified, not registered as fact.', data: 'Account hashrate/earnings (institutional)', risk: null },
  { id: 'litecoinpool-api', name: 'LitecoinPool.org API', kind: 'POOL_ACCOUNT_API', coins: ['LTC', 'DOGE'], officialUrl: 'https://www.litecoinpool.org/help', endpoint: null, auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Personal read-only API key documented; public totals JSON UNKNOWN.', data: 'Merged LTC+DOGE rewards, hashrate, workers (never sum merged hashrate)', risk: null },
  { id: 'nicehash-api', catalogueId: 'nicehash', name: 'NiceHash API', kind: 'POOL_ACCOUNT_API', coins: ['BTC'], officialUrl: 'https://www.nicehash.com/docs', endpoint: 'https://api2.nicehash.com/main/api/v2/public/service/flags', auth: 'API_KEY', state: 'KEY_REQUIRED', probe: `${P} Public flags endpoint HTTP 403 from this egress.`, data: 'Hashrate marketplace orders, mining stats, balances (account)', risk: 'Marketplace, not a pool; owner account required' },

  // ---- Public RPC (wireless/remote node access) ----
  { id: 'publicnode-btc-rpc', name: 'PublicNode BTC RPC', kind: 'PUBLIC_RPC', coins: ['BTC'], officialUrl: 'https://publicnode.com', endpoint: 'https://bitcoin-rpc.publicnode.com', auth: 'NONE', state: 'DISCOVERED', probe: `${P} HTTP 301; JSON-RPC POST not exercised.`, data: 'getblockchaininfo/getmininginfo/getdifficulty (claimed)', risk: 'Trusting a stranger node; cross-check ≥2 sources; never send secrets' },
  { id: 'nownodes-btc-rpc', name: 'NOWNodes public BTC', kind: 'PUBLIC_RPC', coins: ['BTC'], officialUrl: 'https://nownodes.io', endpoint: 'https://public-btc.nownodes.io', auth: 'NONE', state: 'DISCOVERED', probe: 'Survey-reported keyless 5 req/s; not probed this lane.', data: 'BTC JSON-RPC read methods', risk: 'Stranger node; cross-check' },
  { id: 'tatum-gateway-rpc', name: 'Tatum gateway BTC/LTC', kind: 'PUBLIC_RPC', coins: ['BTC', 'LTC'], officialUrl: 'https://tatum.io', endpoint: 'https://bitcoin-mainnet.gateway.tatum.io', auth: 'NONE', state: 'DISCOVERED', probe: 'Survey-reported keyless 5 req/min shared; keyed tiers above.', data: 'BTC/LTC JSON-RPC + REST', risk: 'Shared keyless quota; stranger node' },
  { id: 'rpcnode-public', name: 'RpcNode public endpoints', kind: 'PUBLIC_RPC', coins: ['BTC', 'LTC', 'DOGE'], officialUrl: 'https://rpcnode.dev', endpoint: 'https://public-bitcoin-mainnet.rpcnode.dev', auth: 'NONE', state: 'DISCOVERED', probe: 'Survey-reported keyless 5 req/s read-only.', data: 'Chain info, block hashes, fees (no broadcast)', risk: 'Stranger node; cross-check' },
  { id: 'own-node-rpc', name: 'Owner node RPC', kind: 'PUBLIC_RPC', coins: ['BTC', 'LTC', 'DOGE', 'XMR', 'KAS'], officialUrl: 'https://bitcoin.org/en/download', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Owner-supplied node URL seam; nothing connected.', data: 'Full JSON-RPC from owner hardware (bitcoind 8332, litecoind 9332, dogecoind 22555)', risk: 'Only trustless RPC; credentials stay owner-side, never in app' },
  { id: 'quicknode-getblock-rpc', name: 'QuickNode / GetBlock RPC', kind: 'PUBLIC_RPC', coins: ['BTC', 'LTC', 'DOGE', 'ETC'], officialUrl: 'https://www.quicknode.com', endpoint: null, auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Token-in-URL private endpoints; no sign-up under current gates.', data: 'Hosted JSON-RPC, higher limits', risk: 'Token in URL is a secret; Netlify env only' },

  // ---- Mining apps (Mining Store shelf; owner joins himself) ----
  { id: 'nicehash-app', catalogueId: 'nicehash', name: 'NiceHash Miner', kind: 'MINING_APP', coins: ['BTC'], officialUrl: 'https://www.nicehash.com', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Catalogued in Mining Store discovery (sibling lane).', data: 'Sells hashrate, paid BTC; owner installs/joins himself', risk: 'Earnings vary; never guaranteed' },
  { id: 'kryptex-app', catalogueId: 'kryptex', name: 'Kryptex', kind: 'MINING_APP', coins: ['BTC', 'USDT', 'ETH', 'LTC'], officialUrl: 'https://www.kryptex.com', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Catalogued in Mining Store discovery; official Android miner stated ~$0.50–$1/mo.', data: 'Idle-PC mining, gift cards; owner joins himself', risk: 'Low stated yield; electricity cost UNKNOWN' },
  { id: 'unmineable-app', catalogueId: 'unmineable', name: 'unMineable', kind: 'MINING_APP', coins: ['BTC', 'ETH', 'DOGE'], officialUrl: 'https://unmineable.com', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Catalogued with eligibility flag in Mining Store discovery.', data: 'Mine one coin, paid in chosen coin', risk: 'Anonymous operator; terms reported to exclude US persons — excluded from joinable count' },
  { id: 'salad-app', catalogueId: 'salad', name: 'Salad', kind: 'MINING_APP', coins: ['USD'], officialUrl: 'https://salad.com', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Catalogued as compute rental, explicitly not mining.', data: 'Idle-PC AI/compute rental, gift cards/PayPal', risk: 'Not mining; earnings vary' },
  { id: 'honeygain-app', catalogueId: 'honeygain', name: 'Honeygain', kind: 'MINING_APP', coins: ['USD', 'JMPT'], officialUrl: 'https://www.honeygain.com', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Catalogued as bandwidth share.', data: 'Bandwidth sharing, PayPal/gift cards/crypto via JumpTask', risk: 'Not mining; sharing connection has ToS/privacy tradeoffs' },
  { id: 'pi-network-app', catalogueId: 'pi-network', name: 'Pi Network', kind: 'MINING_APP', coins: ['PI'], officialUrl: 'https://minepi.com', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Catalogued as social-mining claim.', data: 'Phone tap-to-earn claim; KYC + migration gates', risk: 'No proof-of-work on phone; value/liquidity not established here' },
  { id: 'brave-rewards-app', catalogueId: 'brave-rewards', name: 'Brave Rewards', kind: 'MINING_APP', coins: ['BAT'], officialUrl: 'https://brave.com/rewards', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Catalogued as browser rewards.', data: 'BAT for opt-in ads', risk: 'Not mining' },
  { id: 'rollercoin-app', catalogueId: 'rollercoin', name: 'RollerCoin', kind: 'MINING_APP', coins: ['BTC', 'ETH', 'DOGE'], officialUrl: 'https://rollercoin.com', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Catalogued as game mining sim.', data: 'Simulated power, real crypto pools, high minimums', risk: 'Game; withdrawal minimums high' },

  // ---- Profitability inputs / aggregators ----
  { id: 'whattomine', name: 'WhatToMine', kind: 'PROFITABILITY_INPUT', coins: ['BTC', 'ETC', 'RVN', 'ERG', 'KAS', 'ZEC'], officialUrl: 'https://whattomine.com', endpoint: 'https://whattomine.com/coins.json', auth: 'NONE', state: 'NOT_MOUNTED', probe: `${P} HTTP 200, no CORS header; profitability assumptions not ours.`, data: 'Coin difficulty/reward/price inputs', risk: 'Profitability needs owner electricity/hardware — UNKNOWN, never zero' },
  { id: 'minerstat', name: 'Minerstat', kind: 'PROFITABILITY_INPUT', coins: ['BTC', 'ETC', 'KAS', 'XMR'], officialUrl: 'https://minerstat.com', endpoint: 'https://api.minerstat.com/v2/coins', auth: 'API_KEY', state: 'KEY_REQUIRED', probe: `${P} HTTP 401 keyless.`, data: 'Coin/network/profitability inputs, rig monitoring', risk: null },
  { id: 'miningpoolstats', name: 'MiningPoolStats.stream', kind: 'AGGREGATOR', coins: ['BTC', 'LTC', 'DOGE', 'KAS', 'XMR', 'ETC'], officialUrl: 'https://miningpoolstats.stream', endpoint: null, auth: 'NONE', state: 'NOT_MOUNTED', probe: `${P} Data file HTTP 403; no public API docs. Human reference only.`, data: 'Declared pool hashrate/share/miners (declared ≠ block-attributed)', risk: 'Scraping terms UNKNOWN; never merge declared with attributed series' },
  { id: 'hashrate-index', name: 'Hashrate Index (Luxor)', kind: 'AGGREGATOR', coins: ['BTC'], officialUrl: 'https://hashrateindex.com', endpoint: 'https://api.hashrateindex.com', auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Documented X-Hi-Api-Key; not probed with credentials.', data: 'Network hashrate, hashprice, hashcost', risk: null },
  { id: 'coingecko-price', name: 'CoinGecko price input', kind: 'PROFITABILITY_INPUT', coins: ['BTC', 'LTC', 'DOGE', 'KAS', 'XMR', 'ETC'], officialUrl: 'https://www.coingecko.com', endpoint: 'https://api.coingecko.com/api/v3/ping', auth: 'NONE', state: 'LIVE_PROBED', probe: LIVE, data: 'Price input only; keyed seam exists in API panel', risk: 'Price ≠ profit; costs UNKNOWN' },
  { id: 'k1pool', name: 'K1Pool API', kind: 'POOL_PUBLIC_API', coins: ['KAS'], officialUrl: 'https://k1pool.com/api', endpoint: 'https://k1pool.com/api/stats/kaspa', auth: 'NONE', state: 'DISCOVERED', probe: 'Probed 2026-12-14: HTTP 200, no CORS header seen; documented no key/sign-up. Other pool slugs UNKNOWN.', data: 'Pool hashrate, miners, luck, network difficulty, blocks, payouts', risk: null },
  { id: 'ravencoin-explorer', name: 'Ravencoin Explorer API', kind: 'NETWORK_API', coins: ['RVN'], officialUrl: 'https://api.ravencoinexplorer.com/docs.html', endpoint: 'https://api.ravencoinexplorer.com/api/v1/status', auth: 'NONE', state: 'DISCOVERED', probe: 'Probed 2026-12-14: HTTP 200, no CORS header seen; docs claim public + CORS GET + fair-use 429 backoff.', data: 'Node state, difficulty, latest blocks, address balance/UTXOs', risk: 'Official project status of explorer UNKNOWN' },
  { id: 'etc-blockscout-rpc', name: 'ETC Blockscout RPC', kind: 'PUBLIC_RPC', coins: ['ETC'], officialUrl: 'https://ethereumclassic.com/build/api', endpoint: 'https://etc.blockscout.com/api/eth-rpc', auth: 'NONE', state: 'DISCOVERED', probe: 'Probed 2026-12-14: GET HTTP 400 (JSON-RPC POST endpoint), CORS *. Former etc.rivet.link reported offline Aug 2026 — not registered.', data: 'EVM JSON-RPC chain 61: blocks, balances, txs', risk: 'Third-party operated; stranger node' },
  { id: 'kas-fyi', name: 'Kaspa Developer Platform (kas.fyi)', kind: 'NETWORK_API', coins: ['KAS'], officialUrl: 'https://docs.kas.fyi/authentication', endpoint: 'https://api.kas.fyi', auth: 'API_KEY', state: 'KEY_REQUIRED', probe: 'Documented x-api-key; probe HTTP 525 keyless.', data: 'Address/tx/token data (broader claims unverified)', risk: null },
  { id: 'miningrigrentals', catalogueId: 'miningrigrentals', name: 'MiningRigRentals', kind: 'MINING_APP', coins: ['BTC'], officialUrl: 'https://www.miningrigrentals.com/helpcenter/API', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'API v2 documented, 100 req/min/IP; exact endpoints UNKNOWN from fetched text.', data: 'Hashrate/rig rental marketplace; list own rigs (earn) or rent (spend)', risk: 'Renting = prepaid spend, never projected profit; custodial deposit' },
  { id: 'kryptex-pool', catalogueId: 'kryptex', name: 'Kryptex Pool', kind: 'POOL_PUBLIC_API', coins: ['BTC'], officialUrl: 'https://pool.kryptex.com', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Documented PPS+/PROP/SOLO by coin, hourly payout; public stats API UNKNOWN.', data: 'Direct-to-wallet or account auto-convert mining', risk: 'Direct-mode wallet address cannot be changed; mine to personal wallet' },
  { id: 'hashrate-no', name: 'hashrate.no', kind: 'PROFITABILITY_INPUT', coins: ['ETC', 'RVN', 'ERG', 'KAS'], officialUrl: 'https://www.hashrate.no/gpus', endpoint: null, auth: 'NONE', state: 'NOT_MOUNTED', probe: 'No API found; human cross-check only, estimates swing between crawls.', data: 'GPU yield/revenue/profit estimates at stated $/kWh', risk: 'Estimate only; timestamp + electricity assumption mandatory' },
  { id: 'coinwarz', name: 'CoinWarz', kind: 'PROFITABILITY_INPUT', coins: ['BTC', 'LTC', 'DOGE'], officialUrl: 'https://www.coinwarz.com', endpoint: null, auth: 'UNKNOWN', state: 'NOT_MOUNTED', probe: 'API status UNKNOWN/possibly defunct; narrow coin set.', data: 'PoW profitability calculator (subsidy only, excl. tx fees)', risk: 'Estimate only; understates revenue vs fee-inclusive sources' },
  // ---- Discovery hunt 2026-12-21 (owner: add them; DISCOVERED, easy keyless/own-hardware first, signups HELD — owner joins himself, no accounts created) ----
  { id: 'powmachina', catalogueId: 'powmachina', name: 'PowMachina', kind: 'MINING_APP', coins: ['POWM'], officialUrl: 'https://asic.tools/en/news/powmachina-december21-mainnet-cpu-gpu-launch-node-update/', endpoint: null, auth: 'UNKNOWN', state: 'DISCOVERED', probe: 'Hunt 2026-12-21: mainnet opened 2026-12-21; official site URL not verified — link is reporting, verify before download.', data: 'New PoW L1, CPU+GPU dual lane, paid POWM to own wallet', risk: 'Hours-old network, zero liquidity, no audit; checksums only' },
  { id: 'nember', catalogueId: 'nember', name: 'Nember', kind: 'MINING_APP', coins: ['NEMB'], officialUrl: 'https://nember.org/', endpoint: null, auth: 'UNKNOWN', state: 'DISCOVERED', probe: 'Hunt 2026-12-21: mainnet since 2026-12-02, GPU 4GB cards, checksums published.', data: 'GPU PoW (KawPow variant), paid NEMB to own wallet', risk: 'New network, liquidity UNKNOWN, electricity not counted' },
  { id: 'shine', catalogueId: 'shine', name: 'Shine', kind: 'MINING_APP', coins: ['SHINE'], officialUrl: 'https://asksim.ai/shine/', endpoint: null, auth: 'UNKNOWN', state: 'DISCOVERED', probe: 'Hunt 2026-12-21: mainnet 2026-12-05, unsigned Windows miner.', data: 'Small scrypt PoW coin, paid SHINE to own wallet', risk: 'HIGH RISK watchlist: unsigned binary, zero market/liquidity' },
  { id: 'rabid-pool', name: 'Rabid Pool', kind: 'POOL_PUBLIC_API', coins: ['BTC', 'LTC', 'KAS', 'XMR', 'ETC', 'DOGE'], officialUrl: 'https://pool.rabidmining.com/', endpoint: null, auth: 'UNKNOWN', state: 'DISCOVERED', probe: 'Hunt 2026-12-21: 1% fee PPLNS/SOLO pool; public API shape UNKNOWN.', data: 'Pool mining, payout coin choice, to own address', risk: 'Smaller pool, custodial until threshold, experimental coins extreme risk' },
  { id: 'paraloncloud', catalogueId: 'paraloncloud', name: 'ParalonCloud', kind: 'MINING_APP', coins: ['USDC'], officialUrl: 'https://paraloncloud.com/llms.txt', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Hunt 2026-12-21: DePIN GPU rental docs; not mining, not cloud-mining contracts.', data: 'Rent out idle NVIDIA GPU, keep 80%, USDC on Solana', risk: 'Young platform, demand UNKNOWN, monthly manual payout window; points are not money; signup HELD' },
  { id: 'octaspace-hosting', catalogueId: 'octaspace-hosting', name: 'OctaSpace Hosting', kind: 'MINING_APP', coins: ['USDC'], officialUrl: 'https://docs.octa.space/hosting/overview', endpoint: null, auth: 'ACCOUNT', state: 'DISCOVERED', probe: 'Hunt 2026-12-21: hosting docs updated 2026-12-19; compute rental, not mining.', data: 'Rent out GPU/CPU node, keep 85%, USDC on Base weekly', risk: 'Strangers run containers on your machine; demand/electricity UNKNOWN; signup HELD' },
];

export const MINING_CLOUD_WARNING = {
  catalogued: 0,
  rule: 'Guaranteed/fixed ROI cloud mining is flagged, never catalogued: real mining income moves with price, difficulty and electricity. No verifiable pool worker or on-chain payout = not an earning source.',
};

export function miningSourcesSummary() {
  const byKind: Record<string, number> = {};
  const byState: Record<string, number> = {};
  for (const s of MINING_SOURCES) {
    byKind[s.kind] = (byKind[s.kind] ?? 0) + 1;
    byState[s.state] = (byState[s.state] ?? 0) + 1;
  }
  return { total: MINING_SOURCES.length, byKind, byState, cloudCatalogued: MINING_CLOUD_WARNING.catalogued };
}

export function miningSourcesByKind(kind: MiningSourceKind): MiningSource[] {
  return MINING_SOURCES.filter((s) => s.kind === kind);
}
