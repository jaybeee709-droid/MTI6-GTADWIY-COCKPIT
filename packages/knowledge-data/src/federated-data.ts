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
    R('SECONDARY', 'CoinMarketCap Basic', 'WIRED', 'FREEMIUM', 'MTI6_CMC_API_KEY', 'cmc.quotesLatest', 'Gateway wired and key LIVE-VERIFIED 2026-12-13 (cmc.keyInfo configured, Basic 15,000 credits/month). Not yet in the client PRICE_CHAIN fallthrough; sovereign.prices super fallback tries it second.'),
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
  { id: 'gated-seats', title: 'Identity / GameFi / SocialFi (opened honest-live 2026-12-14)', world: 'CRYPTO', owner: 'JOSEPH', workerRole: 'observation', routes: [
    R('PRIMARY', 'DefiLlama categories + Snapshot ENS registry', 'WIRED', 'FREE_KEYLESS', null, null, 'Owner ruling 2026-12-14 opened all three; honest-live on probed keyless legs, counts 53/58+2.'),
    R('SECONDARY', 'ENS recorded', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Recorded, not mounted as identity proof.'),
    R('TERTIARY', 'UNKNOWN', 'DOCUMENTED', 'UNKNOWN', null, null, 'Identity anchor rule: omit/mark unknown, verify, add with provenance.'),
    R('FALLBACK', 'NOT_CONNECTED', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No provider connected.'),
    R('EMERGENCY', 'NO_DATA', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No canonical major invented; absence stays NO_DATA, never zero.'),
  ]},
  { id: 'wallet-positions', title: 'Wallet / positions', world: 'CRYPTO', owner: 'NAPHTALI', workerRole: 'wallet observation', routes: [
    R('PRIMARY', 'Reown / WalletConnect read-only', 'WIRED', 'FREEMIUM', 'VITE_MTI6_REOWN_PROJECT_ID', null, 'Daniel approves in his own wallet; public address only.'),
    R('SECONDARY', 'Public RPC balances', 'WIRED', 'FREE_KEYLESS', null, 'rpc.federation', 'Watch-address balances.'),
    R('TERTIARY', 'Helius token accounts', 'WIRED', 'FREEMIUM', 'MTI6_HELIUS_API_KEY', 'solana.tokenAccounts', 'Blocked on key re-copy.'),
    R('FALLBACK', 'Recorded UNVERIFIED', 'DOCUMENTED', 'UNKNOWN', null, null, 'Never promoted without evidence.'),
    EM('NO_DATA', 'No address = NO_DATA, never $0.00 absence. Never seed/key/sign.'),
  ]},
  { id: 'delivery-packages', title: 'Delivery / package tracking', world: 'GLOBE', owner: 'GAD', workerRole: 'delivery observation', routes: [
    R('PRIMARY', 'USPS', 'DOCUMENTED', 'FREE_KEY_REQUIRED', null, null, 'Carrier account/API not connected; no tracking number leaves MTI6 without Daniel.'),
    R('SECONDARY', 'UPS', 'DOCUMENTED', 'FREE_KEY_REQUIRED', null, null, 'Documented route only.'),
    R('TERTIARY', 'FedEx', 'DOCUMENTED', 'FREE_KEY_REQUIRED', null, null, 'Documented route only.'),
    R('FALLBACK', 'DHL', 'DOCUMENTED', 'FREE_KEY_REQUIRED', null, null, 'Documented route only.'),
    R('EMERGENCY', 'NOT_CONNECTED / NO_DATA', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No fake pins, routes, or ETAs — fields UNKNOWN until a carrier connects.'),
  ]},
  { id: 'food-grocery', title: 'Food / grocery delivery', world: 'GLOBE', owner: 'REUBEN', workerRole: 'order observation', routes: [
    R('PRIMARY', 'DoorDash', 'DOCUMENTED', 'UNKNOWN', null, null, 'Connector exists outside the app; in-app leg NOT_CONNECTED, no order placed by bots.'),
    R('SECONDARY', 'Instacart', 'DOCUMENTED', 'UNKNOWN', null, null, 'Documented route only.'),
    R('TERTIARY', 'Uber Eats', 'DOCUMENTED', 'UNKNOWN', null, null, 'Documented route only.'),
    R('FALLBACK', 'Grubhub', 'DOCUMENTED', 'UNKNOWN', null, null, 'Documented route only.'),
    R('EMERGENCY', 'NOT_CONNECTED / NO_DATA', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No fake order status or delivery ETA.'),
  ]},
  { id: 'charting', title: 'Charting / technical analysis', world: 'CRYPTO', owner: 'JUDAH', workerRole: 'chart observation', routes: [
    R('PRIMARY', 'CoinGecko market chart', 'WIRED', 'FREEMIUM', 'MTI6_COINGECKO_API_KEY', 'crypto.marketChart', 'Keyed gateway history.'),
    R('SECONDARY', 'DexScreener charts', 'WIRED', 'FREE_KEYLESS', null, null, 'Pair chart observation.'),
    R('TERTIARY', 'TradingView widgets', 'DOCUMENTED', 'FREEMIUM', null, null, 'Widget embed documented; not wired, no account.'),
    R('FALLBACK', 'Recorded series', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped recorded points.'),
    EM('NO_DATA', 'No chart invented; gaps stay gaps.'),
  ]},
  { id: 'explorers', title: 'Blockchain explorers', world: 'CRYPTO', owner: 'NAPHTALI', workerRole: 'explorer reads', routes: [
    R('PRIMARY', 'Etherscan', 'WIRED', 'FREEMIUM', 'ETHERSCAN_API_KEY', 'onchain.nativeBalance', 'Read-only.'),
    R('SECONDARY', 'Blockscout', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Multi-chain explorer surface.'),
    R('TERTIARY', 'Basescan / Arbiscan / Polygonscan', 'DOCUMENTED', 'FREE_KEY_REQUIRED', null, null, 'Per-chain keys are Daniel free-signup decisions.'),
    R('FALLBACK', 'Solscan', 'DOCUMENTED', 'FREE_KEY_REQUIRED', null, null, 'Solana explorer route.'),
    EM('UNKNOWN', 'Unverified contract/address stays UNKNOWN — identity anchor rule.'),
  ]},
  { id: 'nft', title: 'NFT / collections', world: 'CRYPTO', owner: 'JOSEPH', workerRole: 'collection observation', routes: [
    R('PRIMARY', 'OpenSea', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_OPENSEA_API_KEY', null, 'Free key signup not yet done; observation only when wired.'),
    R('SECONDARY', 'Reservoir', 'DOCUMENTED', 'FREE_KEY_REQUIRED', null, null, 'Documented route.'),
    R('TERTIARY', 'Alchemy NFT', 'DOCUMENTED', 'FREEMIUM', 'ALCHEMY_API_KEY', null, 'Same key family as on-chain leg; endpoint not wired.'),
    R('FALLBACK', 'Recorded collections', 'DOCUMENTED', 'UNKNOWN', null, null, 'UNVERIFIED until sourced.'),
    EM('NO_DATA', 'No floor price or ownership invented.'),
  ]},
  { id: 'ai-models', title: 'AI model routing', world: 'STAR', owner: 'STAR', workerRole: 'model supervision', routes: [
    R('PRIMARY', 'OpenRouter', 'WIRED', 'FREEMIUM', 'MTI6_STAR_API_KEY', 'star.chat', 'Nemotron primary answering.'),
    R('SECONDARY', 'Google Gemini', 'WIRED', 'FREEMIUM', 'GEMINI_API_KEY', 'star.providers', 'Verified fallback.'),
    R('TERTIARY', 'Anthropic Claude', 'DOCUMENTED', 'PAID', 'ANTHROPIC_API_KEY', 'star.providers', 'Wired-unproven, $0 credits, funding excluded.'),
    R('FALLBACK', 'Local / open-source models', 'DOCUMENTED', 'SELF_HOSTABLE', null, null, 'VPS-hosted later; no local model claimed today.'),
    EM('UNKNOWN', 'Honest unavailable; never claim a model answered unmeasured.'),
  ]},
  { id: 'threat-intel', title: 'Security threat intelligence', world: 'INFRA', owner: 'BENJAMIN', workerRole: 'threat flags', routes: [
    R('PRIMARY', 'GoPlus / Honeypot.is', 'WIRED', 'FREE_KEYLESS', null, null, 'Token-safety legs already wired.'),
    R('SECONDARY', 'AbuseIPDB', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_ABUSEIPDB_API_KEY', null, 'Free key signup queued.'),
    R('TERTIARY', 'VirusTotal', 'PLANNED', 'FREEMIUM', 'MTI6_VIRUSTOTAL_API_KEY', null, 'Free key signup queued; file/hash privacy: never upload personal files.'),
    R('FALLBACK', 'Have I Been Pwned', 'DOCUMENTED', 'PAID', null, null, 'Paid API; Daniel decision, email never sent without him.'),
    EM('UNKNOWN', 'Unknown threat state is UNKNOWN — never SAFE, never green absence.'),
  ]},
  { id: 'device-security', title: 'Device security / identity', world: 'INFRA', owner: 'BENJAMIN', workerRole: 'owner lock', routes: [
    R('PRIMARY', 'Owner lock (appLock)', 'WIRED', 'UNKNOWN', 'MTI6_APP_LOCK_HASH', 'appLock.status', 'Inactive until Daniel finishes building and sets it.'),
    R('SECONDARY', 'WebAuthn / passkeys', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Documented route; no credential created by bots.'),
    R('TERTIARY', '2FA / Authenticator', 'DOCUMENTED', 'UNKNOWN', null, null, 'Daniel-held factor; codes never in chat/repo.'),
    R('FALLBACK', 'Biometrics', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'Device capability not wired.'),
    R('EMERGENCY', 'OWNER_GATED / NO_DATA', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No identity asserted without Daniel.'),
  ]},
  { id: 'cashback-retail', title: 'Cashback / retail / coupons', world: 'EARNINGS', owner: 'ISSACHAR', workerRole: 'deal observation', routes: [
    R('PRIMARY', 'Rakuten', 'DOCUMENTED', 'UNKNOWN', null, null, 'No affiliate/account leg wired.'),
    R('SECONDARY', 'TopCashback', 'DOCUMENTED', 'UNKNOWN', null, null, 'Documented route.'),
    R('TERTIARY', 'Walmart / Target catalogs', 'DOCUMENTED', 'UNKNOWN', null, null, 'Retail observation documented; no purchase by bots.'),
    R('FALLBACK', 'Deal aggregation', 'DOCUMENTED', 'UNKNOWN', null, null, 'Recorded deals only with source + date.'),
    EM('NO_DATA', 'No cashback rate or earnings invented.'),
  ]},
  { id: 'government-local', title: 'Government / local services', world: 'GLOBE', owner: 'ASHER', workerRole: 'civic data', routes: [
    R('PRIMARY', 'NYC Open Data', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Socrata surface documented.'),
    R('SECONDARY', 'US Census', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_CENSUS_API_KEY', null, 'Free key in bot acquisition queue.'),
    R('TERTIARY', 'State open data', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Per-state surfaces.'),
    R('FALLBACK', 'HUD', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_HUD_API_KEY', null, 'Free key in bot acquisition queue.'),
    EM('UNKNOWN', 'Neighborhood facts sourced or UNKNOWN.'),
  ]},
  { id: 'jobs-feeds', title: 'Jobs / grants / contracts feeds', world: 'EARNINGS', owner: 'ISSACHAR', workerRole: 'opportunity feeds', routes: [
    R('PRIMARY', 'Remotive / Arbeitnow', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Bot-probed keyless 2026-12-13; panel mount later. Rate limits respected.'),
    R('SECONDARY', 'Himalayas / Jobicy', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Bot-probed keyless.'),
    R('TERTIARY', 'USAJobs', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_USAJOBS_API_KEY', null, 'Free key queued.'),
    R('FALLBACK', 'Grants.gov / SAM.gov', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Public feeds documented.'),
    EM('NO_DATA', 'Eligibility-region listings never get map pins; no job invented.'),
  ]},
  { id: 'search-knowledge', title: 'Search / knowledge', world: 'GLOBE', owner: 'LEVI', workerRole: 'research', routes: [
    R('PRIMARY', 'Universal Search MANUAL', 'WIRED', 'UNKNOWN', null, null, 'Governed manual search; bot research shadow only.'),
    R('SECONDARY', 'Wikipedia / Wikidata', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Documented route with attribution.'),
    R('TERTIARY', 'Brave Search', 'PLANNED', 'FREEMIUM', 'MTI6_BRAVE_API_KEY', null, 'Free key decision queued.'),
    R('FALLBACK', 'Recorded Project Knowledge', 'WIRED', 'UNKNOWN', null, null, 'Distilled only — never raw inbox/phone.'),
    EM('UNKNOWN', 'Unverified stays UNVERIFIED; .onion never fetched normally.'),
  ]},
  { id: 'social-streams', title: 'Social / streams', world: 'GLOBE', owner: 'REUBEN', workerRole: 'stream observation', routes: [
    R('PRIMARY', 'Twitch', 'WIRED', 'FREE_KEY_REQUIRED', 'MTI6_TWITCH_CLIENT_ID', 'streams.twitch', 'Public streams.'),
    R('SECONDARY', 'Hacker News', 'WIRED', 'FREE_KEYLESS', null, null, 'Public observation.'),
    R('TERTIARY', 'YouTube Data', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_YOUTUBE_API_KEY', null, 'Free key queued.'),
    R('FALLBACK', 'Recorded channels', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped record.'),
    EM('NO_DATA', 'No viewer counts or posts invented; private messages never surfaced.'),
  ]},
  { id: 'energy-environment', title: 'Energy / environment', world: 'GLOBE', owner: 'MANASSEH', workerRole: 'environment observation', routes: [
    R('PRIMARY', 'Open-Meteo', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Fetchers wired Tier 1; non-commercial licence note.'),
    R('SECONDARY', 'NASA POWER / EONET', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Documented routes.'),
    R('TERTIARY', 'EIA', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_EIA_API_KEY', null, 'Free key queued.'),
    R('FALLBACK', 'Recorded readings', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped.'),
    EM('UNKNOWN', 'No energy/environment figure invented.'),
  ]},
  { id: 'housing-rentals', title: 'Housing / rentals', world: 'EARNINGS', owner: 'GAD', workerRole: 'housing observation', routes: [
    R('PRIMARY', 'HUD / Census housing', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_HUD_API_KEY', null, 'Aggregate public data only.'),
    R('SECONDARY', 'Recorded opportunities', 'WIRED', 'UNKNOWN', null, null, 'D4 gate: pin only from a real recorded location.'),
    R('TERTIARY', 'RentCast', 'DOCUMENTED', 'FREEMIUM', null, null, 'Overage fees recorded — owner decision only, never auto-signup.'),
    R('FALLBACK', 'NOT_CONNECTED listings', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No legitimate keyless Zillow/Airbnb API; never scraped.'),
    R('EMERGENCY', 'NO_DATA', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No listing, rent, or availability invented.'),
  ]},
  { id: 'sports-events', title: 'Sports / events', world: 'GLOBE', owner: 'JOSEPH', workerRole: 'event observation', routes: [
    R('PRIMARY', 'Ticketmaster', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_TICKETMASTER_API_KEY', null, 'Free key queued; discovery only, no purchase by bots.'),
    R('SECONDARY', 'Recorded events', 'DOCUMENTED', 'UNKNOWN', null, null, 'Timestamped record.'),
    R('TERTIARY', 'Open data calendars', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Documented route.'),
    R('FALLBACK', 'UNKNOWN', 'DOCUMENTED', 'UNKNOWN', null, null, 'No score/schedule invented.'),
    EM('NO_DATA', 'Absence of an event feed is NO_DATA.'),
  ]},
  { id: 'public-directory', title: 'Public directory (lawful public only)', world: 'GLOBE', owner: 'ASHER', workerRole: 'directory observation', routes: [
    R('PRIMARY', 'Government open data directories', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Socrata/open-data business and facility directories published for reuse, attribution honoured.'),
    R('SECONDARY', 'OpenStreetMap POI', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Overpass POI for places/businesses only — never people, never personal data harvesting.'),
    R('TERTIARY', 'State business registries', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Official public registry portals used within their terms; no bulk scraping, no bypass.'),
    R('FALLBACK', 'Recorded directory entries', 'DOCUMENTED', 'UNKNOWN', null, null, 'Entries Daniel records himself, with provenance and date.'),
    R('EMERGENCY', 'NO_DATA', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No people-search brokers, no scraping people, no personal profiles — absence is NO_DATA.'),
  ]},
  { id: 'real-estate-public', title: 'Real estate (lawful public only)', world: 'EARNINGS', owner: 'GAD', workerRole: 'housing observation', routes: [
    R('PRIMARY', 'HUD / Census housing aggregates', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_HUD_API_KEY', null, 'Public aggregate statistics only; free key queued.'),
    R('SECONDARY', 'FHFA House Price Index', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Public index data published for reuse.'),
    R('TERTIARY', 'FRED housing series', 'PLANNED', 'FREE_KEY_REQUIRED', 'MTI6_FRED_API_KEY', null, 'Free key queued; aggregate series only.'),
    R('FALLBACK', 'County assessor public portals', 'DOCUMENTED', 'FREE_KEYLESS', null, null, 'Official portals within their terms, one property at a time by Daniel direction — no bulk scraping, no people data.'),
    R('EMERGENCY', 'NO_DATA', 'NOT_CONNECTED', 'UNKNOWN', null, null, 'No Zillow/Airbnb scraping, no listing/price/owner invented — NO_DATA ultimate.'),
  ]},
];



/* STAR + canonical Tribe names — single home
 * ./principal-registry.ts. */
import { CANONICAL_TRIBE } from './principal-registry';
export const FEDERATED_OWNERS: string[] = ['STAR', ...CANONICAL_TRIBE];


/* ---- privacy classification + ultimate fallback ----
 * Every domain carries a privacy class. PUBLIC data may flow to
 * any wired lane. PERSONAL data (address, orders, tracking,
 * location) stays local/recorded unless Daniel connects the
 * provider himself. SENSITIVE (identity, security, wallet)
 * never leaves MTI6 except a public address Daniel approves.
 * SECRET (keys, passwords, seeds) never leaves Netlify env /
 * Secure Vault / Daniel's wallet — a route that would need a
 * secret in the client is a violation, not a fallback. */
export type PrivacyClass = 'PUBLIC' | 'PERSONAL' | 'SENSITIVE' | 'SECRET';

export const PRIVACY_BY_CATEGORY: Record<string, PrivacyClass> = {
  'crypto-prices': 'PUBLIC', 'swap-quotes': 'PUBLIC', 'bridge-quotes': 'PUBLIC',
  'solana-dex': 'PUBLIC', 'dex-pairs-pools': 'PUBLIC', 'yields': 'PUBLIC',
  'protocols-tvl': 'PUBLIC', 'onchain-evm': 'SENSITIVE', 'solana-reads': 'SENSITIVE',
  'rpc-federation': 'PUBLIC', 'bitcoin-tip': 'PUBLIC', 'perps': 'PUBLIC',
  'prediction': 'PUBLIC', 'oracles': 'PUBLIC', 'security-token': 'PUBLIC',
  'fx': 'PUBLIC', 'geocoding': 'PERSONAL', 'maps-tiles': 'PERSONAL',
  'weather': 'PUBLIC', 'air-quality': 'PUBLIC', 'fire-disasters': 'PUBLIC',
  'cameras': 'PUBLIC', 'transit': 'PERSONAL', 'flights': 'PUBLIC',
  'news-knowledge': 'PUBLIC', 'sentiment': 'PUBLIC', 'earnings': 'PERSONAL',
  'star-brain': 'SENSITIVE', 'gated-seats': 'SENSITIVE', 'wallet-positions': 'SECRET',
  'delivery-packages': 'PERSONAL', 'food-grocery': 'PERSONAL', 'charting': 'PUBLIC',
  'explorers': 'SENSITIVE', 'nft': 'PUBLIC', 'ai-models': 'SENSITIVE',
  'threat-intel': 'SENSITIVE', 'device-security': 'SECRET', 'cashback-retail': 'PERSONAL',
  'government-local': 'PUBLIC', 'jobs-feeds': 'PUBLIC', 'search-knowledge': 'PERSONAL',
  'social-streams': 'PUBLIC', 'energy-environment': 'PUBLIC', 'housing-rentals': 'PERSONAL',
  'sports-events': 'PUBLIC', 'public-directory': 'PERSONAL',
  'real-estate-public': 'PERSONAL',
};

export function privacyFor(categoryId: string): PrivacyClass {
  return PRIVACY_BY_CATEGORY[categoryId] ?? 'SENSITIVE';
}

export const PRIVACY_RULE: Record<PrivacyClass, string> = {
  PUBLIC: 'Public data may flow to any WIRED lane; attribution honoured.',
  PERSONAL: 'Personal data stays local/recorded; sent to a provider only when Daniel connects it himself.',
  SENSITIVE: 'Sensitive data never leaves MTI6 except a public identifier Daniel approves; distilled records only.',
  SECRET: 'Secrets never leave Netlify env / Secure Vault / Daniel wallet; never in chat, repo, logs, or frontend.',
};

export interface UltimateFallback {
  categoryId: string;
  terminal: 'NO_DATA';
  privacy: PrivacyClass;
  rule: string;
  message: string;
}

/** The ultimate fallback for every domain: after PRIMARY ->
 *  SECONDARY -> TERTIARY -> FALLBACK -> EMERGENCY (recorded /
 *  labelled-stale cache), the chain terminates at NO_DATA with
 *  the privacy rule attached. It never invents a value, never
 *  renders absence as zero/green, and never leaks personal or
 *  secret data to a provider to fill the gap. */
export function ultimateFallback(category: FederatedCategory): UltimateFallback {
  const privacy = privacyFor(category.id);
  return {
    categoryId: category.id,
    terminal: 'NO_DATA',
    privacy,
    rule: PRIVACY_RULE[privacy],
    message: `${category.title}: every lane failed or is unconnected — NO_DATA (UNKNOWN, never zero). ${PRIVACY_RULE[privacy]}`,
  };
}


/* ---- lawful-public-only law (directory / real estate) ----
 * Directory and real-estate federation uses ONLY sources that
 * publish data for lawful reuse: government open data, official
 * public portals used within their terms, licensed/free APIs,
 * and entries Daniel records himself. NEVER: scraping people,
 * people-search/data brokers, personal-profile harvesting,
 * bulk scraping against terms, auth/CAPTCHA bypass, or
 * listing-site scraping (Zillow/Airbnb/Realtor). A source that
 * cannot be used lawfully is NOT_CONNECTED/NO_DATA, full stop. */
export const LAWFUL_PUBLIC_ONLY = {
  allowed: [
    'government open data published for reuse (attribution honoured)',
    'official public portals used within their terms, human-scale',
    'licensed or free-key APIs under their terms',
    'entries Daniel records himself with provenance',
  ],
  banned: [
    'scraping people or personal profiles',
    'people-search / data-broker sources',
    'bulk scraping against a site terms of use',
    'auth, CAPTCHA, or rate-limit bypass',
    'listing-site scraping (Zillow/Airbnb/Realtor/Redfin)',
    'inferring owner/occupant identity from public records',
  ],
  categories: ['public-directory', 'real-estate-public', 'housing-rentals'],
} as const;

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
    privacy: {
      PUBLIC: FEDERATED_CATEGORIES.filter((c) => privacyFor(c.id) === 'PUBLIC').length,
      PERSONAL: FEDERATED_CATEGORIES.filter((c) => privacyFor(c.id) === 'PERSONAL').length,
      SENSITIVE: FEDERATED_CATEGORIES.filter((c) => privacyFor(c.id) === 'SENSITIVE').length,
      SECRET: FEDERATED_CATEGORIES.filter((c) => privacyFor(c.id) === 'SECRET').length,
    },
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
  return `Federated Data Architecture: ${s.categories} categories × 5 slots (PRIMARY → SECONDARY → TERTIARY → FALLBACK → EMERGENCY) = ${s.routes} routes — ${s.wired} WIRED, ${s.documented} DOCUMENTED, ${s.planned} PLANNED (free-key signups in flight: LI.FI, Relay, OpenAQ, NASA FIRMS), ${s.notConnected} NOT_CONNECTED honestly. CoinMarketCap Basic is gateway-wired (cmc.*) as the prices SECONDARY; its key is live-verified via cmc.keyInfo (Basic, 15,000 credits/month). No single API controls MTI6; ultimate fallback is NO_DATA with its privacy rule (PUBLIC/PERSONAL/SENSITIVE/SECRET), emergency is recorded/UNKNOWN, never invented, and there is no health score.`;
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
  if (FEDERATED_CATEGORIES.length < 40) bad.push('categories-under-40');
  for (const id of LAWFUL_PUBLIC_ONLY.categories) {
    const cat = FEDERATED_CATEGORIES.find((c) => c.id === id);
    if (!cat) bad.push(`lawful-missing-${id}`);
    else if (cat.routes.some((r) => r.state === 'WIRED' && /zillow|airbnb|realtor|redfin|people.?search|data.?broker/i.test(r.provider))) {
      bad.push(`lawful-banned-wired-${id}`);
    }
  }
  for (const c of FEDERATED_CATEGORIES) {
    if (!PRIVACY_BY_CATEGORY[c.id]) bad.push(`privacy-unclassified-${c.id}`);
    const ult = ultimateFallback(c);
    if (ult.terminal !== 'NO_DATA') bad.push(`ultimate-not-nodata-${c.id}`);
  }
  const prices = FEDERATED_CATEGORIES.find((c) => c.id === 'crypto-prices');
  const cmc = prices?.routes.find((r) => r.provider.startsWith('CoinMarketCap'));
  if (!cmc || cmc.state !== 'WIRED' || cmc.keyName !== 'MTI6_CMC_API_KEY' || cmc.verifyAction !== 'cmc.quotesLatest') {
    bad.push('cmc-route');
  }
  return bad;
}
