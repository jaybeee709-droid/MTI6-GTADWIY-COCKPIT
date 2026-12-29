import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS,
  parseRetryAfterMs, ttlCacheDecision, setBoundedCacheEntry, createInflightDedupe } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — Sovereign Data Federation (2026-12-13).
// Gateway cache + health + permission + super fallback over the
// Federated Data catalog. MTI6 owns the routing decision: lanes
// are tried PRIMARY -> SECONDARY -> TERTIARY -> FALLBACK, every
// attempt is measured and recorded, cache serves FRESH inside
// TTL and labelled STALE only as emergency, and the chain always
// terminates at UNKNOWN/NO_DATA rather than an invented value.
// Permissions: READ/PROBE/ROUTE for STAR/Tribe, CONFIGURE_KEY and
// ENABLE_DISABLE owner-only, EXECUTE/SIGN/BROADCAST forbidden for
// every role. Keys arrive as parameters from the entry file
// (Netlify env only) and travel only server-to-server.

const CATEGORIES = [
 {
  "id": "crypto-prices",
  "title": "Crypto prices",
  "owner": "JUDAH",
  "routes": [
   [
    "PRIMARY",
    "CoinGecko",
    "WIRED"
   ],
   [
    "SECONDARY",
    "CoinMarketCap Basic",
    "WIRED"
   ],
   [
    "TERTIARY",
    "DefiLlama Coins",
    "WIRED"
   ],
   [
    "FALLBACK",
    "CoinPaprika",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "Recorded cache / UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "swap-quotes",
  "title": "Swap quotes (Base/EVM)",
  "owner": "ZEBULUN",
  "routes": [
   [
    "PRIMARY",
    "Paraswap",
    "WIRED"
   ],
   [
    "SECONDARY",
    "KyberSwap Aggregator",
    "WIRED"
   ],
   [
    "TERTIARY",
    "CoW Swap",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Velora",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "OpenOcean / NO_DATA",
    "WIRED"
   ]
  ]
 },
 {
  "id": "bridge-quotes",
  "title": "Cross-chain / bridge quotes",
  "owner": "GAD",
  "routes": [
   [
    "PRIMARY",
    "Across",
    "WIRED"
   ],
   [
    "SECONDARY",
    "deBridge DLN",
    "WIRED"
   ],
   [
    "TERTIARY",
    "LI.FI",
    "PLANNED"
   ],
   [
    "FALLBACK",
    "Relay",
    "PLANNED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "solana-dex",
  "title": "Solana DEX",
  "owner": "ZEBULUN",
  "routes": [
   [
    "PRIMARY",
    "Jupiter",
    "WIRED"
   ],
   [
    "SECONDARY",
    "DexScreener SOL pairs",
    "WIRED"
   ],
   [
    "TERTIARY",
    "GeckoTerminal pools",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Raydium pools",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "dex-pairs-pools",
  "title": "DEX pairs / pools / liquidity",
  "owner": "ZEBULUN",
  "routes": [
   [
    "PRIMARY",
    "DexScreener",
    "WIRED"
   ],
   [
    "SECONDARY",
    "GeckoTerminal",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Curve pools",
    "WIRED"
   ],
   [
    "FALLBACK",
    "DefiLlama protocols",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "Recorded / UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "yields",
  "title": "Yields",
  "owner": "ISSACHAR",
  "routes": [
   [
    "PRIMARY",
    "DefiLlama yields",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Pendle",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Lido APR",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Beefy",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "protocols-tvl",
  "title": "Protocols / TVL / chains / stablecoins / fees",
  "owner": "GAD",
  "routes": [
   [
    "PRIMARY",
    "DefiLlama",
    "WIRED"
   ],
   [
    "SECONDARY",
    "CoinGecko categories",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Protocol subgraphs",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded census UNVERIFIED",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "onchain-evm",
  "title": "On-chain EVM balances / reads",
  "owner": "NAPHTALI",
  "routes": [
   [
    "PRIMARY",
    "Alchemy",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Etherscan",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Public RPC federation",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Blockscout",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "solana-reads",
  "title": "Solana reads",
  "owner": "NAPHTALI",
  "routes": [
   [
    "PRIMARY",
    "Helius",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Solana public RPC",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Jupiter / DexScreener observation",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Recorded status",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "rpc-federation",
  "title": "RPC federation",
  "owner": "ASHER",
  "routes": [
   [
    "PRIMARY",
    "Alchemy / Helius keyed",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Official public RPC",
    "WIRED"
   ],
   [
    "TERTIARY",
    "PublicNode",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Expansion recorded-unverified",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "Self-hosted VPS / UNKNOWN",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "bitcoin-tip",
  "title": "Bitcoin tip / Esplora",
  "owner": "NAPHTALI",
  "routes": [
   [
    "PRIMARY",
    "Blockstream Esplora",
    "WIRED"
   ],
   [
    "SECONDARY",
    "mempool.space",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Blockchair",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded height",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "perps",
  "title": "Perps / funding / open interest",
  "owner": "JUDAH",
  "routes": [
   [
    "PRIMARY",
    "dYdX",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Hyperliquid",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "CEX public observation",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Recorded markets",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "prediction",
  "title": "Prediction markets",
  "owner": "JOSEPH",
  "routes": [
   [
    "PRIMARY",
    "Polymarket",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Kalshi public",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Manifold",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Recorded markets",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "oracles",
  "title": "Oracles",
  "owner": "BENJAMIN",
  "routes": [
   [
    "PRIMARY",
    "Chainlink eth_call",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Pyth",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "DIA",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded feed age",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "security-token",
  "title": "Security / token safety",
  "owner": "BENJAMIN",
  "routes": [
   [
    "PRIMARY",
    "GoPlus",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Honeypot.is",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Sourcify",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Recorded flags",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "fx",
  "title": "FX reference rates",
  "owner": "JUDAH",
  "routes": [
   [
    "PRIMARY",
    "Frankfurter / ECB",
    "WIRED"
   ],
   [
    "SECONDARY",
    "ExchangeRate",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Recorded ECB date",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "UNKNOWN",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "geocoding",
  "title": "Geocoding / places",
  "owner": "ASHER",
  "routes": [
   [
    "PRIMARY",
    "Geoapify",
    "WIRED"
   ],
   [
    "SECONDARY",
    "LocationIQ",
    "WIRED"
   ],
   [
    "TERTIARY",
    "OSM / Nominatim",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded place",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "maps-tiles",
  "title": "Maps / tiles / terrain",
  "owner": "ASHER",
  "routes": [
   [
    "PRIMARY",
    "AWS Terrain Tiles",
    "WIRED"
   ],
   [
    "SECONDARY",
    "OSM raster",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Natural Earth vector",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Cached tiles",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "weather",
  "title": "Weather / atmosphere",
  "owner": "MANASSEH",
  "routes": [
   [
    "PRIMARY",
    "Windy",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Open-Meteo",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "NASA POWER",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded forecast",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "air-quality",
  "title": "Air quality",
  "owner": "MANASSEH",
  "routes": [
   [
    "PRIMARY",
    "OpenAQ",
    "PLANNED"
   ],
   [
    "SECONDARY",
    "Open-Meteo Air",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "EPA AirNow",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded reading",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "fire-disasters",
  "title": "Fire / disasters",
  "owner": "MANASSEH",
  "routes": [
   [
    "PRIMARY",
    "GDACS",
    "WIRED"
   ],
   [
    "SECONDARY",
    "NASA FIRMS",
    "PLANNED"
   ],
   [
    "TERTIARY",
    "NASA EONET",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "USGS",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "cameras",
  "title": "Cameras / live feeds",
  "owner": "REUBEN",
  "routes": [
   [
    "PRIMARY",
    "NYC DOT",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Caltrans / Maryland / Louisiana / Utah",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Windy webcams",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Twitch streams",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "NOT_CONNECTED",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "transit",
  "title": "Transit / routing",
  "owner": "GAD",
  "routes": [
   [
    "PRIMARY",
    "Transitland",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Mobility Database",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "OSRM",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded stops",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "flights",
  "title": "Flights",
  "owner": "GAD",
  "routes": [
   [
    "PRIMARY",
    "adsb.lol",
    "WIRED"
   ],
   [
    "SECONDARY",
    "OpenSky",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Recorded aircraft",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "UNKNOWN",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "news-knowledge",
  "title": "News / social / knowledge",
  "owner": "LEVI",
  "routes": [
   [
    "PRIMARY",
    "Hacker News",
    "WIRED"
   ],
   [
    "SECONDARY",
    "GitHub repoIntel",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Recorded Project Knowledge",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Universal Search MANUAL",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "sentiment",
  "title": "Sentiment",
  "owner": "JOSEPH",
  "routes": [
   [
    "PRIMARY",
    "Alternative.me",
    "WIRED"
   ],
   [
    "SECONDARY",
    "CoinGecko trending",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Recorded sentiment",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "UNKNOWN",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "earnings",
  "title": "Earnings / opportunities",
  "owner": "ISSACHAR",
  "routes": [
   [
    "PRIMARY",
    "Recorded opportunities",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Readiness ledger",
    "WIRED"
   ],
   [
    "TERTIARY",
    "D4 location gate",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Scanner summary",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "star-brain",
  "title": "STAR brain",
  "owner": "STAR",
  "routes": [
   [
    "PRIMARY",
    "OpenRouter Nemotron",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Anthropic Claude",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Google Gemini",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Local DEMO brain",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "gated-seats",
  "title": "Identity / GameFi / SocialFi (owner-gated)",
  "owner": "JOSEPH",
  "routes": [
   [
    "PRIMARY",
    "Recorded checklists",
    "WIRED"
   ],
   [
    "SECONDARY",
    "ENS recorded",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "UNKNOWN",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "NOT_CONNECTED",
    "NOT_CONNECTED"
   ],
   [
    "EMERGENCY",
    "OWNER_GATED",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "wallet-positions",
  "title": "Wallet / positions",
  "owner": "NAPHTALI",
  "routes": [
   [
    "PRIMARY",
    "Reown / WalletConnect read-only",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Public RPC balances",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Helius token accounts",
    "WIRED"
   ],
   [
    "FALLBACK",
    "Recorded UNVERIFIED",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "delivery-packages",
  "title": "Delivery / package tracking",
  "owner": "GAD",
  "routes": [
   [
    "PRIMARY",
    "USPS",
    "DOCUMENTED"
   ],
   [
    "SECONDARY",
    "UPS",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "FedEx",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "DHL",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NOT_CONNECTED / NO_DATA",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "food-grocery",
  "title": "Food / grocery delivery",
  "owner": "REUBEN",
  "routes": [
   [
    "PRIMARY",
    "DoorDash",
    "DOCUMENTED"
   ],
   [
    "SECONDARY",
    "Instacart",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Uber Eats",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Grubhub",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NOT_CONNECTED / NO_DATA",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "charting",
  "title": "Charting / technical analysis",
  "owner": "JUDAH",
  "routes": [
   [
    "PRIMARY",
    "CoinGecko market chart",
    "WIRED"
   ],
   [
    "SECONDARY",
    "DexScreener charts",
    "WIRED"
   ],
   [
    "TERTIARY",
    "TradingView widgets",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded series",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "explorers",
  "title": "Blockchain explorers",
  "owner": "NAPHTALI",
  "routes": [
   [
    "PRIMARY",
    "Etherscan",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Blockscout",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Basescan / Arbiscan / Polygonscan",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Solscan",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "nft",
  "title": "NFT / collections",
  "owner": "JOSEPH",
  "routes": [
   [
    "PRIMARY",
    "OpenSea",
    "PLANNED"
   ],
   [
    "SECONDARY",
    "Reservoir",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Alchemy NFT",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded collections",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "ai-models",
  "title": "AI model routing",
  "owner": "STAR",
  "routes": [
   [
    "PRIMARY",
    "OpenRouter",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Google Gemini",
    "WIRED"
   ],
   [
    "TERTIARY",
    "Anthropic Claude",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Local / open-source models",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "threat-intel",
  "title": "Security threat intelligence",
  "owner": "BENJAMIN",
  "routes": [
   [
    "PRIMARY",
    "GoPlus / Honeypot.is",
    "WIRED"
   ],
   [
    "SECONDARY",
    "AbuseIPDB",
    "PLANNED"
   ],
   [
    "TERTIARY",
    "VirusTotal",
    "PLANNED"
   ],
   [
    "FALLBACK",
    "Have I Been Pwned",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "device-security",
  "title": "Device security / identity",
  "owner": "BENJAMIN",
  "routes": [
   [
    "PRIMARY",
    "Owner lock (appLock)",
    "WIRED"
   ],
   [
    "SECONDARY",
    "WebAuthn / passkeys",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "2FA / Authenticator",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Biometrics",
    "NOT_CONNECTED"
   ],
   [
    "EMERGENCY",
    "OWNER_GATED / NO_DATA",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "cashback-retail",
  "title": "Cashback / retail / coupons",
  "owner": "ISSACHAR",
  "routes": [
   [
    "PRIMARY",
    "Rakuten",
    "DOCUMENTED"
   ],
   [
    "SECONDARY",
    "TopCashback",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Walmart / Target catalogs",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Deal aggregation",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "government-local",
  "title": "Government / local services",
  "owner": "ASHER",
  "routes": [
   [
    "PRIMARY",
    "NYC Open Data",
    "DOCUMENTED"
   ],
   [
    "SECONDARY",
    "US Census",
    "PLANNED"
   ],
   [
    "TERTIARY",
    "State open data",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "HUD",
    "PLANNED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "jobs-feeds",
  "title": "Jobs / grants / contracts feeds",
  "owner": "ISSACHAR",
  "routes": [
   [
    "PRIMARY",
    "Remotive / Arbeitnow",
    "DOCUMENTED"
   ],
   [
    "SECONDARY",
    "Himalayas / Jobicy",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "USAJobs",
    "PLANNED"
   ],
   [
    "FALLBACK",
    "Grants.gov / SAM.gov",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "search-knowledge",
  "title": "Search / knowledge",
  "owner": "LEVI",
  "routes": [
   [
    "PRIMARY",
    "Universal Search MANUAL",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Wikipedia / Wikidata",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Brave Search",
    "PLANNED"
   ],
   [
    "FALLBACK",
    "Recorded Project Knowledge",
    "WIRED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "social-streams",
  "title": "Social / streams",
  "owner": "REUBEN",
  "routes": [
   [
    "PRIMARY",
    "Twitch",
    "WIRED"
   ],
   [
    "SECONDARY",
    "Hacker News",
    "WIRED"
   ],
   [
    "TERTIARY",
    "YouTube Data",
    "PLANNED"
   ],
   [
    "FALLBACK",
    "Recorded channels",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "energy-environment",
  "title": "Energy / environment",
  "owner": "MANASSEH",
  "routes": [
   [
    "PRIMARY",
    "Open-Meteo",
    "DOCUMENTED"
   ],
   [
    "SECONDARY",
    "NASA POWER / EONET",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "EIA",
    "PLANNED"
   ],
   [
    "FALLBACK",
    "Recorded readings",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "UNKNOWN",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "housing-rentals",
  "title": "Housing / rentals",
  "owner": "GAD",
  "routes": [
   [
    "PRIMARY",
    "HUD / Census housing",
    "PLANNED"
   ],
   [
    "SECONDARY",
    "Recorded opportunities",
    "WIRED"
   ],
   [
    "TERTIARY",
    "RentCast",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "NOT_CONNECTED listings",
    "NOT_CONNECTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "sports-events",
  "title": "Sports / events",
  "owner": "JOSEPH",
  "routes": [
   [
    "PRIMARY",
    "Ticketmaster",
    "PLANNED"
   ],
   [
    "SECONDARY",
    "Recorded events",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "Open data calendars",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "UNKNOWN",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "DOCUMENTED"
   ]
  ]
 },
 {
  "id": "public-directory",
  "title": "Public directory (lawful public only)",
  "owner": "ASHER",
  "routes": [
   [
    "PRIMARY",
    "Government open data directories",
    "DOCUMENTED"
   ],
   [
    "SECONDARY",
    "OpenStreetMap POI",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "State business registries",
    "DOCUMENTED"
   ],
   [
    "FALLBACK",
    "Recorded directory entries",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "real-estate-public",
  "title": "Real estate (lawful public only)",
  "owner": "GAD",
  "routes": [
   [
    "PRIMARY",
    "HUD / Census housing aggregates",
    "PLANNED"
   ],
   [
    "SECONDARY",
    "FHFA House Price Index",
    "DOCUMENTED"
   ],
   [
    "TERTIARY",
    "FRED housing series",
    "PLANNED"
   ],
   [
    "FALLBACK",
    "County assessor public portals",
    "DOCUMENTED"
   ],
   [
    "EMERGENCY",
    "NO_DATA",
    "NOT_CONNECTED"
   ]
  ]
 }
];

const PRIVACY = {
 "crypto-prices": "PUBLIC",
 "swap-quotes": "PUBLIC",
 "bridge-quotes": "PUBLIC",
 "solana-dex": "PUBLIC",
 "dex-pairs-pools": "PUBLIC",
 "yields": "PUBLIC",
 "protocols-tvl": "PUBLIC",
 "onchain-evm": "SENSITIVE",
 "solana-reads": "SENSITIVE",
 "rpc-federation": "PUBLIC",
 "bitcoin-tip": "PUBLIC",
 "perps": "PUBLIC",
 "prediction": "PUBLIC",
 "oracles": "PUBLIC",
 "security-token": "PUBLIC",
 "fx": "PUBLIC",
 "geocoding": "PERSONAL",
 "maps-tiles": "PERSONAL",
 "weather": "PUBLIC",
 "air-quality": "PUBLIC",
 "fire-disasters": "PUBLIC",
 "cameras": "PUBLIC",
 "transit": "PERSONAL",
 "flights": "PUBLIC",
 "news-knowledge": "PUBLIC",
 "sentiment": "PUBLIC",
 "earnings": "PERSONAL",
 "star-brain": "SENSITIVE",
 "gated-seats": "SENSITIVE",
 "wallet-positions": "SECRET",
 "delivery-packages": "PERSONAL",
 "food-grocery": "PERSONAL",
 "charting": "PUBLIC",
 "explorers": "SENSITIVE",
 "nft": "PUBLIC",
 "ai-models": "SENSITIVE",
 "threat-intel": "SENSITIVE",
 "device-security": "SECRET",
 "cashback-retail": "PERSONAL",
 "government-local": "PUBLIC",
 "jobs-feeds": "PUBLIC",
 "search-knowledge": "PERSONAL",
 "social-streams": "PUBLIC",
 "energy-environment": "PUBLIC",
 "housing-rentals": "PERSONAL",
 "sports-events": "PUBLIC",
 "public-directory": "PERSONAL",
 "real-estate-public": "PERSONAL"
};
const PRIVACY_RULE = {
  PUBLIC: "Public data may flow to any WIRED lane; attribution honoured.",
  PERSONAL: "Personal data stays local/recorded; sent to a provider only when Daniel connects it himself.",
  SENSITIVE: "Sensitive data never leaves MTI6 except a public identifier Daniel approves; distilled records only.",
  SECRET: "Secrets never leave Netlify env / Secure Vault / Daniel wallet; never in chat, repo, logs, or frontend.",
};

const PERMISSIONS = {
  OWNER:       { READ: true,  PROBE: true,  ROUTE: true,  CONFIGURE_KEY: true,  ENABLE_DISABLE: true,  EXECUTE: false, SIGN: false, BROADCAST: false },
  STAR:        { READ: true,  PROBE: true,  ROUTE: true,  CONFIGURE_KEY: false, ENABLE_DISABLE: false, EXECUTE: false, SIGN: false, BROADCAST: false },
  TRIBE_OWNER: { READ: true,  PROBE: true,  ROUTE: true,  CONFIGURE_KEY: false, ENABLE_DISABLE: false, EXECUTE: false, SIGN: false, BROADCAST: false },
  WORKER:      { READ: true,  PROBE: true,  ROUTE: false, CONFIGURE_KEY: false, ENABLE_DISABLE: false, EXECUTE: false, SIGN: false, BROADCAST: false },
  ANGEL:       { READ: true,  PROBE: false, ROUTE: false, CONFIGURE_KEY: false, ENABLE_DISABLE: false, EXECUTE: false, SIGN: false, BROADCAST: false },
};
const ROLES = Object.keys(PERMISSIONS);
const ACTIONS = ["READ", "PROBE", "ROUTE", "CONFIGURE_KEY", "ENABLE_DISABLE", "EXECUTE", "SIGN", "BROADCAST"];

const CACHE_POLICIES = {
  "crypto-prices": { ttlMs: 60000, staleMs: 900000 },
  "swap-quotes": { ttlMs: 15000, staleMs: 120000 },
  "bridge-quotes": { ttlMs: 30000, staleMs: 300000 },
  "rpc-federation": { ttlMs: 60000, staleMs: 600000 },
  "weather": { ttlMs: 600000, staleMs: 3600000 },
  "cameras": { ttlMs: 30000, staleMs: 300000 },
  "star-brain": { ttlMs: 0, staleMs: 0 },
};
const cachePolicy = (id) => CACHE_POLICIES[id] || { ttlMs: 120000, staleMs: 1800000 };

function sovereignFail(code, message, status) {
  return envelope(false, "sovereign", null, { code, message }, status);
}
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/* In-memory gateway cache + last measured health. Module scope
 * survives warm invocations; a cold start is EMPTY/UNMEASURED,
 * honestly — never backfilled with invented history. */
const cache = new Map(); // key -> { at, value, lane }
const health = new Map(); // provider -> { state, latencyMs, at, detail }

function recordHealth(provider, state, latencyMs, detail) {
  setBoundedCacheEntry(health, provider,
    { state, latencyMs: num(latencyMs), at: new Date().toISOString(), detail }, 128);
}

function cacheDecisionFor(categoryId, entry, now) {
  return ttlCacheDecision(entry, now, cachePolicy(categoryId));
}

function planRoute(category, disabled, role) {
  const routePermitted = PERMISSIONS[role] && PERMISSIONS[role].ROUTE === true;
  const attempts = category.routes.map(([slot, provider, state]) => {
    if (slot === "EMERGENCY") return { slot, provider, state, decision: "EMERGENCY",
      reason: "Last honest surface: recorded/cache labelled, or UNKNOWN/NO_DATA." };
    if (!routePermitted) return { slot, provider, state, decision: "SKIP",
      reason: role + " has no ROUTE permission." };
    if (disabled.includes(provider)) return { slot, provider, state, decision: "SKIP",
      reason: "Disabled by owner (Daniel enable/disable control)." };
    if (state !== "WIRED") return { slot, provider, state, decision: "SKIP",
      reason: state + " — not a wired call path today." };
    const h = health.get(provider);
    if (h && (h.state === "UNREACHABLE" || h.state === "RATE_LIMITED")) {
      return { slot, provider, state, decision: "SKIP",
        reason: "Measured health " + h.state + " at " + h.at + " — super fallback moves on." };
    }
    return { slot, provider, state, decision: "TRY",
      reason: h ? "WIRED, measured " + h.state + "." : "WIRED; health UNMEASURED until probed." };
  });
  const first = attempts.find((a) => a.decision === "TRY");
  return { categoryId: category.id, title: category.title, owner: category.owner,
    attempts, firstTry: first ? first.provider : null,
    emergency: category.routes[4][1] };
}

/* ---- sovereign.permissions ---- */
export async function handleSovereignPermissions(payload) {
  if (!isPlainObject(payload)) return sovereignFail("INVALID_REQUEST", "sovereign.permissions payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["role", "action"]));
  if (bad) return sovereignFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for sovereign.permissions.", 400);
  const role = payload.role === undefined ? null : payload.role;
  const action = payload.action === undefined ? null : payload.action;
  if (role !== null && !ROLES.includes(role)) return sovereignFail("INVALID_REQUEST", "role must be one of " + ROLES.join(", ") + ".", 400);
  if (action !== null && !ACTIONS.includes(action)) return sovereignFail("INVALID_REQUEST", "action must be one of " + ACTIONS.join(", ") + ".", 400);
  let decision = null;
  if (role && action) {
    const allowed = PERMISSIONS[role][action] === true;
    decision = { role, action, allowed,
      reason: allowed ? role + " may " + action + "."
        : (action === "EXECUTE" || action === "SIGN" || action === "BROADCAST")
          ? action + " is forbidden for every role — bots prepare, Daniel signs in his own wallet."
          : role + " may not " + action + " — owner-gated (Daniel)." };
  }
  return envelope(true, "sovereign", {
    matrix: PERMISSIONS, decision,
    note: "Deny by default. CONFIGURE_KEY/ENABLE_DISABLE owner-only; EXECUTE/SIGN/BROADCAST nobody.",
  }, null, 200);
}

/* ---- sovereign.route ---- */
export async function handleSovereignRoute(payload) {
  if (!isPlainObject(payload)) return sovereignFail("INVALID_REQUEST", "sovereign.route payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["categoryId", "disabled", "role"]));
  if (bad) return sovereignFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for sovereign.route.", 400);
  const category = CATEGORIES.find((c) => c.id === payload.categoryId);
  if (!category) return sovereignFail("INVALID_REQUEST", "categoryId must be a federated category id.", 400);
  const disabled = payload.disabled === undefined ? [] : payload.disabled;
  if (!Array.isArray(disabled) || disabled.length > 10 || disabled.some((d) => typeof d !== "string" || d.length > 80)) {
    return sovereignFail("INVALID_REQUEST", "disabled must be an array of up to 10 provider names.", 400);
  }
  const role = payload.role === undefined ? "STAR" : payload.role;
  if (!ROLES.includes(role)) return sovereignFail("INVALID_REQUEST", "role must be one of " + ROLES.join(", ") + ".", 400);
  return envelope(true, "sovereign", {
    plan: planRoute(category, disabled, role),
    privacy: PRIVACY[category.id] || "SENSITIVE",
    ultimateFallback: { terminal: "NO_DATA", privacy: PRIVACY[category.id] || "SENSITIVE",
      rule: PRIVACY_RULE[PRIVACY[category.id] || "SENSITIVE"] },
    cachePolicy: { categoryId: category.id, ...cachePolicy(category.id) },
    note: "Super-fallback plan from the recorded catalog + last measured gateway health. Skips always explained.",
  }, null, 200);
}

/* ---- sovereign.health + sovereign.cache (measured state) ---- */
export async function handleSovereignHealth(payload) {
  if (!isPlainObject(payload)) return sovereignFail("INVALID_REQUEST", "sovereign.health payload must be an object.", 400);
  const bad = unknownKey(payload, new Set());
  if (bad) return sovereignFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for sovereign.health.", 400);
  const rows = [...health.entries()].map(([provider, h]) => ({ provider, ...h }));
  return envelope(true, "sovereign", {
    rows,
    measured: rows.length,
    note: rows.length
      ? "Last measured gateway lane health (dimensions only, no score). Unlisted providers are UNMEASURED."
      : "UNMEASURED — no lane probed since this gateway instance started. Nothing invented.",
  }, null, 200);
}

export async function handleSovereignCache(payload) {
  if (!isPlainObject(payload)) return sovereignFail("INVALID_REQUEST", "sovereign.cache payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["categoryId"]));
  if (bad) return sovereignFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for sovereign.cache.", 400);
  const now = Date.now();
  const entries = [...cache.entries()]
    .filter(([key]) => !payload.categoryId || key.startsWith(payload.categoryId + ":"))
    .map(([key, entry]) => ({
      key, lane: entry.lane, ageMs: now - entry.at,
      decision: cacheDecisionFor(key.split(":")[0], entry, now).state,
    }));
  return envelope(true, "sovereign", {
    entries,
    policies: Object.fromEntries(CATEGORIES.map((c) => [c.id, cachePolicy(c.id)])),
    note: "Gateway in-memory cache, measured ages. FRESH inside TTL, STALE_EMERGENCY labelled, then NO_DATA. Cold start = EMPTY.",
  }, null, 200);
}

/* ---- sovereign.prices: the executable super fallback ----
 * Lanes in catalog order: CoinGecko (keyed) -> CoinMarketCap
 * Basic (keyed) -> DefiLlama Coins (keyless) -> CoinPaprika
 * (keyless) -> labelled stale cache -> NO_DATA. Every attempt is
 * measured into health; a lane that answers partially still
 * counts, missing symbols stay UNKNOWN. EXCEPTION (Lane A
 * 2026-12-26): any lane 429 is a HARD STOP — no later upstream
 * lane is called; only the labelled stale cache (no burn) may
 * serve, else RATE_LIMITED 429, never a rotated live answer. */
const SYMBOLS = {
  BTC: { gecko: "bitcoin", paprika: "btc-bitcoin" },
  ETH: { gecko: "ethereum", paprika: "eth-ethereum" },
  SOL: { gecko: "solana", paprika: "sol-solana" },
  DOGE: { gecko: "dogecoin", paprika: "doge-dogecoin" },
  XRP: { gecko: "ripple", paprika: "xrp-xrp" },
  LTC: { gecko: "litecoin", paprika: "ltc-litecoin" },
  ADA: { gecko: "cardano", paprika: "ada-cardano" },
};

async function timedFetch(url, headers, fetchImpl) {
  const doFetch = fetchImpl || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await doFetch(url, { signal: controller.signal, headers: { Accept: "application/json", ...headers } });
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    let retryAfter = null;
    try { retryAfter = res.headers && res.headers.get ? res.headers.get("retry-after") : null; } catch { retryAfter = null; }
    return { status: res.status, data, latencyMs: Date.now() - started, retryAfter,
      retryAfterMs: parseRetryAfterMs(retryAfter) };
  } catch {
    return { status: 0, data: null, latencyMs: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

async function laneCoinGecko(symbols, key, fetchImpl) {
  if (!key) return { provider: "CoinGecko", state: "NOT_CONNECTED", prices: {}, detail: "No CoinGecko key configured." };
  const ids = symbols.map((s) => SYMBOLS[s].gecko).join(",");
  const r = await timedFetch("https://api.coingecko.com/api/v3/simple/price?ids=" + ids + "&vs_currencies=usd&include_24hr_change=true",
    { "x-cg-demo-api-key": key }, fetchImpl);
  if (r.status === 429) return { provider: "CoinGecko", state: "RATE_LIMITED", prices: {}, latencyMs: r.latencyMs, retryAfter: r.retryAfter, retryAfterMs: r.retryAfterMs, detail: "Rate limit." };
  if (r.status !== 200 || !isPlainObject(r.data)) return { provider: "CoinGecko", state: "UNREACHABLE", prices: {}, latencyMs: r.latencyMs, detail: "HTTP " + r.status + "." };
  const prices = {};
  for (const s of symbols) {
    const row = r.data[SYMBOLS[s].gecko];
    if (isPlainObject(row) && num(row.usd) !== null) prices[s] = { priceUsd: row.usd, change24hPct: num(row.usd_24h_change) };
  }
  return { provider: "CoinGecko", state: Object.keys(prices).length ? "LIVE" : "UNREACHABLE", prices, latencyMs: r.latencyMs, detail: "Keyed gateway lane." };
}

async function laneCoinMarketCap(symbols, key, fetchImpl) {
  if (!key) return { provider: "CoinMarketCap Basic", state: "NOT_CONNECTED", prices: {}, detail: "No CMC key configured (MTI6_CMC_API_KEY)." };
  const r = await timedFetch("https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=" + symbols.join(",") + "&convert=USD",
    { "X-CMC_PRO_API_KEY": key }, fetchImpl);
  if (r.status === 429) return { provider: "CoinMarketCap Basic", state: "RATE_LIMITED", prices: {}, latencyMs: r.latencyMs, retryAfter: r.retryAfter, retryAfterMs: r.retryAfterMs, detail: "Rate/credit limit." };
  const data = isPlainObject(r.data) && isPlainObject(r.data.data) ? r.data.data : null;
  if (r.status !== 200 || !data) return { provider: "CoinMarketCap Basic", state: "UNREACHABLE", prices: {}, latencyMs: r.latencyMs, detail: "HTTP " + r.status + "." };
  const prices = {};
  for (const s of symbols) {
    const raw = Array.isArray(data[s]) ? data[s][0] : data[s];
    const quote = isPlainObject(raw) && isPlainObject(raw.quote) && isPlainObject(raw.quote.USD) ? raw.quote.USD : null;
    if (quote && num(quote.price) !== null) prices[s] = { priceUsd: quote.price, change24hPct: num(quote.percent_change_24h) };
  }
  return { provider: "CoinMarketCap Basic", state: Object.keys(prices).length ? "LIVE" : "UNREACHABLE", prices, latencyMs: r.latencyMs, detail: "Keyed gateway lane." };
}

async function laneDefiLlama(symbols, fetchImpl) {
  const keys = symbols.map((s) => "coingecko:" + SYMBOLS[s].gecko).join(",");
  const r = await timedFetch("https://coins.llama.fi/prices/current/" + keys, {}, fetchImpl);
  const coins = isPlainObject(r.data) && isPlainObject(r.data.coins) ? r.data.coins : null;
  if (r.status === 429) return { provider: "DefiLlama Coins", state: "RATE_LIMITED", prices: {}, latencyMs: r.latencyMs, retryAfter: r.retryAfter, retryAfterMs: r.retryAfterMs, detail: "Rate limit." };
  if (r.status !== 200 || !coins) return { provider: "DefiLlama Coins", state: "UNREACHABLE", prices: {}, latencyMs: r.latencyMs, detail: "HTTP " + r.status + "." };
  const prices = {};
  for (const s of symbols) {
    const row = coins["coingecko:" + SYMBOLS[s].gecko];
    if (isPlainObject(row) && num(row.price) !== null && row.price > 0) {
      prices[s] = { priceUsd: row.price, change24hPct: null };
    }
  }
  return { provider: "DefiLlama Coins", state: Object.keys(prices).length ? "LIVE" : "UNREACHABLE", prices, latencyMs: r.latencyMs, detail: "Keyless lane; no 24h change invented." };
}

async function laneCoinPaprika(symbols, fetchImpl) {
  const prices = {};
  let latencyMs = null;
  for (const s of symbols) {
    const r = await timedFetch("https://api.coinpaprika.com/v1/tickers/" + SYMBOLS[s].paprika, {}, fetchImpl);
    latencyMs = r.latencyMs;
    // 429 mid-loop: stop calling further symbols at once.
    if (r.status === 429) return { provider: "CoinPaprika", state: "RATE_LIMITED", prices: {}, latencyMs, retryAfter: r.retryAfter, retryAfterMs: r.retryAfterMs, detail: "Rate limit." };
    const usd = isPlainObject(r.data) && isPlainObject(r.data.quotes) && isPlainObject(r.data.quotes.USD) ? r.data.quotes.USD : null;
    if (r.status === 200 && usd && num(usd.price) !== null) {
      prices[s] = { priceUsd: usd.price, change24hPct: num(usd.percent_change_24h) };
    }
  }
  return { provider: "CoinPaprika", state: Object.keys(prices).length ? "LIVE" : "UNREACHABLE", prices, latencyMs, detail: "Keyless lane." };
}

export async function handleSovereignPrices(payload, keys, fetchImpl) {
  if (!isPlainObject(payload)) return sovereignFail("INVALID_REQUEST", "sovereign.prices payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["symbols", "disabled", "role"]));
  if (bad) return sovereignFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for sovereign.prices.", 400);
  const symbols = payload.symbols === undefined ? ["BTC", "ETH", "SOL"] : payload.symbols;
  if (!Array.isArray(symbols) || symbols.length < 1 || symbols.length > 7 ||
      symbols.some((s) => typeof s !== "string" || !SYMBOLS[s])) {
    return sovereignFail("INVALID_REQUEST", "symbols must be 1-7 of " + Object.keys(SYMBOLS).join(", ") + ".", 400);
  }
  const disabled = payload.disabled === undefined ? [] : payload.disabled;
  if (!Array.isArray(disabled) || disabled.length > 10 || disabled.some((d) => typeof d !== "string")) {
    return sovereignFail("INVALID_REQUEST", "disabled must be an array of provider names.", 400);
  }
  const role = payload.role === undefined ? "STAR" : payload.role;
  if (!ROLES.includes(role)) return sovereignFail("INVALID_REQUEST", "role must be one of " + ROLES.join(", ") + ".", 400);
  if (!PERMISSIONS[role].ROUTE) {
    return sovereignFail("PERMISSION_DENIED", role + " has no ROUTE permission under the sovereign matrix.", 403);
  }
  const wanted = [...new Set(symbols)];
  const cacheKey = "crypto-prices:" + wanted.join(",");
  const now = Date.now();
  const cached = cache.get(cacheKey);
  const decision = cacheDecisionFor("crypto-prices", cached, now);
  if (decision.state === "FRESH") {
    return envelope(true, "sovereign", {
      prices: cached.value, lane: cached.lane, cache: decision, attempts: [],
      note: "FRESH gateway cache inside TTL; lane named. Not a tradable quote.",
    }, null, 200);
  }
  // Concurrent identical requests share one lane execution (one
  // upstream burn, one 429 hard stop); joiners clone the Response
  // so each caller owns its body. Disabled set + key presence are
  // part of the identity — different routing never joins.
  const dedupeKey = cacheKey + "|disabled=" + [...disabled].sort().join(",")
    + "|keys=" + (keys && keys.coingecko ? "cg" : "-") + (keys && keys.coinmarketcap ? "cmc" : "-");
  const { promise, joined } = pricesInflight.run(dedupeKey, () =>
    executeSovereignPrices({ wanted, cacheKey, cached, decision, disabled, keys, fetchImpl }));
  const res = await promise;
  return joined && typeof res.clone === "function" ? res.clone() : res;
}

const pricesInflight = createInflightDedupe();

async function executeSovereignPrices({ wanted, cacheKey, cached, decision, disabled, keys, fetchImpl }) {
  const lanes = [
    () => laneCoinGecko(wanted, keys && keys.coingecko, fetchImpl),
    () => laneCoinMarketCap(wanted, keys && keys.coinmarketcap, fetchImpl),
    () => laneDefiLlama(wanted, fetchImpl),
    () => laneCoinPaprika(wanted, fetchImpl),
  ];
  const laneNames = ["CoinGecko", "CoinMarketCap Basic", "DefiLlama Coins", "CoinPaprika"];
  const attempts = [];
  for (let i = 0; i < lanes.length; i++) {
    if (disabled.includes(laneNames[i])) {
      attempts.push({ provider: laneNames[i], state: "SKIPPED_DISABLED", detail: "Disabled by owner." });
      continue;
    }
    const result = await lanes[i]();
    recordHealth(result.provider, result.state, result.latencyMs, result.detail);
    attempts.push({ provider: result.provider, state: result.state, latencyMs: num(result.latencyMs), detail: result.detail });
    if (result.state === "RATE_LIMITED") {
      // HARD STOP: no later upstream lane. Labelled stale cache
      // (zero burn) may still serve; otherwise RATE_LIMITED.
      if (decision.state === "STALE_EMERGENCY" && cached) {
        return envelope(true, "sovereign", {
          prices: cached.value, lane: cached.lane, cache: decision, attempts,
          rateLimited: { provider: result.provider, hardStop: true,
            ...(result.retryAfterMs != null ? { retryAfterMs: result.retryAfterMs } : {}) },
          note: result.provider + " 429 hard stop; no later lane called. Labelled STALE emergency cache served with its age. Never presented as live.",
        }, null, 200);
      }
      const err = { code: "RATE_LIMITED",
        message: result.provider + " rate limit reached (429) — hard stop, no fallback rotation in this request. UNKNOWN, never zero.",
        attempts, hardStop: true };
      // Normalise delta-seconds and HTTP-date alike to seconds.
      if (result.retryAfterMs != null) {
        err.retryAfter = String(Math.ceil(result.retryAfterMs / 1000));
        err.retryAfterMs = result.retryAfterMs;
      } else if (result.retryAfter) err.retryAfter = result.retryAfter;
      return envelope(false, "sovereign", null, err, 429);
    }
    if (Object.keys(result.prices).length > 0) {
      const missing = wanted.filter((s) => !result.prices[s]);
      setBoundedCacheEntry(cache, cacheKey, { at: Date.now(), value: result.prices, lane: result.provider }, 128);
      return envelope(true, "sovereign", {
        prices: result.prices, missing, lane: result.provider,
        cache: { state: "MISS_SERVED_LIVE", ageMs: 0, serve: true }, attempts,
        note: "Super fallback served by " + result.provider + ". Missing symbols UNKNOWN, never zero. Observation only.",
      }, null, 200);
    }
  }
  if (decision.state === "STALE_EMERGENCY" && cached) {
    return envelope(true, "sovereign", {
      prices: cached.value, lane: cached.lane, cache: decision, attempts,
      note: "All live lanes failed; labelled STALE emergency cache served with its age. Never presented as live.",
    }, null, 200);
  }
  return envelope(false, "sovereign", null, {
    code: "NO_DATA",
    message: "Every sovereign price lane failed and no usable cache exists. UNKNOWN, never zero.",
    attempts,
  }, 502);
}

/* Test-only reset so mocked suites start from EMPTY/UNMEASURED. */
export function __resetSovereignState() { cache.clear(); health.clear(); pricesInflight.clear(); }
