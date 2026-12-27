/* MTI6 2,100-provider master registry (owner Dec 26 22:41 EST).
 * Daniel standard: 2,100 UNIQUE real providers — not categories,
 * functions, endpoints or repeated names — each with name, one
 * sentence of function, connection method, free-access class,
 * build lane, and complement-vs-genuine-fallback relation.
 *
 * TRUTH: this module seeds the registry from every provider
 * already named in-repo (420 keyless catalog deduped, master
 * registry chains, proper census, world cameras, social/live
 * photo platforms, wireless connectors) and records the exact
 * catalog-import queue that fills the rest. Seed count is
 * computed, never restated by hand. Until an import row is
 * triaged (licence/quota/cost/auth/coverage verified per
 * provider), its free status is UNKNOWN_TRIAGE — never claimed
 * free, never claimed connected. Listing connects nothing,
 * creates no account, spends no credit. Execution DISABLED.
 * DeepSeek REVOKED/absent. Main FROZEN, PR #1 HOLD. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { MASTER_API_DOMAINS } from './master-universal-api-registry.ts';
import { PROPER_CONNECTION_CENSUS } from './proper-connection-census.ts';
import { WORLD_CAMERA_REGISTRY } from './world-camera-registry.ts';
import { LIVE_PHOTO_SOURCES, SOCIAL_PLATFORMS } from './social-live-feeds.ts';
import { WIRELESS_CONNECTORS } from './wireless-connectors.ts';

export const PROVIDER_TARGET = 2100;

export type FreeAccessClass =
  | 'KEYLESS_VERIFIED' | 'KEYLESS_CANDIDATE' | 'SELF_HOSTED_FREE'
  | 'FREE_REGISTRATION_KEY_STORED' | 'FREE_REGISTRATION_CANDIDATE'
  | 'FREE_ACCOUNT_EMBED' | 'LOCAL_DEVICE' | 'NEEDS_BRIDGE_OR_HUB'
  | 'APPROVAL_GATED' | 'UNKNOWN_TRIAGE' | 'DEAD_OR_SKIP' | 'OWNER_RULING';

export interface Provider2100 {
  /** Dedupe key: normalized provider name. One row per provider. */
  id: string;
  name: string;
  /** Exactly one sentence. */
  function: string;
  connectionMethod: string;
  freeAccess: FreeAccessClass;
  /** Build lane: World Globe, Crypto World, Earnings, Bots, Angels, Guardian, ... */
  lane: string;
  /** Genuine fallback alternative vs complementary provider. */
  relation: 'FALLBACK' | 'COMPLEMENT';
  /** Group inside which FALLBACK rows substitute for each other. */
  fallbackGroup: string;
  /** Provider directly behind this one, when a chain names it. */
  nextProvider: string | null;
  source: string;
  execution: 'DISABLED';
}

const norm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const oneSentence = (s: string): string => {
  const t = s.replace(/\s+/g, ' ').replace(/\./g, '').trim();
  return `${t.charAt(0).toUpperCase()}${t.slice(1)}.`;
};

const LANE_BY_CATEGORY: Record<string, string> = {
  'World Globe, Maps and Geography': 'World Globe',
  'Satellite Imagery and Earth Observation': 'World Globe',
  'Terrain, Elevation and Landscapes': 'World Globe',
  'Oceans, Rivers and Water': 'World Globe',
  'Weather, Radar and Atmosphere': 'World Globe',
  'Aircraft and Aviation': 'World Globe',
  'Trains, Subways and Transit': 'World Globe',
  'Traffic, Roads and Transportation': 'World Globe',
  'Public Cameras and Media': 'World Globe',
  'Earthquakes, Volcanoes and Disasters': 'Guardian',
  'Environment, Forests and Wildlife': 'World Globe',
  'Crypto World: Keyless Market Intelligence': 'Crypto World',
  'Blockchain Networks and RPC': 'Crypto World',
  'Economic, Financial and Business Intelligence': 'Earnings',
  'Earnings World and Opportunities': 'Earnings',
  'Universal Search and Knowledge': 'Bots',
  'STAR, Tribes, Workers and Angels: Local AI': 'Angels',
  'Expressive Avatars and Character Animation': 'Bots',
  'Guardian, Security and Monitoring': 'Guardian',
  'Mission Control and Automation': 'Bots',
  'Databases and Storage': 'Guardian',
  'Device, Wireless and Future Robotics': 'Bots',
  "Yahawah's World Free-Roam and Drone": "Yahawah's World Game",
  'Universal Connection Infrastructure': 'Guardian',
};

const rows = new Map<string, Provider2100>();
function add(p: Omit<Provider2100, 'id' | 'execution'>): void {
  const id = norm(p.name);
  if (!id || /deepseek/.test(id)) return;
  const existing = rows.get(id);
  if (!existing) {
    rows.set(id, { ...p, id, function: oneSentence(p.function), execution: 'DISABLED' });
    return;
  }
  /* Merge, never duplicate: a genuine fallback chain position and
   * a named next provider win over a complement listing. */
  if (existing.relation !== 'FALLBACK' && p.relation === 'FALLBACK') {
    existing.relation = 'FALLBACK';
    existing.fallbackGroup = p.fallbackGroup;
    existing.nextProvider = p.nextProvider;
    existing.lane = p.lane;
  }
  if (!existing.source.includes(p.source)) existing.source += ` + ${p.source}`;
}

/* 1 — 420 keyless catalog, deduped to unique providers. */
for (const e of KEYLESS_420) {
  add({
    name: e.name,
    function: `Provides ${e.category.toLowerCase()} capability for the platform`,
    connectionMethod: e.keyless === 'SELF_HOSTED_FREE'
      ? 'Self-hosted install (no external API key)'
      : 'Public API / download (anonymous endpoint per catalog status)',
    freeAccess: e.keyless === 'NEEDS_KEY_OR_ACCOUNT'
      ? 'FREE_REGISTRATION_CANDIDATE' : e.keyless,
    lane: LANE_BY_CATEGORY[e.category] ?? 'Bots',
    relation: 'COMPLEMENT',
    fallbackGroup: e.category,
    nextProvider: null,
    source: 'keyless-420',
  });
}

/* 2 — Master registry chains: genuine fallbacks, ordered. */
for (const d of MASTER_API_DOMAINS) {
  d.chain.forEach((leg, i) => {
    add({
      name: leg.provider,
      function: `Serves the ${d.label} capability in its ordered fallback chain`,
      connectionMethod: d.connectionMethods.join(' / ') || 'API via gateway',
      freeAccess: leg.state === 'DEAD_DO_NOT_GET' || leg.state === 'SKIP_DELIBERATE'
        ? 'DEAD_OR_SKIP'
        : leg.state === 'GATED_OWNER_RULING' ? 'OWNER_RULING'
        : leg.state === 'KEY_STORED' ? 'FREE_REGISTRATION_KEY_STORED'
        : leg.state === 'LOCAL_ONLY' ? 'LOCAL_DEVICE'
        : 'UNKNOWN_TRIAGE',
      lane: d.label,
      relation: 'FALLBACK',
      fallbackGroup: d.id,
      nextProvider: d.chain[i + 1]?.provider ?? null,
      source: 'master-registry',
    });
  });
}

/* 3 — Proper connection census (key homes, transports, fallbacks). */
for (const r of PROPER_CONNECTION_CENSUS) {
  add({
    name: r.provider,
    function: 'Census-tracked provider connection with a named proper-connection path',
    connectionMethod: r.transports.join(' / ') || 'API via gateway',
    freeAccess: r.keyEnvNames.length
      ? 'FREE_REGISTRATION_KEY_STORED' : 'UNKNOWN_TRIAGE',
    lane: 'Universal Connectors',
    relation: 'COMPLEMENT',
    fallbackGroup: 'proper-census',
    nextProvider: null,
    source: 'proper-census',
  });
}

/* 4 — World cameras (81 sources) + social/live-photo platforms. */
for (const c of WORLD_CAMERA_REGISTRY) {
  add({
    name: c.label,
    function: `Public camera source for ${c.region} (${c.country}), ${c.media.toLowerCase().replace(/_/g, ' ')} media`,
    connectionMethod: 'Official still/video feed or link-out per registry licence',
    freeAccess: c.access === 'KEYLESS' ? 'KEYLESS_CANDIDATE'
      : c.access === 'APPROVAL' ? 'APPROVAL_GATED'
      : c.access === 'NONE' ? 'UNKNOWN_TRIAGE'
      : 'FREE_REGISTRATION_CANDIDATE',
    lane: 'World Globe',
    relation: 'COMPLEMENT',
    fallbackGroup: `cameras:${c.country}`,
    nextProvider: null,
    source: 'world-cameras',
  });
}
for (const p of SOCIAL_PLATFORMS) {
  add({
    name: p.name,
    function: 'Social live/post platform reachable only through its official embed or link-out',
    connectionMethod: p.frameHost ? `Official embed (${p.frameHost})` : 'Link-out only, no official embed',
    freeAccess: 'FREE_ACCOUNT_EMBED',
    lane: 'World Globe',
    relation: 'COMPLEMENT',
    fallbackGroup: 'social-live',
    nextProvider: null,
    source: 'social-live',
  });
}
for (const s of LIVE_PHOTO_SOURCES) {
  add({
    name: s.name,
    function: `Live-photo source (${s.kind.toLowerCase().replace(/_/g, ' ')}), dated stills never live video`,
    connectionMethod: 'Official still image feed with timestamp and age',
    freeAccess: 'UNKNOWN_TRIAGE',
    lane: 'World Globe',
    relation: 'COMPLEMENT',
    fallbackGroup: 'live-photos',
    nextProvider: null,
    source: 'live-photos',
  });
}

/* 5 — Wireless connectors (device radios and bridges). */
for (const w of WIRELESS_CONNECTORS) {
  add({
    name: w.name,
    function: `Wireless connector on ${w.band} with an honest device or bridge gate`,
    connectionMethod: w.webApi,
    freeAccess: /HUB|BRIDGE|NEEDS/i.test(w.access + w.gate)
      ? 'NEEDS_BRIDGE_OR_HUB' : 'LOCAL_DEVICE',
    lane: 'Bots',
    relation: 'COMPLEMENT',
    fallbackGroup: 'wireless',
    nextProvider: null,
    source: 'wireless',
  });
}

export const PROVIDER_REGISTRY_SEED: Provider2100[] =
  [...rows.values()].sort((a, b) => a.name.localeCompare(b.name));

/* Catalog-import queue: real catalogs whose distinct providers
 * fill the seed to 2,100. Each import row must pass triage
 * (licence, quota, cost, auth, coverage) and dedupe by id
 * before it counts; free status stays UNKNOWN_TRIAGE until
 * verified per provider. Quotas are targets, not claims. */
export interface ProviderImportLane {
  catalog: string;
  unit: string;
  connectionMethod: string;
  lane: string;
  eligibility: string;
}
export const PROVIDER_IMPORT_LANES: ProviderImportLane[] = [
  { catalog: 'Mobility Database', unit: 'distinct transit agency / feed provider',
    connectionMethod: 'GTFS / GTFS-Realtime / GBFS download or stream',
    lane: 'World Globe',
    eligibility: 'Active feed, authentication_type recorded, agency licence checked; catalog metadata CC0' },
  { catalog: 'APIs.guru OpenAPI Directory', unit: 'distinct provider domain (not API endpoints)',
    connectionMethod: 'REST API described by OpenAPI definition',
    lane: 'Universal Connectors',
    eligibility: 'Provider-level dedupe; free/key status verified per provider, never assumed from listing' },
  { catalog: 'public-apis community list', unit: 'distinct API provider',
    connectionMethod: 'REST API per provider docs',
    lane: 'Universal Connectors',
    eligibility: 'Auth column recorded (none/apiKey/OAuth); free tier verified on provider site' },
  { catalog: 'data.gov / EU open data portals', unit: 'distinct publishing agency',
    connectionMethod: 'Public dataset download / API',
    lane: 'Earnings',
    eligibility: 'Open licence recorded; keyless or free-registration only' },
  { catalog: 'World camera agency registries', unit: 'distinct DOT / city / business camera operator',
    connectionMethod: 'Official still/HLS/embed per operator licence',
    lane: 'World Globe',
    eligibility: 'Public/authorized only; private cameras excluded always; commercial last with Daniel yes' },
];

export function providerRegistryCounts() {
  const byLane: Record<string, number> = {};
  const byFree: Record<string, number> = {};
  const byRelation: Record<string, number> = {};
  for (const p of PROVIDER_REGISTRY_SEED) {
    byLane[p.lane] = (byLane[p.lane] ?? 0) + 1;
    byFree[p.freeAccess] = (byFree[p.freeAccess] ?? 0) + 1;
    byRelation[p.relation] = (byRelation[p.relation] ?? 0) + 1;
  }
  const unique = new Set(PROVIDER_REGISTRY_SEED.map((p) => p.id)).size;
  return {
    target: PROVIDER_TARGET,
    seedUnique: unique,
    shortfall: Math.max(0, PROVIDER_TARGET - unique),
    importLanes: PROVIDER_IMPORT_LANES.length,
    byLane, byFree, byRelation,
  };
}

export function providerRegistryProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const p of PROVIDER_REGISTRY_SEED) {
    if (ids.has(p.id)) out.push(`duplicate provider: ${p.name}`);
    ids.add(p.id);
    if (!p.name || !p.connectionMethod || !p.lane || !p.fallbackGroup)
      out.push(`missing field: ${p.name}`);
    if ((p.function.match(/\./g) ?? []).length !== 1 || !p.function.endsWith('.'))
      out.push(`function not one sentence: ${p.name}`);
    if (/deepseek/i.test(p.name)) out.push('excluded provider present');
    if (p.execution !== 'DISABLED') out.push(`execution not disabled: ${p.name}`);
  }
  return out;
}

export function providerRegistryCanExecute(): false { return false; }
