/* MTI6 connector profiles batch 3 (2026-12-31).
 *
 * Next batch after batch 2 (seed 14 + batch 1 93 + batch 2 119
 * = 226). This batch adds 150 more provider profiles, every one
 * already named in-repo in src/keyless-420-registry.ts
 * (KEYLESS_420, 420 entries) — the lookup below proves it, and
 * the validator refuses any name not found there, any duplicate
 * of the 14 seed profiles, and any duplicate of batch 1 or
 * batch 2 (id + normalized name). Three KEYLESS_VERIFIED names
 * that near-duplicate seed profiles (Open-Meteo, Kraken,
 * Ethereum public RPC) were deliberately skipped, so no
 * FREE_KEYLESS claim is made in this batch.
 *
 * Honest states only: CATALOG (listed, gate named, inert) or
 * NOT_CONNECTED (key/account leg owed). This profile claims no
 * connection and no live data; promotion needs its own dated
 * probe. Cost class exact vocabulary, derived from recorded
 * keyless class: KEYLESS_VERIFIED -> FREE_KEYLESS,
 * SELF_HOSTED_FREE -> SELF_HOSTABLE, candidate / needs-key ->
 * UNKNOWN (free never claimed from a listing). Rate limit
 * UNKNOWN every row: none recorded in source; unmeasured is
 * UNKNOWN, never zero, never invented. Fallback ends NO_DATA.
 * No network, no secrets, no signup, execution DISABLED.
 * Erasable TS only. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import {
  CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass,
} from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH3_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch3CanExecute(): false { return false; }

export type Batch3CostClass =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_OAUTH'
  | 'FREE_WITH_LIMITS' | 'FREE_WITH_ATTRIBUTION' | 'FREEMIUM'
  | 'PAID' | 'SELF_HOSTABLE' | 'UNKNOWN';
export type Batch3State = 'CATALOG' | 'NOT_CONNECTED';

export interface ConnectorProfileBatch3 {
  id: string;
  name: string;
  category: string;
  hookupMethod: string;
  authClass: AuthClass;
  costClass: Batch3CostClass;
  rateLimit: 'UNKNOWN';
  state: Batch3State;
  fallbacks: string[];
  source: 'src/keyless-420-registry.ts';
  sourceClass: string;
  gateNote: string;
  canExecute: false;
}

/* [exact KEYLESS_420 name, provider category, hookup method key] */
const ROWS: Array<[string, string, string]> = [
  ['BBBike Extract Service', 'maps-geo', 'D:rest-https'],
  ['OpenLayers', 'maps-geo', 'D:rest-https'],
  ['Leaflet', 'maps-geo', 'D:rest-https'],
  ['deck.gl', 'maps-geo', 'D:rest-https'],
  ['Turf.js', 'maps-geo', 'D:rest-https'],
  ['Proj4js', 'maps-geo', 'D:rest-https'],
  ['Tippecanoe', 'maps-geo', 'D:rest-https'],
  ['NOAA CLASS public datasets', 'space-earth', 'D:api-keys'],
  ['NASA FIRMS public feeds', 'space-earth', 'D:api-keys'],
  ['USGS National Map', 'space-earth', 'D:rest-https'],
  ['Radiant Earth open datasets', 'space-earth', 'D:rest-https'],
  ['OpenTopography public datasets', 'maps-geo', 'D:api-keys'],
  ['NOAA Coastal DEM datasets', 'maps-geo', 'D:rest-https'],
  ['USGS National Elevation Dataset archives', 'maps-geo', 'D:rest-https'],
  ['Natural Earth raster data', 'maps-geo', 'D:rest-https'],
  ['NOAA ERSST', 'energy-environment', 'D:rest-https'],
  ['NOAA WaveWatch III public outputs', 'energy-environment', 'D:rest-https'],
  ['USGS Water Data', 'energy-environment', 'D:rest-https'],
  ['Global Runoff Data Centre public resources', 'energy-environment', 'D:rest-https'],
  ['HydroBASINS', 'energy-environment', 'D:rest-https'],
  ['HydroRIVERS', 'energy-environment', 'D:rest-https'],
  ['OpenStreetMap Waterways', 'energy-environment', 'D:rest-https'],
  ['NOAA Storm Prediction Center', 'weather-climate', 'D:rest-https'],
  ['NOAA Weather Prediction Center', 'weather-climate', 'D:rest-https'],
  ['NOAA Climate Prediction Center', 'weather-climate', 'D:rest-https'],
  ['NOAA Climate Data Online public resources', 'weather-climate', 'D:rest-https'],
  ['NOAA Integrated Surface Database', 'weather-climate', 'D:rest-https'],
  ['NOAA Global Summary of the Day', 'weather-climate', 'D:rest-https'],
  ['Météo-France open datasets', 'weather-climate', 'D:rest-https'],
  ['EUMETSAT public products', 'weather-climate', 'D:rest-https'],
  ['FAA NOTAM public information', 'maritime-aviation', 'D:api-keys'],
  ['FAA airport data downloads', 'maritime-aviation', 'D:rest-https'],
  ['NOAA Aviation Weather Center public products', 'maritime-aviation', 'D:rest-https'],
  ['OpenStreetMap Aeroway data', 'maritime-aviation', 'D:rest-https'],
  ['ICAO public reference resources', 'maritime-aviation', 'D:api-keys'],
  ['MTA Service Alerts GTFS Realtime', 'transport-mobility', 'C:gtfs-realtime'],
  ['MTA Elevator and Escalator feeds', 'transport-mobility', 'D:rest-https'],
  ['GTFS Schedule specification', 'transport-mobility', 'D:rest-https'],
  ['GTFS Realtime specification', 'transport-mobility', 'D:rest-https'],
  ['General Bikeshare Feed Specification', 'transport-mobility', 'D:rest-https'],
  ['OpenStreetMap Railway data', 'transport-mobility', 'D:rest-https'],
  ['OpenStreetMap Public Transport data', 'transport-mobility', 'D:rest-https'],
  ['NYC Street Centerline', 'transport-mobility', 'D:rest-https'],
  ['NYC Traffic Volume Counts', 'transport-mobility', 'D:rest-https'],
  ['NYC Motor Vehicle Collisions', 'transport-mobility', 'D:rest-https'],
  ['NYC Street Construction datasets', 'transport-mobility', 'D:rest-https'],
  ['NYC Parking Regulation datasets', 'transport-mobility', 'D:rest-https'],
  ['NYC Bicycle Route datasets', 'transport-mobility', 'D:rest-https'],
  ['NYC Open Streets datasets', 'transport-mobility', 'D:rest-https'],
  ['OpenStreetMap Highway data', 'transport-mobility', 'D:rest-https'],
  ['OpenStreetMap Turn Restrictions', 'transport-mobility', 'D:rest-https'],
  ['OpenStreetMap Traffic Signals', 'transport-mobility', 'D:rest-https'],
  ['OpenRouteService open-source engine', 'transport-mobility', 'D:rest-https'],
  ['Project OSRM data tools', 'transport-mobility', 'D:rest-https'],
  ['NOAA public camera resources', 'news-media', 'C:hls'],
  ['USGS public camera resources', 'news-media', 'C:hls'],
  ['University public weather cameras', 'news-media', 'C:hls'],
  ['Public observatory cameras', 'news-media', 'C:hls'],
  ['NASA FIRMS', 'government-open-data', 'D:api-keys'],
  ['NOAA Storm Events Database', 'government-open-data', 'D:rest-https'],
  ['OpenStreetMap disaster mapping data', 'government-open-data', 'D:rest-https'],
  ['USGS Biodiversity Information', 'energy-environment', 'D:rest-https'],
  ['NASA MODIS Vegetation products', 'energy-environment', 'D:rest-https'],
  ['NASA VIIRS vegetation products', 'energy-environment', 'D:rest-https'],
  ['CHELSA public datasets', 'energy-environment', 'D:rest-https'],
  ['FAO public geospatial datasets', 'energy-environment', 'D:rest-https'],
  ['Protected Planet public datasets', 'energy-environment', 'D:api-keys'],
  ['OpenStreetMap Natural Features', 'energy-environment', 'D:rest-https'],
  ['USDA Forest Service public datasets', 'energy-environment', 'D:rest-https'],
  ['DefiLlama price endpoints', 'crypto-chain', 'D:rest-https'],
  ['DefiLlama fee and revenue endpoints', 'crypto-chain', 'D:rest-https'],
  ['DefiLlama volume endpoints', 'crypto-chain', 'D:rest-https'],
  ['CoinCap public endpoints', 'crypto-chain', 'D:websocket'],
  ['KuCoin public market-data endpoints', 'crypto-chain', 'D:websocket'],
  ['Blockchain.com public charts', 'crypto-chain', 'D:rest-https'],
  ['Blockchair public resources', 'crypto-chain', 'D:api-keys'],
  ['Etherscan public website data', 'crypto-chain', 'D:api-keys'],
  ['LlamaNodes public endpoints', 'crypto-chain', 'A:JSON_RPC'],
  ['Reth', 'crypto-chain', 'A:JSON_RPC'],
  ['Besu', 'crypto-chain', 'A:JSON_RPC'],
  ['CometBFT', 'crypto-chain', 'A:JSON_RPC'],
  ['US Census Bureau public datasets', 'finance-markets', 'D:rest-https'],
  ['Bureau of Economic Analysis public data', 'finance-markets', 'D:rest-https'],
  ['SEC company facts datasets', 'finance-markets', 'D:rest-https'],
  ['OpenCorporates public website records', 'finance-markets', 'D:api-keys'],
  ['NYC Open Data business datasets', 'finance-markets', 'D:rest-https'],
  ['OpenStreetMap business locations', 'finance-markets', 'D:rest-https'],
  ['USAspending.gov', 'commerce-selling', 'D:rest-https'],
  ['US Census Business Patterns', 'commerce-selling', 'D:rest-https'],
  ['BLS Occupational Employment data', 'commerce-selling', 'D:rest-https'],
  ['BEA Regional Economic Accounts', 'commerce-selling', 'D:rest-https'],
  ['NYC Open Data business licenses', 'commerce-selling', 'D:rest-https'],
  ['NYC Open Data property datasets', 'commerce-selling', 'D:rest-https'],
  ['NYC Open Data commercial geography', 'commerce-selling', 'D:rest-https'],
  ['US Energy Information Administration public datasets', 'commerce-selling', 'D:rest-https'],
  ['World Bank Projects & Operations', 'commerce-selling', 'D:rest-https'],
  ['OpenStreetMap shops and amenities', 'commerce-selling', 'D:rest-https'],
  ['Smithsonian Open Access', 'knowledge-education', 'D:api-keys'],
  ['Europeana public collections', 'knowledge-education', 'D:api-keys'],
  ['Hugging Face Transformers', 'ai-ml', 'D:rest-https'],
  ['ONNX Runtime', 'ai-ml', 'D:rest-https'],
  ['TensorFlow', 'ai-ml', 'D:rest-https'],
  ['PyTorch', 'ai-ml', 'D:rest-https'],
  ['OpenVINO', 'ai-ml', 'D:rest-https'],
  ['MLX', 'ai-ml', 'D:rest-https'],
  ['Vosk', 'ai-ml', 'D:rest-https'],
  ['Coqui TTS open-source components', 'ai-ml', 'D:rest-https'],
  ['Silero VAD', 'ai-ml', 'D:rest-https'],
  ['Web Speech API', 'ai-ml', 'D:rest-https'],
  ['Web Audio API', 'ai-ml', 'D:rest-https'],
  ['MediaPipe', 'ai-ml', 'D:rest-https'],
  ['Babylon.js', 'news-media', 'D:rest-https'],
  ['VRM open format', 'news-media', 'D:rest-https'],
  ['glTF', 'news-media', 'D:rest-https'],
  ['OpenUSD', 'news-media', 'D:rest-https'],
  ['MakeHuman', 'news-media', 'D:rest-https'],
  ['MB-Lab', 'news-media', 'D:rest-https'],
  ['Mixamo-compatible animation files', 'news-media', 'D:api-keys'],
  ['OpenPose-compatible implementations', 'news-media', 'D:rest-https'],
  ['MediaPipe Face Landmarker', 'news-media', 'D:rest-https'],
  ['Rhubarb Lip Sync', 'news-media', 'D:rest-https'],
  ['Kalidokit', 'news-media', 'D:rest-https'],
  ['three-vrm', 'news-media', 'D:rest-https'],
  ['Godot AnimationTree', 'news-media', 'D:rest-https'],
  ['Blender Rigify', 'news-media', 'D:rest-https'],
  ['OpenSeeFace', 'news-media', 'D:rest-https'],
  ['ARKit-compatible blendshape standards', 'news-media', 'D:api-keys'],
  ['WebGL', 'news-media', 'D:rest-https'],
  ['OpenBao', 'security-identity', 'D:rest-https'],
  ['Loki', 'security-identity', 'D:rest-https'],
  ['Jaeger', 'security-identity', 'D:rest-https'],
  ['Sentry self-hosted components', 'security-identity', 'D:rest-https'],
  ['Zeek', 'security-identity', 'D:rest-https'],
  ['Trivy', 'security-identity', 'D:rest-https'],
  ['OWASP ZAP', 'security-identity', 'D:rest-https'],
  ['Fail2ban', 'security-identity', 'D:rest-https'],
  ['ClamAV', 'security-identity', 'D:rest-https'],
  ['YARA', 'security-identity', 'D:rest-https'],
  ['OpenSCAP', 'security-identity', 'D:rest-https'],
  ['Temporal open-source server', 'productivity-files', 'D:rest-https'],
  ['Prefect open-source components', 'productivity-files', 'D:rest-https'],
  ['Dagster open-source components', 'productivity-files', 'D:rest-https'],
  ['Celery', 'productivity-files', 'D:rest-https'],
  ['BullMQ', 'productivity-files', 'D:rest-https'],
  ['Redis', 'productivity-files', 'D:rest-https'],
  ['LangGraph open-source libraries', 'productivity-files', 'D:rest-https'],
  ['Microsoft Semantic Kernel', 'productivity-files', 'D:rest-https'],
  ['AutoGen open-source components', 'productivity-files', 'D:rest-https'],
  ['CrewAI open-source components', 'productivity-files', 'D:rest-https'],
  ['Haystack', 'productivity-files', 'D:rest-https'],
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

export const CONNECTOR_PROFILES_BATCH3: ConnectorProfileBatch3[] = ROWS.map(
  ([name, category, hookupMethod]) => {
    const src = KEYLESS_420.find((e) => e.name === name);
    const sourceClass = src?.keyless ?? 'MISSING_FROM_SOURCE';
    return {
      id: `batch3-${slug(name)}`,
      name,
      category,
      hookupMethod,
      authClass: (sourceClass === 'NEEDS_KEY_OR_ACCOUNT' ? 'B'
        : sourceClass === 'SELF_HOSTED_FREE' ? 'F' : 'A') as AuthClass,
      costClass: (sourceClass === 'KEYLESS_VERIFIED' ? 'FREE_KEYLESS'
        : sourceClass === 'SELF_HOSTED_FREE' ? 'SELF_HOSTABLE'
        : 'UNKNOWN') as Batch3CostClass,
      rateLimit: 'UNKNOWN',
      state: (sourceClass === 'NEEDS_KEY_OR_ACCOUNT'
        ? 'NOT_CONNECTED' : 'CATALOG') as Batch3State,
      fallbacks: ['NO_DATA'],
      source: 'src/keyless-420-registry.ts',
      sourceClass,
      gateNote: GATE[sourceClass] ?? 'Catalog only: source class unrecorded; triage owed.',
      canExecute: false,
    };
  },
);

const COST_CLASSES = new Set<Batch3CostClass>([
  'FREE_KEYLESS', 'FREE_KEY_REQUIRED', 'FREE_OAUTH', 'FREE_WITH_LIMITS',
  'FREE_WITH_ATTRIBUTION', 'FREEMIUM', 'PAID', 'SELF_HOSTABLE', 'UNKNOWN',
]);
const norm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function connectorProfilesBatch3Problems(
  rows: ConnectorProfileBatch3[] = CONNECTOR_PROFILES_BATCH3,
): string[] {
  const out: string[] = [];
  if (rows.length !== 150) out.push(`batch3:${rows.length}!=150`);
  const categories = new Set(PROVIDER_CATEGORIES.map((c) => c.id));
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  const priorIds = new Set([
    ...CONNECTOR_PROFILES.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH1.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH2.map((p) => p.id),
  ]);
  const priorNames = new Set([
    ...CONNECTOR_PROFILES.map((p) => norm(p.provider)),
    ...CONNECTOR_PROFILES_BATCH1.map((p) => norm(p.name)),
    ...CONNECTOR_PROFILES_BATCH2.map((p) => norm(p.name)),
  ]);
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
    if (priorIds.has(r.id) || priorNames.has(norm(r.name)))
      out.push(`duplicates-prior-profile:${r.name}`);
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
  if (connectorProfilesBatch3CanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}

export function connectorProfilesBatch3Counts(
  rows: ConnectorProfileBatch3[] = CONNECTOR_PROFILES_BATCH3,
) {
  const by = (k: (r: ConnectorProfileBatch3) => string) =>
    rows.reduce<Record<string, number>>((m, r) => {
      m[k(r)] = (m[k(r)] ?? 0) + 1; return m;
    }, {});
  const combined = CONNECTOR_PROFILES.length
    + CONNECTOR_PROFILES_BATCH1.length
    + CONNECTOR_PROFILES_BATCH2.length + rows.length;
  return {
    total: rows.length,
    seedProfiles: CONNECTOR_PROFILES.length,
    batch1Profiles: CONNECTOR_PROFILES_BATCH1.length,
    batch2Profiles: CONNECTOR_PROFILES_BATCH2.length,
    combinedProfiles: combined,
    providerSeed: 999,
    unprofiledSeed: 999 - combined,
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
