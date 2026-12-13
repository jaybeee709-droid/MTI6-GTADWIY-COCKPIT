import { envelope, isPlainObject, unknownKey } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — Data Acquisition Federation (2026-12-13).
// Priority queue, key-vault registry (NAMES only), lawful
// harvesters, archive policy over the 48-domain catalog.
// Read-only recorded state: this module never signs up, never
// scrapes, never returns a key value. CONFIGURED means a
// gateway verify action answered; REJECTED means the provider
// refused the placed value; PLANNED is a free signup in flight.

const CATEGORIES = [
 {
  "id": "crypto-prices",
  "title": "Crypto prices",
  "owner": "JUDAH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "CoinGecko",
    "state": "WIRED",
    "keyName": "MTI6_COINGECKO_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "CoinMarketCap Basic",
    "state": "WIRED",
    "keyName": "MTI6_CMC_API_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "DefiLlama Coins",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "CoinPaprika",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "Recorded cache / UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "swap-quotes",
  "title": "Swap quotes (Base/EVM)",
  "owner": "ZEBULUN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Paraswap",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "KyberSwap Aggregator",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "CoW Swap",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Velora",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "OpenOcean / NO_DATA",
    "state": "WIRED",
    "keyName": null
   }
  ]
 },
 {
  "id": "bridge-quotes",
  "title": "Cross-chain / bridge quotes",
  "owner": "GAD",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Across",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "deBridge DLN",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "LI.FI",
    "state": "PLANNED",
    "keyName": "MTI6_LIFI_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Relay",
    "state": "PLANNED",
    "keyName": "MTI6_RELAY_API_KEY"
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "solana-dex",
  "title": "Solana DEX",
  "owner": "ZEBULUN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Jupiter",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "DexScreener SOL pairs",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "GeckoTerminal pools",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Raydium pools",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "dex-pairs-pools",
  "title": "DEX pairs / pools / liquidity",
  "owner": "ZEBULUN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "DexScreener",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "GeckoTerminal",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Curve pools",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "DefiLlama protocols",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "Recorded / UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "yields",
  "title": "Yields",
  "owner": "ISSACHAR",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "DefiLlama yields",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Pendle",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Lido APR",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Beefy",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "protocols-tvl",
  "title": "Protocols / TVL / chains / stablecoins / fees",
  "owner": "GAD",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "DefiLlama",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "CoinGecko categories",
    "state": "WIRED",
    "keyName": "MTI6_COINGECKO_API_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "Protocol subgraphs",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded census UNVERIFIED",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "onchain-evm",
  "title": "On-chain EVM balances / reads",
  "owner": "NAPHTALI",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Alchemy",
    "state": "WIRED",
    "keyName": "ALCHEMY_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Etherscan",
    "state": "WIRED",
    "keyName": "ETHERSCAN_API_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "Public RPC federation",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Blockscout",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "solana-reads",
  "title": "Solana reads",
  "owner": "NAPHTALI",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Helius",
    "state": "WIRED",
    "keyName": "MTI6_HELIUS_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Solana public RPC",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Jupiter / DexScreener observation",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded status",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "rpc-federation",
  "title": "RPC federation",
  "owner": "ASHER",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Alchemy / Helius keyed",
    "state": "WIRED",
    "keyName": "ALCHEMY_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Official public RPC",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "PublicNode",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Expansion recorded-unverified",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "Self-hosted VPS / UNKNOWN",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "bitcoin-tip",
  "title": "Bitcoin tip / Esplora",
  "owner": "NAPHTALI",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Blockstream Esplora",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "mempool.space",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Blockchair",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded height",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "perps",
  "title": "Perps / funding / open interest",
  "owner": "JUDAH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "dYdX",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Hyperliquid",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "CEX public observation",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded markets",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "prediction",
  "title": "Prediction markets",
  "owner": "JOSEPH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Polymarket",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Kalshi public",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Manifold",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded markets",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "oracles",
  "title": "Oracles",
  "owner": "BENJAMIN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Chainlink eth_call",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Pyth",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "DIA",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded feed age",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "security-token",
  "title": "Security / token safety",
  "owner": "BENJAMIN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "GoPlus",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Honeypot.is",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Sourcify",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded flags",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "fx",
  "title": "FX reference rates",
  "owner": "JUDAH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Frankfurter / ECB",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "ExchangeRate",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Recorded ECB date",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "geocoding",
  "title": "Geocoding / places",
  "owner": "ASHER",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Geoapify",
    "state": "WIRED",
    "keyName": "MTI6_GEOAPIFY_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "LocationIQ",
    "state": "WIRED",
    "keyName": "MTI6_LOCATIONIQ_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "OSM / Nominatim",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded place",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "maps-tiles",
  "title": "Maps / tiles / terrain",
  "owner": "ASHER",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "AWS Terrain Tiles",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "OSM raster",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Natural Earth vector",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Cached tiles",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "weather",
  "title": "Weather / atmosphere",
  "owner": "MANASSEH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Windy",
    "state": "WIRED",
    "keyName": "MTI6_WINDY_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Open-Meteo",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "NASA POWER",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded forecast",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "air-quality",
  "title": "Air quality",
  "owner": "MANASSEH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "OpenAQ",
    "state": "PLANNED",
    "keyName": "MTI6_OPENAQ_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Open-Meteo Air",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "EPA AirNow",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded reading",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "fire-disasters",
  "title": "Fire / disasters",
  "owner": "MANASSEH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "GDACS",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "NASA FIRMS",
    "state": "PLANNED",
    "keyName": "MTI6_NASA_FIRMS_MAP_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "NASA EONET",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "USGS",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "cameras",
  "title": "Cameras / live feeds",
  "owner": "REUBEN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "NYC DOT",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Caltrans / Maryland / Louisiana / Utah",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Windy webcams",
    "state": "WIRED",
    "keyName": "MTI6_WINDY_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Twitch streams",
    "state": "WIRED",
    "keyName": "MTI6_TWITCH_CLIENT_ID"
   },
   {
    "slot": "EMERGENCY",
    "provider": "NOT_CONNECTED",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "transit",
  "title": "Transit / routing",
  "owner": "GAD",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Transitland",
    "state": "WIRED",
    "keyName": "TRANSITLAND_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Mobility Database",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "OSRM",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded stops",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "flights",
  "title": "Flights",
  "owner": "GAD",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "adsb.lol",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "OpenSky",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Recorded aircraft",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "news-knowledge",
  "title": "News / social / knowledge",
  "owner": "LEVI",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Hacker News",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "GitHub repoIntel",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Recorded Project Knowledge",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Universal Search MANUAL",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "sentiment",
  "title": "Sentiment",
  "owner": "JOSEPH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Alternative.me",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "CoinGecko trending",
    "state": "WIRED",
    "keyName": "MTI6_COINGECKO_API_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "Recorded sentiment",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "earnings",
  "title": "Earnings / opportunities",
  "owner": "ISSACHAR",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Recorded opportunities",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Readiness ledger",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "D4 location gate",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Scanner summary",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "star-brain",
  "title": "STAR brain",
  "owner": "STAR",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "OpenRouter Nemotron",
    "state": "WIRED",
    "keyName": "MTI6_STAR_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Anthropic Claude",
    "state": "DOCUMENTED",
    "keyName": "ANTHROPIC_API_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "Google Gemini",
    "state": "WIRED",
    "keyName": "GEMINI_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Local DEMO brain",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "gated-seats",
  "title": "Identity / GameFi / SocialFi (owner-gated)",
  "owner": "JOSEPH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Recorded checklists",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "ENS recorded",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "NOT_CONNECTED",
    "state": "NOT_CONNECTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "OWNER_GATED",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "wallet-positions",
  "title": "Wallet / positions",
  "owner": "NAPHTALI",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Reown / WalletConnect read-only",
    "state": "WIRED",
    "keyName": "VITE_MTI6_REOWN_PROJECT_ID"
   },
   {
    "slot": "SECONDARY",
    "provider": "Public RPC balances",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Helius token accounts",
    "state": "WIRED",
    "keyName": "MTI6_HELIUS_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded UNVERIFIED",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "delivery-packages",
  "title": "Delivery / package tracking",
  "owner": "GAD",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "USPS",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "UPS",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "FedEx",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "DHL",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NOT_CONNECTED / NO_DATA",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "food-grocery",
  "title": "Food / grocery delivery",
  "owner": "REUBEN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "DoorDash",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Instacart",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Uber Eats",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Grubhub",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NOT_CONNECTED / NO_DATA",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "charting",
  "title": "Charting / technical analysis",
  "owner": "JUDAH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "CoinGecko market chart",
    "state": "WIRED",
    "keyName": "MTI6_COINGECKO_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "DexScreener charts",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "TradingView widgets",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded series",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "explorers",
  "title": "Blockchain explorers",
  "owner": "NAPHTALI",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Etherscan",
    "state": "WIRED",
    "keyName": "ETHERSCAN_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Blockscout",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Basescan / Arbiscan / Polygonscan",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Solscan",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "nft",
  "title": "NFT / collections",
  "owner": "JOSEPH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "OpenSea",
    "state": "PLANNED",
    "keyName": "MTI6_OPENSEA_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Reservoir",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Alchemy NFT",
    "state": "DOCUMENTED",
    "keyName": "ALCHEMY_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded collections",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "ai-models",
  "title": "AI model routing",
  "owner": "STAR",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "OpenRouter",
    "state": "WIRED",
    "keyName": "MTI6_STAR_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Google Gemini",
    "state": "WIRED",
    "keyName": "GEMINI_API_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "Anthropic Claude",
    "state": "DOCUMENTED",
    "keyName": "ANTHROPIC_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Local / open-source models",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "threat-intel",
  "title": "Security threat intelligence",
  "owner": "BENJAMIN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "GoPlus / Honeypot.is",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "AbuseIPDB",
    "state": "PLANNED",
    "keyName": "MTI6_ABUSEIPDB_API_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "VirusTotal",
    "state": "PLANNED",
    "keyName": "MTI6_VIRUSTOTAL_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Have I Been Pwned",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "device-security",
  "title": "Device security / identity",
  "owner": "BENJAMIN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Owner lock (appLock)",
    "state": "WIRED",
    "keyName": "MTI6_APP_LOCK_HASH"
   },
   {
    "slot": "SECONDARY",
    "provider": "WebAuthn / passkeys",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "2FA / Authenticator",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Biometrics",
    "state": "NOT_CONNECTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "OWNER_GATED / NO_DATA",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "cashback-retail",
  "title": "Cashback / retail / coupons",
  "owner": "ISSACHAR",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Rakuten",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "TopCashback",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Walmart / Target catalogs",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Deal aggregation",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "government-local",
  "title": "Government / local services",
  "owner": "ASHER",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "NYC Open Data",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "US Census",
    "state": "PLANNED",
    "keyName": "MTI6_CENSUS_API_KEY"
   },
   {
    "slot": "TERTIARY",
    "provider": "State open data",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "HUD",
    "state": "PLANNED",
    "keyName": "MTI6_HUD_API_KEY"
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "jobs-feeds",
  "title": "Jobs / grants / contracts feeds",
  "owner": "ISSACHAR",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Remotive / Arbeitnow",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Himalayas / Jobicy",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "USAJobs",
    "state": "PLANNED",
    "keyName": "MTI6_USAJOBS_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Grants.gov / SAM.gov",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "search-knowledge",
  "title": "Search / knowledge",
  "owner": "LEVI",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Universal Search MANUAL",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "Wikipedia / Wikidata",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Brave Search",
    "state": "PLANNED",
    "keyName": "MTI6_BRAVE_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded Project Knowledge",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "social-streams",
  "title": "Social / streams",
  "owner": "REUBEN",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Twitch",
    "state": "WIRED",
    "keyName": "MTI6_TWITCH_CLIENT_ID"
   },
   {
    "slot": "SECONDARY",
    "provider": "Hacker News",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "YouTube Data",
    "state": "PLANNED",
    "keyName": "MTI6_YOUTUBE_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded channels",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "energy-environment",
  "title": "Energy / environment",
  "owner": "MANASSEH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Open-Meteo",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "NASA POWER / EONET",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "EIA",
    "state": "PLANNED",
    "keyName": "MTI6_EIA_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded readings",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "housing-rentals",
  "title": "Housing / rentals",
  "owner": "GAD",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "HUD / Census housing",
    "state": "PLANNED",
    "keyName": "MTI6_HUD_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Recorded opportunities",
    "state": "WIRED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "RentCast",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "NOT_CONNECTED listings",
    "state": "NOT_CONNECTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "sports-events",
  "title": "Sports / events",
  "owner": "JOSEPH",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Ticketmaster",
    "state": "PLANNED",
    "keyName": "MTI6_TICKETMASTER_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "Recorded events",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "Open data calendars",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "UNKNOWN",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "DOCUMENTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "public-directory",
  "title": "Public directory (lawful public only)",
  "owner": "ASHER",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "Government open data directories",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "SECONDARY",
    "provider": "OpenStreetMap POI",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "State business registries",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "FALLBACK",
    "provider": "Recorded directory entries",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 },
 {
  "id": "real-estate-public",
  "title": "Real estate (lawful public only)",
  "owner": "GAD",
  "routes": [
   {
    "slot": "PRIMARY",
    "provider": "HUD / Census housing aggregates",
    "state": "PLANNED",
    "keyName": "MTI6_HUD_API_KEY"
   },
   {
    "slot": "SECONDARY",
    "provider": "FHFA House Price Index",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "TERTIARY",
    "provider": "FRED housing series",
    "state": "PLANNED",
    "keyName": "MTI6_FRED_API_KEY"
   },
   {
    "slot": "FALLBACK",
    "provider": "County assessor public portals",
    "state": "DOCUMENTED",
    "keyName": null
   },
   {
    "slot": "EMERGENCY",
    "provider": "NO_DATA",
    "state": "NOT_CONNECTED",
    "keyName": null
   }
  ]
 }
];

const VAULT_CONFIGURED = new Set([
  "MTI6_CMC_API_KEY", "MTI6_COINGECKO_API_KEY", "MTI6_GEOAPIFY_KEY",
  "MTI6_LOCATIONIQ_KEY", "MTI6_WINDY_API_KEY", "TRANSITLAND_API_KEY",
  "ALCHEMY_API_KEY", "ETHERSCAN_API_KEY", "MTI6_STAR_API_KEY",
  "GEMINI_API_KEY", "ANTHROPIC_API_KEY", "VITE_MTI6_REOWN_PROJECT_ID",
]);
const VAULT_REJECTED = new Set(["MTI6_HELIUS_API_KEY"]);

const HARVEST_METHODS = [
  "official API (keyless or free-key, within terms)",
  "government open data published for reuse",
  "official public portal within terms, human-scale",
  "recorded entry by Daniel with provenance",
];
const HARVEST_BANNED = [
  "scraping people or personal profiles",
  "people-search / data-broker sources",
  "bulk scraping against terms of use",
  "auth, CAPTCHA, or rate-limit bypass",
  "listing-site scraping (Zillow/Airbnb/Realtor/Redfin)",
  "inferring identity from public records",
];

function acqFail(code, message, status) {
  return envelope(false, "acquisition", null, { code, message }, status);
}
function validateEmpty(payload, action) {
  if (!isPlainObject(payload)) return acqFail("INVALID_REQUEST", action + " payload must be an object.", 400);
  const bad = unknownKey(payload, new Set());
  if (bad) return acqFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for " + action + ".", 400);
  return null;
}

function priorityFor(category) {
  const states = category.routes.map((r) => r.state);
  const planned = category.routes.find((r) => r.state === "PLANNED");
  let priority, reason, nextAction;
  if (states.includes("WIRED")) {
    priority = "P0_WIRED"; reason = "A wired lane already serves; keep it measured and cached.";
    nextAction = planned ? "Finish free-key signup: " + planned.provider + " (" + (planned.keyName || "no key name") + ")."
      : "Probe health on schedule; record archive provenance.";
  } else if (planned) {
    priority = "P1_FREE_KEY"; reason = "No wired lane yet; a free-key signup is the shortest lawful path.";
    nextAction = "Complete free signup: " + planned.provider + " (" + (planned.keyName || "no key name") + "), key to Netlify, verify, then wire.";
  } else if (states.includes("DOCUMENTED")) {
    priority = "P2_DOCUMENTED"; reason = "Documented lawful routes exist; none wired yet.";
    nextAction = "Wire the documented primary lane or record why it stays documented.";
  } else {
    priority = "P3_GATED"; reason = "Owner-gated or not connected; no lawful lane today.";
    nextAction = "Wait for Daniel ruling/connection; terminal NO_DATA meanwhile.";
  }
  return { categoryId: category.id, title: category.title, owner: category.owner, priority, reason, nextAction };
}

export async function handleAcquisitionPriority(payload) {
  if (!isPlainObject(payload)) return acqFail("INVALID_REQUEST", "acquisition.priority payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["priority"]));
  if (bad) return acqFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for acquisition.priority.", 400);
  const rank = { P0_WIRED: 0, P1_FREE_KEY: 1, P2_DOCUMENTED: 2, P3_GATED: 3 };
  let queue = CATEGORIES.map(priorityFor)
    .sort((a, b) => rank[a.priority] - rank[b.priority] || a.categoryId.localeCompare(b.categoryId));
  if (payload.priority !== undefined) {
    if (!rank.hasOwnProperty(payload.priority)) return acqFail("INVALID_REQUEST", "priority must be P0_WIRED, P1_FREE_KEY, P2_DOCUMENTED, or P3_GATED.", 400);
    queue = queue.filter((q) => q.priority === payload.priority);
  }
  return envelope(true, "acquisition", {
    queue, domains: CATEGORIES.length,
    note: "Qualitative priority with stated reasons — no numeric score. Paid/KYC/card is Daniel decision, never a bot queue item.",
  }, null, 200);
}

export async function handleAcquisitionVault(payload) {
  const err = validateEmpty(payload, "acquisition.vault");
  if (err) return err;
  const byKey = new Map();
  for (const category of CATEGORIES) {
    for (const route of category.routes) {
      if (!route.keyName || byKey.has(route.keyName)) continue;
      const status = VAULT_REJECTED.has(route.keyName) ? "REJECTED"
        : VAULT_CONFIGURED.has(route.keyName) ? "CONFIGURED"
        : route.state === "PLANNED" ? "PLANNED" : "UNKNOWN";
      byKey.set(route.keyName, {
        keyName: route.keyName, provider: route.provider, categoryId: category.id, status,
        contexts: "Production + Deploy Previews + Branch deploys + Preview Server (Local empty)",
      });
    }
  }
  const entries = [...byKey.values()].sort((a, b) => a.keyName.localeCompare(b.keyName));
  return envelope(true, "acquisition", {
    entries,
    counts: {
      configured: entries.filter((e) => e.status === "CONFIGURED").length,
      rejected: entries.filter((e) => e.status === "REJECTED").length,
      planned: entries.filter((e) => e.status === "PLANNED").length,
      unknown: entries.filter((e) => e.status === "UNKNOWN").length,
    },
    note: "Key NAMES only — values live in Netlify env / Secure Vault, never here, chat, repo, or logs.",
  }, null, 200);
}

export async function handleAcquisitionHarvesters(payload) {
  const err = validateEmpty(payload, "acquisition.harvesters");
  if (err) return err;
  const byOwner = new Map();
  for (const c of CATEGORIES) byOwner.set(c.owner, [...(byOwner.get(c.owner) || []), c.id]);
  const harvesters = [...byOwner.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([principal, domains]) => ({
      principal, domains,
      cadence: principal === "STAR"
        ? "supervises every tick; routes, never harvests personal data"
        : "server tick rotation (15m) + on-demand probe; page-open workbench for deep harvest",
      methods: HARVEST_METHODS, banned: HARVEST_BANNED,
    }));
  return envelope(true, "acquisition", {
    harvesters,
    note: "Lawful methods only. A harvester that cannot work lawfully records NO_DATA — it never improvises a source.",
  }, null, 200);
}

export async function handleAcquisitionArchive(payload) {
  const err = validateEmpty(payload, "acquisition.archive");
  if (err) return err;
  return envelope(true, "acquisition", {
    policy: {
      retention: "Recovery points are historical, never trashed on rotation; remove only if corrupted, duplicated, or superseded by an identical package.",
      provenance: "Every record carries source, lane, timestamp, and privacy class; UNVERIFIED stays UNVERIFIED until evidence promotes it.",
      backupPause: "Drive/email backup creation is PAUSED until Daniel says resume — archive policy records, it does not upload.",
      secretRule: "Archive never contains key values, passwords, seeds, or personal profiles.",
    },
    recordSchema: ["categoryId", "provider", "lane", "capturedAt", "privacy", "sha256|null", "state"],
    note: "Archive is provenance + recovery points, not a data lake of personal profiles.",
  }, null, 200);
}
