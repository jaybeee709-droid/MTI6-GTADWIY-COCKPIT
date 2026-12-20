/* Live Connections — cover-the-platform wave (owner Dec 20, 2026:
 * "cover what we miss in the entire platform… get all the data we
 * need… live rpc wireless api sockets and all… especially dex/crypto…
 * each screen get their function… free route no credit card sign ins").
 *
 * FREE / NO-CARD ONLY. Everything wired here is keyless public:
 * browser-direct WebSocket sockets (connect on owner tap only, never
 * auto-connect, disconnect anytime), DEX search/trending/yields REST,
 * and the per-screen function map for all 25 screens. Sockets are
 * observation only — no orders, no signing, CAN_EXECUTE=false.
 * A socket is LIVE only after a real message with a timestamp;
 * silence/failure = NO_DATA/ERROR, never a fabricated price, never $0.
 * Own denominator: not the 32 keyless feeds, not 84+7 API panel,
 * not RPC catalog 15/21 — overlap named, never double-counted. */
export type ConnState = 'LIVE' | 'CONNECTING' | 'NO_DATA' | 'ERROR' | 'OFF';
export interface SocketDef {
  id: string; label: string; url: string; subscribe: string | null;
  attribution: string; parse: (j: any) => string | null;
}
const n = (v: unknown, d = 2) => {
  const x = Number(v);
  return Number.isFinite(x) ? x.toLocaleString('en-US', { maximumFractionDigits: d }) : null;
};
export const PUBLIC_SOCKETS: SocketDef[] = [
  { id: 'kraken-ws', label: 'Kraken socket — BTC/USD ticker', url: 'wss://ws.kraken.com/v2',
    subscribe: JSON.stringify({ method: 'subscribe', params: { channel: 'ticker', symbol: ['BTC/USD'] } }),
    attribution: 'Kraken public WebSocket v2 (keyless)',
    parse: j => { const d = j?.data?.[0]; return d?.last != null ? `$${n(d.last)} BTC/USD · bid $${n(d.bid)} · ask $${n(d.ask)}` : null; } },
  { id: 'coinbase-ws', label: 'Coinbase socket — BTC-USD ticker', url: 'wss://ws-feed.exchange.coinbase.com',
    subscribe: JSON.stringify({ type: 'subscribe', product_ids: ['BTC-USD'], channels: ['ticker'] }),
    attribution: 'Coinbase Exchange public WebSocket (keyless)',
    parse: j => j?.type === 'ticker' && j?.price ? `$${n(j.price)} BTC-USD · 24h vol ${n(j.volume_24h, 0) ?? 'NO_DATA'}` : null },
  { id: 'binanceus-ws', label: 'Binance US socket — BTC/USD ticker', url: 'wss://stream.binance.us:9443/ws/btcusd@ticker',
    subscribe: null, attribution: 'Binance US public WebSocket (keyless)',
    parse: j => j?.c ? `$${n(j.c)} BTC/USD · 24h ${n(j.P)}%` : null },
  { id: 'bitstamp-ws', label: 'Bitstamp socket — BTC/USD trades', url: 'wss://ws.bitstamp.net',
    subscribe: JSON.stringify({ event: 'bts:subscribe', data: { channel: 'live_trades_btcusd' } }),
    attribution: 'Bitstamp public WebSocket (keyless)',
    parse: j => j?.event === 'trade' && j?.data?.price != null ? `$${n(j.data.price)} BTC/USD trade · ${n(j.data.amount, 4) ?? 'NO_DATA'} BTC` : null },
  { id: 'mempool-ws', label: 'mempool.space socket — Bitcoin blocks/fees', url: 'wss://mempool.space/api/v1/ws',
    subscribe: JSON.stringify({ action: 'want', data: ['blocks', 'mempool-blocks', 'stats'] }),
    attribution: 'mempool.space public WebSocket (keyless)',
    parse: j => j?.block?.height ? `Block ${n(j.block.height, 0)} · txs ${n(j.block.tx_count, 0) ?? 'NO_DATA'}`
      : Array.isArray(j?.mempoolBlocks) && j.mempoolBlocks[0] ? `Next block fee ~${n(j.mempoolBlocks[0].medianFee, 1) ?? 'NO_DATA'} sat/vB median` : null },
  { id: 'hyperliquid-ws', label: 'Hyperliquid socket — all mids', url: 'wss://api.hyperliquid.xyz/ws',
    subscribe: JSON.stringify({ method: 'subscribe', subscription: { type: 'allMids' } }),
    attribution: 'Hyperliquid public WebSocket (keyless, observation only)',
    parse: j => { const m = j?.data?.mids; return m?.BTC ? `BTC mid $${n(m.BTC)} · ETH mid $${n(m.ETH) ?? 'NO_DATA'} · ${Object.keys(m).length} markets` : null; } },
];

/* DEX / Crypto live REST beyond the 32 feeds: search any token,
 * trending pools per network, top yield pools, prediction markets.
 * Probe-verified 2026-12-20 (DexScreener boosts, DefiLlama yields,
 * Polymarket gamma answered keyless); browser CORS failure in the
 * owner's browser surfaces as ERROR with reason, never hidden. */
export interface DexReading { state: 'LIVE' | 'NO_DATA' | 'ERROR'; value: string; fetchedAt: string | null }
async function getJson(url: string, fetchFn: typeof fetch): Promise<any> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetchFn(url, { signal: ctl.signal, headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}
const err = (e: unknown): DexReading => ({ state: 'ERROR',
  value: `Fetch failed (${e instanceof Error ? e.message : 'unknown'}) — NO_DATA until it answers`, fetchedAt: null });
export async function dexSearch(q: string, fetchFn: typeof fetch = fetch): Promise<DexReading> {
  const query = q.trim().slice(0, 80);
  if (!query) return { state: 'NO_DATA', value: 'Type a token name or address first', fetchedAt: null };
  try {
    const j = await getJson(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`, fetchFn);
    const pairs = Array.isArray(j?.pairs) ? j.pairs.slice(0, 5) : [];
    if (!pairs.length) return { state: 'NO_DATA', value: `No DEX pairs found for “${query}” — recorded empty, not guessed`, fetchedAt: new Date().toISOString() };
    return { state: 'LIVE', fetchedAt: new Date().toISOString(), value: pairs.map((p: any) =>
      `${p.baseToken?.symbol ?? '?'} on ${p.dexId ?? 'DEX'} (${p.chainId ?? '?'}) $${n(p.priceUsd, 6) ?? 'NO_DATA'} · liq $${n(p.liquidity?.usd, 0) ?? 'NO_DATA'} · 24h ${n(p.priceChange?.h24) ?? 'NO_DATA'}%`).join('  |  ') };
  } catch (e) { return err(e); }
}
export const DEX_NETWORKS = ['base', 'ethereum', 'solana', 'bsc', 'arbitrum', 'polygon_pos'] as const;
export async function dexTrending(network: string, fetchFn: typeof fetch = fetch): Promise<DexReading> {
  const net = (DEX_NETWORKS as readonly string[]).includes(network) ? network : 'base';
  try {
    const j = await getJson(`https://api.geckoterminal.com/api/v2/networks/${net}/trending_pools?page=1`, fetchFn);
    const pools = Array.isArray(j?.data) ? j.data.slice(0, 5) : [];
    if (!pools.length) return { state: 'NO_DATA', value: `No trending pools returned for ${net}`, fetchedAt: new Date().toISOString() };
    return { state: 'LIVE', fetchedAt: new Date().toISOString(), value: pools.map((p: any) =>
      `${p.attributes?.name ?? 'pool'} $${n(p.attributes?.base_token_price_usd, 6) ?? 'NO_DATA'} · 24h vol $${n(p.attributes?.volume_usd?.h24, 0) ?? 'NO_DATA'}`).join('  |  ') };
  } catch (e) { return err(e); }
}
export async function dexYields(fetchFn: typeof fetch = fetch): Promise<DexReading> {
  try {
    const j = await getJson('https://yields.llama.fi/pools', fetchFn);
    const pools = Array.isArray(j?.data) ? j.data.filter((p: any) => p.tvlUsd > 1e8 && p.apy > 0).slice(0, 5) : [];
    if (!pools.length) return { state: 'NO_DATA', value: 'Yield pool list came back empty', fetchedAt: new Date().toISOString() };
    return { state: 'LIVE', fetchedAt: new Date().toISOString(), value: pools.map((p: any) =>
      `${p.project} ${p.symbol} (${p.chain}) ${n(p.apy)}% APY · TVL $${n(p.tvlUsd / 1e9)}B`).join('  |  ') };
  } catch (e) { return err(e); }
}
export async function predictionMarkets(fetchFn: typeof fetch = fetch): Promise<DexReading> {
  try {
    const j = await getJson('https://gamma-api.polymarket.com/markets?limit=5&active=true&closed=false&order=volume24hr&ascending=false', fetchFn);
    const ms = Array.isArray(j) ? j.slice(0, 5) : [];
    if (!ms.length) return { state: 'NO_DATA', value: 'No active prediction markets returned', fetchedAt: new Date().toISOString() };
    return { state: 'LIVE', fetchedAt: new Date().toISOString(), value: ms.map((m: any) =>
      `${String(m.question ?? 'market').slice(0, 70)} — 24h vol $${n(m.volume24hr, 0) ?? 'NO_DATA'}`).join('  |  ') };
  } catch (e) { return err(e); }
}

/* Per-screen function map — all 25 screens, what each one DOES and
 * where its live data comes from (or honestly why not yet). */
export type ScreenTruth = 'LIVE_KEYLESS' | 'LOCAL_FUNCTION' | 'MIXED' | 'OWNER_GATED';
export interface ScreenFunction { id: string; label: string; fn: string; live: string; truth: ScreenTruth }
export const SCREEN_FUNCTIONS: ScreenFunction[] = [
  { id: 'globe', label: 'World Map', fn: 'Globe, zoom layers, landmarks, free-roam entry', live: 'Open-Meteo/USGS/NWS/ISS keyless feeds', truth: 'MIXED' },
  { id: 'crypto', label: 'Crypto World', fn: 'DEX58 families, paper arena, strategy, intel', live: 'DexScreener/GeckoTerminal/DefiLlama/RPC heads', truth: 'LIVE_KEYLESS' },
  { id: 'earnings', label: 'Earnings World', fn: 'Earning queue, walkthroughs, ledger (NO_DATA never $0)', live: 'Owner-joined accounts only; balances never invented', truth: 'OWNER_GATED' },
  { id: 'gtadwiy', label: 'GTADWIY', fn: 'Free roam, combat, living town, spawn, command center', live: 'Game simulation; real weather feed labelled separate', truth: 'LOCAL_FUNCTION' },
  { id: 'bots', label: 'Bot Operations', fn: 'Roster 20, missions, runtime, heartbeat truth', live: 'Local runtime; cloud workers NOT_CONNECTED', truth: 'LOCAL_FUNCTION' },
  { id: 'wallet', label: 'Urban Wallet', fn: 'Watch-only wallet pipeline, prepare-only', live: 'Keyless RPC heads; connection is owner gate', truth: 'OWNER_GATED' },
  { id: 'opportunities', label: 'Opportunities', fn: 'Discovery queues, earning/mining candidates', live: 'Keyless feeds + DISCOVERED≠VERIFIED labels', truth: 'MIXED' },
  { id: 'positions', label: 'Positions & Assets', fn: 'Paper positions, asset registry', live: 'Paper prices keyless; real holdings NO_DATA', truth: 'MIXED' },
  { id: 'encyclopedia', label: 'Encyclopedia', fn: '2,784 records UNVERIFIED, search/browse', live: 'Local records; promotion needs owner ruling', truth: 'LOCAL_FUNCTION' },
  { id: 'security', label: 'Security World', fn: 'Angel oversight, audit, honesty gates', live: 'Local checks; no external scan without owner', truth: 'LOCAL_FUNCTION' },
  { id: 'settings', label: 'Settings World', fn: 'Design, Bot Lab, STAR App, controls, voices', live: 'Device-local persisted settings', truth: 'LOCAL_FUNCTION' },
  { id: 'cockpit-status', label: 'Cockpit Status', fn: 'Counts truth, bundle, health readouts', live: 'Derived local counts, sweep pinned', truth: 'LOCAL_FUNCTION' },
  { id: 'knowledge', label: 'Knowledge', fn: 'Knowledge layer domains, search', live: 'GBIF/HN/Snapshot keyless + local layer', truth: 'MIXED' },
  { id: 'mission-tasks', label: 'Mission Control Tasks', fn: 'Task queue, failover mission sim', live: 'Local queue + checkpoint recovery sim', truth: 'LOCAL_FUNCTION' },
  { id: 'mission-projects', label: 'Mission Control Projects', fn: 'Project lanes and pipeline states', live: 'Local records', truth: 'LOCAL_FUNCTION' },
  { id: 'resource-tracker', label: 'Resource Tracker', fn: 'Cloud slots 17/0 connected, failover sim', live: 'Simulated until owner connects providers', truth: 'OWNER_GATED' },
  { id: 'crypto-market', label: 'Crypto Market', fn: 'Prices, DEX search/trending, yields, sockets', live: 'Coinbase/Kraken/BinanceUS + WS sockets keyless', truth: 'LIVE_KEYLESS' },
  { id: 'bot-profile', label: 'Bot Profile', fn: 'Per-bot identity, look, voice, practice', live: 'Local profiles; drills NO_DATA scores honest', truth: 'LOCAL_FUNCTION' },
  { id: 'operations', label: 'Operations', fn: 'Toolbox 32, Strategy Box 42, practice 84', live: 'Tool Router grant-null until owner confirms', truth: 'MIXED' },
  { id: 'accounts-finance', label: 'Accounts & Finance', fn: 'Pinned Cash App/PayPal/Chime NOT_CONNECTED', live: 'Official links only; connecting is owner gate', truth: 'OWNER_GATED' },
  { id: 'web-bot-work', label: 'Web — Bot Work', fn: 'Browser CC, extensions 33, catalog 48', live: 'Official links; bots prepare-only', truth: 'MIXED' },
  { id: 'data-analytics', label: 'Data Analytics', fn: 'Graphs over feeds/paper/counts', live: 'Keyless feeds + local series, gaps = NO_DATA', truth: 'MIXED' },
  { id: 'crypto-workspaces', label: 'Crypto Workspaces', fn: 'Per-family DEX workspaces', live: 'DexScreener/GeckoTerminal/RPC keyless', truth: 'LIVE_KEYLESS' },
  { id: 'money-radar', label: 'Money Radar', fn: 'Opportunity radar D-1–D-9 PREPARED terminal', live: 'Keyless signals; expansion needs ruling', truth: 'MIXED' },
  { id: 'opportunity-dashboard', label: 'Opportunity Dashboard', fn: 'Ranked candidates with risk flags', live: 'DISCOVERED labels; verified 0 honest', truth: 'MIXED' },
];

/* API shopping list — what to get next, free route, no credit card.
 * WIRED_KEYLESS = already live, nothing to get. FREE_SIGNUP_NO_CARD =
 * owner taps sign-up himself one by one, key stays his hands.
 * AVOID_CARD = asks for a card / paid — skip on the free route. */
export type ApiRoute = 'WIRED_KEYLESS' | 'FREE_SIGNUP_NO_CARD' | 'AVOID_CARD';
export interface ApiNeed { name: string; gives: string; route: ApiRoute; note: string }
export const API_SHOPPING_LIST: ApiNeed[] = [
  { name: 'DexScreener + GeckoTerminal', gives: 'DEX pairs, trending, search every chain', route: 'WIRED_KEYLESS', note: 'Live now, no account' },
  { name: 'DefiLlama (TVL/yields/stablecoins)', gives: 'Protocol TVL, yield pools, chain data', route: 'WIRED_KEYLESS', note: 'Live now, no account' },
  { name: 'Public RPCs (15 chains/21 endpoints)', gives: 'Block/slot heads, watch-only reads', route: 'WIRED_KEYLESS', note: 'Live now; more chains = more public endpoints' },
  { name: 'Exchange sockets (Kraken/Coinbase/Binance US/Bitstamp/Hyperliquid)', gives: 'Streaming prices', route: 'WIRED_KEYLESS', note: 'Tap-to-connect in Live Feeds' },
  { name: 'mempool.space + Blockstream', gives: 'Bitcoin fees, blocks, tx watch', route: 'WIRED_KEYLESS', note: 'Live now' },
  { name: 'Jupiter + Raydium (Solana)', gives: 'SOL DEX prices/pools, quote prep', route: 'WIRED_KEYLESS', note: 'Live now; swap stays owner-signed' },
  { name: 'GoPlus + Honeypot.is', gives: 'Token safety checks', route: 'WIRED_KEYLESS', note: 'Live now' },
  { name: 'Polymarket Gamma', gives: 'Prediction markets read-only', route: 'WIRED_KEYLESS', note: 'Live now; trading never automated' },
  { name: 'Open-Meteo/NWS/USGS/NOAA/NASA', gives: 'Weather, alerts, quakes, tides, space', route: 'WIRED_KEYLESS', note: 'Live now' },
  { name: 'CoinGecko Demo key', gives: 'Broader coin market data, higher limits', route: 'FREE_SIGNUP_NO_CARD', note: 'Free demo tier; owner sign-up tap' },
  { name: 'Etherscan/Basescan/Arbiscan keys', gives: 'Explorer tx/token history per chain', route: 'FREE_SIGNUP_NO_CARD', note: 'Free keys; owner sign-up tap each' },
  { name: 'Helius (Solana)', gives: 'Solana RPC + webhooks free tier', route: 'FREE_SIGNUP_NO_CARD', note: 'Free tier; owner sign-up tap' },
  { name: 'Alchemy / Infura free tier', gives: 'Reliable multi-chain RPC + websockets', route: 'FREE_SIGNUP_NO_CARD', note: 'Free tier exists; verify no card at sign-up' },
  { name: 'Finnhub free key', gives: 'Stock quotes/news (WS relay seam ready)', route: 'FREE_SIGNUP_NO_CARD', note: 'Relay built; key + deploy are owner taps' },
  { name: 'Alpha Vantage / Twelve Data free', gives: 'Stock/FX history', route: 'FREE_SIGNUP_NO_CARD', note: 'Free keys, low daily limits' },
  { name: 'GitHub token (own repo)', gives: 'Repo/activity intelligence', route: 'FREE_SIGNUP_NO_CARD', note: 'Owner creates in his GitHub settings' },
  { name: 'Cloudflare account (free)', gives: 'Workers cron, gateway, failover controller', route: 'FREE_SIGNUP_NO_CARD', note: 'Free plan; no card for Workers free' },
  { name: 'OpenWeatherMap free key', gives: 'Weather backup source', route: 'FREE_SIGNUP_NO_CARD', note: 'Old key was exposed in email — rotate, owner hands' },
  { name: 'Render/Railway extra accounts', gives: 'More free compute (against ToS / sleeps)', route: 'AVOID_CARD', note: 'Skip: card walls + duplicate-account risk; failover instead' },
  { name: 'Paid data (Bloomberg/CMC Pro/etc.)', gives: 'Institutional feeds', route: 'AVOID_CARD', note: 'Skip on free route' },
];

export const liveConnectionCounts = () => ({
  sockets: PUBLIC_SOCKETS.length,
  screens: SCREEN_FUNCTIONS.length,
  liveScreens: SCREEN_FUNCTIONS.filter(s => s.truth === 'LIVE_KEYLESS').length,
  ownerGated: SCREEN_FUNCTIONS.filter(s => s.truth === 'OWNER_GATED').length,
  apis: API_SHOPPING_LIST.length,
  wired: API_SHOPPING_LIST.filter(a => a.route === 'WIRED_KEYLESS').length,
  freeSignup: API_SHOPPING_LIST.filter(a => a.route === 'FREE_SIGNUP_NO_CARD').length,
  avoidCard: API_SHOPPING_LIST.filter(a => a.route === 'AVOID_CARD').length,
});
export function validateLiveConnections(): string[] {
  const e: string[] = [];
  if (PUBLIC_SOCKETS.length !== 6) e.push('sockets');
  if (!PUBLIC_SOCKETS.every(s => s.url.startsWith('wss://'))) e.push('wss-only');
  if (SCREEN_FUNCTIONS.length !== 25) e.push('screens-25');
  if (new Set(SCREEN_FUNCTIONS.map(s => s.id)).size !== 25) e.push('screen-ids-unique');
  const c = liveConnectionCounts();
  if (c.wired + c.freeSignup + c.avoidCard !== c.apis) e.push('api-parts-total');
  if (c.liveScreens + c.ownerGated > 25) e.push('truth-parts');
  return e;
}

/* Infrastructure inventory — connection center / websockets / RPC /
 * databases / maps / voice / phone / security (owner Dec 20).
 * Status is measured truth: LIVE_KEYLESS = works now no account;
 * DEVICE = browser/phone capability, owner permission tap;
 * OWNER_GATED = needs his sign-up/key/connect tap; SIMULATED =
 * design/sim only, never claimed live. */
export type InfraTruth = 'LIVE_KEYLESS' | 'DEVICE' | 'OWNER_GATED' | 'SIMULATED';
export interface InfraItem { area: string; name: string; status: InfraTruth; detail: string; next: string }
export const INFRA_INVENTORY: InfraItem[] = [
  { area: 'Connection Center', name: 'Connection Control Center registry', status: 'SIMULATED', detail: 'Areas/statuses/recovery seeded; rows NOT_CONNECTED until measured', next: 'Measure each row as APIs connect' },
  { area: 'Connection Center', name: 'STAR gateway (Netlify functions)', status: 'OWNER_GATED', detail: 'Proxy seams wired; NOT_CONFIGURED without keys server-side', next: 'Owner places free keys in Netlify env' },
  { area: 'Websockets', name: '6 public price sockets', status: 'LIVE_KEYLESS', detail: 'Kraken/Coinbase/BinanceUS/Bitstamp/mempool/Hyperliquid tap-connect', next: 'None — live now' },
  { area: 'Websockets', name: 'Finnhub WS relay (Railway)', status: 'OWNER_GATED', detail: 'Relay + gateway consumer wired, not deployed/measured', next: 'Owner deploy tap + free Finnhub key' },
  { area: 'Websockets', name: 'Chain log subscriptions (eth_subscribe)', status: 'OWNER_GATED', detail: 'Public RPCs are HTTP heads; WS RPC needs provider endpoint', next: 'Alchemy/Helius free WS endpoint' },
  { area: 'RPC', name: '15 chains / 21 public endpoints', status: 'LIVE_KEYLESS', detail: 'eth_blockNumber/getSlot read-only with fallback', next: 'Add chains as features grow' },
  { area: 'RPC', name: 'Wallet watch (public address balances)', status: 'OWNER_GATED', detail: 'Read-only possible keyless; wallet = reserved gate', next: 'Owner ruling, then address he provides' },
  { area: 'Databases', name: 'Device localStorage stores', status: 'DEVICE', detail: 'All settings/CRUD/paper on-device; backup export/import built', next: 'None — use backup regularly' },
  { area: 'Databases', name: 'IndexedDB v3 (locked)', status: 'DEVICE', detail: 'Read-only probe; v4 needs separate owner proposal', next: 'Owner ruling before any bump' },
  { area: 'Databases', name: 'Cloud database (Supabase/Neon free)', status: 'OWNER_GATED', detail: 'No cloud DB connected; missions persist local/sim', next: 'Free sign-up tap, no card tiers exist' },
  { area: 'Maps', name: 'World globe + zoom layers + landmarks', status: 'LIVE_KEYLESS', detail: 'Weather/quakes/alerts/ISS/tides keyless layers', next: 'More public layers as added' },
  { area: 'Maps', name: 'Geocoding / places search', status: 'OWNER_GATED', detail: 'Seam wired; token not placed', next: 'Free token owner tap (verify no card)' },
  { area: 'Maps', name: 'Phone GPS position', status: 'DEVICE', detail: 'Off by default; browser permission, owner tap only', next: 'Owner enables in browser when wanted' },
  { area: 'Voice', name: 'STAR + bot voices (speechSynthesis)', status: 'DEVICE', detail: '20 profiles, regional presets, device voices', next: 'None — works on phone' },
  { area: 'Voice', name: 'Voice input (SpeechRecognition)', status: 'DEVICE', detail: 'Where browser supports; mic owner-controlled', next: 'Owner mic permission tap' },
  { area: 'Voice', name: 'Neural/custom voices', status: 'OWNER_GATED', detail: 'NOT_CONNECTED; licensed libraries only', next: 'Free tier sign-up if wanted' },
  { area: 'Phone', name: 'PWA install + offline shell', status: 'DEVICE', detail: 'Installable; unvisited chunks NOT_CACHED honest', next: 'Owner installs from preview' },
  { area: 'Phone', name: 'Camera / files for STAR', status: 'DEVICE', detail: 'Owner picks/shows; never auto-accessed', next: 'Owner permission per use' },
  { area: 'Phone', name: 'Push notifications', status: 'SIMULATED', detail: 'No PushManager wiring; alerts in-app only', next: 'Build local Notification API (free)' },
  { area: 'Phone', name: 'Real calls (tel: links)', status: 'DEVICE', detail: 'Owner taps to dial; bots never dial', next: 'None' },
  { area: 'Security', name: 'Owner lock + honesty gates', status: 'DEVICE', detail: 'Lock present (forgeable flag known); CAN_EXECUTE=false', next: 'Owner ruling: leave-on vs stand-down' },
  { area: 'Security', name: 'Secret wall', status: 'DEVICE', detail: 'No keys/seeds in frontend/GitHub/storage; keys server-side only', next: 'Keep — every key owner-placed' },
  { area: 'Security', name: 'Proxy auth enforcement', status: 'OWNER_GATED', detail: 'HIGH audit flag: keyed actions unauthenticated until Worker gate', next: 'Build gate before placing real keys' },
  { area: 'Security', name: 'Cloud failover (primary/backup)', status: 'SIMULATED', detail: 'Mission queue + checkpoint sim; 17 slots 0 connected', next: 'Connect free providers one by one' },
];
export const infraCounts = () => ({
  total: INFRA_INVENTORY.length,
  live: INFRA_INVENTORY.filter(i => i.status === 'LIVE_KEYLESS').length,
  device: INFRA_INVENTORY.filter(i => i.status === 'DEVICE').length,
  gated: INFRA_INVENTORY.filter(i => i.status === 'OWNER_GATED').length,
  simulated: INFRA_INVENTORY.filter(i => i.status === 'SIMULATED').length,
  areas: new Set(INFRA_INVENTORY.map(i => i.area)).size,
});
