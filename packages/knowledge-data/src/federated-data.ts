/* Federated Data Architecture — every category, bots catalog
 * (Daniel 2026-12-13: "Give this to the bots too" + proceed).
 *
 * Law: no single API controls MTI6. Every data category is a
 * federation PRIMARY -> SECONDARY -> TERTIARY -> FALLBACK ->
 * EMERGENCY. A slot is WIRED only when code actually calls it;
 * DOCUMENTED = recorded route, no call path yet; PLANNED = free
 * key/signup in flight; NOT_CONNECTED = honest absence.
 * Emergency is the last honest surface: recorded/cache with its
 * timestamp, or UNKNOWN/NO_DATA — it never invents a value and
 * UNKNOWN is never zero. Health dimensions stay separate; there
 * is no single health score. Keys are Netlify env NAMES only,
 * never values; keyless first, free-key next, paid/KYC/card is
 * Daniel's decision. STAR supervises; the named canonical Tribe
 * principal owns the category as an assignment role only (identity
 * permanent); Angels are security support, never Tribe members.
 * Trading legs are quote/observation only — bots prepare, never
 * execute, sign, or broadcast. */

export type FederatedSlot = 'PRIMARY' | 'SECONDARY' | 'TERTIARY' | 'FALLBACK' | 'EMERGENCY';
export type FederatedState = 'WIRED' | 'DOCUMENTED' | 'PLANNED' | 'NOT_CONNECTED';
export type FederatedWorld = 'CRYPTO' | 'EARNINGS' | 'GLOBE' | 'INFRA' | 'STAR';
export type FederatedCost =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_WITH_LIMITS' | 'FREE_OAUTH'
  | 'FREEMIUM' | 'PAID' | 'SELF_HOSTABLE' | 'UNKNOWN';

export interface FederatedRoute {
  slot: FederatedSlot;
  provider: string;
  state: FederatedState;
  costClass: FederatedCost;
  /** Netlify env NAME only, or null. Never a value. */
  keyName: string | null;
  /** Gateway/client action that verifies this leg, or null. */
  verifyAction: string | null;
  note: string;
}

export interface FederatedCategory {
  id: string;
  title: string;
  world: FederatedWorld;
  /** Canonical Tribe principal (assignment) or STAR. */
  owner: string;
  workerRole: string;
  routes: FederatedRoute[];
}

const R = (
  slot: FederatedSlot, provider: string, state: FederatedState,
  costClass: FederatedCost, keyName: string | null,
  verifyAction: string | null, note: string,
): FederatedRoute => ({ slot, provider, state, costClass, keyName, verifyAction, note });

const EM = (provider: string, note: string): FederatedRoute =>
  R('EMERGENCY', provider, 'DOCUMENTED', 'UNKNOWN', null, null, note);

export const FEDERATED_SLOTS: FederatedSlot[] =
  ['PRIMARY', 'SECONDARY', 'TERTIARY', 'FALLBACK', 'EMERGENCY'];

export const FEDERATED_CATEGORIES: FederatedCategory[] = [
  { id: 'crypto-prices', title: 'Crypto prices', world: 'CRYPTO', owner: 'JUDAH', workerRole: 'price observation', routes: [
    R('PRIMARY', 'CoinGecko', 'WIRED', 'FREEMIUM', 'MTI6_COINGECKO_API_KEY', 'crypto.simplePrice', 'Keyed gateway leg; Demo cap governed client-side.'),
    R('SECONDARY', 'CoinMarketCap Basic', 'WIRED', 'FREEMIUM', 'MTI6_CMC_API_KEY', 'cmc.quotesLatest', 'Gateway wired 2026-12-13 (cmc.* read-only); key placement in Netlify pending browser leg — NOT_CONFIGURED until cmc.keyInfo answers. Not yet in the client PRICE_CHAIN fallthrough.'),
    R('TERTIARY', 'DefiLlama Coins', 'WIRED', 'FREE_KEYLESS', null, null, 'PRICE_CHAIN lane.'),
    R('FALLBACK', 'CoinPaprika', 'WIRED', 'FREE_KEYLESS', null, null, 'PRICE_CHAIN lane; full chain carries 16 lanes.'),
    EM('Recorded cache / UNKNOWN', 'Timestamped recorded price or UNKNOWN — never zero, never a fresh claim.'),
  ]},
  { id: 'swap-quotes', title: 'Swap quotes (Base/EVM)', world: 'CRYPTO', owner: 'ZEBULUN', workerRole: 'quote comparison', routes: [
    R('PRIMARY', 'Paraswap', 'WIRED', 'FREE_KEYLESS', null, null, 'Quote-only; Daniel signs in his own wallet.'),
    R('SECONDARY', 'KyberSwap Aggregator', 'WIRED', 'FREE_KEYLESS', null, null, 'Quote-only.'),
    R('TERTIARY', 'CoW Swap', 'WIRED', 'FREE_KEYLESS', null, null, 'Quote-only.'),
    R('FALLBACK', 'Velora', 'WIRED', 'FREE_KEYLESS', null, null, 'Quote-only.'),
    R('EMERGENCY', 'OpenOcean / NO_DATA', 'WIRED', 'FREE_KEYLESS', null, null, 'Fifth quote lane; no quote at any lane = NO_DATA, never an invented price.'),
  ]},
  { id: 'bridge-quotes', title: 'Cross-chain / bridge quotes', world: 'CRYPTO', owner: 'GAD', workerRole: 'bridge observation', routes: [
    R('PRIMARY', 'Across', 'WIRED', 'FREE_KEYLESS', null, null, 'Suggested-fees availability, quote-only.'),
    R('SECONDARY', 'deBridge DLN', 'WIRED', 'FREE_KEYLESS', null, null, 'Estimation only; transaction discarded.'),
    R('TERTIARY', 'LI.FI', 'PLANNED', 'FREEMIUM', 'MTI6_LIFI_API_KEY', null, 'Free Standard signup submitted 2026-12-13, verification link pending; quote-only when wired, discard transactionRequest.'),
    R('FALLBACK', 'Relay', 'PLANNED', 'FREEMIUM', 'MTI6_RELAY_API_KEY', null, 'Account exists; code/password step blocked 2026-12-13. Quote-only when wired, never execute steps.'),
    EM('NO_DATA', 'No bridge quote is NO_DATA — never a fabricated route or fee.'),
  ]},
  { id: 'solana-dex', title: 'Solana DEX', world: 'CRYPTO', owner: 'ZEBULUN', workerRole: 'DEX practice', routes: [
    R('PRIMARY', 'Jupiter', 'WIRED', 'FREE_KEYLESS', null, 'solana.jupiterQuote', 'Keyless quote-only; no taker, no transaction.'),
    R('SECONDARY', 'DexScreener SOL pairs', 'WIRED', 'FREE_KEYLESS', null, null, 'Pair liquidity/volume observation.'),
    R('TERTIARY', 'GeckoTerminal pools', 'WIRED', 'FREE_KEYLESS', null, null, 'Pool observation.'),
    R('FALLBACK', 'Raydium pools', 'WIRED', 'FREE_KEYLESS', null, null, 'Pool observation.'),
    EM('NO_DATA', 'Practice signal WOULD_WATCH/WOULD_SKIP only; no fill, no P&L.'),
  ]},
  { id: 'dex-pairs-pools', title: 'DEX pairs / pools / liquidity', world: 'CRYPTO', owner: 'ZEBULUN', workerRole: 'pair research', routes: [
    R('PRIMARY', 'DexScreener', 'WIRED', 'FREE_KEYLESS', null, null, 'Pairs across watched chains; missing txns = UNKNOWN, never zero.'),
    R('SECONDARY', 'GeckoTerminal', 'WIRED', 'FREE_KEYLESS', null, null, 'Pools observation.'),
    R('TERTIARY', 'Curve pools', 'WIRED', 'FREE_KEYLESS', null, null, 'Pool observation.'),
    R('FALLBACK', 'DefiLlama protocols', 'WIRED', 'FREE_KEYLESS', null, null, 'Protocol context.'),
    EM('Recorded / UNKNOWN', 'Recorded observation with timestamp, else UNKNOWN.'),
  ]},
  { id: 'yields', title: 'Yields', world: 'CRYPTO', owner: 'ISSACHAR', workerRole: 'yield observation', routes: [
    R('PRIMARY', 'DefiLlama yields', 'WIRED', 'FREE_KEYLESS', null, null, 'Descriptive sourced APY only; no promise fields in opportunity records.'),
    R('SECONDARY', 'Pendle', 'WIRED', 'FREE_KEYLESS', null, null, 'Market observation.'),
    R('TERTIARY', 'Lido APR', 'WIRED', 'FREE_KEYLESS', null, null, 'Sourced APR observation.'),
    R('FALLBACK', 'Beefy', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Fetcher wired in API Tier 1; panel mount is a later package.'),
    EM('UNKNOWN', 'No yield figure is UNKNOWN — never 0% absence.'),
  ]},
  { id: 'protocols-tvl', title: 'Protocols / TVL / chains / stablecoins / fees', world: 'CRYPTO', owner: 'GAD', workerRole: 'protocol census', routes: [
    R('PRIMARY', 'DefiLlama', 'WIRED', 'FREE_KEYLESS', null, null, 'TVL/chains/stablecoins/fees observation.'),
    R('SECONDARY', 'CoinGecko categories', 'WIRED', 'FREEMIUM', 'MTI6_COINGECKO_API_KEY', 'crypto.coinMarkets', 'Category context via keyed gateway.'),
    R('TERTIARY', 'Protocol subgraphs', 'DOCUMENTED', 'UNKNOWN', null, null, 'Per-protocol; Aave subgraph gap recorded.'),
    R('FALLBACK', 'Recorded census UNVERIFIED', 'DOCUMENTED', 'UNKNOWN', null, null, 'Entity census stays UNVERIFIED until evidence promotes it.'),
    EM('UNKNOWN', 'Absence of TVL is UNKNOWN, never zero.'),
  ]},
  { id: 'onchain-evm', title: 'On-chain EVM balances / reads', world: 'CRYPTO', owner: 'NAPHTALI', workerRole: 'chain reads', routes: [
    R('PRIMARY', 'Alchemy', 'WIRED', 'FREEMIUM', 'ALCHEMY_API_KEY', 'onchain.nativeBalance', 'Read-only public-address balance; Base network enablement gap recorded.'),
    R('SECONDARY', 'Etherscan', 'WIRED', 'FREEMIUM', 'ETHERSCAN_API_KEY', 'onchain.nativeBalance', 'Read-only fallback.'),
    R('TERTIARY', 'Public RPC federation', 'WIRED', 'FREE_KEYLESS', null, 'rpc.federation', '53-endpoint allowlist probes; read-only methods only.'),
    R('FALLBACK', 'Blockscout', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Explorer read surface, not yet a call path.'),
    EM('UNKNOWN', 'Public address only; never seed/private key/sign/broadcast.'),
  ]},
  { id: 'solana-reads', title: 'Solana reads', world: 'CRYPTO', owner: 'NAPHTALI', workerRole: 'Solana observation', routes: [
    R('PRIMARY', 'Helius', 'WIRED', 'FREEMIUM', 'MTI6_HELIUS_API_KEY', 'solana.networkStatus', 'Key present but AUTH_REJECTED live — clean re-copy is Daniel-only; public RPC covers meanwhile.'),
    R('SECONDARY', 'Solana public RPC', 'WIRED', 'FREE_KEYLESS', null, 'rpc.federation', 'Source-labelled fallback.'),
    R('TERTIARY', 'Jupiter / DexScreener observation', 'WIRED', 'FREE_KEYLESS', null, 'solana.jupiterQuote', 'Market observation, not account state.'),
    R('FALLBACK', 'Recorded status', 'DOCUMENTED', 'UNKNOWN', null, null, 'Last measured status with timestamp.'),
    EM('UNKNOWN', 'No Solana figure invented.'),
  ]},
  { id: 'rpc-federation', title: 'RPC federation', world: 'INFRA', owner: 'ASHER', workerRole: 'infrastructure health', routes: [
    R('PRIMARY', 'Alchemy / Helius keyed', 'WIRED', 'FREEMIUM', 'ALCHEMY_API_KEY', 'rpc.federation', 'Server env only; presence reported, values never leave Netlify.'),
    R('SECONDARY', 'Official public RPC', 'WIRED', 'FREE_KEYLESS', null, 'rpc.federation', 'Tier 1 core chains probe-verified 2026-12-13.'),
    R('TERTIARY', 'PublicNode', 'WIRED', 'FREE_KEYLESS', null, 'rpc.federation', 'Fallback operator diversity.'),
    R('FALLBACK', 'Expansion recorded-unverified', 'DOCUMENTED', 'FREE_KEYLESS', null, 'rpc.federation', 'Gateway re-probe decides; never assumed live.'),
    R('EMERGENCY', 'Self-hosted VPS / UNKNOWN', 'NOT_CONNECTED', 'SELF_HOSTABLE', null, null, 'PLANNED_NOT_CONNECTED until Oracle/Google/Azure card step completes; unmeasured = UNKNOWN.'),
  ]},
  { id: 'bitcoin-tip', title: 'Bitcoin tip / Esplora', world: 'CRYPTO', owner: 'NAPHTALI', workerRole: 'BTC observation', routes: [
    R('PRIMARY', 'Blockstream Esplora', 'WIRED', 'FREE_KEYLESS', null, null, 'Observation only, never broadcast.'),
    R('SECONDARY', 'mempool.space', 'WIRED', 'FREE_KEYLESS', null, null, 'Public read API, rate-limited.'),
    R('TERTIARY', 'Blockchair', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Fetcher wired in API Tier 1; mount later.'),
    R('FALLBACK', 'Recorded height', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped recorded tip.'),
    EM('UNKNOWN', 'Height absence is UNKNOWN, never zero.'),
  ]},
  { id: 'perps', title: 'Perps / funding / open interest', world: 'CRYPTO', owner: 'JUDAH', workerRole: 'derivatives observation', routes: [
    R('PRIMARY', 'dYdX', 'WIRED', 'FREE_KEYLESS', null, null, 'Observation only; three dYdX entities never collapsed.'),
    R('SECONDARY', 'Hyperliquid', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Recorded route.'),
    R('TERTIARY', 'CEX public observation', 'WIRED', 'FREE_KEYLESS', null, null, 'Coinbase/Kraken/Binance public data; DEX-only execution unchanged.'),
    R('FALLBACK', 'Recorded markets', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped record.'),
    EM('UNKNOWN', 'No funding/OI figure invented.'),
  ]},
  { id: 'prediction', title: 'Prediction markets', world: 'CRYPTO', owner: 'JOSEPH', workerRole: 'prediction observation', routes: [
    R('PRIMARY', 'Polymarket', 'WIRED', 'FREE_KEYLESS', null, null, 'Price is not probability truth.'),
    R('SECONDARY', 'Kalshi public', 'WIRED', 'FREE_KEYLESS', null, null, 'Public observation.'),
    R('TERTIARY', 'Manifold', 'WIRED', 'FREE_KEYLESS', null, null, 'Play-money, labelled as such.'),
    R('FALLBACK', 'Recorded markets', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped record.'),
    EM('UNKNOWN', 'No market invented.'),
  ]},
  { id: 'oracles', title: 'Oracles', world: 'CRYPTO', owner: 'BENJAMIN', workerRole: 'feed verification', routes: [
    R('PRIMARY', 'Chainlink eth_call', 'WIRED', 'FREE_KEYLESS', null, null, 'Read-only feed reads with age.'),
    R('SECONDARY', 'Pyth', 'DOCUMENTED', 'UNKNOWN', null, null, 'Keyed/paid posture recorded; Daniel decision before signup.'),
    R('TERTIARY', 'DIA', 'DOCUMENTED', 'UNKNOWN', null, null, 'Directory leg; expiry recorded.'),
    R('FALLBACK', 'Recorded feed age', 'DOCUMENTED', 'UNKNOWN', null, null, 'Stale is labelled stale.'),
    EM('UNKNOWN', 'Stale/absent feed is UNKNOWN, never a fresh price.'),
  ]},
  { id: 'security-token', title: 'Security / token safety', world: 'CRYPTO', owner: 'BENJAMIN', workerRole: 'safety flags', routes: [
    R('PRIMARY', 'GoPlus', 'WIRED', 'FREE_KEYLESS', null, null, 'Flags individually; never a SAFE verdict.'),
    R('SECONDARY', 'Honeypot.is', 'WIRED', 'FREE_KEYLESS', null, null, 'Buy/sell simulation gate on Swap Desk.'),
    R('TERTIARY', 'Sourcify', 'WIRED', 'FREE_KEYLESS', null, null, 'Contract verification observation.'),
    R('FALLBACK', 'Recorded flags', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped flags.'),
    EM('UNKNOWN', 'Unknown safety is UNKNOWN — absence never renders green.'),
  ]},
  { id: 'fx', title: 'FX reference rates', world: 'GLOBE', owner: 'JUDAH', workerRole: 'FX observation', routes: [
    R('PRIMARY', 'Frankfurter / ECB', 'WIRED', 'FREE_KEYLESS', null, 'fx.rates', 'Daily reference only, not a tradable quote.'),
    R('SECONDARY', 'ExchangeRate', 'DOCUMENTED', 'UNKNOWN', null, null, 'Recorded route.'),
    R('TERTIARY', 'Recorded ECB date', 'DOCUMENTED', 'UNKNOWN', null, null, 'Rate carries its ECB date.'),
    R('FALLBACK', 'UNKNOWN', 'DOCUMENTED', 'UNKNOWN', null, null, 'Unsupported fiat is NO_DATA.'),
    EM('NO_DATA', 'Never an invented exchange rate.'),
  ]},
  { id: 'geocoding', title: 'Geocoding / places', world: 'GLOBE', owner: 'ASHER', workerRole: 'place lookup', routes: [
    R('PRIMARY', 'Geoapify', 'WIRED', 'FREE_WITH_LIMITS', 'MTI6_GEOAPIFY_KEY', 'geo.geocode', '3,000 credits/day recorded.'),
    R('SECONDARY', 'LocationIQ', 'WIRED', 'FREE_WITH_LIMITS', 'MTI6_LOCATIONIQ_KEY', 'geo.geocode', 'Quota conflict: governor uses conservative 5,000/month.'),
    R('TERTIARY', 'OSM / Nominatim', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Attribution + usage policy apply.'),
    R('FALLBACK', 'Recorded place', 'DOCUMENTED', 'UNKNOWN', null, null, 'Recorded identity with provenance.'),
    EM('UNKNOWN', 'Unresolved place is UNKNOWN — identity anchor rule applies.'),
  ]},
  { id: 'maps-tiles', title: 'Maps / tiles / terrain', world: 'GLOBE', owner: 'ASHER', workerRole: 'map surface', routes: [
    R('PRIMARY', 'AWS Terrain Tiles', 'WIRED', 'FREE_KEYLESS', null, null, 'Keyless chain per Phase 2 D1.'),
    R('SECONDARY', 'OSM raster', 'WIRED', 'FREE_KEYLESS', null, null, 'Attribution shown.'),
    R('TERTIARY', 'Natural Earth vector', 'WIRED', 'FREE_KEYLESS', null, null, 'Offline floor.'),
    R('FALLBACK', 'Cached tiles', 'DOCUMENTED', 'UNKNOWN', null, null, 'Stale labelled.'),
    EM('UNKNOWN', 'Mapbox/MapTiler/Cesium are PLANNED candidates only, never wired without ruling.'),
  ]},
  { id: 'weather', title: 'Weather / atmosphere', world: 'GLOBE', owner: 'MANASSEH', workerRole: 'weather observation', routes: [
    R('PRIMARY', 'Windy', 'WIRED', 'FREEMIUM', 'MTI6_WINDY_API_KEY', 'cameras.windy', 'Keyed gateway leg.'),
    R('SECONDARY', 'Open-Meteo', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Air/Marine/Flood fetchers wired in API Tier 1; non-commercial licence note recorded.'),
    R('TERTIARY', 'NASA POWER', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Recorded route.'),
    R('FALLBACK', 'Recorded forecast', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped.'),
    EM('UNKNOWN', 'No weather invented.'),
  ]},
  { id: 'air-quality', title: 'Air quality', world: 'GLOBE', owner: 'MANASSEH', workerRole: 'air observation', routes: [
    R('PRIMARY', 'OpenAQ', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_OPENAQ_API_KEY', null, 'Free signup submitted 2026-12-13, verification link pending; attribution required, server-side only.'),
    R('SECONDARY', 'Open-Meteo Air', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Fetcher wired in API Tier 1.'),
    R('TERTIARY', 'EPA AirNow', 'DOCUMENTED', 'FREE_KEY_REQUIRED', null, null, 'Recorded route.'),
    R('FALLBACK', 'Recorded reading', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped.'),
    EM('UNKNOWN', 'No AQI invented.'),
  ]},
  { id: 'fire-disasters', title: 'Fire / disasters', world: 'GLOBE', owner: 'MANASSEH', workerRole: 'disaster observation', routes: [
    R('PRIMARY', 'GDACS', 'WIRED', 'FREE_KEYLESS', null, 'disasters.gdacs', 'Global disaster list via gateway.'),
    R('SECONDARY', 'NASA FIRMS', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_NASA_FIRMS_MAP_KEY', null, 'MAP_KEY emailed 2026-12-13; Netlify placement pending. Key rides in URL path — server-side only.'),
    R('TERTIARY', 'NASA EONET', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Fetcher wired in API Tier 1; polygon lat/lon UNKNOWN.'),
    R('FALLBACK', 'USGS', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Browser-direct feed recorded.'),
    EM('UNKNOWN', 'Red only for CONFIRMED-and-active alerts.'),
  ]},
  { id: 'cameras', title: 'Cameras / live feeds', world: 'GLOBE', owner: 'REUBEN', workerRole: 'camera observation', routes: [
    R('PRIMARY', 'NYC DOT', 'WIRED', 'FREE_KEYLESS', null, 'cameras.nyc', 'Online cameras only.'),
    R('SECONDARY', 'Caltrans / Maryland / Louisiana / Utah', 'WIRED', 'FREE_KEYLESS', null, 'cameras.california', 'State feeds wired where keyless-verified.'),
    R('TERTIARY', 'Windy webcams', 'WIRED', 'FREEMIUM', 'MTI6_WINDY_API_KEY', 'cameras.windy', 'Free-tier image URLs expire; re-query fresh.'),
    R('FALLBACK', 'Twitch streams', 'WIRED', 'FREE_KEY_REQUIRED', 'MTI6_TWITCH_CLIENT_ID', 'streams.twitch', 'Public streams observation.'),
    R('EMERGENCY', 'NOT_CONNECTED', 'NOT_CONNECTED', 'UNKNOWN', null, null, '511NY/Travel-IQ free keys are manual/Daniel; no feed is NOT_CONNECTED, never a fake pin.'),
  ]},
  { id: 'transit', title: 'Transit / routing', world: 'GLOBE', owner: 'GAD', workerRole: 'transit observation', routes: [
    R('PRIMARY', 'Transitland', 'WIRED', 'FREE_KEY_REQUIRED', 'TRANSITLAND_API_KEY', 'transit.stopsNear', 'Stops + departures v1 scope only.'),
    R('SECONDARY', 'Mobility Database', 'DOCUMENTED', 'FREE_OAUTH', null, null, 'OAuth2 bearer — NOT keyless.'),
    R('TERTIARY', 'OSRM', 'DOCUMENTED', 'SELF_HOSTABLE', null, null, 'Demo server is not for production.'),
    R('FALLBACK', 'Recorded stops', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped.'),
    EM('UNKNOWN', 'Routing honestly NOT_CONNECTED until a provider connects.'),
  ]},
  { id: 'flights', title: 'Flights', world: 'GLOBE', owner: 'GAD', workerRole: 'flight observation', routes: [
    R('PRIMARY', 'adsb.lol', 'WIRED', 'FREE_KEYLESS', null, 'flights.nearby', 'Community ADS-B via gateway.'),
    R('SECONDARY', 'OpenSky', 'DOCUMENTED', 'FREE_OAUTH', null, null, 'OAuth leg recorded; unreachable from probe host earlier.'),
    R('TERTIARY', 'Recorded aircraft', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped.'),
    R('FALLBACK', 'UNKNOWN', 'DOCUMENTED', 'UNKNOWN', null, null, 'No position invented.'),
    EM('NO_DATA', 'Empty sky and unread feed are different states.'),
  ]},
  { id: 'news-knowledge', title: 'News / social / knowledge', world: 'GLOBE', owner: 'LEVI', workerRole: 'research', routes: [
    R('PRIMARY', 'Hacker News', 'WIRED', 'FREE_KEYLESS', null, null, 'Public observation.'),
    R('SECONDARY', 'GitHub repoIntel', 'WIRED', 'FREE_KEYLESS', null, 'github.repoIntel', 'Fixed-repo development read-only; bots propose, never commit.'),
    R('TERTIARY', 'Recorded Project Knowledge', 'WIRED', 'UNKNOWN', null, null, 'Distilled knowledge only — never raw inbox/files/phone.'),
    R('FALLBACK', 'Universal Search MANUAL', 'WIRED', 'UNKNOWN', null, null, 'Bot web research stays shadow until Daniel authorizes live fetch.'),
    EM('UNKNOWN', 'Unverified claim stays UNVERIFIED.'),
  ]},
  { id: 'sentiment', title: 'Sentiment', world: 'CRYPTO', owner: 'JOSEPH', workerRole: 'sentiment observation', routes: [
    R('PRIMARY', 'Alternative.me', 'WIRED', 'FREE_KEYLESS', null, null, 'Sourced index, labelled.'),
    R('SECONDARY', 'CoinGecko trending', 'WIRED', 'FREEMIUM', 'MTI6_COINGECKO_API_KEY', 'crypto.search', 'Trending observation.'),
    R('TERTIARY', 'Recorded sentiment', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped.'),
    R('FALLBACK', 'UNKNOWN', 'DOCUMENTED', 'UNKNOWN', null, null, 'No score invented — no single 0-100 MTI6 score.'),
    EM('NO_DATA', 'Absence is NO_DATA.'),
  ]},
  { id: 'earnings', title: 'Earnings / opportunities', world: 'EARNINGS', owner: 'ISSACHAR', workerRole: 'opportunity pipeline', routes: [
    R('PRIMARY', 'Recorded opportunities', 'WIRED', 'UNKNOWN', null, null, 'Pipeline ends PREPARED, never EXECUTED; return/APY fields forbidden.'),
    R('SECONDARY', 'Readiness ledger', 'WIRED', 'UNKNOWN', null, null, 'Recorded readiness only.'),
    R('TERTIARY', 'D4 location gate', 'WIRED', 'UNKNOWN', null, null, 'Pins only from real recorded locations; honest 0 pins today.'),
    R('FALLBACK', 'Scanner summary', 'WIRED', 'UNKNOWN', null, null, 'Recorded summary.'),
    EM('UNKNOWN', 'No fake earnings, gig, or rental listings — NOT_CONNECTED where no legitimate API exists.'),
  ]},
  { id: 'star-brain', title: 'STAR brain', world: 'STAR', owner: 'STAR', workerRole: 'supervision', routes: [
    R('PRIMARY', 'OpenRouter Nemotron', 'WIRED', 'FREEMIUM', 'MTI6_STAR_API_KEY', 'star.chat', 'Primary brain answering.'),
    R('SECONDARY', 'Anthropic Claude', 'DOCUMENTED', 'PAID', 'ANTHROPIC_API_KEY', 'star.providers', 'Wired but unproven: $0 credits, funding excluded by Daniel.'),
    R('TERTIARY', 'Google Gemini', 'WIRED', 'FREEMIUM', 'GEMINI_API_KEY', 'star.providers', 'Fallback verified live 2026-12-11.'),
    R('FALLBACK', 'Local DEMO brain', 'WIRED', 'UNKNOWN', null, null, 'Labelled demo/records answers.'),
    EM('UNKNOWN', 'Honest unavailable — never claim a provider live unmeasured.'),
  ]},
  { id: 'gated-seats', title: 'Identity / GameFi / SocialFi (owner-gated)', world: 'CRYPTO', owner: 'JOSEPH', workerRole: 'gated observation', routes: [
    R('PRIMARY', 'Recorded checklists', 'WIRED', 'UNKNOWN', null, null, 'Keep-A OWNER_GATED ruling stands.'),
    R('SECONDARY', 'ENS recorded', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Recorded, not mounted as identity proof.'),
    R('TERTIARY', 'UNKNOWN', 'DOCUMENTED', 'UNKNOWN', null, null, 'Identity anchor rule: omit/mark unknown, verify, add with provenance.'),
    R('FALLBACK', 'NOT_CONNECTED', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No provider connected.'),
    R('EMERGENCY', 'OWNER_GATED', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No canonical major invented; Daniel ruling required.'),
  ]},
  { id: 'wallet-positions', title: 'Wallet / positions', world: 'CRYPTO', owner: 'NAPHTALI', workerRole: 'wallet observation', routes: [
    R('PRIMARY', 'Reown / WalletConnect read-only', 'WIRED', 'FREEMIUM', 'VITE_MTI6_REOWN_PROJECT_ID', null, 'Daniel approves in his own wallet; public address only.'),
    R('SECONDARY', 'Public RPC balances', 'WIRED', 'FREE_KEYLESS', null, 'rpc.federation', 'Watch-address balances.'),
    R('TERTIARY', 'Helius token accounts', 'WIRED', 'FREEMIUM', 'MTI6_HELIUS_API_KEY', 'solana.tokenAccounts', 'Blocked on key re-copy.'),
    R('FALLBACK', 'Recorded UNVERIFIED', 'DOCUMENTED', 'UNKNOWN', null, null, 'Never promoted without evidence.'),
    EM('NO_DATA', 'No address = NO_DATA, never $0.00 absence. Never seed/key/sign.'),
  ]},
];

export const FEDERATED_OWNERS = [
  'STAR', 'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
  'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
];

export function federatedSummary() {
  const routes = FEDERATED_CATEGORIES.flatMap((c) => c.routes);
  const byState = (s: FederatedState) => routes.filter((r) => r.state === s).length;
  const byWorld = (w: FederatedWorld) => FEDERATED_CATEGORIES.filter((c) => c.world === w).length;
  return {
    categories: FEDERATED_CATEGORIES.length,
    routes: routes.length,
    wired: byState('WIRED'),
    documented: byState('DOCUMENTED'),
    planned: byState('PLANNED'),
    notConnected: byState('NOT_CONNECTED'),
    keyedRoutes: routes.filter((r) => r.keyName !== null).length,
    worlds: {
      CRYPTO: byWorld('CRYPTO'), EARNINGS: byWorld('EARNINGS'),
      GLOBE: byWorld('GLOBE'), INFRA: byWorld('INFRA'), STAR: byWorld('STAR'),
    },
  };
}

/** STAR conversation line — recorded catalog only; live provider
 *  health comes from each leg's own measured verify action. */
export function federatedStarLine(): string {
  const s = federatedSummary();
  return `Federated Data Architecture: ${s.categories} categories × 5 slots (PRIMARY → SECONDARY → TERTIARY → FALLBACK → EMERGENCY) = ${s.routes} routes — ${s.wired} WIRED, ${s.documented} DOCUMENTED, ${s.planned} PLANNED (free-key signups in flight: LI.FI, Relay, OpenAQ, NASA FIRMS), ${s.notConnected} NOT_CONNECTED honestly. CoinMarketCap Basic is gateway-wired (cmc.*) as the prices SECONDARY; its key answers only once placed in Netlify. No single API controls MTI6; emergency is recorded/UNKNOWN, never invented, and there is no health score.`;
}

export function federatedViolations(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const c of FEDERATED_CATEGORIES) {
    if (ids.has(c.id)) bad.push(`dup-${c.id}`); ids.add(c.id);
    if (!FEDERATED_OWNERS.includes(c.owner)) bad.push(`owner-${c.id}`);
    if (c.routes.length !== 5) bad.push(`slots-${c.id}`);
    c.routes.forEach((r, i) => {
      if (r.slot !== FEDERATED_SLOTS[i]) bad.push(`order-${c.id}-${i}`);
      if (r.keyName !== null && !/^[A-Z][A-Z0-9_]+$/.test(r.keyName)) bad.push(`keyname-${c.id}-${r.slot}`);
      if (r.state === 'WIRED' && r.costClass === 'PAID') bad.push(`paid-wired-${c.id}-${r.slot}`);
    });
    const providers = c.routes.map((r) => r.provider);
    if (new Set(providers).size !== providers.length) bad.push(`dup-provider-${c.id}`);
    const em = c.routes[4];
    if (!/UNKNOWN|NO_DATA|NOT_CONNECTED|OWNER_GATED|Recorded|cache|OpenOcean/i.test(em.provider)) {
      bad.push(`emergency-${c.id}`);
    }
  }
  if (FEDERATED_CATEGORIES.length !== 30) bad.push('categories-not-30');
  const prices = FEDERATED_CATEGORIES.find((c) => c.id === 'crypto-prices');
  const cmc = prices?.routes.find((r) => r.provider.startsWith('CoinMarketCap'));
  if (!cmc || cmc.state !== 'WIRED' || cmc.keyName !== 'MTI6_CMC_API_KEY' || cmc.verifyAction !== 'cmc.quotesLatest') {
    bad.push('cmc-route');
  }
  return bad;
}
