/* MTI6 connector profiles batch 1 (Lane I, 2026-12-30).
 *
 * Audit first: universal-connector-registry.ts holds 14 seed
 * profiles; provider-registry-2100.ts seeds 966 unique providers
 * toward the 2,100 target (shortfall 1,134, import lanes named
 * there). This batch adds the next 93 provider profiles, every
 * one already named in-repo in src/keyless-420-registry.ts
 * (KEYLESS_420, 420 entries) — the lookup below proves it, and
 * the validator refuses any name not found there.
 *
 * Honest states only: a profile here is CATALOG (listed, gate
 * named, inert) or NOT_CONNECTED (key/account leg owed). Even
 * where KEYLESS_420 records a wired keyless consumer elsewhere
 * in the platform, THIS profile claims no connection and no
 * live data; promotion needs its own dated probe. Cost class
 * uses the exact vocabulary and is derived from the recorded
 * keyless class: KEYLESS_VERIFIED -> FREE_KEYLESS,
 * SELF_HOSTED_FREE -> SELF_HOSTABLE, candidate / needs-key ->
 * UNKNOWN (free is never claimed from a listing). Rate limit
 * is UNKNOWN for every row: none is recorded in the source,
 * and unmeasured is UNKNOWN, never zero, never invented.
 * Fallback ends in NO_DATA. No network, no secrets, no signup,
 * execution DISABLED. Erasable TS only. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import {
  CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass,
} from './universal-connector-registry.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH1_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch1CanExecute(): false { return false; }

export type Batch1CostClass =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_OAUTH'
  | 'FREE_WITH_LIMITS' | 'FREE_WITH_ATTRIBUTION' | 'FREEMIUM'
  | 'PAID' | 'SELF_HOSTABLE' | 'UNKNOWN';
export type Batch1State = 'CATALOG' | 'NOT_CONNECTED';

export interface ConnectorProfileBatch1 {
  id: string;
  /** Exact provider name as named in KEYLESS_420. */
  name: string;
  /** One of PROVIDER_CATEGORIES ids (universal-connector-registry). */
  category: string;
  /** Hookup method key `lane:id` from the 113 (hookup-categories-runtime). */
  hookupMethod: string;
  authClass: AuthClass;
  costClass: Batch1CostClass;
  /** UNKNOWN unless recorded in source; batch 1 records none. */
  rateLimit: 'UNKNOWN';
  state: Batch1State;
  fallbacks: string[];
  /** Repo source proving the provider is already named. */
  source: 'src/keyless-420-registry.ts';
  /** Recorded KEYLESS_420 class this profile was derived from. */
  sourceClass: string;
  gateNote: string;
  canExecute: false;
}

/* [exact KEYLESS_420 name, provider category, hookup method key] */
const ROWS: Array<[string, string, string]> = [
  // Maps & geo
  ['OpenStreetMap', 'maps-geo', 'D:rest-https'],
  ['Overpass API', 'maps-geo', 'D:rest-https'],
  ['Nominatim', 'maps-geo', 'D:rest-https'],
  ['Natural Earth', 'maps-geo', 'D:rest-https'],
  ['GeoNames public downloads', 'maps-geo', 'D:rest-https'],
  ['Overture Maps Foundation', 'maps-geo', 'D:rest-https'],
  ['Protomaps', 'maps-geo', 'C:wms-wmts'],
  ['GeoServer', 'maps-geo', 'C:wms-wmts'],
  ['PostGIS', 'maps-geo', 'B:sql'],
  ['GEBCO', 'maps-geo', 'D:rest-https'],
  // Space & Earth observation
  ['NASA GIBS', 'space-earth', 'C:wms-wmts'],
  ['USGS Landsat data', 'space-earth', 'D:rest-https'],
  ['NOAA GOES public data', 'space-earth', 'D:rest-https'],
  ['Copernicus Data Space public datasets', 'space-earth', 'D:rest-https'],
  ['EUMETSAT public imagery products', 'space-earth', 'D:rest-https'],
  ['USGS 3DEP public datasets', 'space-earth', 'D:rest-https'],
  // Weather, water, environment
  ['National Weather Service API', 'weather-climate', 'D:rest-https'],
  ['Iowa Environmental Mesonet', 'weather-climate', 'D:rest-https'],
  ['DWD Open Data', 'weather-climate', 'B:sftp'],
  ['ECMWF Open Data', 'weather-climate', 'D:rest-https'],
  ['NOAA Tides and Currents', 'maritime-aviation', 'D:rest-https'],
  ['USGS Water Services', 'energy-environment', 'D:rest-https'],
  ['EMODnet public datasets', 'maritime-aviation', 'D:rest-https'],
  ['OpenAQ public datasets', 'energy-environment', 'D:rest-https'],
  ['EPA AirNow public resources', 'energy-environment', 'D:rest-https'],
  ['GBIF', 'energy-environment', 'D:rest-https'],
  ['iNaturalist public API', 'energy-environment', 'D:rest-https'],
  ['eBird public datasets', 'energy-environment', 'D:rest-https'],
  // Aviation, transit, roads, cameras
  ['OpenSky Network anonymous API', 'maritime-aviation', 'D:rest-https'],
  ['OurAirports', 'maritime-aviation', 'D:rest-https'],
  ['AviationWeather.gov public API', 'maritime-aviation', 'D:rest-https'],
  ['MTA Subway GTFS Realtime', 'transport-mobility', 'C:gtfs-realtime'],
  ['Mobility Database public catalog', 'transport-mobility', 'D:oauth2'],
  ['Transitland public datasets', 'transport-mobility', 'D:api-keys'],
  ['OSRM', 'transport-mobility', 'D:rest-https'],
  ['Valhalla', 'transport-mobility', 'D:rest-https'],
  ['OpenTripPlanner', 'transport-mobility', 'A:GRAPHQL'],
  ['State DOT public camera pages', 'news-media', 'C:hls'],
  ['National Park Service public webcams', 'news-media', 'D:rest-https'],
  // Disasters & government open data
  ['USGS Earthquake GeoJSON feeds', 'government-open-data', 'D:rest-https'],
  ['NASA EONET', 'government-open-data', 'D:rest-https'],
  ['ReliefWeb API', 'government-open-data', 'D:rest-https'],
  ['FEMA OpenFEMA', 'government-open-data', 'D:rest-https'],
  ['Global Disaster Alert and Coordination System public feeds', 'government-open-data', 'D:rest-https'],
  ['Data.gov', 'government-open-data', 'D:rest-https'],
  ['USAspending.gov API', 'government-open-data', 'D:rest-https'],
  ['Grants.gov public listings', 'commerce-selling', 'D:rest-https'],
  ['SAM.gov public opportunity pages', 'commerce-selling', 'D:rest-https'],
  // Crypto & chain
  ['DefiLlama Free API', 'crypto-chain', 'D:rest-https'],
  ['CoinPaprika public endpoints', 'crypto-chain', 'D:rest-https'],
  ['GeckoTerminal public API', 'crypto-chain', 'D:rest-https'],
  ['DexScreener public API', 'crypto-chain', 'D:rest-https'],
  ['Binance public market-data endpoints', 'crypto-chain', 'D:websocket'],
  ['Coinbase Exchange public endpoints', 'crypto-chain', 'D:websocket'],
  ['Mempool.space public API', 'crypto-chain', 'D:rest-https'],
  ['Blockstream Esplora public API', 'crypto-chain', 'D:rest-https'],
  ['Blockscout public instances', 'crypto-chain', 'D:rest-https'],
  ['Ankr public RPC endpoints', 'crypto-chain', 'A:JSON_RPC'],
  ['1RPC public endpoints', 'crypto-chain', 'A:JSON_RPC'],
  ['Bitcoin Core', 'crypto-chain', 'A:JSON_RPC'],
  ['Geth', 'crypto-chain', 'A:JSON_RPC'],
  // Finance & knowledge
  ['World Bank Indicators API', 'finance-markets', 'D:rest-https'],
  ['SEC EDGAR public submissions', 'finance-markets', 'D:rest-https'],
  ['FRED public CSV downloads', 'finance-markets', 'D:rest-https'],
  ['Wikipedia API', 'knowledge-education', 'D:rest-https'],
  ['Wikidata SPARQL endpoint', 'knowledge-education', 'D:rest-https'],
  ['Crossref public REST API', 'knowledge-education', 'D:rest-https'],
  ['arXiv public API', 'knowledge-education', 'D:rest-https'],
  ['PubMed E-utilities', 'health', 'D:rest-https'],
  ['Open Library API', 'knowledge-education', 'D:rest-https'],
  ['Internet Archive metadata API', 'knowledge-education', 'D:rest-https'],
  ['Library of Congress public API', 'knowledge-education', 'D:rest-https'],
  // AI, media, messaging, data, device, security (self-hosted seams)
  ['Ollama', 'ai-ml', 'D:rest-https'],
  ['LiveKit open-source server', 'communication-social', 'A:WEBRTC'],
  ['Janus WebRTC Server', 'communication-social', 'A:WEBRTC'],
  ['MediaMTX', 'news-media', 'E:rtsp'],
  ['Eclipse Mosquitto', 'iot-device-wireless', 'D:mqtt'],
  ['Apache Kafka', 'iot-device-wireless', 'E:kafka'],
  ['RabbitMQ', 'iot-device-wireless', 'E:amqp'],
  ['PostgreSQL', 'productivity-files', 'B:sql'],
  ['SQLite', 'productivity-files', 'B:sql'],
  ['OpenSearch', 'productivity-files', 'D:rest-https'],
  ['Qdrant', 'ai-ml', 'D:rest-https'],
  ['Home Assistant', 'iot-device-wireless', 'D:websocket'],
  ['ChirpStack', 'iot-device-wireless', 'E:lora'],
  ['gpsd', 'iot-device-wireless', 'F:gps-gnss'],
  ['ROS 2', 'iot-device-wireless', 'F:ros'],
  ['Keycloak', 'security-identity', 'E:oidc'],
  ['Prometheus', 'security-identity', 'D:rest-https'],
  ['Grafana OSS', 'security-identity', 'D:rest-https'],
  ['OpenSSH SFTP', 'productivity-files', 'B:sftp'],
  ['Socket.IO', 'code-dev', 'D:websocket'],
  ['gRPC open-source libraries', 'code-dev', 'A:GRPC'],
];

const slug = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const GATE: Record<string, string> = {
  KEYLESS_VERIFIED:
    'Catalog profile only: keyless consumer recorded elsewhere in KEYLESS_420; this profile claims no connection until its own dated probe.',
  KEYLESS_CANDIDATE:
    'Catalog only: verify exact anonymous endpoint, licence and limits, then wire keyless with fallback; dated probe before any bright claim.',
  SELF_HOSTED_FREE:
    'Catalog only: self-hosted install needs a host/compute decision; not installed by listing.',
  NEEDS_KEY_OR_ACCOUNT:
    'Not connected: free key/account leg owed (owner tap, email-only-or-skip); key stored would still not be connected.',
};

export const CONNECTOR_PROFILES_BATCH1: ConnectorProfileBatch1[] = ROWS.map(
  ([name, category, hookupMethod]) => {
    const src = KEYLESS_420.find((e) => e.name === name);
    const sourceClass = src?.keyless ?? 'MISSING_FROM_SOURCE';
    return {
      id: `batch1-${slug(name)}`,
      name,
      category,
      hookupMethod,
      authClass: (sourceClass === 'NEEDS_KEY_OR_ACCOUNT' ? 'B'
        : sourceClass === 'SELF_HOSTED_FREE' ? 'F' : 'A') as AuthClass,
      costClass: (sourceClass === 'KEYLESS_VERIFIED' ? 'FREE_KEYLESS'
        : sourceClass === 'SELF_HOSTED_FREE' ? 'SELF_HOSTABLE'
        : 'UNKNOWN') as Batch1CostClass,
      rateLimit: 'UNKNOWN',
      state: (sourceClass === 'NEEDS_KEY_OR_ACCOUNT'
        ? 'NOT_CONNECTED' : 'CATALOG') as Batch1State,
      fallbacks: ['NO_DATA'],
      source: 'src/keyless-420-registry.ts',
      sourceClass,
      gateNote: GATE[sourceClass] ?? 'Catalog only: source class unrecorded; triage owed.',
      canExecute: false,
    };
  },
);

const COST_CLASSES = new Set<Batch1CostClass>([
  'FREE_KEYLESS', 'FREE_KEY_REQUIRED', 'FREE_OAUTH', 'FREE_WITH_LIMITS',
  'FREE_WITH_ATTRIBUTION', 'FREEMIUM', 'PAID', 'SELF_HOSTABLE', 'UNKNOWN',
]);
const norm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function connectorProfilesBatch1Problems(
  rows: ConnectorProfileBatch1[] = CONNECTOR_PROFILES_BATCH1,
): string[] {
  const out: string[] = [];
  if (rows.length < 60) out.push(`batch1:${rows.length}<60`);
  const categories = new Set(PROVIDER_CATEGORIES.map((c) => c.id));
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  const seedIds = new Set(CONNECTOR_PROFILES.map((p) => p.id));
  const seedNames = new Set(CONNECTOR_PROFILES.map((p) => norm(p.provider)));
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const r of rows) {
    const raw = r as unknown as Record<string, unknown>;
    for (const k of ['secret', 'secretValue', 'apiKey', 'token', 'password', 'envName'])
      if (k in raw) out.push(`${r.id}: forbidden secret field "${k}"`);
    if (ids.has(r.id)) out.push(`dup-id:${r.id}`);
    ids.add(r.id);
    if (names.has(norm(r.name))) out.push(`dup-name:${r.name}`);
    names.add(norm(r.name));
    if (seedIds.has(r.id) || seedNames.has(norm(r.name)))
      out.push(`duplicates-seed-profile:${r.name}`);
    if (!KEYLESS_420.some((e) => e.name === r.name))
      out.push(`not-named-in-repo:${r.name}`);
    if (!categories.has(r.category)) out.push(`category:${r.id}:${r.category}`);
    if (!hookups.has(r.hookupMethod)) out.push(`hookup-not-in-113:${r.id}:${r.hookupMethod}`);
    if (!'ABCDEFG'.includes(r.authClass)) out.push(`auth:${r.id}`);
    if (!COST_CLASSES.has(r.costClass)) out.push(`cost:${r.id}:${r.costClass}`);
    if (r.rateLimit !== 'UNKNOWN') out.push(`rateLimit-invented:${r.id}`);
    if (r.state !== 'CATALOG' && r.state !== 'NOT_CONNECTED')
      out.push(`state-not-honest:${r.id}:${r.state}`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA')
      out.push(`fallback-not-no-data:${r.id}`);
    if (!r.gateNote) out.push(`gate:${r.id}`);
    if (r.canExecute !== false) out.push(`execute:${r.id}`);
    /* Derivation honesty: cost/state/auth must match source class. */
    if (r.sourceClass === 'KEYLESS_CANDIDATE' && r.costClass !== 'UNKNOWN')
      out.push(`candidate-claims-free:${r.id}`);
    if (r.sourceClass === 'NEEDS_KEY_OR_ACCOUNT'
      && (r.state !== 'NOT_CONNECTED' || r.authClass !== 'B'))
      out.push(`needs-key-not-held:${r.id}`);
    if (r.sourceClass === 'SELF_HOSTED_FREE' && r.costClass !== 'SELF_HOSTABLE')
      out.push(`self-hosted-cost:${r.id}`);
  }
  if (connectorProfilesBatch1CanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}

export function connectorProfilesBatch1Counts(
  rows: ConnectorProfileBatch1[] = CONNECTOR_PROFILES_BATCH1,
) {
  const by = (k: (r: ConnectorProfileBatch1) => string) =>
    rows.reduce<Record<string, number>>((m, r) => {
      m[k(r)] = (m[k(r)] ?? 0) + 1; return m;
    }, {});
  return {
    total: rows.length,
    seedProfiles: CONNECTOR_PROFILES.length,
    combinedProfiles: CONNECTOR_PROFILES.length + rows.length,
    hookupMethodsUsed: new Set(rows.map((r) => r.hookupMethod)).size,
    byCategory: by((r) => r.category),
    byHookupMethod: by((r) => r.hookupMethod),
    byAuthClass: by((r) => r.authClass),
    byCostClass: by((r) => r.costClass),
    byState: by((r) => r.state),
    bySourceClass: by((r) => r.sourceClass),
    rateLimitUnknown: rows.filter((r) => r.rateLimit === 'UNKNOWN').length,
  };
}
