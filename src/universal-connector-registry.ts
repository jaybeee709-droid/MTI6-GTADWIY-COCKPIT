/* MTI6 Universal Connector Registry (Lane I, 2026-12-30).
 *
 * Repo-first audit result: the transports already exist and are NOT
 * rebuilt here — wireless connectors (15), public sockets (20),
 * MQTT feeds (5), RPC catalog (15 chains / 21 endpoints; the
 * wireless-live leg list is its own 14-chain / 35-leg denominator),
 * HTTPS keyless feeds (32 + 26 wireless tap feeds), the connector
 * catalog (47 = 1 keyless-live GitHub + 46 NOT_CONNECTED), and the
 * gateway census (207 actions / 140 families). See ALREADY_IN.
 *
 * What was missing, and what this module adds, is the one profile
 * shape every provider is described in before anything connects:
 * six connection families, network-vs-application layer, auth
 * classes A-G, 20 provider categories, no-API paths that are not
 * rejection, and a validator that refuses secret VALUES (env NAME
 * only), repo-as-live-API claims, and LIVE without a dated
 * measurement. This module connects nothing, fetches nothing,
 * signs up for nothing, reads no env value. Execution DISABLED.
 * Erasable TS only. */

export const UNIVERSAL_CONNECTOR_EXECUTION = 'DISABLED' as const;
export function universalConnectorCanExecute(): false { return false; }

/* ---- Repo-first audit: already in, do not rebuild ---- */
export interface AlreadyIn {
  id: string; what: string; evidence: string;
  count: number; denominator: string;
  disposition: 'ALREADY_IN_DO_NOT_REBUILD';
}
const A = (id: string, what: string, evidence: string, count: number,
  denominator: string): AlreadyIn =>
  ({ id, what, evidence, count, denominator, disposition: 'ALREADY_IN_DO_NOT_REBUILD' });
export const ALREADY_IN: AlreadyIn[] = [
  A('wireless-connectors', 'Wireless/radio connector registry (Wi-Fi, BLE, NFC, cellular, satellite, LoRa, Zigbee, Z-Wave, Thread, Matter, UWB, RFID, GPS, radio, USB-serial bridge)',
    'src/wireless-connectors.ts', 15, '15 wireless connectors, own denominator'),
  A('public-sockets', 'Keyless public WebSocket sockets, tap-connect only, LIVE only after a real timestamped message',
    'src/live-connections.ts', 20, '20 PUBLIC_SOCKETS, own denominator'),
  A('mqtt-feeds', 'MQTT-over-WSS subscribe-only feeds (Digitraffic AIS/road, HSL, Digitransit rail, EMQX sandbox)',
    'src/hookups-full.ts', 5, '5 MQTT_FEEDS; sandbox is transport test, never real data'),
  A('rpc-catalog', 'Keyless read-only chain RPC catalog (eth_blockNumber/getSlot, fallback endpoints)',
    'src/rpc-api-catalog.ts', 15, '15 chains (14 EVM + Solana) / 21 endpoints, own denominator'),
  A('rpc-wireless-legs', 'Wireless-live RPC leg list (separate denominator, overlaps catalog by URL, never double-counted)',
    'src/wireless-live.ts', 14, '14 chains / 35 legs in RPC_LEGS'),
  A('https-keyless-feeds', 'HTTPS keyless feeds wired browser-direct',
    'src/live-feeds-keyless.ts', 32, '32 KEYLESS_FEEDS'),
  A('https-wireless-tap-feeds', 'HTTPS wireless tap feeds (owner tap, dated probe record)',
    'src/wireless-live.ts', 26, '26 WIRELESS_FEEDS'),
  A('connector-catalog', 'Connector catalog, NOT_CONNECTED default (GitHub the one KEYLESS_LIVE)',
    'src/hookups-full.ts', 47, '47 connectors = 1 KEYLESS_LIVE (GitHub) + 46 NOT_CONNECTED'),
  A('gateway-census', 'Gateway dispatcher action census pinned to netlify/functions source',
    'src/gateway-action-census.ts', 207, '207 actions / 140 families'),
  A('wireless-socket-rpc-https-plan', 'Wireless/sockets/RPC/HTTPS-GraphQL seam plan rows, all NOT_CONNECTED/UNMEASURED',
    'src/wireless-socket-rpc-https-plan.ts', 19, '19 plan rows (wireless 9, sockets 6, RPC 2, HTTPS/GraphQL 2)'),
  A('connector-acquisition-queue', 'Universal connector acquisition queue derived from master registry + census (this registry does not duplicate the queue)',
    'src/universal-connector-acquisition.ts', 24, '24 master capability domains feed the queue'),
];

/* ---- Six connection families ---- */
export type ConnectionFamily =
  | 'PUBLIC_API_FEED'      // HTTPS REST/GraphQL/RPC request-response
  | 'STREAMING_SOCKET'     // WebSocket / SSE / MQTT-over-WS push
  | 'FILE_DATASET'         // downloadable files, bulk datasets, tiles
  | 'REPOSITORY_CODE'      // GitHub/GitLab repo: discovery + code
  | 'DEVICE_LOCAL'         // on-device radio/sensor/browser capability
  | 'MANUAL_IMPORT';       // owner-supplied file/paste/link, no API
export interface FamilyDef {
  id: ConnectionFamily; label: string;
  transports: string[]; alreadyIn: string[]; truth: string;
}
export const CONNECTION_FAMILIES: FamilyDef[] = [
  { id: 'PUBLIC_API_FEED', label: 'Public API / feed',
    transports: ['HTTPS REST', 'GraphQL query', 'JSON-RPC read'],
    alreadyIn: ['https-keyless-feeds', 'rpc-catalog', 'gateway-census'],
    truth: 'A documented endpoint answering a dated probe is evidence; a homepage or repo is not an endpoint.' },
  { id: 'STREAMING_SOCKET', label: 'Streaming / socket',
    transports: ['WebSocket wss://', 'SSE', 'MQTT over WebSocket', 'Socket.IO (seam only)'],
    alreadyIn: ['public-sockets', 'mqtt-feeds'],
    truth: 'Tap-connect only; LIVE only after a real timestamped message, silence is NO_DATA, subscribe/read first, publish is a write needing its own ruling.' },
  { id: 'FILE_DATASET', label: 'File / dataset',
    transports: ['HTTPS file download', 'bulk dataset', 'map tiles', 'RSS/KML/GeoJSON'],
    alreadyIn: ['https-wireless-tap-feeds'],
    truth: 'A dataset has a vintage: label the date, never present a file as live; licence and attribution travel with the data.' },
  { id: 'REPOSITORY_CODE', label: 'Repository / code',
    transports: ['git host web', 'repo archive', 'release assets'],
    alreadyIn: ['connector-catalog'],
    truth: 'Discovery and code only — see GITHUB_REPO_RULE. A repo proves code exists, never that a live API answers.' },
  { id: 'DEVICE_LOCAL', label: 'Device / local',
    transports: ['Web Bluetooth chooser', 'Web NFC scan', 'GPS one-shot', 'USB/serial bridge', 'hub API for bridged radios'],
    alreadyIn: ['wireless-connectors'],
    truth: 'Browser exposes a seam, not a connection; selection is SELECTED_NOT_CONNECTED; bridged radios need hub hardware, never faked direct.' },
  { id: 'MANUAL_IMPORT', label: 'Manual / import',
    transports: ['owner file import', 'owner paste', 'official link-out'],
    alreadyIn: ['connector-catalog'],
    truth: 'The honest path when there is no lawful API: the owner brings the data or follows the official link; MTI6 never scrapes past login/paywall/captcha.' },
];

/* ---- Network layer vs application layer ----
 * Network = can bytes move (radio, IP, DNS, TCP, TLS, HTTP transport).
 * Application = does the provider protocol answer, authenticate, and
 * licence the data (REST/GraphQL/WS/MQTT semantics, auth, quota,
 * terms). The layers fail independently and are recorded separately:
 * Wi-Fi up + provider 401 is network-ok/application-blocked; a key
 * stored is application-unmeasured, not connected. */
export type ConnectorLayer = 'NETWORK' | 'APPLICATION';
export interface LayerExample { thing: string; layer: ConnectorLayer; proves: string; doesNotProve: string }
export const LAYER_EXAMPLES: LayerExample[] = [
  { thing: 'Wi-Fi / cellular / Ethernet link', layer: 'NETWORK',
    proves: 'device has a network path', doesNotProve: 'any provider is reachable, authenticated, or licensed' },
  { thing: 'DNS + TCP + TLS handshake', layer: 'NETWORK',
    proves: 'host reachable over an encrypted transport', doesNotProve: 'the API accepts the request or the key' },
  { thing: 'Bluetooth / NFC / LoRa radio presence', layer: 'NETWORK',
    proves: 'a local radio seam exists', doesNotProve: 'a device is selected, paired, or readable' },
  { thing: 'HTTPS REST / GraphQL response', layer: 'APPLICATION',
    proves: 'provider protocol answered this request', doesNotProve: 'freshness, licence for reuse, or quota headroom' },
  { thing: 'WebSocket / MQTT subscription message', layer: 'APPLICATION',
    proves: 'stream delivered a timestamped message', doesNotProve: 'coverage is complete or the next message will come' },
  { thing: 'API key / OAuth token accepted', layer: 'APPLICATION',
    proves: 'provider authenticated this caller', doesNotProve: 'commercial use is allowed or data may be stored/redistributed' },
  { thing: 'GitHub repo page loads', layer: 'APPLICATION',
    proves: 'code/discovery surface exists', doesNotProve: 'a live data API exists, answers, or is licensed' },
];
export const LAYER_RULES = [
  'Record networkState and applicationState separately; never collapse them into one "connected".',
  'Network reachable is never application connected; application authenticated is never licence granted.',
  'A failure names its layer: NO_NETWORK, DNS/TLS failure, HTTP 401/403/429, terms block, and stale data are different facts.',
  '429 is a hard stop for that provider in the run; move once to a distinct fallback, never retry-hammer.',
] as const;

/* ---- GitHub repo route rule ---- */
export const GITHUB_REPO_RULE =
  'A GitHub (or GitLab) repository route is discovery/code: it finds ' +
  'projects, docs, SDKs, and self-hostable code. It is NOT a live-API ' +
  'substitute: a repo URL never satisfies an endpoint, freshness, ' +
  'rate-limit, or licence field, and a REPOSITORY_CODE profile can ' +
  'never claim live data. If the project also runs a public API, that ' +
  'API gets its own PUBLIC_API_FEED/STREAMING_SOCKET profile with its ' +
  'own dated probe. Self-hosting repo code is a separate owner ruling ' +
  '(hosting, licence, upkeep), not a connection.';

/* ---- Auth classes A-G ---- */
export type AuthClass = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export interface AuthClassDef {
  id: AuthClass; label: string; ownerStep: string;
  envNameRequired: boolean; fadedUntil: string;
}
export const AUTH_CLASSES: AuthClassDef[] = [
  { id: 'A', label: 'Public, no key', envNameRequired: false,
    ownerStep: 'None. Wire keyless, dated probe, quota guard steps down never charges.',
    fadedUntil: 'dated probe answers' },
  { id: 'B', label: 'Free key, owner tap', envNameRequired: true,
    ownerStep: 'Owner signs up one by one and pastes the key into the secure box; value lands in Netlify env only, registry holds the NAME.',
    fadedUntil: 'key stored AND dated TEST LIVE passes (stored is not connected)' },
  { id: 'C', label: 'OAuth, owner authorize', envNameRequired: true,
    ownerStep: 'Owner authorizes on the provider screen; client secret/token live server-side only, never in client JS.',
    fadedUntil: 'owner authorization completed and dated read probe passes' },
  { id: 'D', label: 'Paid, owner ruling', envNameRequired: true,
    ownerStep: 'No spend, card, or trial-that-charges without a specific owner ruling naming provider and ceiling.',
    fadedUntil: 'owner ruling plus B/C steps' },
  { id: 'E', label: 'Local device', envNameRequired: false,
    ownerStep: 'Owner tap: browser chooser/permission/one-shot; selection is not connection.',
    fadedUntil: 'device selected and a real read measured on the owner device' },
  { id: 'F', label: 'Repository', envNameRequired: false,
    ownerStep: 'None for public discovery. A token for private/rate-limit use is a separate B/C profile.',
    fadedUntil: 'never bright as live data — discovery/catalog only by design' },
  { id: 'G', label: 'Manual import', envNameRequired: false,
    ownerStep: 'Owner imports/pastes the file or follows the official link-out.',
    fadedUntil: 'owner supplies data; freshness is the import date' },
];

/* ---- 20 provider categories ---- */
export interface ProviderCategory { id: string; label: string; families: ConnectionFamily[] }
const CAT = (id: string, label: string, families: ConnectionFamily[]): ProviderCategory =>
  ({ id, label, families });
export const PROVIDER_CATEGORIES: ProviderCategory[] = [
  CAT('weather-climate', 'Weather & climate', ['PUBLIC_API_FEED', 'FILE_DATASET', 'STREAMING_SOCKET']),
  CAT('maps-geo', 'Maps & geodata', ['PUBLIC_API_FEED', 'FILE_DATASET']),
  CAT('transport-mobility', 'Transport & mobility', ['PUBLIC_API_FEED', 'STREAMING_SOCKET', 'FILE_DATASET']),
  CAT('maritime-aviation', 'Maritime & aviation', ['STREAMING_SOCKET', 'PUBLIC_API_FEED']),
  CAT('space-earth', 'Space & Earth observation', ['FILE_DATASET', 'PUBLIC_API_FEED']),
  CAT('news-media', 'News & media', ['PUBLIC_API_FEED', 'FILE_DATASET', 'MANUAL_IMPORT']),
  CAT('finance-markets', 'Finance & markets', ['PUBLIC_API_FEED', 'STREAMING_SOCKET', 'MANUAL_IMPORT']),
  CAT('crypto-chain', 'Crypto & chain', ['PUBLIC_API_FEED', 'STREAMING_SOCKET']),
  CAT('government-open-data', 'Government & open data', ['PUBLIC_API_FEED', 'FILE_DATASET', 'MANUAL_IMPORT']),
  CAT('health', 'Health', ['PUBLIC_API_FEED', 'MANUAL_IMPORT', 'DEVICE_LOCAL']),
  CAT('energy-environment', 'Energy & environment', ['PUBLIC_API_FEED', 'FILE_DATASET', 'STREAMING_SOCKET']),
  CAT('commerce-selling', 'Commerce & selling', ['PUBLIC_API_FEED', 'MANUAL_IMPORT']),
  CAT('communication-social', 'Communication & social', ['PUBLIC_API_FEED', 'STREAMING_SOCKET', 'MANUAL_IMPORT']),
  CAT('productivity-files', 'Productivity & files', ['PUBLIC_API_FEED', 'MANUAL_IMPORT']),
  CAT('ai-ml', 'AI & ML', ['PUBLIC_API_FEED', 'REPOSITORY_CODE', 'DEVICE_LOCAL']),
  CAT('code-dev', 'Code & developer', ['REPOSITORY_CODE', 'PUBLIC_API_FEED']),
  CAT('security-identity', 'Security & identity', ['PUBLIC_API_FEED', 'FILE_DATASET', 'DEVICE_LOCAL']),
  CAT('iot-device-wireless', 'IoT, device & wireless', ['DEVICE_LOCAL', 'STREAMING_SOCKET', 'PUBLIC_API_FEED']),
  CAT('sports-entertainment', 'Sports & entertainment', ['PUBLIC_API_FEED', 'STREAMING_SOCKET', 'MANUAL_IMPORT']),
  CAT('knowledge-education', 'Knowledge & education', ['PUBLIC_API_FEED', 'FILE_DATASET', 'REPOSITORY_CODE']),
];

/* ---- No API is not rejection ---- */
export type NoApiPath = 'LINK_OUT' | 'MANUAL_IMPORT' | 'CATALOG_ONLY' | 'OFFICIAL_EMBED';
export const NO_API_RULE =
  'No API does not mean rejected. A provider with no lawful API keeps ' +
  'an honest path: LINK_OUT to the official site, MANUAL_IMPORT of ' +
  'owner-supplied data, CATALOG_ONLY listing with the gate named, or ' +
  'OFFICIAL_EMBED where the provider offers one. Rejection is only ' +
  'for traps: dead service, dev-only/no-production terms, paid ' +
  'without a ruling, or terms that forbid the use. Never scrape past ' +
  'a login, paywall, or captcha to fake an API.';
export type ConnectorStatus =
  | 'CONNECTED_MEASURED'        // bright: dated measurement on record
  | 'KEYLESS_WIRED_UNMEASURED'  // wired, probe owed — not live
  | 'NOT_CONNECTED'
  | 'WAITING_OWNER_TAP'         // faded: key/OAuth/device tap owed
  | 'CATALOG_ONLY'              // faded: listed, gate named, inert
  | 'LINK_OUT_ONLY'             // faded: official site only
  | 'MANUAL_IMPORT_ONLY'        // faded: owner supplies data
  | 'DO_NOT_GET'                // trap: terms/dead — never queue
  | 'DEAD_ENDING';              // trap: shutting down, date named
export const isBright = (s: ConnectorStatus): boolean => s === 'CONNECTED_MEASURED';

/* ---- Universal Connector profile ---- */
export type LicenceState = 'OPEN_LICENCE' | 'PROVIDER_TERMS' | 'NONCOMMERCIAL_ONLY'
  | 'DEV_ONLY_NO_PRODUCTION' | 'UNKNOWN_NOT_RECORDED';
export type CommercialUse = 'ALLOWED' | 'NOT_ALLOWED' | 'UNKNOWN_NOT_RECORDED';
export type Freshness = 'LIVE_STREAM' | 'NEAR_LIVE' | 'DATED' | 'STATIC' | 'UNKNOWN_NOT_RECORDED';
export type HealthState = 'MEASURED' | 'RECORDED_DATED' | 'UNMEASURED' | 'FAILING' | 'DEAD';
export interface UniversalConnectorProfile {
  id: string;
  provider: string;
  officialSite: string;
  docs: string | null;
  repo: string | null;
  category: string;               // one of PROVIDER_CATEGORIES ids
  family: ConnectionFamily;
  capabilities: string[];
  coverage: string;
  authClass: AuthClass;
  licence: LicenceState;
  commercialUse: CommercialUse;
  rateLimits: string;
  freshness: Freshness;
  permissions: string[];          // what MTI6 may do; read-only default
  fallbacks: string[];            // distinct next provider, or NO_DATA
  health: HealthState;
  healthCheckedAt: string | null; // ISO date of measurement/record
  securityNotes: string;
  status: ConnectorStatus;
  networkState: string;           // network layer, recorded separately
  applicationState: string;       // application layer, recorded separately
  envName: string | null;         // NAME only; the value is refused
  noApiPath: NoApiPath | null;    // required when no API capability
  gateNote: string;               // what turns it on / why faded/trap
  claimsLiveApi: boolean;         // must be false for REPOSITORY_CODE
}
const P = (p: UniversalConnectorProfile): UniversalConnectorProfile => p;
export const CONNECTOR_PROFILES: UniversalConnectorProfile[] = [
  P({ id: 'github-api', provider: 'GitHub API (public read)',
    officialSite: 'https://github.com/', docs: 'https://docs.github.com/en/rest',
    repo: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT',
    category: 'code-dev', family: 'PUBLIC_API_FEED',
    capabilities: ['repo-read', 'pull-request-read', 'ci-runs-read'],
    coverage: 'Public repos; own repo via gateway keyless read',
    authClass: 'A', licence: 'PROVIDER_TERMS', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Keyless public rate limit; gateway caches, stale labelled on limit',
    freshness: 'NEAR_LIVE', permissions: ['read-only'],
    fallbacks: ['cached gateway copy labelled stale', 'NO_DATA'],
    health: 'RECORDED_DATED', healthCheckedAt: '2026-12-25',
    securityNotes: 'No token in client JS; a token, if ever added, is a separate B profile with Netlify env name only.',
    status: 'CONNECTED_MEASURED',
    networkState: 'HTTPS reachable via gateway', applicationState: 'Keyless read recorded live in connector catalog (1 of 47)',
    envName: null, noApiPath: null,
    gateNote: 'Bright only for the recorded keyless read leg; exact-head CI verdict, never stale green.',
    claimsLiveApi: true }),
  P({ id: 'github-repo-discovery', provider: 'GitHub repository (discovery/code)',
    officialSite: 'https://github.com/', docs: null,
    repo: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT',
    category: 'code-dev', family: 'REPOSITORY_CODE',
    capabilities: ['discovery', 'code-read', 'sdk-reference'],
    coverage: 'Public repositories',
    authClass: 'F', licence: 'UNKNOWN_NOT_RECORDED', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Web browsing; no data quota implied',
    freshness: 'STATIC', permissions: ['read-only discovery'],
    fallbacks: ['provider official docs', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: 'Repo contents are untrusted input; never run or import code without review; no secrets ever committed.',
    status: 'CATALOG_ONLY',
    networkState: 'HTTPS reachable', applicationState: 'Discovery surface only — no live API claimed',
    envName: null, noApiPath: 'CATALOG_ONLY',
    gateNote: 'Faded by design: repo route is discovery/code, not a live-API substitute (GITHUB_REPO_RULE).',
    claimsLiveApi: false }),
  P({ id: 'open-meteo', provider: 'Open-Meteo',
    officialSite: 'https://open-meteo.com/', docs: 'https://open-meteo.com/en/docs',
    repo: null, category: 'weather-climate', family: 'PUBLIC_API_FEED',
    capabilities: ['forecast', 'air-quality'],
    coverage: 'Global gridded forecast',
    authClass: 'A', licence: 'NONCOMMERCIAL_ONLY', commercialUse: 'NOT_ALLOWED',
    rateLimits: 'Keyless fair-use; quota guard steps down, never charges',
    freshness: 'NEAR_LIVE', permissions: ['read-only display with attribution'],
    fallbacks: ['NWS/NOAA keyless legs', 'NO_DATA'],
    health: 'RECORDED_DATED', healthCheckedAt: '2026-12-20',
    securityNotes: 'Keyless; no credential to protect; licence label travels with the data.',
    status: 'CONNECTED_MEASURED',
    networkState: 'HTTPS reachable', applicationState: 'Keyless feed wired in KEYLESS_FEEDS (world-zoom leg)',
    envName: null, noApiPath: null,
    gateNote: 'Bright as recorded keyless leg; noncommercial licence named, never silently commercial.',
    claimsLiveApi: true }),
  P({ id: 'ethereum-public-rpc', provider: 'Ethereum public RPC (PublicNode/dRPC/Cloudflare)',
    officialSite: 'https://ethereum.org/', docs: null, repo: null,
    category: 'crypto-chain', family: 'PUBLIC_API_FEED',
    capabilities: ['eth_blockNumber read', 'watch-only heads'],
    coverage: 'Ethereum mainnet heads',
    authClass: 'A', licence: 'PROVIDER_TERMS', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Public endpoint fair-use; 429 = hard stop, next endpoint/provider',
    freshness: 'NEAR_LIVE', permissions: ['read-only; no signing, no broadcast'],
    fallbacks: ['next keyless endpoint in RPC_CHAINS', 'NO_DATA'],
    health: 'RECORDED_DATED', healthCheckedAt: '2026-12-20',
    securityNotes: 'Read-only methods only; CAN_EXECUTE=false; no wallet, no key.',
    status: 'CONNECTED_MEASURED',
    networkState: 'HTTPS reachable', applicationState: 'Probe-verified 2026-12-19/20 in rpc-api-catalog (15 chains / 21 endpoints)',
    envName: null, noApiPath: null,
    gateNote: 'Bright for read-only heads as recorded; a failed fetch is ERROR/NO_DATA, never a fabricated block.',
    claimsLiveApi: true }),
  P({ id: 'kraken-ws', provider: 'Kraken public WebSocket',
    officialSite: 'https://www.kraken.com/', docs: 'https://docs.kraken.com/websockets-v2/',
    repo: null, category: 'crypto-chain', family: 'STREAMING_SOCKET',
    capabilities: ['ticker subscribe'],
    coverage: 'Kraken public market data',
    authClass: 'A', licence: 'PROVIDER_TERMS', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Public socket fair-use; one tap-connect, disconnect anytime',
    freshness: 'LIVE_STREAM', permissions: ['subscribe/read only; no orders'],
    fallbacks: ['Coinbase/Binance US sockets', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: 'Public channel only; private/authenticated channels are a separate C profile, never implied.',
    status: 'KEYLESS_WIRED_UNMEASURED',
    networkState: 'wss transport defined', applicationState: 'NOT_CONNECTED until owner tap + first timestamped message',
    envName: null, noApiPath: null,
    gateNote: 'Wired among the 20 public sockets; bright only after a real message in-session.',
    claimsLiveApi: true }),
  P({ id: 'digitraffic-ais-mqtt', provider: 'Digitraffic AIS MQTT (Fintraffic)',
    officialSite: 'https://www.digitraffic.fi/', docs: 'https://www.digitraffic.fi/en/marine-traffic/',
    repo: null, category: 'maritime-aviation', family: 'STREAMING_SOCKET',
    capabilities: ['AIS ship positions subscribe'],
    coverage: 'Finland/Baltic only — NO_DATA elsewhere, never global',
    authClass: 'A', licence: 'OPEN_LICENCE', commercialUse: 'ALLOWED',
    rateLimits: 'Keyless subscribe-only; CC BY attribution',
    freshness: 'LIVE_STREAM', permissions: ['subscribe/read only; no publish'],
    fallbacks: ['Digitraffic Marine REST', 'NO_DATA'],
    health: 'RECORDED_DATED', healthCheckedAt: '2026-12-25',
    securityNotes: 'wss only; subscribe packet only, no publish path in MTI6.',
    status: 'CONNECTED_MEASURED',
    networkState: 'wss reachable as recorded', applicationState: 'Probe-verified Dec 25 among the 5 MQTT feeds',
    envName: null, noApiPath: null,
    gateNote: 'Bright as recorded regional leg; coverage limit named on every surface.',
    claimsLiveApi: true }),
  P({ id: 'windy-webcams', provider: 'Windy Webcams',
    officialSite: 'https://www.windy.com/', docs: 'https://api.windy.com/',
    repo: null, category: 'news-media', family: 'PUBLIC_API_FEED',
    capabilities: ['webcam discovery', 'dated stills with link-back'],
    coverage: 'Global webcam discovery; stills expire 10-15m',
    authClass: 'B', licence: 'PROVIDER_TERMS', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Free key quota; no-store, link-back + attribution in same payload',
    freshness: 'NEAR_LIVE', permissions: ['read-only stills; never LIVE video'],
    fallbacks: ['keyless DOT/city camera legs', 'NO_DATA'],
    health: 'RECORDED_DATED', healthCheckedAt: '2026-12-27',
    securityNotes: 'Key value in Netlify env only (MTI6_WINDY_API_KEY name here); never GitHub, client JS, or localStorage.',
    status: 'WAITING_OWNER_TAP',
    networkState: 'HTTPS via gateway cameras.windy', applicationState: 'Keyed leg recorded (measured 2026-12-18, CONNECTION_TESTED 2026-12-27); this registry remeasures nothing',
    envName: 'MTI6_WINDY_API_KEY', noApiPath: null,
    gateNote: 'Faded in this registry until a dated recheck on this surface: keyed, stills are NEAR-LIVE dated frames with link-back, never live video, never stored.',
    claimsLiveApi: true }),
  P({ id: 'newsapi-org', provider: 'NewsAPI.org',
    officialSite: 'https://newsapi.org/', docs: 'https://newsapi.org/docs',
    repo: null, category: 'news-media', family: 'PUBLIC_API_FEED',
    capabilities: ['headlines (dev terms only)'],
    coverage: 'Global headlines under dev-only terms',
    authClass: 'B', licence: 'DEV_ONLY_NO_PRODUCTION', commercialUse: 'NOT_ALLOWED',
    rateLimits: 'Free tier is development-only; production use not licensed',
    freshness: 'NEAR_LIVE', permissions: ['none in MTI6 — do not get'],
    fallbacks: ['Guardian/other news legs', 'RSS/GDELT keyless', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: 'Trap entry: no key is ever queued, stored, or placed for this provider.',
    status: 'DO_NOT_GET',
    networkState: 'HTTPS reachable', applicationState: 'Terms-blocked for production — application layer refusal, not a network failure',
    envName: 'MTI6_NEWSAPI_API_KEY', noApiPath: 'LINK_OUT',
    gateNote: 'DO NOT GET: dev-only terms, no production (recorded SKIP in api-acquisition-registry/local-news). Env name shown only to name the seam that must stay empty.',
    claimsLiveApi: false }),
  P({ id: 'aisstream', provider: 'AISStream',
    officialSite: 'https://aisstream.io/', docs: null, repo: null,
    category: 'maritime-aviation', family: 'STREAMING_SOCKET',
    capabilities: ['AIS ship stream (ending)'],
    coverage: 'Was global; service shutting down 2026-12-31, new keys disabled',
    authClass: 'B', licence: 'PROVIDER_TERMS', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Moot: dead service, never a fallback',
    freshness: 'UNKNOWN_NOT_RECORDED', permissions: ['none in MTI6 — do not get'],
    fallbacks: ['Digitraffic AIS MQTT (Finland/Baltic)', 'NO_DATA elsewhere'],
    health: 'DEAD', healthCheckedAt: '2026-12-26',
    securityNotes: 'Trap entry: no key queued; pre-2027 AIS coverage counts are stale after the shrink.',
    status: 'DEAD_ENDING',
    networkState: 'wss endpoint ending 2026-12-31', applicationState: 'DEAD_DO_NOT_GET recorded in master registry',
    envName: 'MTI6_AISSTREAM_API_KEY', noApiPath: 'CATALOG_ONLY',
    gateNote: 'DO NOT GET: ends Dec 31 2026. Digitraffic AIS is the ship leg; elsewhere NO_DATA, never zero boats.',
    claimsLiveApi: false }),
  P({ id: 'spotify-oauth', provider: 'Spotify (account surface)',
    officialSite: 'https://open.spotify.com/', docs: 'https://developer.spotify.com/documentation/web-api',
    repo: null, category: 'sports-entertainment', family: 'PUBLIC_API_FEED',
    capabilities: ['catalog link-out today; API only after owner OAuth'],
    coverage: 'Owner account surface',
    authClass: 'C', licence: 'PROVIDER_TERMS', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Provider quota after authorization; unmeasured',
    freshness: 'UNKNOWN_NOT_RECORDED', permissions: ['none until owner authorizes; read-only first'],
    fallbacks: ['official link-out', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: 'OAuth secret/token server-side only; never client JS or localStorage.',
    status: 'LINK_OUT_ONLY',
    networkState: 'HTTPS reachable', applicationState: 'NOT_CONNECTED in connector catalog (46 of 47); no authorization measured',
    envName: 'MTI6_SPOTIFY_CLIENT_SECRET', noApiPath: 'LINK_OUT',
    gateNote: 'Faded: owner authorize tap turns on the API leg; until then official link-out, inert.',
    claimsLiveApi: false }),
  P({ id: 'paid-market-data', provider: 'Paid market data (e.g. CoinMarketCap Pro class)',
    officialSite: 'https://coinmarketcap.com/', docs: null, repo: null,
    category: 'finance-markets', family: 'PUBLIC_API_FEED',
    capabilities: ['paid market data (not bought)'],
    coverage: 'Provider-defined',
    authClass: 'D', licence: 'UNKNOWN_NOT_RECORDED', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Paid plan limits; nothing measured, nothing spent',
    freshness: 'UNKNOWN_NOT_RECORDED', permissions: ['none — no spend without owner ruling'],
    fallbacks: ['keyless DEX/CEX legs', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: 'No card, trial-that-charges, or key placement without a specific owner ruling.',
    status: 'CATALOG_ONLY',
    networkState: 'HTTPS reachable', applicationState: 'AVOID_CARD on the free route (live-connections shopping list)',
    envName: 'MTI6_PAID_MARKET_DATA_API_KEY', noApiPath: 'CATALOG_ONLY',
    gateNote: 'Faded: paid class needs an owner ruling naming provider and ceiling; free legs carry meanwhile.',
    claimsLiveApi: false }),
  P({ id: 'bluetooth-ble', provider: 'Bluetooth BLE (device chooser)',
    officialSite: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API',
    docs: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API', repo: null,
    category: 'iot-device-wireless', family: 'DEVICE_LOCAL',
    capabilities: ['owner-tap device chooser', 'GATT read (not wired)'],
    coverage: 'Nearby BLE devices, one chooser pick',
    authClass: 'E', licence: 'OPEN_LICENCE', commercialUse: 'ALLOWED',
    rateLimits: 'Browser chooser per tap; no silent scan, no background',
    freshness: 'UNKNOWN_NOT_RECORDED', permissions: ['selection only today; no read/write claimed'],
    fallbacks: ['QR/manual entry', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: 'Selection is SELECTED_NOT_CONNECTED; device control is execution and stays DISABLED.',
    status: 'WAITING_OWNER_TAP',
    networkState: 'Radio seam present in browser', applicationState: 'Nothing selected or connected (wireless-connectors registry)',
    envName: null, noApiPath: 'MANUAL_IMPORT',
    gateNote: 'Faded: owner tap + chooser, then a measured read on the owner device before any bright claim.',
    claimsLiveApi: false }),
  P({ id: 'nyc-open-data', provider: 'NYC Open Data (dataset)',
    officialSite: 'https://opendata.cityofnewyork.us/', docs: null, repo: null,
    category: 'government-open-data', family: 'FILE_DATASET',
    capabilities: ['dataset download', 'Socrata-style query (candidate)'],
    coverage: 'New York City datasets, vintage per dataset',
    authClass: 'A', licence: 'UNKNOWN_NOT_RECORDED', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Keyless candidate in acquisition queue; limits unmeasured here',
    freshness: 'DATED', permissions: ['read-only; attribution per dataset terms once recorded'],
    fallbacks: ['official link-out', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: 'Keyless; dataset licence must be recorded before reuse, never assumed open.',
    status: 'CATALOG_ONLY',
    networkState: 'HTTPS reachable', applicationState: 'Candidate only in this registry; no dated probe claimed',
    envName: null, noApiPath: 'LINK_OUT',
    gateNote: 'Faded: wire keyless + dated probe + licence record turns it on; dataset date always labelled.',
    claimsLiveApi: false }),
  P({ id: 'manual-csv-import', provider: 'Owner file / CSV import',
    officialSite: 'https://example.invalid/manual-import', docs: null, repo: null,
    category: 'productivity-files', family: 'MANUAL_IMPORT',
    capabilities: ['owner-supplied file import', 'owner paste'],
    coverage: 'Whatever the owner supplies; provenance is the owner',
    authClass: 'G', licence: 'UNKNOWN_NOT_RECORDED', commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Local parsing only; size guard, no upload',
    freshness: 'DATED', permissions: ['local read of owner-supplied data only'],
    fallbacks: ['official link-out', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: 'Imported files are untrusted input: parse defensively, never execute, never store secrets found inside.',
    status: 'MANUAL_IMPORT_ONLY',
    networkState: 'No network leg', applicationState: 'No API — manual path by design, not rejection',
    envName: null, noApiPath: 'MANUAL_IMPORT',
    gateNote: 'Faded until the owner imports; freshness is the import date, labelled as such.',
    claimsLiveApi: false }),
];

/* ---- Secret wall ---- */
export const SECRET_RULES = [
  'Secret VALUES never go in GitHub, client JS, localStorage, IndexedDB, logs, chat, or this registry.',
  'The registry holds the env NAME only (MTI6_...); the value lives in Netlify server env, placed by the owner secure tap.',
  'A profile carrying a secret-shaped value, or a secret field at all, is refused by the validator.',
  'Key stored is not connected: B/C/D profiles stay faded until a dated TEST LIVE passes.',
] as const;
const SECRET_SHAPED = /(sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9]{8,}|github_pat_[A-Za-z0-9_]{8,}|AKIA[0-9A-Z]{12,}|xox[baprs]-[A-Za-z0-9-]{8,}|Bearer\s+[A-Za-z0-9._-]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
const HEX64 = /^(0x)?[0-9a-fA-F]{64}$/;
export function refuseSecretValue(value: string): string | null {
  const v = value.trim();
  if (SECRET_SHAPED.test(v) || HEX64.test(v))
    return 'Refused: secret-shaped value. Registry holds env NAME only; the value belongs in Netlify server env via the owner secure tap.';
  if (v.split(/\s+/).length >= 12 && /^[a-z ]+$/.test(v))
    return 'Refused: looks like a seed phrase. Never paste, store, or transmit it anywhere.';
  return null;
}
const ENV_NAME = /^MTI6_[A-Z0-9]+(_[A-Z0-9]+)*$/;

/* ---- Validator ---- */
const FAMILIES = new Set(CONNECTION_FAMILIES.map((f) => f.id));
const CATEGORIES = new Set(PROVIDER_CATEGORIES.map((c) => c.id));
const AUTH = new Map(AUTH_CLASSES.map((a) => [a.id, a]));
const NO_API_STATUSES = new Set<ConnectorStatus>(
  ['CATALOG_ONLY', 'LINK_OUT_ONLY', 'MANUAL_IMPORT_ONLY']);
export function profileProblems(p: UniversalConnectorProfile): string[] {
  const out: string[] = [];
  const raw = p as unknown as Record<string, unknown>;
  for (const k of ['secret', 'secretValue', 'apiKey', 'apiKeyValue', 'token', 'tokenValue', 'password'])
    if (k in raw) out.push(`${p.id}: forbidden secret field "${k}" — env NAME only`);
  for (const [k, v] of Object.entries(raw))
    if (typeof v === 'string' && refuseSecretValue(v))
      out.push(`${p.id}: field "${k}" carries a secret-shaped value`);
  if (!p.id || !p.provider) out.push(`${p.id || '?'}: id/provider required`);
  if (!p.officialSite.startsWith('https://')) out.push(`${p.id}: officialSite must be https`);
  for (const u of [p.docs, p.repo])
    if (u !== null && !u.startsWith('https://')) out.push(`${p.id}: docs/repo must be https or null`);
  if (!CATEGORIES.has(p.category)) out.push(`${p.id}: unknown category ${p.category}`);
  if (!FAMILIES.has(p.family)) out.push(`${p.id}: unknown family ${p.family}`);
  if (!AUTH.has(p.authClass)) out.push(`${p.id}: unknown auth class ${p.authClass}`);
  if (!p.capabilities.length) out.push(`${p.id}: capabilities required`);
  if (!p.coverage) out.push(`${p.id}: coverage required (UNKNOWN named, never implied global)`);
  if (!p.rateLimits) out.push(`${p.id}: rateLimits required (unmeasured is a valid honest value)`);
  if (!p.permissions.length) out.push(`${p.id}: permissions required`);
  if (!p.fallbacks.length) out.push(`${p.id}: fallbacks required (NO_DATA is an honest fallback)`);
  if (!p.securityNotes) out.push(`${p.id}: securityNotes required`);
  if (!p.gateNote) out.push(`${p.id}: gateNote required (what turns it on / why faded)`);
  if (!p.networkState || !p.applicationState)
    out.push(`${p.id}: networkState and applicationState recorded separately`);
  const auth = AUTH.get(p.authClass);
  if (auth?.envNameRequired && !p.envName)
    out.push(`${p.id}: auth ${p.authClass} requires an env NAME`);
  if (auth && !auth.envNameRequired && p.envName)
    out.push(`${p.id}: auth ${p.authClass} must not carry an env name (keyed leg is a separate B/C/D profile)`);
  if (p.envName && !ENV_NAME.test(p.envName))
    out.push(`${p.id}: envName must be a bare MTI6_... NAME, never a value`);
  if (p.family === 'REPOSITORY_CODE' && p.claimsLiveApi)
    out.push(`${p.id}: repository route cannot claim live API (GITHUB_REPO_RULE)`);
  if (p.family === 'REPOSITORY_CODE' && p.status === 'CONNECTED_MEASURED')
    out.push(`${p.id}: repository profile is discovery/catalog, never CONNECTED_MEASURED live data`);
  if (p.authClass === 'F' && p.family !== 'REPOSITORY_CODE')
    out.push(`${p.id}: auth F is the repository class`);
  if (p.authClass === 'G' && p.family !== 'MANUAL_IMPORT')
    out.push(`${p.id}: auth G is the manual-import class`);
  if (p.authClass === 'E' && p.family !== 'DEVICE_LOCAL')
    out.push(`${p.id}: auth E is the local-device class`);
  if (NO_API_STATUSES.has(p.status) && !p.noApiPath)
    out.push(`${p.id}: no-API status requires a noApiPath (link-out/manual/catalog/embed)`);
  if ((p.status === 'DO_NOT_GET' || p.status === 'DEAD_ENDING') && p.claimsLiveApi)
    out.push(`${p.id}: trap entry cannot claim live API`);
  if (p.status === 'CONNECTED_MEASURED') {
    if (p.health !== 'MEASURED' && p.health !== 'RECORDED_DATED')
      out.push(`${p.id}: CONNECTED_MEASURED needs MEASURED/RECORDED_DATED health`);
    if (!p.healthCheckedAt || !/^\d{4}-\d{2}-\d{2}$/.test(p.healthCheckedAt))
      out.push(`${p.id}: CONNECTED_MEASURED needs a dated health check`);
    if (p.freshness === 'UNKNOWN_NOT_RECORDED')
      out.push(`${p.id}: connected profile must record freshness`);
  }
  if (p.licence === 'DEV_ONLY_NO_PRODUCTION' && p.status !== 'DO_NOT_GET')
    out.push(`${p.id}: dev-only/no-production licence is DO_NOT_GET, never queued`);
  if (p.health === 'DEAD' && p.status !== 'DEAD_ENDING' && p.status !== 'DO_NOT_GET')
    out.push(`${p.id}: DEAD health must be DEAD_ENDING/DO_NOT_GET`);
  return out;
}
export function universalConnectorProblems(
  profiles: UniversalConnectorProfile[] = CONNECTOR_PROFILES,
): string[] {
  const out: string[] = [];
  if (CONNECTION_FAMILIES.length !== 6) out.push('exactly six connection families');
  if (PROVIDER_CATEGORIES.length !== 20) out.push('exactly 20 provider categories');
  if (AUTH_CLASSES.map((a) => a.id).join('') !== 'ABCDEFG') out.push('auth classes A-G exact');
  if (new Set(PROVIDER_CATEGORIES.map((c) => c.id)).size !== 20) out.push('category ids unique');
  if (new Set(profiles.map((p) => p.id)).size !== profiles.length) out.push('profile ids unique');
  if (new Set(ALREADY_IN.map((a) => a.id)).size !== ALREADY_IN.length) out.push('already-in ids unique');
  for (const f of CONNECTION_FAMILIES)
    for (const ref of f.alreadyIn)
      if (!ALREADY_IN.some((a) => a.id === ref)) out.push(`family ${f.id}: unknown already-in ref ${ref}`);
  for (const p of profiles) out.push(...profileProblems(p));
  for (const id of ['newsapi-org', 'aisstream', 'windy-webcams', 'github-repo-discovery'])
    if (!profiles.some((p) => p.id === id)) out.push(`trap/rule profile missing: ${id}`);
  if (universalConnectorCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}
export function universalConnectorCounts(
  profiles: UniversalConnectorProfile[] = CONNECTOR_PROFILES,
) {
  const by = <K extends string>(rows: UniversalConnectorProfile[], k: (p: UniversalConnectorProfile) => K) =>
    rows.reduce<Record<string, number>>((m, p) => { m[k(p)] = (m[k(p)] ?? 0) + 1; return m; }, {});
  return {
    families: CONNECTION_FAMILIES.length,
    categories: PROVIDER_CATEGORIES.length,
    authClasses: AUTH_CLASSES.length,
    alreadyIn: ALREADY_IN.length,
    profiles: profiles.length,
    bright: profiles.filter((p) => isBright(p.status)).length,
    faded: profiles.filter((p) => !isBright(p.status)).length,
    traps: profiles.filter((p) => p.status === 'DO_NOT_GET' || p.status === 'DEAD_ENDING').length,
    byFamily: by(profiles, (p) => p.family),
    byAuthClass: by(profiles, (p) => p.authClass),
    byStatus: by(profiles, (p) => p.status),
  };
}
