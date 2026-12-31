/* MTI6 connector profiles batch 2 (Lane K, 2026-12-30).
 *
 * Next batch after batch 1 (93 profiles; seed 14 + batch 1 = 107).
 * This batch adds 119 more provider profiles, every one already
 * named in-repo in src/keyless-420-registry.ts (KEYLESS_420, 420
 * entries) — the lookup below proves it, and the validator refuses
 * any name not found there, any duplicate of the 14 seed profiles,
 * and any duplicate of batch 1 (id + normalized name).
 *
 * Honest states only: CATALOG (listed, gate named, inert) or
 * NOT_CONNECTED (key/account leg owed). This profile claims no
 * connection and no live data even where a keyless consumer is
 * recorded elsewhere; promotion needs its own dated probe. Cost
 * class exact vocabulary, derived from recorded keyless class:
 * KEYLESS_VERIFIED -> FREE_KEYLESS, SELF_HOSTED_FREE ->
 * SELF_HOSTABLE, candidate / needs-key -> UNKNOWN (free never
 * claimed from a listing). Rate limit UNKNOWN every row: none
 * recorded in source; unmeasured is UNKNOWN, never zero, never
 * invented. Fallback ends NO_DATA. No network, no secrets, no
 * signup, execution DISABLED. Erasable TS only. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import {
  CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass,
} from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH2_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch2CanExecute(): false { return false; }

export type Batch2CostClass =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_OAUTH'
  | 'FREE_WITH_LIMITS' | 'FREE_WITH_ATTRIBUTION' | 'FREEMIUM'
  | 'PAID' | 'SELF_HOSTABLE' | 'UNKNOWN';
export type Batch2State = 'CATALOG' | 'NOT_CONNECTED';

export interface ConnectorProfileBatch2 {
  id: string;
  name: string;
  category: string;
  hookupMethod: string;
  authClass: AuthClass;
  costClass: Batch2CostClass;
  rateLimit: 'UNKNOWN';
  state: Batch2State;
  fallbacks: string[];
  source: 'src/keyless-420-registry.ts';
  sourceClass: string;
  gateNote: string;
  canExecute: false;
}

/* [exact KEYLESS_420 name, provider category, hookup method key] */
const ROWS: Array<[string, string, string]> = [
  ['OpenAddresses', 'maps-geo', 'D:rest-https'],
  ['Geofabrik', 'maps-geo', 'D:rest-https'],
  ['OpenMapTiles open-source tooling', 'maps-geo', 'C:wms-wmts'],
  ['MapLibre GL JS', 'maps-geo', 'D:rest-https'],
  ['CesiumJS', 'maps-geo', 'C:3d-tiles'],
  ['MapServer', 'maps-geo', 'C:wms-wmts'],
  ['QGIS Server', 'maps-geo', 'C:wms-wmts'],
  ['GDAL', 'maps-geo', 'D:rest-https'],
  ['Martin Tile Server', 'maps-geo', 'D:rest-https'],
  ['NASA Worldview', 'space-earth', 'C:wms-wmts'],
  ['NASA Earthdata Search', 'space-earth', 'D:api-keys'],
  ['USGS EarthExplorer', 'space-earth', 'D:api-keys'],
  ['NASA MODIS products', 'space-earth', 'D:rest-https'],
  ['NASA VIIRS products', 'space-earth', 'D:rest-https'],
  ['OpenAerialMap', 'space-earth', 'D:rest-https'],
  ['NASA SRTM public datasets', 'maps-geo', 'D:rest-https'],
  ['Copernicus DEM public products', 'maps-geo', 'D:rest-https'],
  ['ETOPO', 'maps-geo', 'D:rest-https'],
  ['ASTER GDEM public datasets', 'maps-geo', 'D:rest-https'],
  ['NOAA National Data Buoy Center', 'maritime-aviation', 'D:rest-https'],
  ['NOAA CoastWatch', 'maritime-aviation', 'D:rest-https'],
  ['HydroSHEDS', 'energy-environment', 'D:rest-https'],
  ['OpenSeaMap', 'maritime-aviation', 'D:rest-https'],
  ['Marine Regions', 'maritime-aviation', 'D:rest-https'],
  ['NOAA NEXRAD public data', 'weather-climate', 'D:rest-https'],
  ['NOAA National Hurricane Center', 'weather-climate', 'D:rest-https'],
  ['NOAA Space Weather Prediction Center', 'weather-climate', 'D:rest-https'],
  ['Environment Canada public weather feeds', 'weather-climate', 'D:rest-https'],
  ['MeteoSwiss Open Government Data', 'weather-climate', 'D:rest-https'],
  ['OpenFlights datasets', 'maritime-aviation', 'D:rest-https'],
  ['FAA NASR public data', 'maritime-aviation', 'D:rest-https'],
  ['MTA Long Island Rail Road GTFS Realtime', 'transport-mobility', 'C:gtfs-realtime'],
  ['MTA Metro-North GTFS Realtime', 'transport-mobility', 'C:gtfs-realtime'],
  ['MTA Static GTFS', 'transport-mobility', 'D:rest-https'],
  ['511NY public GTFS downloads', 'transport-mobility', 'D:rest-https'],
  ['OpenRailwayMap', 'transport-mobility', 'D:rest-https'],
  ['NYC DOT Traffic Speeds dataset', 'transport-mobility', 'D:rest-https'],
  ['GraphHopper Open Source', 'transport-mobility', 'D:rest-https'],
  ['pgRouting', 'transport-mobility', 'B:sql'],
  ['SUMO', 'transport-mobility', 'D:rest-https'],
  ['Municipal public webcam portals', 'news-media', 'C:hls'],
  ['Public port webcam portals', 'news-media', 'C:hls'],
  ['USGS Volcano Hazards Program', 'government-open-data', 'D:rest-https'],
  ['Smithsonian Global Volcanism Program', 'government-open-data', 'D:rest-https'],
  ['NOAA Tsunami Warning Centers', 'government-open-data', 'D:rest-https'],
  ['Humanitarian Data Exchange public datasets', 'government-open-data', 'D:rest-https'],
  ['OBIS', 'energy-environment', 'D:rest-https'],
  ['SoilGrids', 'energy-environment', 'D:rest-https'],
  ['WorldClim public datasets', 'energy-environment', 'D:rest-https'],
  ['Global Forest Watch public datasets', 'energy-environment', 'D:api-keys'],
  ['DefiLlama TVL endpoints', 'crypto-chain', 'D:rest-https'],
  ['DefiLlama stablecoin endpoints', 'crypto-chain', 'D:rest-https'],
  ['Bitstamp public endpoints', 'crypto-chain', 'D:websocket'],
  ['Bitfinex public market-data endpoints', 'crypto-chain', 'D:websocket'],
  ['OKX public market-data endpoints', 'crypto-chain', 'D:websocket'],
  ['Bybit public market-data endpoints', 'crypto-chain', 'D:websocket'],
  ['Chainlist public registry', 'crypto-chain', 'D:rest-https'],
  ['PublicNode', 'crypto-chain', 'A:JSON_RPC'],
  ['dRPC public endpoints', 'crypto-chain', 'A:JSON_RPC'],
  ['Nethermind', 'crypto-chain', 'A:JSON_RPC'],
  ['Erigon', 'crypto-chain', 'A:JSON_RPC'],
  ['Solana validator software', 'crypto-chain', 'A:JSON_RPC'],
  ['Cosmos SDK', 'crypto-chain', 'A:GRPC'],
  ['IMF public datasets', 'finance-markets', 'D:rest-https'],
  ['OECD public datasets', 'finance-markets', 'D:rest-https'],
  ['Bureau of Labor Statistics public data', 'finance-markets', 'D:rest-https'],
  ['GLEIF public data', 'finance-markets', 'D:rest-https'],
  ['SBA public resources', 'commerce-selling', 'D:rest-https'],
  ['USDA public agricultural market reports', 'commerce-selling', 'D:rest-https'],
  ['UN Comtrade public data', 'commerce-selling', 'D:rest-https'],
  ['Wikimedia Commons API', 'knowledge-education', 'D:rest-https'],
  ['OpenAlex', 'knowledge-education', 'D:rest-https'],
  ['Europe PMC REST API', 'health', 'D:rest-https'],
  ['Project Gutenberg catalog', 'knowledge-education', 'D:rest-https'],
  ['Semantic Scholar public resources', 'knowledge-education', 'D:api-keys'],
  ['llama.cpp', 'ai-ml', 'D:rest-https'],
  ['vLLM', 'ai-ml', 'D:rest-https'],
  ['LocalAI', 'ai-ml', 'D:rest-https'],
  ['Whisper.cpp', 'ai-ml', 'D:rest-https'],
  ['Piper', 'ai-ml', 'D:rest-https'],
  ['OpenCV', 'ai-ml', 'D:rest-https'],
  ['WebRTC browser APIs', 'communication-social', 'A:WEBRTC'],
  ['Blender', 'news-media', 'D:rest-https'],
  ['Godot Engine', 'sports-entertainment', 'D:rest-https'],
  ['Three.js', 'news-media', 'D:rest-https'],
  ['FFmpeg', 'news-media', 'E:rtmp'],
  ['GStreamer', 'news-media', 'E:srt'],
  ['Jitsi Meet', 'communication-social', 'A:WEBRTC'],
  ['Authelia', 'security-identity', 'E:oidc'],
  ['Authentik', 'security-identity', 'E:oidc'],
  ['OpenTelemetry', 'security-identity', 'A:GRPC'],
  ['Wazuh', 'security-identity', 'D:rest-https'],
  ['Suricata', 'security-identity', 'D:rest-https'],
  ['CrowdSec open-source components', 'security-identity', 'D:rest-https'],
  ['n8n self-hosted edition', 'productivity-files', 'B:webhooks'],
  ['Node-RED', 'iot-device-wireless', 'D:mqtt'],
  ['Apache Airflow', 'productivity-files', 'D:rest-https'],
  ['NATS', 'iot-device-wireless', 'D:websocket'],
  ['DuckDB', 'productivity-files', 'B:sql'],
  ['Valkey', 'productivity-files', 'D:rest-https'],
  ['ClickHouse open-source edition', 'productivity-files', 'B:sql'],
  ['MinIO', 'productivity-files', 'D:rest-https'],
  ['Meilisearch', 'productivity-files', 'D:rest-https'],
  ['ESPHome', 'iot-device-wireless', 'D:mqtt'],
  ['Tasmota', 'iot-device-wireless', 'D:mqtt'],
  ['EMQX open-source edition', 'iot-device-wireless', 'D:mqtt'],
  ['The Things Stack open-source components', 'iot-device-wireless', 'E:lora'],
  ['Web Bluetooth API', 'iot-device-wireless', 'D:bluetooth'],
  ['Web Serial API', 'iot-device-wireless', 'F:serial-uart'],
  ['WebUSB API', 'iot-device-wireless', 'F:usb'],
  ['OpenPLC', 'iot-device-wireless', 'E:modbus'],
  ['NGINX', 'code-dev', 'D:rest-https'],
  ['Caddy', 'code-dev', 'D:rest-https'],
  ['Centrifugo', 'communication-social', 'D:websocket'],
  ['Mercure', 'communication-social', 'D:sse'],
  ['ConnectRPC', 'code-dev', 'A:GRPC'],
  ['Debezium', 'productivity-files', 'E:kafka'],
  ['SFTPGo', 'productivity-files', 'B:sftp'],
  ['coturn', 'communication-social', 'A:WEBRTC'],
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

export const CONNECTOR_PROFILES_BATCH2: ConnectorProfileBatch2[] = ROWS.map(
  ([name, category, hookupMethod]) => {
    const src = KEYLESS_420.find((e) => e.name === name);
    const sourceClass = src?.keyless ?? 'MISSING_FROM_SOURCE';
    return {
      id: `batch2-${slug(name)}`,
      name,
      category,
      hookupMethod,
      authClass: (sourceClass === 'NEEDS_KEY_OR_ACCOUNT' ? 'B'
        : sourceClass === 'SELF_HOSTED_FREE' ? 'F' : 'A') as AuthClass,
      costClass: (sourceClass === 'KEYLESS_VERIFIED' ? 'FREE_KEYLESS'
        : sourceClass === 'SELF_HOSTED_FREE' ? 'SELF_HOSTABLE'
        : 'UNKNOWN') as Batch2CostClass,
      rateLimit: 'UNKNOWN',
      state: (sourceClass === 'NEEDS_KEY_OR_ACCOUNT'
        ? 'NOT_CONNECTED' : 'CATALOG') as Batch2State,
      fallbacks: ['NO_DATA'],
      source: 'src/keyless-420-registry.ts',
      sourceClass,
      gateNote: GATE[sourceClass] ?? 'Catalog only: source class unrecorded; triage owed.',
      canExecute: false,
    };
  },
);

const COST_CLASSES = new Set<Batch2CostClass>([
  'FREE_KEYLESS', 'FREE_KEY_REQUIRED', 'FREE_OAUTH', 'FREE_WITH_LIMITS',
  'FREE_WITH_ATTRIBUTION', 'FREEMIUM', 'PAID', 'SELF_HOSTABLE', 'UNKNOWN',
]);
const norm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function connectorProfilesBatch2Problems(
  rows: ConnectorProfileBatch2[] = CONNECTOR_PROFILES_BATCH2,
): string[] {
  const out: string[] = [];
  if (rows.length < 93) out.push(`batch2:${rows.length}<93`);
  const categories = new Set(PROVIDER_CATEGORIES.map((c) => c.id));
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  const seedIds = new Set(CONNECTOR_PROFILES.map((p) => p.id));
  const seedNames = new Set(CONNECTOR_PROFILES.map((p) => norm(p.provider)));
  const batch1Ids = new Set(CONNECTOR_PROFILES_BATCH1.map((p) => p.id));
  const batch1Names = new Set(CONNECTOR_PROFILES_BATCH1.map((p) => norm(p.name)));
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
    if (batch1Ids.has(r.id) || batch1Names.has(norm(r.name)))
      out.push(`duplicates-batch1-profile:${r.name}`);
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
    if (r.sourceClass === 'KEYLESS_CANDIDATE' && r.costClass !== 'UNKNOWN')
      out.push(`candidate-claims-free:${r.id}`);
    if (r.sourceClass === 'NEEDS_KEY_OR_ACCOUNT'
      && (r.state !== 'NOT_CONNECTED' || r.authClass !== 'B'))
      out.push(`needs-key-not-held:${r.id}`);
    if (r.sourceClass === 'SELF_HOSTED_FREE' && r.costClass !== 'SELF_HOSTABLE')
      out.push(`self-hosted-cost:${r.id}`);
  }
  if (connectorProfilesBatch2CanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}

export function connectorProfilesBatch2Counts(
  rows: ConnectorProfileBatch2[] = CONNECTOR_PROFILES_BATCH2,
) {
  const by = (k: (r: ConnectorProfileBatch2) => string) =>
    rows.reduce<Record<string, number>>((m, r) => {
      m[k(r)] = (m[k(r)] ?? 0) + 1; return m;
    }, {});
  return {
    total: rows.length,
    seedProfiles: CONNECTOR_PROFILES.length,
    batch1Profiles: CONNECTOR_PROFILES_BATCH1.length,
    combinedProfiles: CONNECTOR_PROFILES.length
      + CONNECTOR_PROFILES_BATCH1.length + rows.length,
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
