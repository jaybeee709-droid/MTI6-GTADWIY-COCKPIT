/* MTI6 Master Universal API Registry (owner Dec 26, 2026).
 *
 * ONE canonical registry every screen requests capabilities
 * through: capability domain -> screens it serves -> ordered
 * provider chain (primary -> fallbacks -> local -> NO_DATA /
 * NOT_CONNECTED floor) -> connection methods -> honest state
 * per provider -> Guardian fallback decision.
 *
 * It derives provider state from the proper-connection census
 * (98 rows) instead of restating it, and folds in the 20 API
 * fallback lanes + 30 hookup types by reference. A provider
 * named here with no census row is a CANDIDATE_NOT_CONNECTED:
 * listed so the fallback order is decided before signup, never
 * presented as connected. KEY_STORED is not connected.
 * RECORDED_LIVE is a dated measurement, recheck owed.
 *
 * 2026-12-26 evening census: voice/avatar Simli, Tavus, Anam,
 * ElevenLabs, Deepgram, Cartesia and NASA api.nasa.gov keys are
 * KEY_STORED in Netlify secrets (presence only) — reflected as
 * KEY_STORED legs below, still not connected, no inference/
 * credits/sessions. GNews/CourtListener/OpenChargeMap/FRED newly
 * stored and EIA/Congress/Census/NREL/NPS/USDA already present
 * flow in through the census rows. NYT (registrations closed,
 * no account) and RIDB (phone-required) stay NOT_CONNECTED
 * blocked. Free-AI (Groq/Eden/Ollama), blockchain RPC and
 * 3D-imagery (Cesium/Mapbox/NASA) categories keep their honest
 * per-leg states; Claude lapsed, Ready Player Me dead.
 *
 * This module connects nothing, fetches nothing, reads no env
 * value, creates no account, spends no credit, and authorizes
 * no execution. Financial execution DISABLED, main FROZEN,
 * money OWNER_ONLY, 429 hard stop, DeepSeek REVOKED/absent.
 */
import {
  PROPER_CONNECTION_CENSUS,
  type ProperConnectionRow,
} from './proper-connection-census.ts';
import { API_FALLBACK_LANES } from './api-fallback-lanes/index.ts';
import { HOOKUP_TYPES } from './provider-hookup-types.ts';
import { SCREEN_SETTINGS } from './screen-settings.ts';

export type MasterProviderState =
  | 'RECORDED_LIVE' | 'KEY_STORED' | 'CONFIGURED_UNTESTED'
  | 'LOCAL_ONLY' | 'NOT_CONNECTED' | 'CANDIDATE_NOT_CONNECTED'
  | 'DEAD_DO_NOT_GET' | 'SKIP_DELIBERATE' | 'GATED_OWNER_RULING';

export interface MasterChainLeg {
  provider: string;
  state: MasterProviderState;
  /** Census row backing the state; null = candidate only. */
  censusId: string | null;
  note: string;
}

export interface MasterDomain {
  id: string;
  label: string;
  /** Screen-setting ids this capability serves. */
  screens: string[];
  /** Extra named surfaces (panels/areas inside screens). */
  surfaces: string[];
  connectionMethods: string[];
  chain: MasterChainLeg[];
  localFallback: string;
  floor: 'NO_DATA' | 'NOT_CONNECTED';
  truth: string;
}

/* Provider name -> census row id (state source). Names absent
 * here and absent from SPECIAL are candidates, not connections. */
const CENSUS_ALIAS: Record<string, string> = {
  'Groq': 'gateway.groq', 'Ollama': 'gateway.ollama',
  'Eden AI catalog': 'gateway.edenai',
  'OpenRouter': 'gateway.star', 'STAR provider routing': 'gateway.star',
  'Local STAR fallback': 'master.ai.local-fallback',
  'Speech / voice AI seam': 'master.ai.speech-seam',
  'AssemblyAI': 'gateway.assemblyai', 'NVIDIA ACE': 'gateway.nvidia',
  'Cesium ion': 'gateway.cesium', 'Mapbox': 'gateway.mapbox',
  'Geoapify': 'gateway.geo', 'OpenStreetMap': 'gateway.osm',
  'World Map data layers': 'master.maps.world-layers',
  'adsb.lol': 'gateway.flights', 'Transitland': 'gateway.transit',
  'NYCDOT / Caltrans cameras': 'gateway.cameras',
  'Windy webcams': 'gateway.cameras',
  'OpenWeather': 'gateway.openweather', 'NASA FIRMS': 'gateway.nasa',
  'OpenAQ': 'gateway.openaq', 'GDACS': 'gateway.disasters',
  'CoinGecko': 'gateway.crypto', 'CoinMarketCap': 'gateway.cmc',
  'Sovereign price chain': 'gateway.sovereign',
  'Alchemy': 'gateway.onchain', 'Etherscan': 'gateway.onchain',
  'Public RPC endpoints': 'gateway.rpc', 'Helius': 'gateway.solana',
  'Jupiter': 'gateway.solana', 'LI.FI': 'gateway.lifi',
  'Relay': 'gateway.relay', 'DexPaprika': 'gateway.dexpaprika',
  'Socket': 'orphan.socket', 'Coinbase': 'gateway.coinbase',
  'Uphold': 'orphan.uphold',
  'WalletConnect': 'master.wallet.walletconnect-read',
  'Watch-only public address': 'master.wallet.watch-only-address',
  'FRED': 'gateway.fred', 'Census ACS': 'gateway.census',
  'USDA QuickStats': 'gateway.usda', 'EIA': 'gateway.eia',
  'Alpha Vantage': 'gateway.alphavantage', 'Finnhub': 'gateway.finnhub',
  'Frankfurter FX': 'gateway.fx',
  'SerpApi': 'gateway.serpapi', 'GitHub': 'gateway.github',
  'Twitch': 'gateway.streams', 'Cloudflare DoH': 'gateway.dns',
  'Tailscale': 'orphan.tailscale',
  'Browser Manager shadow': 'gateway.browser',
  'Owner lock': 'gateway.appLock', 'OAuth / OIDC': 'master.auth.oauth-oidc',
  'Passkey / WebAuthn': 'master.auth.passkey',
  'Secure Vault references': 'master.storage.secure-vault-ref',
  'MTI6 gateway': 'gateway.gateway', 'Cloud memory': 'gateway.memory',
  'Server bot runtime': 'gateway.bots', 'Paper arena': 'gateway.paper',
  'Oracle freshness validator': 'gateway.oracle',
  'The Guardian': 'gateway.guardian', 'NYT': 'gateway.nyt',
  'GNews': 'gateway.gnews', 'Congress.gov': 'gateway.congress',
  'CourtListener': 'gateway.courtlistener', 'NPS': 'gateway.nps',
  'RIDB': 'gateway.ridb', 'OpenChargeMap': 'gateway.openchargemap',
  'NREL': 'gateway.nrel',
};

const SPECIAL: Record<string, { state: MasterProviderState; note: string }> = {
  'Simli': { state: 'KEY_STORED', note: 'Key verified in Netlify secrets 2026-12-26 evening (MTI6_SIMLI_API_KEY, presence only). KEY_STORED is not connected; no session/minutes/credits without Daniel authorization + dated test.' },
  'Tavus': { state: 'KEY_STORED', note: 'Key verified in Netlify secrets 2026-12-26 evening (MTI6_TAVUS_API_KEY, presence only). KEY_STORED is not connected; no session/minutes/credits without Daniel authorization + dated test.' },
  'Anam': { state: 'KEY_STORED', note: 'Key verified in Netlify secrets 2026-12-26 evening (MTI6_ANAM_API_KEY, presence only). KEY_STORED is not connected; free tier watermarked/non-commercial; no session/credits without authorization + dated test.' },
  'ElevenLabs': { state: 'KEY_STORED', note: 'Key verified in Netlify secrets 2026-12-26 evening (MTI6_ELEVENLABS_API_KEY, presence only). KEY_STORED is not connected; no inference/credits without Daniel authorization + dated test.' },
  'Deepgram': { state: 'KEY_STORED', note: 'Key verified in Netlify secrets 2026-12-26 evening (MTI6_DEEPGRAM_API_KEY, presence only). KEY_STORED is not connected; no inference/credits without Daniel authorization + dated test.' },
  'Cartesia': { state: 'KEY_STORED', note: 'Key verified in Netlify secrets 2026-12-26 evening (MTI6_CARTESIA_API_KEY, presence only). KEY_STORED is not connected; no inference/credits without Daniel authorization + dated test.' },
  'NASA api.nasa.gov': { state: 'KEY_STORED', note: 'Key verified present in Netlify secrets 2026-12-26 evening (presence only); no APOD gateway leg wired yet. KEY_STORED is not connected/tested. Separate from NASA FIRMS recorded-live leg.' },
  'Ready Player Me': { state: 'DEAD_DO_NOT_GET', note: 'Shut down 2026-01-31 after acquisition; never sign up.' },
  'AISStream': { state: 'DEAD_DO_NOT_GET', note: 'Shutting down 2026-12-31; never a fallback.' },
  'NewsAPI.org': { state: 'SKIP_DELIBERATE', note: 'Deliberate skip (free tier traps); owner ruling to revisit.' },
  'Dune': { state: 'SKIP_DELIBERATE', note: 'Deliberate skip; owner ruling to revisit.' },
  'LocationIQ': { state: 'DEAD_DO_NOT_GET', note: 'Tokens revoked Dec 11; never a fallback leg until a fresh token is tested.' },
  'Anthropic Claude': { state: 'GATED_OWNER_RULING', note: 'Keys lapsed Dec 18 by owner ruling; do not create/rotate without a new ruling.' },
  'OpenAI': { state: 'GATED_OWNER_RULING', note: 'Paid/prepaid step paused; no free tier; specific owner yes + cap first.' },
  'Azure Speech / Avatar': { state: 'GATED_OWNER_RULING', note: 'Card/subscription trap; specific owner yes per named service first.' },
  'Transaction sign/send': { state: 'GATED_OWNER_RULING', note: 'Execution DISABLED by design; quotes are never transactions.' },
};

const censusById = new Map(PROPER_CONNECTION_CENSUS.map((r) => [r.id, r]));

function leg(provider: string, note = ''): MasterChainLeg {
  const special = SPECIAL[provider];
  if (special) return { provider, state: special.state, censusId: null, note: note || special.note };
  const censusId = CENSUS_ALIAS[provider] ?? null;
  const row: ProperConnectionRow | undefined =
    censusId ? censusById.get(censusId) : undefined;
  if (row) return {
    provider, state: row.status, censusId,
    note: note || row.statusBasis,
  };
  return {
    provider, state: 'CANDIDATE_NOT_CONNECTED', censusId: null,
    note: note || 'Candidate only: evaluate licence/quota/cost/auth/coverage, free-first signup, then a dated measured test before any connected claim.',
  };
}

const D = (
  id: string, label: string, screens: string[], surfaces: string[],
  connectionMethods: string[], providers: string[],
  localFallback: string, floor: MasterDomain['floor'], truth: string,
): MasterDomain => ({
  id, label, screens, surfaces, connectionMethods,
  chain: providers.map((p) => leg(p)), localFallback, floor, truth,
});

export const MASTER_API_DOMAINS: MasterDomain[] = [
  D('ai-reasoning', 'AI intelligence and reasoning',
    ['bots', 'engine', 'knowledge', 'operations', 'settings'],
    ['STAR', '12 Tribe Principals', 'Workers', 'Angels'],
    ['HTTPS REST', 'WebSocket', 'SSE', 'MCP tools'],
    ['Groq', 'OpenRouter', 'Eden AI catalog', 'Ollama', 'Google Gemini',
     'Mistral AI', 'Cohere', 'Together AI', 'Fireworks AI',
     'Hugging Face', 'OpenAI', 'Anthropic Claude', 'Local STAR fallback'],
    'Local deterministic STAR answers, labelled DEMO/local.',
    'NOT_CONNECTED',
    'Catalog legs (Eden/Ollama) never prove inference; STAR routing needs its own authorization; identity/permissions preserved across fallback.'),
  D('voice-conversation', 'Natural voice conversation',
    ['bots', 'security', 'gtadwiy', 'settings'],
    ['STAR talk', 'Tribe talk', 'Angel alerts'],
    ['WebRTC', 'WebSocket', 'HTTPS REST'],
    ['Speech / voice AI seam', 'ElevenLabs', 'Deepgram', 'Cartesia',
     'Google Gemini Live', 'LiveKit voice agents', 'OpenAI'],
    'Browser speech synthesis/recognition where supported, captions-only honest fallback.',
    'NOT_CONNECTED',
    'Realtime voice -> streaming TTS/STT -> standard TTS/STT -> text only; never fake a voice.'),
  D('speech-io', 'Speech to text and text to speech',
    ['bots', 'knowledge', 'settings'], ['Sound & Voice'],
    ['HTTPS REST', 'WebSocket'],
    ['AssemblyAI', 'Deepgram', 'ElevenLabs', 'Cartesia', 'Speechmatics',
     'Whisper-compatible', 'Piper local TTS', 'Vosk', 'Azure Speech / Avatar'],
    'On-device browser speech; no-voice state labelled NO_DATA.',
    'NOT_CONNECTED',
    'AssemblyAI key exists but its Netlify variable is empty (owner paste owed). ElevenLabs/Deepgram/Cartesia KEY_STORED 2026-12-26 evening, not connected; no inference/credits without authorization + dated test.'),
  D('avatars-expressions', 'Realistic avatars and expressions',
    ['bots', 'security', 'gtadwiy', 'settings'],
    ['Live Digital stage', 'Appearance Studio', 'Reality Bubble'],
    ['HTTPS REST', 'WebRTC', 'local glTF/VRM'],
    ['Simli', 'Tavus', 'Anam', 'TalkingHead + HeadTTS (local)',
     'three-vrm (local)', 'Avaturn', 'MetaPerson', 'Mixamo',
     'NVIDIA ACE', 'MetaHuman', 'Azure Speech / Avatar', 'Ready Player Me'],
    'Six appearance modes on-device (Arrows..Robot); 3D is styled depth, hologram in-page only.',
    'NOT_CONNECTED',
    'Generated performances, never a photograph or proof of emotion. Simli/Tavus/Anam KEY_STORED 2026-12-26 evening, not connected; cloud faces are metered minutes, no session/credits without authorization + dated test. Ready Player Me dead.'),
  D('globe-geography', 'World Globe and geographic data',
    ['globe', 'earnings', 'crypto', 'gtadwiy', 'engine'],
    ['World Map', 'World Globe', 'Drone'],
    ['HTTPS tiles {z}/{x}/{y}', 'OGC WMTS/WMS', '3D Tiles', 'HTTPS REST'],
    ['Cesium ion', 'NASA GIBS', 'NASA api.nasa.gov', 'Esri World Imagery', 'OpenStreetMap',
     'Mapbox', 'Geoapify', 'Overture Maps', 'Copernicus Data Space',
     'USGS', 'NASA Earthdata', 'HERE', 'TomTom', 'LocationIQ'],
    'Built-in Natural Earth geography, 2D canvas when WebGL is unavailable.',
    'NO_DATA',
    'Dated imagery is never live; Cesium token is KEY_STORED preview-only until a dated ULTRA load; attribution on every layer.'),
  D('cities-freeroam-drone', '3D cities, Free-Roam and Drone',
    ['gtadwiy', 'globe', 'earnings', 'crypto'],
    ['Free-Roam', 'Drone', 'Enterable buildings'],
    ['3D Tiles', 'HTTPS tiles', 'HTTPS REST'],
    ['Cesium ion', 'Google Photorealistic 3D Tiles', 'OSM Buildings',
     'Esri World Imagery', 'Panoramax', 'Mapillary', 'KartaView',
     'Poly Haven assets'],
    'Procedural SIM ambient (grass/bugs/birds/people labelled SIMULATED), bot-generated interiors labelled SIMULATED.',
    'NO_DATA',
    'No provider gives live photorealistic reconstruction everywhere; private-home interiors are never fetched.'),
  D('aircraft', 'Aircraft tracking',
    ['globe', 'engine', 'data-analytics'], ['Live planes'],
    ['HTTPS REST', 'WebSocket'],
    ['adsb.lol', 'OpenSky Network', 'airplanes.live', 'adsb.fi',
     'FlightAware', 'AirLabs', 'OurAirports'],
    'Last observed position labelled stale with age, then nothing.',
    'NO_DATA',
    'Dead-reckoned positions are ESTIMATED (capped), never observed; 429 hard stop.'),
  D('maritime', 'Ship and maritime tracking',
    ['globe', 'engine', 'data-analytics'], ['Boats'],
    ['HTTPS REST', 'WebSocket'],
    ['Digitraffic Marine (keyless)', 'AISHub', 'Global Fishing Watch',
     'MarineCadastre', 'EMODnet', 'MarineTraffic', 'AISStream'],
    'SIM boats labelled SIM; zero fake live boats.',
    'NOT_CONNECTED',
    'No AIS gateway leg is connected yet; regional coverage gaps stay NO_DATA.'),
  D('transit', 'Trains, subways and buses',
    ['globe', 'earnings', 'engine'], ['Transit layer'],
    ['GTFS Realtime', 'HTTPS REST'],
    ['Transitland', 'MTA GTFS Realtime', 'Mobility Database',
     'OneBusAway', 'TfL Unified API', 'Amtrak data'],
    'Published schedule labelled scheduled, never live.',
    'NO_DATA',
    'Actual position -> predicted arrival -> schedule -> unavailable, each labelled.'),
  D('traffic', 'Traffic and road conditions',
    ['globe', 'gtadwiy', 'engine'], ['Traffic view'],
    ['HTTPS REST', 'GeoJSON'],
    ['511NY', 'NYC Open Data', 'Open511', 'TomTom Traffic',
     'HERE Traffic', 'Mapbox', 'OSRM', 'Valhalla'],
    'Road network without traffic, labelled as such.',
    'NOT_CONNECTED',
    'Traffic view/layer stays disabled NOT_CONNECTED until a leg is wired and measured; never faked.'),
  D('cameras', 'Cameras and live video',
    ['globe', 'security', 'engine'], ['Town Cameras'],
    ['HLS', 'HTTPS REST', 'WebRTC'],
    ['NYCDOT / Caltrans cameras', '511NY cameras', 'Windy webcams',
     'National park webcams', 'NOAA cameras', 'EarthCam licensed'],
    'Camera location marker only, then unavailable.',
    'NO_DATA',
    'Live authorized video -> permitted still -> marker -> unavailable; gaps by country stay NO_DATA.'),
  D('weather-environment', 'Weather and environment',
    ['globe', 'gtadwiy', 'engine', 'data-analytics'],
    ['Weather sky', 'Disasters'],
    ['HTTPS REST', 'OGC WMS'],
    ['OpenWeather', 'NOAA/NWS', 'Open-Meteo', 'NASA FIRMS', 'OpenAQ',
     'GDACS', 'USGS Earthquakes', 'RainViewer', 'Tomorrow.io'],
    'Labelled stale cache with age; unknown density stays UNKNOWN.',
    'NO_DATA',
    'OpenWeather free current only, One Call card tier never enabled; dated satellite pictures are not live video.'),
  D('crypto-market', 'Crypto market data',
    ['crypto', 'data-analytics', 'wallet', 'opportunities'],
    ['Crypto Market', 'Pocket screen', 'DEX workspaces'],
    ['HTTPS REST', 'WebSocket'],
    ['CoinGecko', 'CoinMarketCap', 'Sovereign price chain', 'DexScreener',
     'GeckoTerminal', 'DexPaprika', 'CoinPaprika', 'Birdeye', 'Kaiko'],
    'Labelled stale cache, then NO_DATA — never $0.00.',
    'NO_DATA',
    'Exchange/pair/timestamp preserved; payout/balance NO_DATA by design; observation only.'),
  D('blockchain-rpc', 'Blockchain RPC and node providers',
    ['crypto', 'wallet', 'engine'], ['On-chain reads'],
    ['JSON-RPC read-only', 'WebSocket RPC'],
    ['Alchemy', 'Public RPC endpoints', 'Helius', 'Etherscan',
     'QuickNode', 'Infura', 'Ankr', 'Chainstack', 'Blockscout'],
    'Allowlisted public RPC probes; chain identity + block freshness checked.',
    'NOT_CONNECTED',
    'Read-only observation; sign/send is a separate gated capability, always refused here.'),
  D('defi-routing', 'DeFi, swaps and routing (observe only)',
    ['crypto', 'opportunities'], ['SwapDesk', 'DEX58'],
    ['HTTPS REST', 'GraphQL'],
    ['Jupiter', 'LI.FI', 'Relay', 'Socket', '0x', '1inch', 'CoW Protocol',
     'DefiLlama', 'The Graph', 'Transaction sign/send'],
    'Read-only market information, then unavailable.',
    'NO_DATA',
    'Quotes are not transactions; DEX flips stay 0 until Daniel rules; execution DISABLED.'),
  D('wallets-finance', 'Wallets, accounts and finance',
    ['wallet', 'opportunities', 'data-analytics'],
    ['Urban Wallet', 'Positions & Assets', 'Accounts & Finance'],
    ['HTTPS REST', 'WebSocket', 'OAuth 2.0'],
    ['WalletConnect', 'Coinbase', 'Uphold', 'Watch-only public address',
     'Frankfurter FX', 'Plaid', 'Stripe', 'PayPal', 'Wise'],
    'Design records only; balances NO_DATA, never invented.',
    'NOT_CONNECTED',
    'Seed/private keys never collected; no autonomous transfers/trading; Coinbase/Uphold existence unverified, do not create.'),
  D('earnings-opportunities', 'Earnings World and opportunities',
    ['earnings', 'opportunities', 'data-analytics'],
    ['Earnings map', 'Opportunity scanner'],
    ['HTTPS REST'],
    ['FRED', 'Census ACS', 'Alpha Vantage', 'Finnhub', 'World Bank',
     'SEC EDGAR', 'SAM.gov', 'Grants.gov', 'USAJobs', 'BLS'],
    'Previously verified record with freshness warning, then UNVERIFIED/NO_DATA.',
    'NO_DATA',
    'Crypto = Crypto World; non-crypto money-making is Earnings; opportunities end at PREPARED, numeric returns forbidden.'),
  D('search-knowledge', 'Universal Search and knowledge',
    ['knowledge', 'engine', 'bots', 'data-analytics'],
    ['Encyclopedia', 'Universal Search'],
    ['HTTPS REST', 'GraphQL', 'local index'],
    ['SerpApi', 'Brave Search API', 'Tavily', 'Exa', 'Meilisearch',
     'Typesense', 'Qdrant', 'pgvector', 'NewsAPI.org', 'Dune'],
    'Local indexed knowledge with provenance; secret-shaped content refused.',
    'NOT_CONNECTED',
    'Every result keeps source attribution; SerpApi is phone-blocked; Brave needs a specific card yes.'),
  D('guardian-security', 'Guardian, security and Angels',
    ['security', 'bots', 'settings', 'operations'],
    ['Angels panel', 'Browser Manager shadow'],
    ['HTTPS REST', 'OAuth 2.0', 'WebAuthn'],
    ['Owner lock', 'OAuth / OIDC', 'Passkey / WebAuthn',
     'Secure Vault references', 'Browser Manager shadow', 'Tailscale',
     'Sentry', 'OpenTelemetry', 'Cloudflare security'],
    'Local health checks + alert Daniel; enforcement OFF.',
    'NOT_CONNECTED',
    'Angels oversee/record, never autonomous operators; monitoring never claimed active when sensors are disconnected.'),
  D('bot-operations', 'Bot operations and workflow',
    ['bots', 'operations', 'engine', 'settings'],
    ['Mission Control', 'Live Work', 'Command Theater'],
    ['HTTPS REST', 'WebSocket', 'SSE', 'webhooks'],
    ['Server bot runtime', 'MTI6 gateway', 'Cloud memory', 'Paper arena',
     'GitHub', 'Temporal', 'n8n', 'LangGraph', 'Redis queues'],
    'Queue the task and notify; never silently drop it.',
    'NOT_CONNECTED',
    'Worker runtime is design/shadow until separately authorized; money OWNER_ONLY.'),
  D('game-world', 'Game world and character systems',
    ['gtadwiy', 'bots', 'globe'], ['GTADWIY', 'Custom shops'],
    ['local render', 'HTTPS REST', 'WebSocket'],
    ['Cesium ion', 'Three.js (local)', 'Babylon.js', 'Godot',
     'Inworld', 'Convai', 'Blender pipeline'],
    'On-device game with fake credits; real purchases gated OWNER_GATE.',
    'NO_DATA',
    'Fictional characters stay distinguishable from real people/observations; brand looks are style only, no logos.'),
  D('infrastructure', 'Platform infrastructure',
    ['operations', 'settings', 'data-analytics'],
    ['Cockpit Status', 'Save legs'],
    ['HTTPS REST', 'SFTP', 'SQL'],
    ['MTI6 gateway', 'Netlify (hosting)', 'Cloudflare', 'GitHub',
     'Cloudflare DoH', 'PostgreSQL', 'SQLite', 'IndexedDB (local)',
     'Cloudflare R2', 'Tailscale'],
    'Local-first shell + free/2D layers offline; ion/Google tiles never cached.',
    'NOT_CONNECTED',
    'Alternatives to evaluate, not services to activate together; VPS/paid steps need Daniel yes.'),
  D('news-civic', 'News, civic and public records',
    ['knowledge', 'earnings', 'globe', 'data-analytics'],
    ['Headlines', 'Parks and charging'],
    ['HTTPS REST'],
    ['The Guardian', 'GNews', 'NYT', 'Congress.gov', 'CourtListener',
     'NPS', 'RIDB', 'EIA', 'USDA QuickStats', 'OpenChargeMap', 'NREL'],
    'Labelled stale headlines/records with date, then NO_DATA.',
    'NO_DATA',
    'Headline/record observation only; Census/FRED-style dated data is never labelled live. 2026-12-26 evening: GNews/CourtListener/OpenChargeMap/FRED newly KEY_STORED, EIA/Congress/NPS/USDA/NREL already present KEY_STORED (not connected); NYT registrations closed/no account and RIDB phone-required stay NOT_CONNECTED blocked.'),
  D('connection-methods', 'Universal connection methods',
    ['settings', 'operations', 'engine'], ['Function Hooks'],
    ['REST', 'HTTPS', 'WebSocket', 'WebRTC', 'GraphQL', 'JSON-RPC',
     'gRPC-web', 'SSE', 'webhooks', 'MQTT', 'OAuth 2.0', 'API keys',
     'WMS/WMTS', '3D Tiles', 'GTFS Realtime', 'HLS', 'SQL', 'MCP',
     'SFTP', 'Bluetooth', 'Wi-Fi'],
    ['MTI6 gateway', 'STAR provider routing', 'World Map data layers'],
    'Seam records with honest PRESENT/PARTIAL/MISSING_GATED state.',
    'NOT_CONNECTED',
    'A seam is not a connection; gated methods (sign-send, cert pinning, Wi-Fi scan, live fetch) stay locked until Daniel rules.'),
];

/* Every census row belongs to at least one domain, so the
 * master registry cannot silently drop a provider/seam. */
const ROW_DOMAIN: Record<string, string> = {
  'gateway.gateway': 'infrastructure', 'gateway.transit': 'transit',
  'gateway.star': 'ai-reasoning', 'gateway.market': 'crypto-market',
  'gateway.geo': 'globe-geography', 'gateway.flights': 'aircraft',
  'gateway.cameras': 'cameras', 'gateway.disasters': 'weather-environment',
  'gateway.streams': 'cameras', 'gateway.crypto': 'crypto-market',
  'gateway.appLock': 'guardian-security', 'gateway.browser': 'guardian-security',
  'gateway.fx': 'wallets-finance', 'gateway.onchain': 'blockchain-rpc',
  'gateway.github': 'bot-operations', 'gateway.solana': 'blockchain-rpc',
  'gateway.rpc': 'blockchain-rpc', 'gateway.cmc': 'crypto-market',
  'gateway.lifi': 'defi-routing', 'gateway.relay': 'defi-routing',
  'gateway.openaq': 'weather-environment', 'gateway.nasa': 'weather-environment',
  'gateway.groq': 'ai-reasoning', 'gateway.openweather': 'weather-environment',
  'gateway.dexpaprika': 'crypto-market', 'gateway.alphavantage': 'earnings-opportunities',
  'gateway.finnhub': 'earnings-opportunities', 'gateway.serpapi': 'search-knowledge',
  'gateway.sovereign': 'crypto-market', 'gateway.acquisition': 'search-knowledge',
  'gateway.bots': 'bot-operations', 'gateway.dns': 'infrastructure',
  'gateway.osm': 'globe-geography', 'gateway.arrowspace': 'search-knowledge',
  'gateway.coinbase': 'wallets-finance', 'gateway.assemblyai': 'speech-io',
  'gateway.mapbox': 'globe-geography', 'gateway.nvidia': 'avatars-expressions',
  'gateway.flash': 'guardian-security', 'gateway.session': 'guardian-security',
  'gateway.oracle': 'defi-routing', 'gateway.paper': 'bot-operations',
  'gateway.guardian': 'news-civic', 'gateway.cesium': 'globe-geography',
  'gateway.edenai': 'ai-reasoning', 'gateway.ollama': 'ai-reasoning',
  'gateway.nyt': 'news-civic', 'gateway.openchargemap': 'news-civic',
  'gateway.nrel': 'news-civic', 'gateway.nps': 'news-civic',
  'gateway.gnews': 'news-civic', 'gateway.fred': 'earnings-opportunities',
  'gateway.eia': 'news-civic', 'gateway.ridb': 'news-civic',
  'gateway.congress': 'news-civic', 'gateway.courtlistener': 'news-civic',
  'gateway.usda': 'news-civic', 'gateway.census': 'earnings-opportunities',
  'gateway.memory': 'bot-operations',
  'orphan.uphold': 'wallets-finance', 'orphan.tailscale': 'guardian-security',
  'orphan.socket': 'defi-routing', 'orphan.newsapi': 'search-knowledge',
  'orphan.dune': 'search-knowledge', 'orphan.wireless-free': 'connection-methods',
};
function domainOfRow(id: string): string {
  if (ROW_DOMAIN[id]) return ROW_DOMAIN[id];
  if (id.startsWith('master.ai.')) return 'ai-reasoning';
  if (id.startsWith('master.maps.')) return 'globe-geography';
  if (id.startsWith('master.wallet.')) return 'wallets-finance';
  if (id.startsWith('master.auth.') || id.startsWith('master.storage.secure'))
    return 'guardian-security';
  if (id.startsWith('master.storage.')) return 'infrastructure';
  if (id.startsWith('master.rpc.')) return 'blockchain-rpc';
  return 'connection-methods';
}

export const MASTER_CENSUS_COVERAGE = PROPER_CONNECTION_CENSUS.map((r) => ({
  censusId: r.id, provider: r.provider, status: r.status,
  domain: domainOfRow(r.id),
}));

/* ---- Guardian fallback decision engine (pure) ---- */
export interface ProviderFacts {
  provider: string;
  state: MasterProviderState;
  available: boolean;
  authenticated: boolean;
  permissionGranted: boolean;
  /** Seconds since the data was observed; null = UNKNOWN age. */
  freshnessSec: number | null;
  maxFreshnessSec: number;
  coverageOk: boolean;
  functionOk: boolean;
  accuracyOk: boolean;
  /** 0..100 measured usage of the rate budget; null = UNMEASURED. */
  rateUsedPct: number | null;
  /** Estimated cost of this request; null = UNKNOWN cost. */
  costEstimate: number | null;
  costCeiling: number;
  deviceOk: boolean;
  licenceVerified: boolean;
  securityOk: boolean;
  circuitOpen: boolean;
  lastStatus429: boolean;
  emergencyPause: boolean;
  manualOverride: 'AUTO' | 'FORCE_THIS' | 'SKIP_THIS';
  wantsExecution: boolean;
}
export interface GuardianDecision {
  decision: 'ALLOW_READ' | 'FALLBACK_NEXT' | 'LOCAL_FALLBACK' | 'NOT_CONNECTED' | 'REFUSE';
  reasons: string[];
  hardStop429: boolean;
  execution: 'DISABLED';
}

export const NEAR_LIMIT_PCT = 80;

export function guardianDecide(f: ProviderFacts): GuardianDecision {
  const reasons: string[] = [];
  const out = (decision: GuardianDecision['decision']): GuardianDecision =>
    ({ decision, reasons, hardStop429: f.lastStatus429, execution: 'DISABLED' });
  if (f.wantsExecution) {
    reasons.push('financial/signing execution is DISABLED by design');
    return out('REFUSE');
  }
  if (f.emergencyPause) {
    reasons.push('emergency pause is on; only local fallback may serve');
    return out('LOCAL_FALLBACK');
  }
  if (f.manualOverride === 'SKIP_THIS') {
    reasons.push('manual override: skip this provider');
    return out('FALLBACK_NEXT');
  }
  if (f.lastStatus429) {
    reasons.push('429 hard stop: never retry this provider this run; move once to a distinct provider or NO_DATA');
    return out('FALLBACK_NEXT');
  }
  if (f.state === 'DEAD_DO_NOT_GET' || f.state === 'SKIP_DELIBERATE') {
    reasons.push(`${f.provider} is ${f.state}; never selected`);
    return out('FALLBACK_NEXT');
  }
  if (f.state === 'GATED_OWNER_RULING') {
    reasons.push(`${f.provider} needs Daniel specific ruling first`);
    return out('FALLBACK_NEXT');
  }
  if (f.state === 'CANDIDATE_NOT_CONNECTED' || f.state === 'NOT_CONNECTED') {
    reasons.push(`${f.provider} is not connected; a seam/candidate cannot answer`);
    return out('FALLBACK_NEXT');
  }
  if (f.state === 'KEY_STORED') {
    reasons.push('KEY_STORED is not connected; dated test owed before routing');
    return out('FALLBACK_NEXT');
  }
  if (f.circuitOpen) reasons.push('circuit breaker open after repeated failures');
  if (!f.available) reasons.push('provider unavailable');
  if (!f.authenticated) reasons.push('not authenticated');
  if (!f.permissionGranted) reasons.push('permission not granted');
  if (!f.coverageOk) reasons.push('coverage does not include the request');
  if (!f.functionOk) reasons.push('provider cannot perform the requested function');
  if (!f.accuracyOk) reasons.push('accuracy below requirement');
  if (!f.deviceOk) reasons.push('device cannot support this leg');
  if (!f.licenceVerified) reasons.push('licence unverified; refuse until verified');
  if (!f.securityOk) reasons.push('security check failed');
  if (f.freshnessSec === null) reasons.push('freshness UNKNOWN; never labelled live');
  else if (f.freshnessSec > f.maxFreshnessSec)
    reasons.push(`stale: age ${f.freshnessSec}s over ${f.maxFreshnessSec}s budget; label stale or fall back`);
  if (f.rateUsedPct !== null && f.rateUsedPct >= NEAR_LIMIT_PCT)
    reasons.push(`near limit: ${f.rateUsedPct}% of budget; switch BEFORE the limit hits`);
  if (f.costEstimate === null) reasons.push('cost UNKNOWN; free-first, do not spend blind');
  else if (f.costEstimate > f.costCeiling)
    reasons.push(`cost ${f.costEstimate} over ceiling ${f.costCeiling}`);
  if (reasons.length) return out('FALLBACK_NEXT');
  reasons.push('all Guardian checks pass; read-only request may proceed');
  return out('ALLOW_READ');
}

/** Walk a domain chain with measured facts; first ALLOW_READ
 *  wins, else local fallback, else the honest floor. */
export function planMasterFallback(
  domainId: string,
  facts: Record<string, Partial<ProviderFacts>>,
): { domain: string; chosen: string | null; decisions: GuardianDecision[]; floor: string } {
  const domain = MASTER_API_DOMAINS.find((d) => d.id === domainId);
  if (!domain) return { domain: domainId, chosen: null, decisions: [], floor: 'NOT_CONNECTED' };
  const decisions: GuardianDecision[] = [];
  for (const legRow of domain.chain) {
    const f: ProviderFacts = {
      provider: legRow.provider, state: legRow.state,
      available: false, authenticated: false, permissionGranted: false,
      freshnessSec: null, maxFreshnessSec: 300, coverageOk: false,
      functionOk: false, accuracyOk: false, rateUsedPct: null,
      costEstimate: null, costCeiling: 0, deviceOk: false,
      licenceVerified: false, securityOk: false, circuitOpen: false,
      lastStatus429: false, emergencyPause: false,
      manualOverride: 'AUTO', wantsExecution: false,
      ...(facts[legRow.provider] ?? {}),
    };
    const decision = guardianDecide(f);
    decisions.push(decision);
    if (decision.decision === 'ALLOW_READ')
      return { domain: domainId, chosen: legRow.provider, decisions, floor: domain.floor };
    if (decision.decision === 'LOCAL_FALLBACK' || decision.decision === 'REFUSE')
      return { domain: domainId, chosen: null, decisions, floor: domain.localFallback };
  }
  return { domain: domainId, chosen: null, decisions, floor: domain.floor };
}

/* ---- Protections, honest state each ---- */
export const MASTER_PROTECTIONS = [
  { id: 'circuit-breaker', label: 'Circuit breakers for failing providers', state: 'PARTIAL', note: 'Guard budgets/circuit exist observe-only; enforcement is Daniel tap.' },
  { id: 'rate-limit-backoff', label: 'Rate-limit-aware retries + exponential backoff', state: 'PARTIAL', note: '429 hard stop + client cooldown landed; WS reconnect backoff seam local.' },
  { id: 'health-checks', label: 'Provider health checks', state: 'PARTIAL', note: 'Safe probe definitions exist; dated runs owed per KEY_STORED leg.' },
  { id: 'recovery-testing', label: 'Automatic recovery testing', state: 'NOT_CONNECTED', note: 'No scheduled re-probe runner is connected.' },
  { id: 'cost-ceilings', label: 'Provider cost ceilings', state: 'PARTIAL', note: 'Guard burn budgets meter observe-only; $0 free-first rule in Guardian decision.' },
  { id: 'timeouts', label: 'Request timeouts', state: 'PARTIAL', note: 'Gateway handlers bound upstream calls; per-domain budgets not unified yet.' },
  { id: 'data-validation', label: 'Data validation + shape checks', state: 'PARTIAL', note: 'Probe classifier requires measured shape + own-provider source.' },
  { id: 'dedupe', label: 'Duplicate detection', state: 'PARTIAL', note: 'Alerts/journal dedupe local; cross-provider dedupe not built.' },
  { id: 'provenance', label: 'Provenance tracking', state: 'PARTIAL', note: 'Per-tile/per-record provenance exists; not every leg stamps it yet.' },
  { id: 'audit-logs', label: 'Audit logs', state: 'PARTIAL', note: 'F3 hash chain + F4 ledger shadow; dual-write/enforcement gated.' },
  { id: 'manual-override', label: 'Manual override', state: 'PRESENT', note: 'Guardian decision honors FORCE/SKIP per provider; Settings toggles are local prefs.' },
  { id: 'emergency-pause', label: 'Emergency pause', state: 'PARTIAL', note: 'Decision engine honors pause; no single platform-wide pause switch wired yet.' },
] as const;

export function masterRegistryCounts() {
  const legs = MASTER_API_DOMAINS.flatMap((d) => d.chain);
  const byState = {} as Record<MasterProviderState, number>;
  for (const l of legs) byState[l.state] = (byState[l.state] ?? 0) + 1;
  const screens = new Set(MASTER_API_DOMAINS.flatMap((d) => d.screens));
  return {
    domains: MASTER_API_DOMAINS.length,
    chainLegs: legs.length,
    byState,
    screensCovered: screens.size,
    screensTotal: SCREEN_SETTINGS.length,
    censusRows: MASTER_CENSUS_COVERAGE.length,
    censusDomains: new Set(MASTER_CENSUS_COVERAGE.map((c) => c.domain)).size,
    fallbackLanes: API_FALLBACK_LANES.length,
    hookupTypes: HOOKUP_TYPES.length,
    protections: MASTER_PROTECTIONS.length,
    candidates: legs.filter((l) => l.state === 'CANDIDATE_NOT_CONNECTED').length,
  };
}

export function masterRegistryProblems(): string[] {
  const problems: string[] = [];
  const domainIds = new Set<string>();
  const screenIds = new Set(SCREEN_SETTINGS.map((s) => s.id));
  const coveredScreens = new Set<string>();
  for (const d of MASTER_API_DOMAINS) {
    if (domainIds.has(d.id)) problems.push(`duplicate domain ${d.id}`);
    domainIds.add(d.id);
    if (!d.screens.length) problems.push(`${d.id}: no screens`);
    for (const s of d.screens) {
      if (!screenIds.has(s)) problems.push(`${d.id}: unknown screen ${s}`);
      coveredScreens.add(s);
    }
    if (d.chain.length < 2) problems.push(`${d.id}: chain needs primary + fallback`);
    if (!d.localFallback.trim() || !d.truth.trim())
      problems.push(`${d.id}: missing local fallback/truth`);
    const seen = new Set<string>();
    for (const l of d.chain) {
      if (seen.has(l.provider)) problems.push(`${d.id}: duplicate provider ${l.provider}`);
      seen.add(l.provider);
      if (l.censusId && !censusById.has(l.censusId))
        problems.push(`${d.id}: ${l.provider} census id missing`);
      if (l.censusId && censusById.get(l.censusId)?.status !== l.state)
        problems.push(`${d.id}: ${l.provider} state promoted over census`);
      if (!l.censusId && !SPECIAL[l.provider]
          && l.state !== 'CANDIDATE_NOT_CONNECTED')
        problems.push(`${d.id}: ${l.provider} candidate presented as ${l.state}`);
    }
    const blob = JSON.stringify(d);
    if (/deepseek/i.test(blob)) problems.push(`${d.id}: excluded provider present`);
    if (/(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN)/.test(blob))
      problems.push(`${d.id}: secret-shaped value present`);
  }
  for (const s of screenIds)
    if (!coveredScreens.has(s)) problems.push(`screen not covered: ${s}`);
  const censusIds = new Set(PROPER_CONNECTION_CENSUS.map((r) => r.id));
  for (const c of MASTER_CENSUS_COVERAGE) {
    if (!censusIds.has(c.censusId)) problems.push(`coverage unknown row ${c.censusId}`);
    if (!domainIds.has(c.domain)) problems.push(`coverage unknown domain ${c.domain}`);
  }
  if (MASTER_CENSUS_COVERAGE.length !== PROPER_CONNECTION_CENSUS.length)
    problems.push('census coverage does not cover every row');
  const counts = masterRegistryCounts();
  if (Object.values(counts.byState).reduce((a, b) => a + b, 0) !== counts.chainLegs)
    problems.push('byState does not sum to chain legs');
  return problems;
}

export function masterRegistryCanExecute(): false {
  return false;
}
