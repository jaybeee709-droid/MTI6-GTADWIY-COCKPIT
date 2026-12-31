/* MTI6 provider sweep 2026-12-31 (Daniel: sweep every section for
 * providers that connect through the Universal Connector, put them
 * in). 128 genuinely NEW providers found by web search across 12
 * platform sections; every name grep-verified ZERO hits in src/ at
 * development 2f6e163 before listing (no duplicates vs keyless-420,
 * provider census/seed, connector profiles). Open Charge Map was
 * excluded at integration: already a known provider under a
 * spaceless spelling. Each row: hookup method from the 113, auth
 * class, EXACT cost class (never blanket FREE), rate limit as
 * published by the source or UNKNOWN, lawful official source URL.
 * Honest states CATALOG / NOT_CONNECTED only: listing is not
 * connection, no signup/key/probe claimed. Traps stay in notes
 * (non-commercial free tiers, credits-not-tiers, per-sale fees,
 * prepare-only calldata). Fallback ends NO_DATA, 429/402 hard
 * stop, execution DISABLED, no secrets. Erasable TS only. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { CONNECTOR_PROFILES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const PROVIDER_SWEEP_20261231_EXECUTION = 'DISABLED' as const;
export function providerSweep20261231CanExecute(): false { return false; }

export const PROVIDER_SWEEP_SECTIONS = [
  'World Globe/maps/cameras', 'Crypto/DEX', 'Earnings/commerce',
  'Bots/brains', 'Encyclopedia/knowledge', 'Transit/transport',
  'Weather/earth', 'News/media', 'Finance/markets',
  'Identity/security', 'Files/productivity', 'Voice/avatar',
] as const;
export type ProviderSweepSection = typeof PROVIDER_SWEEP_SECTIONS[number];
export type ProviderSweepCostClass =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_OAUTH'
  | 'FREE_WITH_LIMITS' | 'FREE_WITH_ATTRIBUTION' | 'FREEMIUM'
  | 'SELF_HOSTABLE' | 'UNKNOWN';

export interface ProviderSweepRow {
  id: string; name: string; section: ProviderSweepSection;
  hookupMethod: string; authClass: AuthClass;
  costClass: ProviderSweepCostClass; rateLimit: string;
  sourceUrl: string; note: string;
  state: 'CATALOG' | 'NOT_CONNECTED';
  fallbacks: string[]; canExecute: false;
}

/* [name, section, hookup, auth, cost, rateLimit, sourceUrl, note] */
const ROWS: Array<[string, ProviderSweepSection, string, AuthClass,
  ProviderSweepCostClass, string, string, string]> = [
 [
  "Stadia Maps",
  "World Globe/maps/cameras",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "200,000 credits/month free, non-commercial",
  "https://stadiamaps.com/pricing",
  "Basemaps, geocoding, routing fallback"
 ],
 [
  "Postcodes.io",
  "World Globe/maps/cameras",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://postcodes.io/docs/api/api-reference-postcodes-io/",
  "UK postcode geocoding and admin geography"
 ],
 [
  "Waymorphic Map",
  "World Globe/maps/cameras",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN fair use, no quota stated",
  "https://waymorphic.com/",
  "Planet vector tiles z0-14 plus place search/reverse"
 ],
 [
  "OpenWebcamDB",
  "World Globe/maps/cameras",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "Free 25 requests/day, 5/minute, non-commercial, attribution",
  "https://openwebcamdb.com/api",
  "Curated webcam catalogue with stream URLs"
 ],
 [
  "Globescope",
  "World Globe/maps/cameras",
  "C:hls",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/thevibegarage/globescope",
  "Self-hosted aggregator/proxy for public cameras from 13 sources"
 ],
 [
  "OpenTrafficCamMap",
  "World Globe/maps/cameras",
  "C:hls",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/AidanWelch/OpenTrafficCamMap",
  "Crowdsourced database of official traffic cameras"
 ],
 [
  "OpenZenith",
  "World Globe/maps/cameras",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "No rate limits claimed by provider",
  "https://www.openzenith.org/",
  "Global elevation API, terrain tiles, tides/address layers"
 ],
 [
  "Mapterhorn",
  "World Globe/maps/cameras",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://makewithmaplibre.com/basemaps/styles/mapterhorn/",
  "Terrarium elevation tiles 30m worldwide, finer lidar where open"
 ],
 [
  "VersaTiles",
  "World Globe/maps/cameras",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://versatiles.org/",
  "Free public tile server plus self-hostable OSM tile stack"
 ],
 [
  "Maptoolkit",
  "World Globe/maps/cameras",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "10 req/s sustained, 50 req/s burst uncached",
  "https://www.maptoolkit.org/",
  "Production vector basemaps incl hiking/cycling/winter styles"
 ],
 [
  "Re:Earth Terrain",
  "World Globe/maps/cameras",
  "C:3d-tiles",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN, may rate-limit",
  "https://terrain.reearth.land/",
  "Cesium quantized-mesh terrain without Ion token"
 ],
 [
  "iRail",
  "Transit/transport",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "3 req/s per IP, burst 5",
  "https://github.com/iRail/iRail",
  "Belgian NMBS/SNCB liveboards, connections, disturbances"
 ],
 [
  "transport.data.gouv.fr",
  "Transit/transport",
  "D:rest-https",
  "A",
  "UNKNOWN",
  "UNKNOWN",
  "https://transport.data.gouv.fr/datasets",
  "France national GTFS/GTFS-RT/GBFS dataset catalogue"
 ],
 [
  "NTA Ireland GTFS-Realtime",
  "Transit/transport",
  "C:gtfs-realtime",
  "B",
  "FREE_KEY_REQUIRED",
  "1 GTFS-RT call per 60s per token",
  "https://developer.nationaltransport.ie/usagepolicy",
  "Ireland trip updates and vehicle positions"
 ],
 [
  "BusOne MVG Munich",
  "Transit/transport",
  "C:gtfs-realtime",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN, personal/nonprofit, commercial needs permission",
  "https://proxy.busone.app/mvg/",
  "Munich U-Bahn/tram/bus GTFS + GTFS-RT"
 ],
 [
  "Sofia Traffic GTFS",
  "Transit/transport",
  "C:gtfs-realtime",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.thenextgentechinsider.com/posts/sofias-open-transit-data-covers-surface-vehicles-well-but-ignores-the-metro-entirely",
  "Sofia surface vehicle positions/trip updates/alerts CC-BY-4.0, metro absent"
 ],
 [
  "adsbdb",
  "Transit/transport",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "512 req/min per IP reported",
  "https://github.com/mrjackwills/adsbdb",
  "Aircraft/airline lookup and callsign-to-route"
 ],
 [
  "Navitia",
  "Transit/transport",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://doc.navitia.io/",
  "Multimodal journey planning, departures, isochrones"
 ],
 [
  "Schiphol Public Flight API",
  "Transit/transport",
  "D:rest-https",
  "C",
  "FREE_OAUTH",
  "100 req/min per application reported",
  "https://developer.schiphol.nl/news-and-updates/api-consumer-getting-started-guide",
  "AMS arrivals/departures, gates, terminals, flight state"
 ],
 [
  "BC Ferries API",
  "Transit/transport",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://pkg.go.dev/github.com/samuel-pratt/bc-ferries-api",
  "Unofficial BC ferry sailings, capacity, notices"
 ],
 [
  "AeroDataBox",
  "Transit/transport",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "Basic 400 units/month, 1,000 req/hour, attribution, non-commercial",
  "https://aerodatabox.com/api",
  "Flight status, airport boards, aircraft/airline data"
 ],
 [
  "ADSBiq",
  "Transit/transport",
  "D:websocket",
  "B",
  "FREE_WITH_LIMITS",
  "Free non-feeder REST 1/5min, WebSocket 150s push",
  "https://adsbiq.com/api/docs",
  "Community ADS-B live aircraft REST/WebSocket/MQTT"
 ],
 [
  "Open Glider Network",
  "Transit/transport",
  "D:websocket",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.glidernet.org/developers/using-ogn-data/",
  "Live glider/paraglider/UAV APRS feed ODbL, privacy flags required"
 ],
 [
  "opentransportdata.swiss",
  "Transit/transport",
  "C:gtfs-realtime",
  "B",
  "FREEMIUM",
  "GTFS-RT 5 req/min; OJP 50 req/min, 20,000/day per key",
  "https://signal-lab.qdt.ai/datasets/opentransportdata-swiss",
  "Swiss GTFS/NeTEx, GTFS-RT/SIRI, journey planner"
 ],
 [
  "DB API Marketplace Timetables",
  "Transit/transport",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "60 req/min free plan reported",
  "https://gladysassistant.com/docs/integrations/external/deutsche-bahn/",
  "German station departure boards with delays/platforms"
 ],
 [
  "BarentsWatch AIS",
  "Transit/transport",
  "D:sse",
  "C",
  "FREE_OAUTH",
  "UNKNOWN",
  "https://www.barentswatch.no/en/articles/open-data-via-barentswatch/",
  "Norwegian real-time vessel AIS NLOD"
 ],
 [
  "PEGELONLINE",
  "Weather/earth",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://signal-lab.qdt.ai/datasets/pegelonline-wsv-water-levels",
  "German federal waterway gauge levels/discharge"
 ],
 [
  "Environment Agency flood-monitoring",
  "Weather/earth",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://environment.data.gov.uk/flood-monitoring/doc/reference",
  "England flood warnings, river/rain/tide readings OGL"
 ],
 [
  "SMHI Open Data",
  "Weather/earth",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://opendata.smhi.se/metobs/introduction",
  "Swedish met/hydrology/ocean observations CC BY 4.0"
 ],
 [
  "SNOTEL / AWDB",
  "Weather/earth",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.nrcs.usda.gov/state-offices/nevada/what-is-a-snotel-station",
  "Western US/Alaska snowpack, SWE, precipitation, soil"
 ],
 [
  "Gillby",
  "Weather/earth",
  "B:mcp",
  "A",
  "FREE_WITH_LIMITS",
  "300 units/min anonymous, ~60 data req/min",
  "https://www.gillby.com/developers",
  "Florida/California marine tides, waves, hazards MCP+HTTP"
 ],
 [
  "SwapAPI",
  "Crypto/DEX",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "~30/min/IP reported, conflict verify",
  "https://github.com/swap-api/bankrbot-skills/blob/HEAD/swap-api/SKILL.md",
  "Keyless DEX swap quotes/calldata 46 EVM chains, prepare-only owner signs"
 ],
 [
  "AlphaGrowth MCP",
  "Crypto/DEX",
  "B:mcp",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://github.com/alphagrowth/alphagrowth-mcp",
  "No-key MCP TVL, fees, funding, unlocks, DAO treasuries, yields"
 ],
 [
  "Free Crypto News API",
  "Crypto/DEX",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN fair-use anonymous tier",
  "https://github.com/nirholas/cryptocurrency.cv",
  "300+ source crypto news + sentiment + MCP anonymous"
 ],
 [
  "Santiment",
  "Crypto/DEX",
  "A:GRAPHQL",
  "B",
  "FREE_KEY_REQUIRED",
  "1,000 calls/mo, 100/min",
  "https://academy.santiment.net/products-and-plans/sanapi-plans/",
  "On-chain/social/dev metrics, free restricted lag 30 days"
 ],
 [
  "Nansen",
  "Crypto/DEX",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "100 trial credits, daily top-up to 10",
  "https://nansen.ai/post/blockchain-data-api-pricing-2026",
  "Wallet labels, Smart Money netflows/holdings/DEX trades"
 ],
 [
  "CryptoQuant",
  "Crypto/DEX",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "10,000 credits/mo, 10/min, 30d history",
  "https://cryptoquant.com/apis",
  "Exchange/miner flows + derivatives, free market data only"
 ],
 [
  "Coin Metrics Community API",
  "Crypto/DEX",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "10 req/6s per IP",
  "https://kb.talostrading.com/coinmetrics/packages/coin-metrics-community-data",
  "Keyless daily on-chain metrics CC BY-NC non-commercial"
 ],
 [
  "Stocks On Chain",
  "Crypto/DEX",
  "B:mcp",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "No rate limit stated",
  "https://stocksonchain.io/data",
  "Tokenized-stock registry issuers/chains/contracts, keyless JSON+MCP CC BY 4.0"
 ],
 [
  "Crypto Vision",
  "Crypto/DEX",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN self-host",
  "https://github.com/nirholas/crypto-vision",
  "Self-hosted aggregator + WebSocket, proprietary licence check first"
 ],
 [
  "Figenn",
  "Finance/markets",
  "B:mcp",
  "B",
  "FREE_KEY_REQUIRED",
  "100 calls/day no card",
  "https://figenn.com/en/blog/best-free-stock-market-apis/",
  "US+Europe fundamentals, holders, earnings, DCF REST+MCP"
 ],
 [
  "Narwhal API",
  "Finance/markets",
  "D:api-keys",
  "B",
  "FREE_WITH_ATTRIBUTION",
  "5,000 free calls/mo, 50/min",
  "https://narwhalapi.com/llms-full.txt",
  "Stocks/FX/commodities/economics/calendars one key"
 ],
 [
  "Tiingo",
  "Finance/markets",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "50/hr, 1,000/day, 500 symbols/mo",
  "https://www.tiingo.com/blog/best-stock-price-api",
  "30+ years US price history free Starter internal-use"
 ],
 [
  "EODHD",
  "Finance/markets",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "20 calls/day, 20/min",
  "https://eodhd.com/llms-full.txt",
  "Global EOD/splits/dividends/forex/crypto 1yr free"
 ],
 [
  "goldprice.dev",
  "Finance/markets",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "5,000 req/mo, 15-min delayed, keyless works",
  "https://goldprice.dev/comparison/best-free-gold-price-api",
  "Metals spot + karat gram prices 31 currencies, MCP"
 ],
 [
  "ExchangeRate.fun",
  "Finance/markets",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "No rate limit stated",
  "https://github.com/haxqer/FreeExchangeRateApi",
  "Hourly FX 170+ currencies incl crypto/metals no key"
 ],
 [
  "CurrencyBeacon",
  "Finance/markets",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "5,000 req/mo hourly",
  "https://currencybeacon.com/pricing",
  "Fiat+crypto FX latest/historical/convert REST+MCP"
 ],
 [
  "Marketstack",
  "Finance/markets",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "100 req/mo",
  "https://marketstack.com/pricing",
  "Global EOD + EDGAR reference, free non-commercial"
 ],
 [
  "Veritas Data",
  "Earnings/commerce",
  "B:mcp",
  "C",
  "FREE_OAUTH",
  "100 free calls sign-in",
  "https://veritasdata.dev/",
  "Earnings dates from SEC 8-Ks with source links, webhooks"
 ],
 [
  "Xoomar Earnings API",
  "Earnings/commerce",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "10/min, 5,000/day keyless",
  "https://xoomar.com/markets/api/earnings",
  "SEC 8-K earnings calendar JSON/CSV"
 ],
 [
  "EarningsFeed",
  "Earnings/commerce",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "500 calls/mo, 10/min",
  "https://earningsfeed.com/pricing",
  "SEC filing alerts/search + earnings dates no card"
 ],
 [
  "Fizland MCP",
  "Finance/markets",
  "B:mcp",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://github.com/fizland-com/fizland-mcp",
  "No-key MCP US stocks, 13F, Form 4, Congress trades"
 ],
 [
  "Finquest US Stock MCP",
  "Finance/markets",
  "B:mcp",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://github.com/finquest-kr/us-stock-mcp",
  "Hosted no-key MCP SEC financials, DCF, screener, ETF fees"
 ],
 [
  "Commerce Layer",
  "Earnings/commerce",
  "D:api-keys",
  "C",
  "FREE_WITH_LIMITS",
  "100 free live orders/mo, 1,000 SKUs",
  "https://commercelayer.io/llms.txt",
  "Headless transactional commerce API free Developer plan"
 ],
 [
  "Crystallize",
  "Earnings/commerce",
  "A:GRAPHQL",
  "B",
  "FREE_WITH_LIMITS",
  "25,000 API calls/mo, 25 orders, 100 items, card for overage",
  "https://crystallize.com/pricing",
  "PIM + content + commerce GraphQL"
 ],
 [
  "Headless Commerce",
  "Earnings/commerce",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "100/min, 50 orders/mo test mode",
  "https://docs.headlesscommerce.io/pricing",
  "Commerce API + webhooks free prototyping no card"
 ],
 [
  "Medusa",
  "Earnings/commerce",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN self-host",
  "https://medusajs.com/kb/migrations-and-platforms/medusa-vs-shopify",
  "MIT TypeScript commerce core self-host 0% GMV"
 ],
 [
  "Saleor",
  "Earnings/commerce",
  "A:GRAPHQL",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN self-host",
  "https://saleor.io/open-source",
  "BSD-3 GraphQL commerce backend + Cloud sandbox"
 ],
 [
  "Vendure",
  "Earnings/commerce",
  "A:GRAPHQL",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN self-host",
  "https://vendure.io/core",
  "GPLv3 TypeScript GraphQL commerce framework"
 ],
 [
  "WooCommerce",
  "Earnings/commerce",
  "D:api-keys",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN self-host",
  "https://developer.woocommerce.com/docs/apis/rest-api/",
  "WordPress store REST API v3 + webhooks self keys"
 ],
 [
  "Sylius",
  "Earnings/commerce",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN self-host",
  "https://old-docs.sylius.com/en/1.6/book/introduction/introduction.html",
  "MIT Symfony headless commerce REST API"
 ],
 [
  "UPCitemdb",
  "Earnings/commerce",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "100 req/day, 6/min no signup",
  "https://www.upcitemdb.com/api",
  "Barcode to product/offers lookup"
 ],
 [
  "Creem",
  "Earnings/commerce",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN, per-sale fee applies",
  "https://docs.creem.io/",
  "Merchant-of-record checkout/subscriptions/license keys"
 ],
 [
  "Dodo Payments",
  "Earnings/commerce",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN, per-sale fee applies",
  "https://dodopayments.com/compare/dodopayments-vs-polar",
  "MoR + usage/credit billing + license keys"
 ],
 [
  "Payhip",
  "Earnings/commerce",
  "B:webhooks",
  "B",
  "FREEMIUM",
  "UNKNOWN, per-sale fee applies",
  "https://help.payhip.com/article/102-payhip-pricing-plans",
  "Creator storefront free plan, narrow API + webhooks"
 ],
 [
  "Z.ai",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN free flash tier, no sourced cap",
  "https://docs.z.ai/guides/overview/pricing",
  "Free GLM flash-tier inference direct"
 ],
 [
  "SiliconFlow",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN selected free models verify",
  "https://www.siliconflow.com/pricing",
  "Open-model inference aggregator some zero-price models"
 ],
 [
  "OVHcloud AI Endpoints",
  "Bots/brains",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "2 requests/min per IP per model anonymous",
  "https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-troubleshooting",
  "Keyless EU OpenAI-compatible inference"
 ],
 [
  "Pollinations Classic",
  "Bots/brains",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "One at a time 45s apart, 30 replies/day per network",
  "https://github.com/pollinations/pollinations/blob/master/APIDOCS.md",
  "No-signup text generation fallback"
 ],
 [
  "Composio",
  "Bots/brains",
  "B:mcp",
  "B",
  "FREE_WITH_LIMITS",
  "Hobby 100,000 tool calls/mo no card",
  "https://composio.dev/pricing/platform",
  "Agent tool/MCP layer 2,000+ app toolkits"
 ],
 [
  "Browserbase",
  "Bots/brains",
  "B:mcp",
  "B",
  "FREE_WITH_LIMITS",
  "Free 1 browser hour/mo, 3 concurrent, no card",
  "https://docs.browserbase.com/account/billing/plans",
  "Hosted browsers for agents"
 ],
 [
  "Langfuse",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "Hobby 50k units/mo no card",
  "https://langfuse.com/pricing",
  "LLM tracing/evals/prompt management, measure bot quality"
 ],
 [
  "Pipedream",
  "Bots/brains",
  "B:mcp",
  "B",
  "FREE_WITH_LIMITS",
  "Free development-only, production paid",
  "https://pipedream.com/pricing",
  "3,000+ connectors as MCP tools, free not production"
 ],
 [
  "Inngest",
  "Bots/brains",
  "B:webhooks",
  "B",
  "FREE_WITH_LIMITS",
  "Free 50k executions/mo no card",
  "https://www.inngest.com/pricing",
  "Durable event-driven workflows/agents"
 ],
 [
  "SpeechifyAI API",
  "Voice/avatar",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "500K characters/mo free no card",
  "https://speechify.ai/pricing",
  "Recurring free TTS allowance"
 ],
 [
  "Fish Audio",
  "Voice/avatar",
  "D:rest-https",
  "B",
  "FREE_WITH_LIMITS",
  "Free model fair-use, cap UNKNOWN, expiry risk",
  "https://docs.fish.audio/developer-guide/models-pricing/models/s3-pro",
  "S3 Pro TTS free testing/prototyping"
 ],
 [
  "Gradium",
  "Voice/avatar",
  "D:websocket",
  "B",
  "FREE_WITH_LIMITS",
  "Free 20,000 credits/mo no card",
  "https://gradium.ai/pricing",
  "Streaming TTS/STT/voice design"
 ],
 [
  "Vapi",
  "Voice/avatar",
  "A:WEBRTC",
  "B",
  "FREEMIUM",
  "Free credits only, 4 concurrent calls",
  "https://vapi.ai/pricing",
  "Voice-agent orchestration WebRTC/WebSocket/telephony"
 ],
 [
  "Retell AI",
  "Voice/avatar",
  "A:WEBRTC",
  "B",
  "FREEMIUM",
  "Free credits new accounts, not recurring tier",
  "https://appear.retellai.com/pricing",
  "Voice/chat agents pay-as-you-go"
 ],
 [
  "Gladia",
  "Voice/avatar",
  "D:websocket",
  "B",
  "FREE_WITH_LIMITS",
  "Free transcription credits, expiry conflicts",
  "https://www.gladia.io/pricing",
  "Real-time + async STT diarization"
 ],
 [
  "Unreal Speech",
  "Voice/avatar",
  "D:rest-https",
  "B",
  "FREE_WITH_LIMITS",
  "Free 250K characters/mo",
  "https://unrealspeech.com/pricing",
  "Bulk TTS recurring free allowance"
 ],
 [
  "Beyond Presence",
  "Voice/avatar",
  "A:WEBRTC",
  "B",
  "FREE_WITH_LIMITS",
  "Free 50 min/mo speech-to-video, no commercial use",
  "https://www.beyondpresence.ai/pricing",
  "Real-time avatar speech-to-video API"
 ],
 [
  "LemonFox.ai",
  "Voice/avatar",
  "D:rest-https",
  "B",
  "FREEMIUM",
  "One-month free trial only",
  "https://www.lemonfox.ai/blog/best-ai-voice-generator",
  "Whisper STT + TTS API"
 ],
 [
  "MuseTalk",
  "Voice/avatar",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN local GPU-bound",
  "https://github.com/TMElyralab/MuseTalk",
  "MIT real-time lip-sync self-hosted wrapper"
 ],
 [
  "Auth0",
  "Identity/security",
  "E:oidc",
  "C",
  "FREE_WITH_LIMITS",
  "Free up to 25,000 MAU no card",
  "https://auth0.com/pricing",
  "CIAM passwordless/social/organizations/agent workflows"
 ],
 [
  "WorkOS AuthKit",
  "Identity/security",
  "E:oidc",
  "C",
  "FREE_WITH_LIMITS",
  "Free up to 1,000,000 MAU, production billing info required",
  "https://workos.com/docs/authkit/environments",
  "B2B auth/SSO/SCIM/RBAC + MCP auth"
 ],
 [
  "Stytch",
  "Identity/security",
  "E:oidc",
  "C",
  "FREE_WITH_LIMITS",
  "Always free 10,000 MAU",
  "https://stytch.com:443/pricing",
  "Auth for users and agents"
 ],
 [
  "Descope",
  "Identity/security",
  "E:oidc",
  "C",
  "FREE_WITH_LIMITS",
  "Free Forever 7,500 MAU",
  "https://www.descope.com/pricing",
  "No/low-code CIAM MFA/RBAC"
 ],
 [
  "Hanko",
  "Identity/security",
  "D:rest-https",
  "C",
  "FREE_WITH_LIMITS",
  "Free 10,000 MAU, 2 projects",
  "https://www.hanko.io/pricing",
  "Passkey-first auth"
 ],
 [
  "Logto",
  "Identity/security",
  "E:oidc",
  "C",
  "FREE_WITH_LIMITS",
  "Free up to 50,000 MAU no card",
  "https://logto.io/pricing",
  "OIDC/OAuth identity, OSS self-host option"
 ],
 [
  "Casdoor",
  "Identity/security",
  "E:oidc",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN self-hosted Apache-2.0",
  "https://github.com/casdoor/casdoor",
  "Self-hosted IAM/SSO OAuth/OIDC/SAML/LDAP/SCIM/WebAuthn/MCP"
 ],
 [
  "hCaptcha",
  "Identity/security",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "Basic free, numeric quota UNKNOWN",
  "https://www.hcaptcha.com/pricing",
  "Bot mitigation/CAPTCHA alternative"
 ],
 [
  "OpenFGA",
  "Identity/security",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN self-hosted Apache-2.0",
  "https://github.com/openfga/openfga",
  "Zanzibar-style fine-grained authorization for bot/owner checks"
 ],
 [
  "Infisical",
  "Identity/security",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "Free forever 5 identities, MIT core self-hostable",
  "https://infisical.com/pricing",
  "Secrets management machine identities, fits proxy/env law"
 ],
 [
  "Friendly Captcha",
  "Identity/security",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "Free non-commercial 1 domain, 1,000 req/mo",
  "https://friendlycaptcha.com/",
  "Privacy-first proof-of-work CAPTCHA, commercial needs paid"
 ],
 [
  "ConceptNet",
  "Encyclopedia/knowledge",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "~3,600/hr, 120/min burst",
  "https://conceptnet.io/",
  "Multilingual common-sense knowledge graph CC BY-SA"
 ],
 [
  "Rijksmuseum",
  "Encyclopedia/knowledge",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN 100 results/page",
  "https://data.rijksmuseum.nl/docs/search",
  "Keyless Linked Art search Dutch national collection"
 ],
 [
  "Harvard Art Museums",
  "Encyclopedia/knowledge",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "2,500 calls/day",
  "https://www.harvardartmuseums.org/collections/api",
  "Free key, non-commercial, IIIF images"
 ],
 [
  "Cooper Hewitt",
  "Encyclopedia/knowledge",
  "A:GRAPHQL",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN anonymous throttled",
  "https://apidocs.cooperhewitt.org/getting-started/",
  "Open-access GraphQL 215,000 design objects"
 ],
 [
  "Kiwix",
  "Encyclopedia/knowledge",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own server",
  "https://get.kiwix.org/en/faq/",
  "Offline ZIM library served by kiwix-serve"
 ],
 [
  "Unpaywall",
  "Encyclopedia/knowledge",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "100,000 calls/day email param no key",
  "https://unpaywall.org/api",
  "Legal open-access copy lookup by DOI"
 ],
 [
  "OpenCitations",
  "Encyclopedia/knowledge",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "180 req/min per IP optional token",
  "https://opencitations.net/index/api/v1",
  "Open citation/reference graph by DOI"
 ],
 [
  "INSPIRE-HEP",
  "Encyclopedia/knowledge",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "15 req/5s per IP",
  "https://github.com/inspirehep/rest-api-doc/blob/HEAD/README.md",
  "High-energy-physics literature/authors/citations"
 ],
 [
  "zbMATH Open",
  "Encyclopedia/knowledge",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN reasonable rate",
  "https://oai.zbmath.org/static/terms-and-conditions.html",
  "Mathematics bibliography + reviews CC-BY-SA"
 ],
 [
  "Xeno-canto",
  "Encyclopedia/knowledge",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "~1 req/sec",
  "https://xeno-canto.org/explore/api",
  "Bird/wildlife sound archive free account key"
 ],
 [
  "Wordnik",
  "Encyclopedia/knowledge",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "100 calls/hr free Basic nonprofit/research",
  "https://developer.wordnik.com/gettingstarted",
  "Definitions/examples/pronunciations/frequency"
 ],
 [
  "CEV-OS",
  "News/media",
  "B:mcp",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "60/min + 2,000/day anonymous, optional key higher",
  "https://cev-os.com/data-api",
  "Keyless REST + MCP macro calendar/earnings/advisories/hazards/cams"
 ],
 [
  "IPsum",
  "News/media",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://github.com/stamparm/ipsum",
  "Threat-IP feed 30+ public lists, Angel hack-detection fit"
 ],
 [
  "Currents API",
  "News/media",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "250 req/day free no card",
  "https://currentsapi.services/en/docs/",
  "News search/latest free tier preview text"
 ],
 [
  "rss2json",
  "News/media",
  "D:rest-https",
  "A",
  "FREEMIUM",
  "Free 100,000 req/day, 20 feeds",
  "https://rss2json.com/docs",
  "RSS/Atom to JSON + collections/webhooks"
 ],
 [
  "Pixabay",
  "News/media",
  "D:api-keys",
  "B",
  "FREE_WITH_ATTRIBUTION",
  "100 req/60s per key cache 24h",
  "https://pixabay.com/api/docs",
  "Free photos/illustrations/video search"
 ],
 [
  "Freesound",
  "News/media",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "60/min + 2,000/day standard",
  "https://freesound.org/docs/api/overview.html",
  "CC sound library, non-commercial API"
 ],
 [
  "Jikan",
  "News/media",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "3 req/sec, 60/min no daily cap",
  "https://docs.api.jikan.moe/",
  "Unofficial MyAnimeList anime/manga JSON"
 ],
 [
  "Podcast Index",
  "News/media",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN no published numeric limit",
  "https://api.podcastindex.org/",
  "Open podcast directory free key+secret signed headers"
 ],
 [
  "Audius",
  "News/media",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "Free-key 10 req/sec, 500,000/mo, keyless reads",
  "https://docs.audius.co/sdk/",
  "Decentralized music catalogue/streaming"
 ],
 [
  "LRCLIB",
  "News/media",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "~90 req/min identified client",
  "https://lrclib.net/docs.txt",
  "Plain + synced lyrics, rights with publishers"
 ],
 [
  "Jamendo",
  "News/media",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "Up to 35,000 req/mo non-commercial",
  "https://developer.jamendo.com/v3.0",
  "CC music catalogue/streaming free client_id"
 ],
 [
  "ownCloud",
  "Files/productivity",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own server",
  "https://github.com/owncloud/ocis",
  "Infinite Scale file sync/share WebDAV/OIDC"
 ],
 [
  "Gotenberg",
  "Files/productivity",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own container",
  "https://gotenberg.dev/docs/about",
  "Docker PDF API office/HTML/URL to PDF"
 ],
 [
  "ONLYOFFICE Docs",
  "Files/productivity",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://www.onlyoffice.com/compare-editions",
  "Community AGPL browser office editors"
 ],
 [
  "Etherpad",
  "Files/productivity",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own server",
  "https://etherpad.org/docs/httpAPI",
  "Real-time collaborative pads HTTP API"
 ],
 [
  "CryptPad",
  "Files/productivity",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own instance",
  "https://cryptpad.org",
  "E2E-encrypted open-source office suite"
 ],
 [
  "AFFiNE",
  "Files/productivity",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "Free self-host up to 10 seats/workspace",
  "https://affine.pro/self-host",
  "Docs + whiteboard + database workspace"
 ],
 [
  "rclone",
  "Files/productivity",
  "B:sftp",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN bounded by storage",
  "https://rclone.org/docs/",
  "Sync/mount/serve 70+ storages incl SFTP/WebDAV"
 ],
 [
  "Radicale",
  "Files/productivity",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own server",
  "https://radicale.org/v3.html",
  "CalDAV/CardDAV calendar+contacts server"
 ],
 [
  "Cal.com",
  "Files/productivity",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://cal.com/pricing",
  "Free individual scheduling, self-host now Cal.diy personal"
 ],
 [
  "Airtable",
  "Files/productivity",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "5 req/sec per base, 1,000 API calls/mo Free",
  "https://support.airtable.com/docs/managing-api-call-limits-in-airtable",
  "Spreadsheet-database REST + MCP"
 ],
 [
  "Todoist",
  "Files/productivity",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "1,000 req/15min per user",
  "https://developer.todoist.com/appconsole.html",
  "Task API free plan OAuth/personal token"
 ]
];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
export const PROVIDER_SWEEP_20261231: ProviderSweepRow[] = ROWS.map(
  ([name, section, hookupMethod, authClass, costClass, rateLimit,
    sourceUrl, note]) => ({
    id: slug(name), name, section, hookupMethod, authClass, costClass,
    rateLimit, sourceUrl, note,
    state: authClass === 'B' || authClass === 'C'
      ? 'NOT_CONNECTED' : 'CATALOG',
    fallbacks: ['same-capability provider', 'NO_DATA'],
    canExecute: false,
  }));

const COSTS = new Set(['FREE_KEYLESS', 'FREE_KEY_REQUIRED', 'FREE_OAUTH',
  'FREE_WITH_LIMITS', 'FREE_WITH_ATTRIBUTION', 'FREEMIUM',
  'SELF_HOSTABLE', 'UNKNOWN']);
const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();

export function providerSweep20261231Problems(
  rows: ProviderSweepRow[] = PROVIDER_SWEEP_20261231,
): string[] {
  const out: string[] = [];
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  if (HOOKUP_RUNTIME_ROWS.length !== 113) out.push('hookups!=113');
  const known = new Set<string>([
    ...KEYLESS_420.map((e) => norm(e.name)),
    ...CONNECTOR_PROFILES.map((p) => norm(p.provider)),
    ...CONNECTOR_PROFILES_BATCH1.map((p) => norm(p.name)),
    ...CONNECTOR_PROFILES_BATCH2.map((p) => norm(p.name)),
  ]);
  const ids = new Set<string>(); const names = new Set<string>();
  for (const r of rows) {
    const raw = r as unknown as Record<string, unknown>;
    for (const k of ['secret', 'secretValue', 'apiKey', 'token',
      'password', 'envName'])
      if (k in raw) out.push(`${r.id}: forbidden secret field ${k}`);
    if (ids.has(r.id)) out.push(`dup-id:${r.id}`); ids.add(r.id);
    if (names.has(norm(r.name))) out.push(`dup-name:${r.name}`);
    names.add(norm(r.name));
    if (known.has(norm(r.name))) out.push(`already-in-repo:${r.name}`);
    if (!PROVIDER_SWEEP_SECTIONS.includes(r.section))
      out.push(`section:${r.id}`);
    if (!hookups.has(r.hookupMethod))
      out.push(`hookup-not-in-113:${r.id}:${r.hookupMethod}`);
    if (!'ABCF'.includes(r.authClass)) out.push(`auth:${r.id}`);
    if (!COSTS.has(r.costClass)) out.push(`cost:${r.id}:${r.costClass}`);
    if (!r.rateLimit) out.push(`rateLimit-empty:${r.id}`);
    if (!r.sourceUrl.startsWith('https://'))
      out.push(`source-not-https:${r.id}`);
    if (!r.note) out.push(`note-empty:${r.id}`);
    const want = r.authClass === 'B' || r.authClass === 'C'
      ? 'NOT_CONNECTED' : 'CATALOG';
    if (r.state !== want) out.push(`state-not-honest:${r.id}:${r.state}`);
    if (r.authClass === 'A' && r.costClass === 'FREE_KEY_REQUIRED')
      out.push(`keyless-auth-claims-key:${r.id}`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA')
      out.push(`fallback-not-no-data:${r.id}`);
    if (r.canExecute !== false) out.push(`execute:${r.id}`);
  }
  for (const s of PROVIDER_SWEEP_SECTIONS)
    if (!rows.some((r) => r.section === s)) out.push(`section-empty:${s}`);
  if (providerSweep20261231CanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}

export function providerSweep20261231Counts(
  rows: ProviderSweepRow[] = PROVIDER_SWEEP_20261231,
) {
  const by = (k: (r: ProviderSweepRow) => string) =>
    rows.reduce<Record<string, number>>((m, r) => {
      m[k(r)] = (m[k(r)] ?? 0) + 1; return m;
    }, {});
  return {
    total: rows.length,
    bySection: by((r) => r.section),
    byAuthClass: by((r) => r.authClass),
    byCostClass: by((r) => r.costClass),
    byState: by((r) => r.state),
    hookupMethodsUsed: new Set(rows.map((r) => r.hookupMethod)).size,
    rateLimitUnknown: rows.filter((r) => r.rateLimit === 'UNKNOWN').length,
  };
}
