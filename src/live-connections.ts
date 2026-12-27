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
  { id: 'kraken-ws', label: 'Kraken BTC/USD', url: 'wss://ws.kraken.com/v2',
    subscribe: JSON.stringify({ method: 'subscribe', params: { channel: 'ticker', symbol: ['BTC/USD'] } }),
    attribution: 'Kraken WS',
    parse: j => { const d = j?.data?.[0]; return d?.last != null ? `$${n(d.last)} BTC/USD · bid $${n(d.bid)} · ask $${n(d.ask)}` : null; } },
  { id: 'coinbase-ws', label: 'Coinbase BTC-USD', url: 'wss://ws-feed.exchange.coinbase.com',
    subscribe: JSON.stringify({ type: 'subscribe', product_ids: ['BTC-USD'], channels: ['ticker'] }),
    attribution: 'Coinbase WS',
    parse: j => j?.type === 'ticker' && j?.price ? `$${n(j.price)} BTC-USD · 24h vol ${n(j.volume_24h, 0) ?? 'NO_DATA'}` : null },
  { id: 'binanceus-ws', label: 'Binance US BTC/USD', url: 'wss://stream.binance.us:9443/ws/btcusd@ticker',
    subscribe: null, attribution: 'Binance US WS',
    parse: j => j?.c ? `$${n(j.c)} BTC/USD · 24h ${n(j.P)}%` : null },
  { id: 'bitstamp-ws', label: 'Bitstamp BTC/USD', url: 'wss://ws.bitstamp.net',
    subscribe: JSON.stringify({ event: 'bts:subscribe', data: { channel: 'live_trades_btcusd' } }),
    attribution: 'Bitstamp WS',
    parse: j => j?.event === 'trade' && j?.data?.price != null ? `$${n(j.data.price)} BTC/USD trade · ${n(j.data.amount, 4) ?? 'NO_DATA'} BTC` : null },
  { id: 'mempool-ws', label: 'mempool BTC', url: 'wss://mempool.space/api/v1/ws',
    subscribe: JSON.stringify({ action: 'want', data: ['blocks', 'mempool-blocks', 'stats'] }),
    attribution: 'mempool WS',
    parse: j => j?.block?.height ? `Block ${n(j.block.height, 0)} · txs ${n(j.block.tx_count, 0) ?? 'NO_DATA'}`
      : Array.isArray(j?.mempoolBlocks) && j.mempoolBlocks[0] ? `Next block fee ~${n(j.mempoolBlocks[0].medianFee, 1) ?? 'NO_DATA'} sat/vB median` : null },
  { id: 'hyperliquid-ws', label: 'Hyperliquid mids', url: 'wss://api.hyperliquid.xyz/ws',
    subscribe: JSON.stringify({ method: 'subscribe', subscription: { type: 'allMids' } }),
    attribution: 'Hyperliquid WS',
    parse: j => { const m = j?.data?.mids; return m?.BTC ? `BTC mid $${n(m.BTC)} · ETH mid $${n(m.ETH) ?? 'NO_DATA'} · ${Object.keys(m).length} markets` : null; } },
  { id: 'okx-ws', label: 'OKX BTC-USDT', url: 'wss://ws.okx.com/ws/v5/public',
    subscribe: JSON.stringify({ op: 'subscribe', args: [{ channel: 'tickers', instId: 'BTC-USDT' }] }),
    attribution: 'OKX WS probed Dec 25', parse: j => j?.data?.[0]?.last ? `$${n(j.data[0].last)} BTC-USDT` : null },
  { id: 'bybit-ws', label: 'Bybit BTCUSDT', url: 'wss://stream.bybit.com/v5/public/spot',
    subscribe: JSON.stringify({ op: 'subscribe', args: ['tickers.BTCUSDT'] }),
    attribution: 'Bybit WS probed Dec 25', parse: j => j?.data?.lastPrice ? `$${n(j.data.lastPrice)} BTCUSDT` : null },
  { id: 'bitget-ws', label: 'Bitget BTCUSDT', url: 'wss://ws.bitget.com/v2/ws/public',
    subscribe: JSON.stringify({ op: 'subscribe', args: [{ instType: 'SPOT', channel: 'ticker', instId: 'BTCUSDT' }] }),
    attribution: 'Bitget WS probed Dec 25', parse: j => j?.data?.[0]?.lastPr ? `$${n(j.data[0].lastPr)} BTCUSDT` : null },
  { id: 'gate-ws', label: 'Gate.io BTC_USDT', url: 'wss://api.gateio.ws/ws/v4/',
    subscribe: JSON.stringify({ time: 0, channel: 'spot.tickers', event: 'subscribe', payload: ['BTC_USDT'] }),
    attribution: 'Gate.io WS probed Dec 25', parse: j => j?.result?.last ? `$${n(j.result.last)} BTC_USDT` : null },
  { id: 'coinbase-adv-ws', label: 'Coinbase Advanced BTC-USD', url: 'wss://advanced-trade-ws.coinbase.com',
    subscribe: JSON.stringify({ type: 'subscribe', product_ids: ['BTC-USD'], channel: 'ticker' }),
    attribution: 'Coinbase Advanced WS probed Dec 25', parse: j => { const t = j?.events?.[0]?.tickers?.[0]; return t?.price ? `$${n(t.price)} BTC-USD` : null; } },
  { id: 'kraken-futures-ws', label: 'Kraken Futures PF_XBTUSD', url: 'wss://futures.kraken.com/ws/v1',
    subscribe: JSON.stringify({ event: 'subscribe', feed: 'ticker', product_ids: ['PF_XBTUSD'] }),
    attribution: 'Kraken Futures WS probed Dec 25', parse: j => j?.product_id ? `${j.product_id} funding ${n(j.funding_rate, 6) ?? 'NO_DATA'}` : null },
  { id: 'eth-heads-ws', label: 'Ethereum new heads', url: 'wss://ethereum-rpc.publicnode.com',
    subscribe: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_subscribe', params: ['newHeads'] }),
    attribution: 'PublicNode WS probed Dec 25', parse: j => j?.params?.result?.number ? `ETH block ${parseInt(j.params.result.number, 16).toLocaleString()}` : null },
  { id: 'base-heads-ws', label: 'Base new heads', url: 'wss://base-rpc.publicnode.com',
    subscribe: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_subscribe', params: ['newHeads'] }),
    attribution: 'PublicNode WS probed Dec 25', parse: j => j?.params?.result?.number ? `Base block ${parseInt(j.params.result.number, 16).toLocaleString()}` : null },
  { id: 'solana-slot-ws', label: 'Solana slots', url: 'wss://solana-rpc.publicnode.com',
    subscribe: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'slotSubscribe' }),
    attribution: 'PublicNode WS probed Dec 25', parse: j => j?.params?.result?.slot ? `Solana slot ${Number(j.params.result.slot).toLocaleString()}` : null },
  { id: 'xrpl-ws', label: 'XRPL ledgers', url: 'wss://xrplcluster.com',
    subscribe: JSON.stringify({ command: 'subscribe', streams: ['ledger'] }),
    attribution: 'XRPL cluster probed Dec 25', parse: j => j?.ledger_index ? `XRPL ledger ${Number(j.ledger_index).toLocaleString()}` : null },
  { id: 'btc-blocks-ws', label: 'Bitcoin blocks', url: 'wss://ws.blockchain.info/inv',
    subscribe: JSON.stringify({ op: 'blocks_sub' }),
    attribution: 'Blockchain.info WS probed Dec 25', parse: j => j?.x?.height ? `BTC block ${Number(j.x.height).toLocaleString()}` : null },
  { id: 'p2pquake-ws', label: 'P2PQuake Japan seismic', url: 'wss://api.p2pquake.net/v2/ws',
    subscribe: null, attribution: 'P2PQuake probed Dec 25, sparse by nature',
    parse: j => j?.code ? `P2PQuake frame code ${j.code}` : null },
  { id: 'bluesky-ws', label: 'Bluesky Jetstream posts', url: 'wss://jetstream2.us-east.bsky.network/subscribe?wantedCollections=app.bsky.feed.post',
    subscribe: null, attribution: 'Bluesky Jetstream probed Dec 25',
    parse: j => j?.commit?.record?.text ? String(j.commit.record.text).slice(0, 120) : null },
  { id: 'ripe-ws', label: 'RIPE RIS BGP updates', url: 'wss://ris-live.ripe.net/v1/ws/?client=mti6',
    subscribe: JSON.stringify({ type: 'ris_subscribe', data: { type: 'UPDATE', host: 'rrc21', socketOptions: { includeRaw: false } } }),
    attribution: 'RIPE RIS Live probed Dec 25', parse: j => j?.data?.peer_asn ? `BGP update peer AS${j.data.peer_asn}` : null },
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
export const SCREEN_FUNCTIONS: ScreenFunction[] = ([

  ['globe','World Map','Globe, zoom, landmarks','Keyless feeds','MIXED'],
  ['crypto','DEX and CEX World','DEX58, paper, strategy','DEX/RPC keyless','LIVE_KEYLESS'],
  ['earnings','Earnings World','Earning queue, ledger','Owner accounts only','OWNER_GATED'],
  ["gtadwiy","Yahawah's World",'Free roam, combat, town','Game sim; weather labelled','LOCAL_FUNCTION'],
  ['bots','Bot Operations','Roster 20, missions','Local; cloud NOT_CONNECTED','LOCAL_FUNCTION'],
  ['wallet','Urban Wallet','Watch-only wallet','RPC heads; owner gate','OWNER_GATED'],
  ['opportunities','Opportunities','Discovery queues','Keyless feeds','MIXED'],
  ['positions','Positions & Assets','Paper positions','Paper prices; holdings NO_DATA','MIXED'],
  ['encyclopedia','Encyclopedia','2,784 UNVERIFIED records','Local; promotion owner ruling','LOCAL_FUNCTION'],
  ['security','Security World','Audit, honesty gates','Local checks','LOCAL_FUNCTION'],
  ['settings','Settings World','Design, Bot Lab, voices','Device settings','LOCAL_FUNCTION'],
  ['cockpit-status','Cockpit Status','Counts, bundle, health','Local counts','LOCAL_FUNCTION'],
  ['knowledge','Knowledge','Knowledge search','Keyless + local','MIXED'],
  ['mission-tasks','Mission Control Tasks','Tasks, failover sim','Local queue sim','LOCAL_FUNCTION'],
  ['mission-projects','Mission Control Projects','Project lanes','Local records','LOCAL_FUNCTION'],
  ['resource-tracker','Resource Tracker','17 slots, 0 connected','Simulated','OWNER_GATED'],
  ['crypto-market','Crypto Market','Prices, DEX, yields, sockets','Sockets keyless','LIVE_KEYLESS'],
  ['bot-profile','Bot Profile','Bot identity/look/voice','Local profiles','LOCAL_FUNCTION'],
  ['operations','Operations','Toolbox/Strategy/practice','Grant-null until owner confirms','MIXED'],
  ['accounts-finance','Accounts & Finance','Pinned finance NOT_CONNECTED','Official links; owner gate','OWNER_GATED'],
  ['web-bot-work','Web — Bot Work','Browser, extensions, catalog','Official links; prepare-only','MIXED'],
  ['data-analytics','Data Analytics','Graphs','Feeds + local, gaps NO_DATA','MIXED'],
  ['crypto-workspaces','Crypto Workspaces','DEX workspaces','DEX/RPC keyless','LIVE_KEYLESS'],
  ['money-radar','Money Radar','Radar PREPARED','Keyless signals','MIXED'],
  ['opportunity-dashboard','Opportunity Dashboard','Ranked candidates','Verified 0','MIXED'],
 ] as [string,string,string,string,ScreenTruth][]).map(([id,label,fn,live,truth])=>({id,label,fn,live,truth}));

/* API shopping list — what to get next, free route, no credit card.
 * WIRED_KEYLESS = already live, nothing to get. FREE_SIGNUP_NO_CARD =
 * owner taps sign-up himself one by one, key stays his hands.
 * AVOID_CARD = asks for a card / paid — skip on the free route. */
export type ApiRoute = 'WIRED_KEYLESS' | 'FREE_SIGNUP_NO_CARD' | 'AVOID_CARD';
export interface ApiNeed { name: string; gives: string; route: ApiRoute; note: string }
export const API_SHOPPING_LIST: ApiNeed[] = ([
  ['DexScreener + GeckoTerminal','DEX pairs/trending','WIRED_KEYLESS','Live, no acct'],
  ['DefiLlama (TVL/yields/stablecoins)','TVL, yields, chains','WIRED_KEYLESS','Live, no acct'],
  ['Public RPCs (15 chains/21 endpoints)','Heads, watch-only','WIRED_KEYLESS','Live'],
  ['Exchange sockets (Kraken/Coinbase/Binance US/Bitstamp/Hyperliquid)','Streaming prices','WIRED_KEYLESS','Tap-connect'],
  ['mempool.space + Blockstream','BTC fees/blocks','WIRED_KEYLESS','Live now'],
  ['Jupiter + Raydium (Solana)','SOL DEX prices','WIRED_KEYLESS','Live; owner signs'],
  ['GoPlus + Honeypot.is','Token safety','WIRED_KEYLESS','Live now'],
  ['Polymarket Gamma','Prediction markets','WIRED_KEYLESS','Live; no auto-trade'],
  ['Open-Meteo/NWS/USGS/NOAA/NASA','Weather/quakes/space','WIRED_KEYLESS','Live now'],
  ['CoinGecko Demo key','Coin market data','FREE_SIGNUP_NO_CARD','Owner tap'],
  ['Etherscan/Basescan/Arbiscan keys','Explorer history','FREE_SIGNUP_NO_CARD','Owner tap each'],
  ['Helius (Solana)','Solana RPC/webhooks','FREE_SIGNUP_NO_CARD','Owner tap'],
  ['Alchemy / Infura free tier','Multi-chain RPC/WS','FREE_SIGNUP_NO_CARD','Verify no card'],
  ['Finnhub free key','Stock quotes/news','FREE_SIGNUP_NO_CARD','Key+deploy owner taps'],
  ['Alpha Vantage / Twelve Data free','Stock/FX','FREE_SIGNUP_NO_CARD','Low daily limits'],
  ['GitHub token (own repo)','Repo intelligence','FREE_SIGNUP_NO_CARD','Owner creates'],
  ['Cloudflare account (free)','Workers/gateway/failover','FREE_SIGNUP_NO_CARD','Free, no card'],
  ['OpenWeatherMap free key','Weather backup','FREE_SIGNUP_NO_CARD','Rotate exposed key'],
  ['Render/Railway extra accounts','More compute','AVOID_CARD','Skip: card/duplicate risk'],
  ['Paid data (Bloomberg/CMC Pro/etc.)','Paid feeds','AVOID_CARD','Skip'],
 ] as [string,string,ApiRoute,string][]).map(([name,gives,route,note])=>({name,gives,route,note}));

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
  if (PUBLIC_SOCKETS.length !== 20) e.push('sockets');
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
export const INFRA_INVENTORY: InfraItem[] = ([
  ['Connection Center','Connection Control Center registry','SIMULATED','Rows NOT_CONNECTED until measured','Measure rows'],
  ['Connection Center','STAR gateway (Netlify functions)','OWNER_GATED','NOT_CONFIGURED without server keys','Owner places keys'],
  ['Websockets','20 public sockets','LIVE_KEYLESS','Kraken/Coinbase/BinanceUS/Bitstamp/mempool/Hyperliquid tap-connect','Live'],
  ['Websockets','Finnhub WS relay (Railway)','OWNER_GATED','Wired, not deployed','Owner deploy+key'],
  ['Websockets','Chain log subscriptions (eth_subscribe)','OWNER_GATED','WS RPC needs provider','Free WS endpoint'],
  ['RPC','15 chains / 21 public endpoints','LIVE_KEYLESS','eth_blockNumber/getSlot read-only with fallback','Add chains'],
  ['RPC','Wallet watch (public address balances)','OWNER_GATED','Wallet = reserved gate','Owner ruling'],
  ['Databases','Device localStorage stores','DEVICE','On-device; backup built','Use backup'],
  ['Databases','IndexedDB v3 (locked)','DEVICE','v4 needs owner proposal','Owner ruling'],
  ['Databases','Cloud database (Supabase/Neon free)','OWNER_GATED','Local/sim only','Free sign-up tap'],
  ['Maps','World globe + zoom layers + landmarks','LIVE_KEYLESS','Keyless layers','More layers'],
  ['Maps','Geocoding / places search','OWNER_GATED','Token not placed','Free token tap'],
  ['Maps','Phone GPS position','DEVICE','Owner permission tap','Owner enables'],
  ['Voice','STAR + bot voices (speechSynthesis)','DEVICE','20 profiles, device voices','Works'],
  ['Voice','Voice input (SpeechRecognition)','DEVICE','Mic owner-controlled','Mic tap'],
  ['Voice','Neural/custom voices','OWNER_GATED','NOT_CONNECTED','Free sign-up'],
  ['Phone','PWA install + offline shell','DEVICE','Unvisited NOT_CACHED','Owner installs'],
  ['Phone','Camera / files for STAR','DEVICE','Never auto-accessed','Permission per use'],
  ['Phone','Push notifications','SIMULATED','In-app alerts only','Build Notification API'],
  ['Phone','Real calls (tel: links)','DEVICE','Owner dials','None'],
  ['Security','Owner lock + honesty gates','DEVICE','CAN_EXECUTE=false','Owner ruling'],
  ['Security','Secret wall','DEVICE','Keys server-side only','Owner-placed keys'],
  ['Security','Proxy auth enforcement','OWNER_GATED','HIGH: unauthenticated until gate','Build gate first'],
  ['Security','Cloud failover (primary/backup)','SIMULATED','17 slots, 0 connected','Connect one by one'],
 ] as [string,string,InfraTruth,string,string][]).map(([area,name,status,detail,next])=>({area,name,status,detail,next}));
export const infraCounts = () => ({
  total: INFRA_INVENTORY.length,
  live: INFRA_INVENTORY.filter(i => i.status === 'LIVE_KEYLESS').length,
  device: INFRA_INVENTORY.filter(i => i.status === 'DEVICE').length,
  gated: INFRA_INVENTORY.filter(i => i.status === 'OWNER_GATED').length,
  simulated: INFRA_INVENTORY.filter(i => i.status === 'SIMULATED').length,
  areas: new Set(INFRA_INVENTORY.map(i => i.area)).size,
});
