/* Generated mirror of src/master-universal-api-registry.ts domains/legs/states (2026-12-26). Test asserts equality with the canonical registry; regenerate, never hand-edit states. */
export const UNIVERSAL_DOMAINS =
[
 {
  "id": "ai-reasoning",
  "label": "AI intelligence and reasoning",
  "floor": "NOT_CONNECTED",
  "localFallback": "Local deterministic STAR answers, labelled DEMO/local.",
  "legs": [
   [
    "Groq",
    "RECORDED_LIVE"
   ],
   [
    "OpenRouter",
    "CONFIGURED_UNTESTED"
   ],
   [
    "Eden AI catalog",
    "KEY_STORED"
   ],
   [
    "Ollama",
    "KEY_STORED"
   ],
   [
    "Google Gemini",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Mistral AI",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Cohere",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Together AI",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Fireworks AI",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Hugging Face",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "OpenAI",
    "GATED_OWNER_RULING"
   ],
   [
    "Anthropic Claude",
    "GATED_OWNER_RULING"
   ],
   [
    "Local STAR fallback",
    "LOCAL_ONLY"
   ]
  ]
 },
 {
  "id": "voice-conversation",
  "label": "Natural voice conversation",
  "floor": "NOT_CONNECTED",
  "localFallback": "Browser speech synthesis/recognition where supported, captions-only honest fallback.",
  "legs": [
   [
    "Speech / voice AI seam",
    "NOT_CONNECTED"
   ],
   [
    "ElevenLabs",
    "KEY_STORED"
   ],
   [
    "Deepgram",
    "KEY_STORED"
   ],
   [
    "Cartesia",
    "KEY_STORED"
   ],
   [
    "Google Gemini Live",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "LiveKit voice agents",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "OpenAI",
    "GATED_OWNER_RULING"
   ]
  ]
 },
 {
  "id": "speech-io",
  "label": "Speech to text and text to speech",
  "floor": "NOT_CONNECTED",
  "localFallback": "On-device browser speech; no-voice state labelled NO_DATA.",
  "legs": [
   [
    "AssemblyAI",
    "NOT_CONNECTED"
   ],
   [
    "Deepgram",
    "KEY_STORED"
   ],
   [
    "ElevenLabs",
    "KEY_STORED"
   ],
   [
    "Cartesia",
    "KEY_STORED"
   ],
   [
    "Speechmatics",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Whisper-compatible",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Piper local TTS",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Vosk",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Azure Speech / Avatar",
    "GATED_OWNER_RULING"
   ]
  ]
 },
 {
  "id": "avatars-expressions",
  "label": "Realistic avatars and expressions",
  "floor": "NOT_CONNECTED",
  "localFallback": "Six appearance modes on-device (Arrows..Robot); 3D is styled depth, hologram in-page only.",
  "legs": [
   [
    "Simli",
    "KEY_STORED"
   ],
   [
    "Tavus",
    "KEY_STORED"
   ],
   [
    "Anam",
    "KEY_STORED"
   ],
   [
    "TalkingHead + HeadTTS (local)",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "three-vrm (local)",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Avaturn",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "MetaPerson",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Mixamo",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "NVIDIA ACE",
    "NOT_CONNECTED"
   ],
   [
    "MetaHuman",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Azure Speech / Avatar",
    "GATED_OWNER_RULING"
   ],
   [
    "Ready Player Me",
    "DEAD_DO_NOT_GET"
   ]
  ]
 },
 {
  "id": "globe-geography",
  "label": "World Globe and geographic data",
  "floor": "NO_DATA",
  "localFallback": "Built-in Natural Earth geography, 2D canvas when WebGL is unavailable.",
  "legs": [
   [
    "Cesium ion",
    "KEY_STORED"
   ],
   [
    "NASA GIBS",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "NASA api.nasa.gov",
    "KEY_STORED"
   ],
   [
    "Esri World Imagery",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "OpenStreetMap",
    "CONFIGURED_UNTESTED"
   ],
   [
    "Mapbox",
    "KEY_STORED"
   ],
   [
    "Geoapify",
    "RECORDED_LIVE"
   ],
   [
    "Overture Maps",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Copernicus Data Space",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "USGS",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "NASA Earthdata",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "HERE",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "TomTom",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "LocationIQ",
    "DEAD_DO_NOT_GET"
   ]
  ]
 },
 {
  "id": "cities-freeroam-drone",
  "label": "3D cities, Free-Roam and Drone",
  "floor": "NO_DATA",
  "localFallback": "Procedural SIM ambient (grass/bugs/birds/people labelled SIMULATED), bot-generated interiors labelled SIMULATED.",
  "legs": [
   [
    "Cesium ion",
    "KEY_STORED"
   ],
   [
    "Google Photorealistic 3D Tiles",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "OSM Buildings",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Esri World Imagery",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Panoramax",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Mapillary",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "KartaView",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Poly Haven assets",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "aircraft",
  "label": "Aircraft tracking",
  "floor": "NO_DATA",
  "localFallback": "Last observed position labelled stale with age, then nothing.",
  "legs": [
   [
    "adsb.lol",
    "RECORDED_LIVE"
   ],
   [
    "OpenSky Network",
    "WIRED_KEYLESS_UNTESTED"
   ],
   [
    "airplanes.live",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "adsb.fi",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "FlightAware",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "AirLabs",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "OurAirports",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "maritime",
  "label": "Ship and maritime tracking",
  "floor": "NOT_CONNECTED",
  "localFallback": "SIM boats labelled SIM; zero fake live boats.",
  "legs": [
   [
    "Digitraffic Marine (keyless)",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "AISHub",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Global Fishing Watch",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "MarineCadastre",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "EMODnet",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "MarineTraffic",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "AISStream",
    "DEAD_DO_NOT_GET"
   ]
  ]
 },
 {
  "id": "transit",
  "label": "Trains, subways and buses",
  "floor": "NO_DATA",
  "localFallback": "Published schedule labelled scheduled, never live.",
  "legs": [
   [
    "Transitland",
    "RECORDED_LIVE"
   ],
   [
    "MTA GTFS Realtime",
    "WIRED_KEYLESS_UNTESTED"
   ],
   [
    "Mobility Database",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "OneBusAway",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "TfL Unified API",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Amtrak data",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "traffic",
  "label": "Traffic and road conditions",
  "floor": "NOT_CONNECTED",
  "localFallback": "Road network without traffic, labelled as such.",
  "legs": [
   [
    "511NY",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "NYC Open Data",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Open511",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "TomTom Traffic",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "HERE Traffic",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Mapbox",
    "KEY_STORED"
   ],
   [
    "OSRM",
    "WIRED_KEYLESS_UNTESTED"
   ],
   [
    "Valhalla",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "cameras",
  "label": "Cameras and live video",
  "floor": "NO_DATA",
  "localFallback": "Camera location marker only, then unavailable.",
  "legs": [
   [
    "NYCDOT / Caltrans cameras",
    "RECORDED_LIVE"
   ],
   [
    "511NY cameras",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Windy webcams",
    "RECORDED_LIVE"
   ],
   [
    "National park webcams",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "NOAA cameras",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "EarthCam licensed",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "weather-environment",
  "label": "Weather and environment",
  "floor": "NO_DATA",
  "localFallback": "Labelled stale cache with age; unknown density stays UNKNOWN.",
  "legs": [
   [
    "OpenWeather",
    "RECORDED_LIVE"
   ],
   [
    "NOAA/NWS",
    "WIRED_KEYLESS_UNTESTED"
   ],
   [
    "Open-Meteo",
    "WIRED_KEYLESS_UNTESTED"
   ],
   [
    "NASA FIRMS",
    "RECORDED_LIVE"
   ],
   [
    "OpenAQ",
    "KEY_STORED"
   ],
   [
    "GDACS",
    "RECORDED_LIVE"
   ],
   [
    "USGS Earthquakes",
    "WIRED_KEYLESS_UNTESTED"
   ],
   [
    "RainViewer",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Tomorrow.io",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "crypto-market",
  "label": "Crypto market data",
  "floor": "NO_DATA",
  "localFallback": "Labelled stale cache, then NO_DATA — never $0.00.",
  "legs": [
   [
    "CoinGecko",
    "RECORDED_LIVE"
   ],
   [
    "CoinMarketCap",
    "RECORDED_LIVE"
   ],
   [
    "Sovereign price chain",
    "CONFIGURED_UNTESTED"
   ],
   [
    "DexScreener",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "GeckoTerminal",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "DexPaprika",
    "KEY_STORED"
   ],
   [
    "CoinPaprika",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Birdeye",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Kaiko",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "blockchain-rpc",
  "label": "Blockchain RPC and node providers",
  "floor": "NOT_CONNECTED",
  "localFallback": "Allowlisted public RPC probes; chain identity + block freshness checked.",
  "legs": [
   [
    "Alchemy",
    "CONFIGURED_UNTESTED"
   ],
   [
    "Public RPC endpoints",
    "RECORDED_LIVE"
   ],
   [
    "Helius",
    "RECORDED_LIVE"
   ],
   [
    "Etherscan",
    "CONFIGURED_UNTESTED"
   ],
   [
    "QuickNode",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Infura",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Ankr",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Chainstack",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Blockscout",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "defi-routing",
  "label": "DeFi, swaps and routing (observe only)",
  "floor": "NO_DATA",
  "localFallback": "Read-only market information, then unavailable.",
  "legs": [
   [
    "Jupiter",
    "RECORDED_LIVE"
   ],
   [
    "LI.FI",
    "KEY_STORED"
   ],
   [
    "Relay",
    "NOT_CONNECTED"
   ],
   [
    "Socket",
    "NOT_CONNECTED"
   ],
   [
    "0x",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "1inch",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "CoW Protocol",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "DefiLlama",
    "WIRED_KEYLESS_UNTESTED"
   ],
   [
    "The Graph",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Transaction sign/send",
    "GATED_OWNER_RULING"
   ]
  ]
 },
 {
  "id": "wallets-finance",
  "label": "Wallets, accounts and finance",
  "floor": "NOT_CONNECTED",
  "localFallback": "Design records only; balances NO_DATA, never invented.",
  "legs": [
   [
    "WalletConnect",
    "CONFIGURED_UNTESTED"
   ],
   [
    "Coinbase",
    "NOT_CONNECTED"
   ],
   [
    "Uphold",
    "NOT_CONNECTED"
   ],
   [
    "Watch-only public address",
    "NOT_CONNECTED"
   ],
   [
    "Frankfurter FX",
    "RECORDED_LIVE"
   ],
   [
    "Plaid",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Stripe",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "PayPal",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Wise",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "earnings-opportunities",
  "label": "Earnings World and opportunities",
  "floor": "NO_DATA",
  "localFallback": "Previously verified record with freshness warning, then UNVERIFIED/NO_DATA.",
  "legs": [
   [
    "FRED",
    "KEY_STORED"
   ],
   [
    "Census ACS",
    "KEY_STORED"
   ],
   [
    "Alpha Vantage",
    "RECORDED_LIVE"
   ],
   [
    "Finnhub",
    "RECORDED_LIVE"
   ],
   [
    "World Bank",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "SEC EDGAR",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "SAM.gov",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Grants.gov",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "USAJobs",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "BLS",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "search-knowledge",
  "label": "Universal Search and knowledge",
  "floor": "NOT_CONNECTED",
  "localFallback": "Local indexed knowledge with provenance; secret-shaped content refused.",
  "legs": [
   [
    "SerpApi",
    "NOT_CONNECTED"
   ],
   [
    "Brave Search API",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Tavily",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Exa",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Meilisearch",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Typesense",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Qdrant",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "pgvector",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "NewsAPI.org",
    "SKIP_DELIBERATE"
   ],
   [
    "Dune",
    "SKIP_DELIBERATE"
   ]
  ]
 },
 {
  "id": "guardian-security",
  "label": "Guardian, security and Angels",
  "floor": "NOT_CONNECTED",
  "localFallback": "Local health checks + alert Daniel; enforcement OFF.",
  "legs": [
   [
    "Owner lock",
    "CONFIGURED_UNTESTED"
   ],
   [
    "OAuth / OIDC",
    "NOT_CONNECTED"
   ],
   [
    "Passkey / WebAuthn",
    "NOT_CONNECTED"
   ],
   [
    "Secure Vault references",
    "NOT_CONNECTED"
   ],
   [
    "Browser Manager shadow",
    "NOT_CONNECTED"
   ],
   [
    "Tailscale",
    "NOT_CONNECTED"
   ],
   [
    "Sentry",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "OpenTelemetry",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Cloudflare security",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "bot-operations",
  "label": "Bot operations and workflow",
  "floor": "NOT_CONNECTED",
  "localFallback": "Queue the task and notify; never silently drop it.",
  "legs": [
   [
    "Server bot runtime",
    "CONFIGURED_UNTESTED"
   ],
   [
    "MTI6 gateway",
    "CONFIGURED_UNTESTED"
   ],
   [
    "Cloud memory",
    "CONFIGURED_UNTESTED"
   ],
   [
    "Paper arena",
    "CONFIGURED_UNTESTED"
   ],
   [
    "GitHub",
    "RECORDED_LIVE"
   ],
   [
    "Temporal",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "n8n",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "LangGraph",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Redis queues",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "game-world",
  "label": "Game world and character systems",
  "floor": "NO_DATA",
  "localFallback": "On-device game with fake credits; real purchases gated OWNER_GATE.",
  "legs": [
   [
    "Cesium ion",
    "KEY_STORED"
   ],
   [
    "Three.js (local)",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Babylon.js",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Godot",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Inworld",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Convai",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Blender pipeline",
    "CANDIDATE_NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "infrastructure",
  "label": "Platform infrastructure",
  "floor": "NOT_CONNECTED",
  "localFallback": "Local-first shell + free/2D layers offline; ion/Google tiles never cached.",
  "legs": [
   [
    "MTI6 gateway",
    "CONFIGURED_UNTESTED"
   ],
   [
    "Netlify (hosting)",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Cloudflare",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "GitHub",
    "RECORDED_LIVE"
   ],
   [
    "Cloudflare DoH",
    "RECORDED_LIVE"
   ],
   [
    "PostgreSQL",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "SQLite",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "IndexedDB (local)",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Cloudflare R2",
    "CANDIDATE_NOT_CONNECTED"
   ],
   [
    "Tailscale",
    "NOT_CONNECTED"
   ]
  ]
 },
 {
  "id": "news-civic",
  "label": "News, civic and public records",
  "floor": "NO_DATA",
  "localFallback": "Labelled stale headlines/records with date, then NO_DATA.",
  "legs": [
   [
    "The Guardian",
    "KEY_STORED"
   ],
   [
    "GNews",
    "KEY_STORED"
   ],
   [
    "NYT",
    "NOT_CONNECTED"
   ],
   [
    "Congress.gov",
    "KEY_STORED"
   ],
   [
    "CourtListener",
    "KEY_STORED"
   ],
   [
    "NPS",
    "KEY_STORED"
   ],
   [
    "RIDB",
    "NOT_CONNECTED"
   ],
   [
    "EIA",
    "KEY_STORED"
   ],
   [
    "USDA QuickStats",
    "KEY_STORED"
   ],
   [
    "OpenChargeMap",
    "KEY_STORED"
   ],
   [
    "NREL",
    "KEY_STORED"
   ]
  ]
 },
 {
  "id": "connection-methods",
  "label": "Universal connection methods",
  "floor": "NOT_CONNECTED",
  "localFallback": "Seam records with honest PRESENT/PARTIAL/MISSING_GATED state.",
  "legs": [
   [
    "MTI6 gateway",
    "CONFIGURED_UNTESTED"
   ],
   [
    "STAR provider routing",
    "CONFIGURED_UNTESTED"
   ],
   [
    "World Map data layers",
    "LOCAL_ONLY"
   ]
  ]
 }
];
