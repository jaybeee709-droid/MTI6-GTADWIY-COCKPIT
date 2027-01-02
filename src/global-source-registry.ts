/* MTI6 Global Source Registry — schema, mapping, validator
 * (Lane E, 2026-12-30, base e97ab0f). Pure types/functions:
 * fetches nothing, signs up for nothing, wires nothing.
 *
 * REPO-FIRST AUDIT RESULT: MTI6 already has provider, gateway,
 * hookup, API, discovery, country and geo registries (see
 * EXISTING_REGISTRIES_AUDIT below, with file:line citations and
 * counts measured 2026-12-30). This module is therefore NOT a
 * parallel registry and seeds NO provider rows. It is the one
 * missing layer those registries do not share:
 *   1. a common source-record schema (provider, URL, country
 *      coverage, API availability, access, licence, freshness,
 *      priority, verification) that REFERENCES existing rows by
 *      id instead of copying them;
 *   2. the Continent -> ... -> Building -> Data hierarchy,
 *      aligned to Lane C world-geo-entity kinds;
 *   3. architecture metadata kept separate from observations;
 *   4. the seven source states mapped onto the honesty states
 *      already in the repo (no parallel language; LIVE only
 *      when measured, via live-data-honesty classifyFreshness);
 *   5. the Universal Data Discovery 10-step pipeline with
 *      owner-approval controls (no auto signup / key / paid).
 *
 * Laws carried in, not reinvented:
 *  - DISCOVERED != VERIFIED != SUPPORTED != LIVE; UNKNOWN is
 *    never zero, never "global", never "free".
 *  - KEY_STORED / CONFIGURED_UNTESTED / RECORDED_LIVE are not
 *    LIVE now (api-full-hookup-matrix.ts:28-38).
 *  - FRESH is not LIVE (world-geo-entity.ts:14-15).
 *  - A catalog listing is not a connected feed
 *    (discovery-stac-registry.ts:4-9).
 *  - Execution DISABLED; owner approves signup/key/paid by tap;
 *    keys live in Netlify secrets only, never in a record here.
 */

import {
  GEO_ENTITY_KINDS, geoSourceCanVerify,
  type GeoEntityKind, type GeoFreshness, type GeoSourceKind,
  type GeoVerification,
} from './world-geo-entity.ts';
import {
  classifyFreshness, type FreshnessState,
} from './live-data-honesty.ts';
import type {
  AccessClass, ConnectionStatus, DiscoveryCatalog,
  FreshnessClass,
} from './discovery-stac-registry.ts';
import type { HookupStatus, ApiHookupRow }
  from './api-full-hookup-matrix.ts';
import type { Provider2100, FreeAccessClass }
  from './provider-registry-2100.ts';
import type { ApiCostClass } from './api-registry-types.ts';

export const GLOBAL_SOURCE_CAN_EXECUTE = false as const;
export const GLOBAL_SOURCE_DATE = '2026-12-30' as const;
export const GLOBAL_SOURCE_SCHEMA_VERSION = 1 as const;

/* ============================================================
 * 0. Repo-first audit: what already exists, who owns what.
 * Counts measured 2026-12-30 at base e97ab0f by importing /
 * bundling the modules and reading their own count functions;
 * they are a dated snapshot — re-derive, never restate by hand.
 * ============================================================ */

export interface ExistingRegistryAudit {
  file: string;
  /** file:line of the owning type / count function. */
  citation: string;
  owns: string;
  /** What it does NOT own — the gap this module fills. */
  gap: string;
  measured20261230: string;
}

export const EXISTING_REGISTRIES_AUDIT: ExistingRegistryAudit[] = [
  { file: 'src/provider-registry-2100.ts',
    citation: 'src/provider-registry-2100.ts:33 (Provider2100), :556 (providerRegistryCounts)',
    owns: 'Unique-provider seed toward 2,100: name, function, connection method, free-access class, lane, fallback relation/group, next provider.',
    gap: 'No URL, country coverage, licence, freshness, priority or verification fields.',
    measured20261230: '999 unique / 2,100 target, shortfall 1,101, problems []' },
  { file: 'src/gateway-action-census.ts',
    citation: 'src/gateway-action-census.ts:39 (GatewayFamilyCensus), :767 (GATEWAY_CENSUS_COUNTS)',
    owns: 'Gateway truth: every dispatcher action/family, handler, provider, key env NAMES, access class, probe/signup cross-refs.',
    gap: 'Gateway families only; no coverage/licence/freshness/priority schema for non-gateway sources.',
    measured20261230: '207 actions / 140 families / 6 orphans, problems []' },
  { file: 'src/api-full-hookup-matrix.ts',
    citation: 'src/api-full-hookup-matrix.ts:47 (HOOKUP_STATUSES), :60 (ApiHookupRow), :653 (apiHookupCounts)',
    owns: 'One row per provider/seam covering master + census + orphans exactly once: transport, gateway actions, fallback, honest status + basis, next test.',
    gap: 'Status is hookup truth, not a display source state; no country coverage, licence or hierarchy.',
    measured20261230: '179 rows (140 census families + 6 orphans + 33 unfolded master rows); KEY_STORED 25, RECORDED_LIVE 19, NOT_CONNECTED 38' },
  { file: 'src/master-universal-api-registry.ts',
    citation: 'src/master-universal-api-registry.ts:42 (MasterProviderState), :55 (MasterDomain), :583 (masterRegistryCounts)',
    owns: 'Domain fallback chains (ordered legs with state + census backing) and Guardian fallback decisions.',
    gap: 'Chain order is per-domain; no global source schema or geographic hierarchy.',
    measured20261230: '24 domains, 212 chain legs, 109 candidates' },
  { file: 'src/api-registry.ts (+ packages/knowledge-data)',
    citation: 'packages/knowledge-data/src/api-registry-types.ts:95 (ApiRegistryEntry), :81 (ApiCostClass)',
    owns: 'Per-API key NAME/status, monthly limit + source, fallback order/wired, cost class, assigned principal, usage UNKNOWN.',
    gap: 'No URL/coverage/licence/freshness fields; key status predates the hookup matrix vocabulary.',
    measured20261230: '91 API_REGISTRY entries' },
  { file: 'src/discovery-stac-registry.ts',
    citation: 'src/discovery-stac-registry.ts:13 (AccessClass), :28 (DiscoveryCatalog), :453 (discoveryStacCounts)',
    owns: 'Universal Data Discovery catalogs + STAC roots: access/freshness class, licence, Guardian rule, connection status, source URL.',
    gap: 'Catalogs that discover providers, not the discovered sources themselves; no 10-step pipeline or approval gate as data.',
    measured20261230: '20 catalogs + 22 STAC entries = 42; 38 NOT_CONNECTED' },
  { file: 'src/country-sources-data.ts',
    citation: 'src/country-sources-data.ts:14 (SourceGate), :15 (CountrySourceLeg), :54 (countrySourceCounts)',
    owns: 'Per-country coverage legs (mapping/satellite/cameras/news/social/weather/transport/emergency/homes) with gates and named gaps.',
    gap: 'Legs are category-level, not per-source records; no licence/freshness/priority per source.',
    measured20261230: '67 countries, 10 legs, 6 keyless legs' },
  { file: 'src/source-registry-data.ts',
    citation: 'src/source-registry-data.ts:5 (RegisteredSource)',
    owns: 'Generated v1 source list: id, name, provider, category, endpoint, provides[], probedAt.',
    gap: 'Generated from js/discovery-bots.js; no coverage/access/licence/verification schema.',
    measured20261230: '21 registered sources' },
  { file: 'src/world-geo-entity.ts',
    citation: 'src/world-geo-entity.ts:34 (GEO_ENTITY_KINDS), :60 (GeoSourceRef), :193 (GeoFreshness)',
    owns: 'Lane C geographic entity kinds, source kinds, verification, per-kind freshness thresholds, pipeline/presentation.',
    gap: 'Entity model, not a source registry; kinds lack continent/street/building (see hierarchy below).',
    measured20261230: '12 entity kinds' },
  { file: 'src/live-data-honesty.ts',
    citation: 'src/live-data-honesty.ts:24 (FreshnessState), :64 (classifyFreshness)',
    owns: 'The honesty state machine: LIVE/CACHED/STALE/NO_DATA/NOT_CONNECTED/NOT_CONFIGURED/UNMEASURED/UNKNOWN, LIVE only measured in TTL.',
    gap: 'Classifies observations, not source architecture; no REFERENCE/OFFLINE/SIMULATED source states.',
    measured20261230: '8 freshness states' },
  { file: 'src/free-signup-queue.ts',
    citation: 'src/free-signup-queue.ts:18 (SignupAction), :25 (SignupItem)',
    owns: 'Owner-tap signup queue: action, free terms, licence note, env NAME, NOT_CONNECTED-first state.',
    gap: 'Queue items only; no general discovery pipeline or approval record shape.',
    measured20261230: 'signup items cross-referenced by census exactly once' },
  { file: 'packages/knowledge-data/src/data-acquisition.ts',
    citation: 'packages/knowledge-data/src/data-acquisition.ts:33 (AcquisitionPriority), :292 (ConfidenceState)',
    owns: 'Acquisition priority P0_WIRED..P3_GATED, provenance records, harvest allowed/banned methods, refresh tiers.',
    gap: 'Priority/provenance for acquisition, not joined to provider/hookup rows.',
    measured20261230: '4 priority tiers' },
];

/* ============================================================
 * 1. Hierarchy: Continent -> Country -> State -> City ->
 *    Neighborhood -> Street -> Building -> Data.
 * Aligned to Lane C GEO_ENTITY_KINDS (world-geo-entity.ts:34).
 * ADDITIONS Lane C does not have as kinds (named, not hidden):
 *   continent — Lane C 'region' is the nearest kind but a
 *     region is not necessarily a continent, so continent maps
 *     to null here until Lane C rules a kind for it.
 *   street — no Lane C kind; 'place' is a named point, not a
 *     street segment.
 *   building — no Lane C kind; 'place'/'business' may sit IN a
 *     building but are not the building.
 *   data — not an entity at all: the observation layer that
 *     hangs off any level above it (see section 4).
 * Lane C kinds outside the hierarchy (region, place, landmark,
 * business, exchange, camera, sensor, hazard) attach at or
 * below the level they describe; they are never promoted into
 * hierarchy levels.
 * ============================================================ */

export const GLOBAL_HIERARCHY_LEVELS = [
  'continent', 'country', 'state', 'city', 'neighborhood',
  'street', 'building', 'data',
] as const;
export type GlobalHierarchyLevel =
  (typeof GLOBAL_HIERARCHY_LEVELS)[number];

export interface HierarchyLevelInfo {
  level: GlobalHierarchyLevel;
  /** Lane C kind, or null where Lane C has no such kind yet. */
  geoKind: GeoEntityKind | null;
  /** True for continent/street/building/data additions. */
  additionBeyondLaneC: boolean;
  note: string;
}

export const GLOBAL_HIERARCHY: HierarchyLevelInfo[] = [
  { level: 'continent', geoKind: null, additionBeyondLaneC: true,
    note: 'Addition: Lane C region != continent; no kind ruled yet.' },
  { level: 'country', geoKind: 'country', additionBeyondLaneC: false,
    note: 'Lane C country; ISO-style code as recorded by source.' },
  { level: 'state', geoKind: 'state', additionBeyondLaneC: false,
    note: 'Lane C state (state/province/region-admin as recorded).' },
  { level: 'city', geoKind: 'city', additionBeyondLaneC: false,
    note: 'Lane C city.' },
  { level: 'neighborhood', geoKind: 'neighborhood',
    additionBeyondLaneC: false, note: 'Lane C neighborhood.' },
  { level: 'street', geoKind: null, additionBeyondLaneC: true,
    note: 'Addition: street segment; Lane C place is a point.' },
  { level: 'building', geoKind: null, additionBeyondLaneC: true,
    note: 'Addition: building footprint/address; business/place sit inside.' },
  { level: 'data', geoKind: null, additionBeyondLaneC: true,
    note: 'Observation layer, not an entity; terminal level only.' },
];

/** Lane C kinds that are not hierarchy levels. */
export const GEO_KINDS_OUTSIDE_HIERARCHY: GeoEntityKind[] =
  GEO_ENTITY_KINDS.filter((k) =>
    !GLOBAL_HIERARCHY.some((h) => h.geoKind === k));

export function hierarchyIndex(level: GlobalHierarchyLevel): number {
  return GLOBAL_HIERARCHY_LEVELS.indexOf(level);
}

export interface HierarchyNodeRef {
  level: GlobalHierarchyLevel;
  /** Entity id where Lane C has a kind (e.g. 'country:us');
   *  for additions, a slug id in the same shape is recorded
   *  but NOT claimed as a Lane C entity id. */
  id: string;
}

/** A path is valid when levels strictly descend the hierarchy
 *  (skips allowed — not every city record names a neighborhood;
 *  inversions/repeats are not), 'data' appears only last, and
 *  every id is non-empty. Empty path = UNKNOWN coverage path,
 *  which is a gap to name, not a valid global claim. */
export function hierarchyPathProblems(
  path: HierarchyNodeRef[],
): string[] {
  const out: string[] = [];
  if (!path.length) return ['hierarchy-path-empty-unknown'];
  let prev = -1;
  path.forEach((n, i) => {
    const idx = hierarchyIndex(n.level);
    if (idx < 0) out.push(`hierarchy-unknown-level:${n.level}`);
    if (idx <= prev) out.push(`hierarchy-not-descending:${n.level}`);
    if (n.level === 'data' && i !== path.length - 1)
      out.push('hierarchy-data-not-terminal');
    if (!n.id?.trim()) out.push(`hierarchy-empty-id:${n.level}`);
    prev = idx;
  });
  return out;
}

/* ============================================================
 * 2. Source states, mapped onto existing honesty language.
 * LIVE / REFERENCE / STALE / UNVERIFIED / OFFLINE /
 * NOT_CONNECTED / SIMULATED. No new synonyms: every mapping
 * below lands on a state the repo already uses, and the lossy
 * edges are named in the basis strings.
 * ============================================================ */

export const GLOBAL_SOURCE_STATES = [
  'LIVE', 'REFERENCE', 'STALE', 'UNVERIFIED', 'OFFLINE',
  'NOT_CONNECTED', 'SIMULATED',
] as const;
export type GlobalSourceState = (typeof GLOBAL_SOURCE_STATES)[number];

/** Hookup status (matrix) -> source state. A dated measurement
 *  (RECORDED_LIVE / CONNECTION_TESTED) is REFERENCE, never LIVE
 *  now; KEY_STORED is NOT_CONNECTED (matrix law); wired-but-
 *  untested is UNVERIFIED; a dated upstream failure is OFFLINE
 *  as of that measurement, not a permanent verdict. */
export const HOOKUP_TO_SOURCE_STATE:
  Record<HookupStatus, GlobalSourceState> = {
  RECORDED_LIVE: 'REFERENCE',
  CONNECTION_TESTED: 'REFERENCE',
  LOCAL_ONLY: 'REFERENCE',
  WIRED_KEYLESS_UNTESTED: 'UNVERIFIED',
  CONFIGURED_UNTESTED: 'UNVERIFIED',
  KEY_STORED: 'NOT_CONNECTED',
  NOT_CONNECTED: 'NOT_CONNECTED',
  RATE_LIMITED: 'OFFLINE',
  UPSTREAM_ERROR: 'OFFLINE',
};

/** live-data-honesty FreshnessState -> source state. Only its
 *  LIVE maps to LIVE; CACHED is REFERENCE here because
 *  classifyFreshness reserves mayClaimLive for LIVE alone.
 *  NO_DATA/UNMEASURED/UNKNOWN are UNVERIFIED (not proven),
 *  never OFFLINE (the source did not say it is down). */
export const FRESHNESS_TO_SOURCE_STATE:
  Record<FreshnessState, GlobalSourceState> = {
  LIVE: 'LIVE',
  CACHED: 'REFERENCE',
  STALE: 'STALE',
  NO_DATA: 'UNVERIFIED',
  UNMEASURED: 'UNVERIFIED',
  UNKNOWN: 'UNVERIFIED',
  NOT_CONNECTED: 'NOT_CONNECTED',
  NOT_CONFIGURED: 'NOT_CONNECTED',
};

/** Lane C GeoFreshness -> source state. FRESH/AGING are
 *  REFERENCE, never LIVE (world-geo-entity.ts:14-15). */
export const GEO_FRESHNESS_TO_SOURCE_STATE:
  Record<GeoFreshness, GlobalSourceState> = {
  FRESH: 'REFERENCE',
  AGING: 'REFERENCE',
  STALE: 'STALE',
  OFFLINE: 'OFFLINE',
  UNAVAILABLE: 'OFFLINE',
  SIMULATED: 'SIMULATED',
  UNKNOWN: 'UNVERIFIED',
};

export interface SourceStateEvidence {
  /** Payload/record is simulated (verbatim upstream flag). */
  simulated?: boolean | null;
  /** A governed leg is wired/configured at all. */
  connected?: boolean;
  /** Upstream itself reported OFFLINE/UNAVAILABLE. */
  upstreamOffline?: boolean;
  /** Source identity/licence verified (section 3 verification). */
  verified?: boolean;
  /** Static/catalog/dated reference material, not a feed. */
  referenceOnly?: boolean;
  /** Epoch ms of the measured fetch; null = never measured. */
  measuredAtMs?: number | null;
  /** Freshness window ms; null/invalid = UNKNOWN window. */
  ttlMs?: number | null;
  /** Evaluation instant (injected for testability). */
  nowMs: number;
  /** A value is actually present from the measured fetch. */
  hasValue?: boolean;
}

export interface SourceStateVerdict {
  state: GlobalSourceState;
  /** Only LIVE may carry a "live" claim. */
  mayClaimLive: boolean;
  basis: string;
}

/** Derive the source state, honesty-first precedence:
 *  SIMULATED > NOT_CONNECTED > OFFLINE > UNVERIFIED (identity
 *  or measurement missing) > STALE (measured, past TTL) >
 *  LIVE (measured inside TTL, provenance via classifyFreshness)
 *  > REFERENCE (static/dated). LIVE is reachable ONLY through
 *  classifyFreshness returning LIVE on a real measurement. */
export function deriveGlobalSourceState(
  e: SourceStateEvidence,
): SourceStateVerdict {
  const v = (state: GlobalSourceState, basis: string):
    SourceStateVerdict =>
    ({ state, mayClaimLive: state === 'LIVE', basis });
  if (e.simulated === true)
    return v('SIMULATED', 'Simulated record — never a live observation.');
  if (e.connected === false)
    return v('NOT_CONNECTED',
      'No governed leg wired/configured; catalog presence is not connection.');
  if (e.upstreamOffline === true)
    return v('OFFLINE',
      'Upstream reported offline/unavailable; last state is not shown as current.');
  if (e.verified !== true)
    return v('UNVERIFIED',
      'Source identity/licence not verified; DISCOVERED is not VERIFIED.');
  const fresh = classifyFreshness({
    obsStatus: e.measuredAtMs != null ? 'LIVE' : null,
    fetchedAt: e.measuredAtMs ?? null,
    ttlMs: e.ttlMs ?? null,
    now: e.nowMs,
    connected: true,
    measured: e.measuredAtMs != null,
    hasValue: e.hasValue,
  });
  if (fresh.state === 'LIVE')
    return v('LIVE',
      'Measured fetch inside its TTL with verified source — the only LIVE path.');
  if (fresh.state === 'STALE')
    return v('STALE', 'Last measured value is past its TTL — labelled STALE.');
  if (e.referenceOnly === true)
    return v('REFERENCE',
      'Static/catalog/dated reference material; not a live feed.');
  if (fresh.state === 'CACHED')
    return v('REFERENCE', 'Cached inside TTL; mayClaimLive stays false.');
  return v('UNVERIFIED',
    `No current measurement (${fresh.state}); UNVERIFIED, never assumed live.`);
}

/* ============================================================
 * 3. Source-record schema (architecture metadata).
 * A record REFERENCES existing registry rows; it never copies
 * their provider lists. At least one existingRef — or an
 * in-pipeline discovery candidate (section 5) — is required,
 * so this layer cannot silently become a parallel registry.
 * ============================================================ */

/** API availability, derived from hookup truth — not a second
 *  status language: each value names the matrix status(es) it
 *  comes from. */
export const API_AVAILABILITIES = [
  'NO_API',              // download/embed/link-out only
  'API_DOCUMENTED',      // docs exist; nothing wired (NOT_CONNECTED)
  'API_KEY_STORED',      // KEY_STORED: stored != connected
  'API_WIRED_UNTESTED',  // CONFIGURED_/WIRED_KEYLESS_UNTESTED
  'API_CONNECTION_TESTED', // dated probe answered; not LIVE
  'API_RECORDED_LIVE',   // dated measurement on record; remeasure owed
  'API_LOCAL_ONLY',      // LOCAL_ONLY on-device mechanism
  'UNKNOWN',             // not yet established — never assumed
] as const;
export type ApiAvailability = (typeof API_AVAILABILITIES)[number];

export const HOOKUP_TO_API_AVAILABILITY:
  Record<HookupStatus, ApiAvailability> = {
  RECORDED_LIVE: 'API_RECORDED_LIVE',
  CONNECTION_TESTED: 'API_CONNECTION_TESTED',
  LOCAL_ONLY: 'API_LOCAL_ONLY',
  WIRED_KEYLESS_UNTESTED: 'API_WIRED_UNTESTED',
  CONFIGURED_UNTESTED: 'API_WIRED_UNTESTED',
  KEY_STORED: 'API_KEY_STORED',
  NOT_CONNECTED: 'API_DOCUMENTED',
  RATE_LIMITED: 'API_CONNECTION_TESTED',
  UPSTREAM_ERROR: 'API_WIRED_UNTESTED',
};

/** Access reuses discovery-stac AccessClass verbatim. */
export type GlobalAccess = AccessClass;

/** Provider-seed free-access class -> AccessClass. UNKNOWN_TRIAGE
 *  and OWNER_RULING stay UNVERIFIED; DEAD_OR_SKIP is RESTRICTED
 *  (do not use), never silently dropped. */
export const FREE_ACCESS_TO_ACCESS:
  Record<FreeAccessClass, GlobalAccess> = {
  KEYLESS_VERIFIED: 'KEYLESS',
  KEYLESS_CANDIDATE: 'UNVERIFIED',
  SELF_HOSTED_FREE: 'SELF_HOSTED',
  FREE_REGISTRATION_KEY_STORED: 'FREE_SIGNUP',
  FREE_REGISTRATION_CANDIDATE: 'FREE_SIGNUP',
  FREE_ACCOUNT_EMBED: 'FREE_SIGNUP',
  LOCAL_DEVICE: 'SELF_HOSTED',
  NEEDS_BRIDGE_OR_HUB: 'RESTRICTED',
  APPROVAL_GATED: 'RESTRICTED',
  UNKNOWN_TRIAGE: 'UNVERIFIED',
  DEAD_OR_SKIP: 'RESTRICTED',
  OWNER_RULING: 'UNVERIFIED',
  /* Cycle8 fold: DISCOVERED is untriaged, never keyless/free. */
  DISCOVERED: 'UNVERIFIED',
};

/** api-registry cost class -> AccessClass. FREEMIUM/PAID are
 *  PAID for control purposes: any charge needs owner approval. */
export const COST_CLASS_TO_ACCESS: Record<ApiCostClass, GlobalAccess> = {
  FREE_KEYLESS: 'KEYLESS',
  FREE_KEY_REQUIRED: 'FREE_SIGNUP',
  FREE_WITH_LIMITS: 'FREE_SIGNUP',
  FREE_OAUTH: 'FREE_SIGNUP',
  FREEMIUM: 'PAID',
  PAID: 'PAID',
  SELF_HOSTABLE: 'SELF_HOSTED',
  UNKNOWN: 'UNVERIFIED',
};

/** Priority tiers align to AcquisitionPriority
 *  (data-acquisition.ts:33): P0_WIRED, P1_FREE_KEY,
 *  P2_DOCUMENTED, P3_GATED. Rank orders within a tier/group. */
export const GLOBAL_PRIORITY_TIERS = ['P0', 'P1', 'P2', 'P3'] as const;
export type GlobalPriorityTier =
  (typeof GLOBAL_PRIORITY_TIERS)[number];

export interface ExistingRefs {
  /** provider-registry-2100 Provider2100.id (normalized name). */
  provider2100Id?: string;
  /** api-full-hookup-matrix ApiHookupRow.id. */
  hookupRowId?: string;
  /** gateway-action-census family name. */
  censusFamily?: string;
  /** Verified gateway actions; must exist in the census. */
  gatewayActions?: string[];
  /** api-registry ApiRegistryEntry.id. */
  apiRegistryId?: string;
  /** discovery-stac DiscoveryCatalog.id / STAC entry name. */
  discoveryCatalogId?: string;
  /** source-registry-data RegisteredSource.id. */
  registeredSourceId?: string;
  /** country-sources-data leg category. */
  countryLegCategory?: string;
  /** master-universal-api-registry domain id. */
  masterDomainId?: string;
}

export interface GlobalSourceRecord {
  schemaVersion: typeof GLOBAL_SOURCE_SCHEMA_VERSION;
  /** Stable id, namespaced by its primary existing ref, e.g.
   *  'hookup:gateway.geo', 'provider:openstreetmap',
   *  'discovery:<candidate-slug>' while in the pipeline. */
  id: string;
  provider: {
    name: string;
    /** Owning organization as identified in discovery step 2;
     *  'UNKNOWN' until identified — never guessed. */
    owner: string;
    sourceKind: GeoSourceKind;
  };
  url: {
    /** Provider/homepage URL (https). Never carries a key. */
    homepage: string;
    /** Official docs URL; null = not yet found (a named gap). */
    docs: string | null;
    /** API base URL where one exists; null = NO_API/UNKNOWN. */
    apiBase: string | null;
  };
  coverage: {
    /** Hierarchy levels this source can describe. */
    levels: GlobalHierarchyLevel[];
    /** ISO alpha-2 codes as recorded, or the single markers
     *  'GLOBAL' (evidenced worldwide) / 'UNKNOWN' (not yet
     *  established). GLOBAL is a claim needing evidence. */
    countryCodes: string[];
    /** Evidence for a GLOBAL claim; required iff GLOBAL. */
    globalEvidence?: string;
  };
  apiAvailability: ApiAvailability;
  access: GlobalAccess;
  licence: {
    /** Licence name as recorded; 'UNKNOWN' stays UNKNOWN. */
    name: string;
    url: string | null;
    attributionRequired: boolean | 'UNKNOWN';
  };
  freshness: {
    /** Discovery FreshnessClass (expected character of data). */
    class: FreshnessClass;
    /** Provider cadence ms; null = UNKNOWN, never 0. */
    expectedCadenceMs: number | null;
    /** Display TTL ms for LIVE/STALE derivation; null = UNKNOWN
     *  window, which can never yield LIVE. */
    ttlMs: number | null;
  };
  priority: {
    tier: GlobalPriorityTier;
    /** Positive rank within tier+fallback group; lower first. */
    rank: number;
    /** Fallback group (provider seed / discovery) if any. */
    fallbackGroup: string | null;
    basis: string;
  };
  verification: {
    /** Lane C GeoVerification verbatim. */
    state: GeoVerification;
    verifiedAtMs: number | null;
    /** Evidence refs (dated probe/doc records), not assertions. */
    evidence: string[];
  };
  state: GlobalSourceState;
  /** Why the state holds, naming its source mapping/measurement. */
  stateBasis: string;
  existingRefs: ExistingRefs;
  /** True only while in the section-5 discovery pipeline and
   *  not yet present in any existing registry. */
  discoveryCandidate?: boolean;
  /** Architecture-metadata bookkeeping (slow-changing). */
  recordedAtMs: number;
  reviewDueMs: number | null;
  execution: 'DISABLED';
}

/* ---- adapters: existing row -> record skeleton -------------
 * Structural inputs (Pick<...>) so adapters add no runtime
 * dependency on the big registries. Unknowns are explicit:
 * an adapter never invents coverage, licence or freshness. */

export function recordFromHookupRow(
  row: Pick<ApiHookupRow, 'id' | 'provider' | 'status'
    | 'statusBasis' | 'censusFamilies' | 'gatewayActions'>,
  extrasIn: Partial<GlobalSourceRecord> & { homepage: string },
): GlobalSourceRecord {
  const { homepage, ...extras } = extrasIn;
  return {
    schemaVersion: GLOBAL_SOURCE_SCHEMA_VERSION,
    id: `hookup:${row.id}`,
    provider: { name: row.provider, owner: 'UNKNOWN',
      sourceKind: 'UNKNOWN' },
    url: { homepage, docs: null, apiBase: null },
    coverage: { levels: [], countryCodes: ['UNKNOWN'] },
    apiAvailability: HOOKUP_TO_API_AVAILABILITY[row.status],
    access: 'UNVERIFIED',
    licence: { name: 'UNKNOWN', url: null,
      attributionRequired: 'UNKNOWN' },
    freshness: { class: 'NOT_CONNECTED', expectedCadenceMs: null,
      ttlMs: null },
    priority: { tier: 'P2', rank: 1, fallbackGroup: null,
      basis: 'adapter default — set from acquisition priority at wiring' },
    verification: { state: 'RECORDED', verifiedAtMs: null,
      evidence: [row.statusBasis] },
    /* Licence is UNKNOWN in the skeleton, so a REFERENCE
     * mapping is capped at UNVERIFIED until the licence is
     * recorded — reference data is not displayed licence-blind. */
    state: HOOKUP_TO_SOURCE_STATE[row.status] === 'REFERENCE'
      ? 'UNVERIFIED' : HOOKUP_TO_SOURCE_STATE[row.status],
    stateBasis: `matrix status ${row.status}: ${row.statusBasis}`
      + (HOOKUP_TO_SOURCE_STATE[row.status] === 'REFERENCE'
        ? ' Capped UNVERIFIED until licence recorded.' : ''),
    existingRefs: { hookupRowId: row.id,
      censusFamily: row.censusFamilies[0],
      gatewayActions: [...row.gatewayActions] },
    recordedAtMs: 0, reviewDueMs: null, execution: 'DISABLED',
    ...extras,
  };
}

export function recordFromProvider2100(
  p: Pick<Provider2100, 'id' | 'name' | 'freeAccess'
    | 'fallbackGroup' | 'source'>,
  extrasIn: Partial<GlobalSourceRecord> & { homepage: string },
): GlobalSourceRecord {
  const { homepage, ...extras } = extrasIn;
  return {
    schemaVersion: GLOBAL_SOURCE_SCHEMA_VERSION,
    id: `provider:${p.id}`,
    provider: { name: p.name, owner: 'UNKNOWN',
      sourceKind: 'UNKNOWN' },
    url: { homepage, docs: null, apiBase: null },
    coverage: { levels: [], countryCodes: ['UNKNOWN'] },
    apiAvailability: 'UNKNOWN',
    access: FREE_ACCESS_TO_ACCESS[p.freeAccess],
    licence: { name: 'UNKNOWN', url: null,
      attributionRequired: 'UNKNOWN' },
    freshness: { class: 'NOT_CONNECTED', expectedCadenceMs: null,
      ttlMs: null },
    priority: { tier: 'P2', rank: 1,
      fallbackGroup: p.fallbackGroup,
      basis: 'adapter default — set from acquisition priority at wiring' },
    verification: { state: 'DISCOVERED', verifiedAtMs: null,
      evidence: [`provider seed source: ${p.source}`] },
    state: 'UNVERIFIED',
    stateBasis: 'provider seed listing only; listing is not connection or verification',
    existingRefs: { provider2100Id: p.id },
    recordedAtMs: 0, reviewDueMs: null, execution: 'DISABLED',
    ...extras,
  };
}

export function recordFromDiscoveryCatalog(
  c: Pick<DiscoveryCatalog, 'id' | 'name' | 'access' | 'freshness'
    | 'licence' | 'status' | 'sourceUrl' | 'fallbackGroup'>,
  extras: Partial<GlobalSourceRecord> = {},
): GlobalSourceRecord {
  const statusToState: Record<ConnectionStatus, GlobalSourceState> = {
    NOT_CONNECTED: 'NOT_CONNECTED',
    WIRED_KEYLESS_UNTESTED: 'UNVERIFIED',
    RECORDED_LIVE_DATED: 'REFERENCE',
    KEY_STORED_NOT_TESTED: 'NOT_CONNECTED',
  };
  return {
    schemaVersion: GLOBAL_SOURCE_SCHEMA_VERSION,
    id: `discovery-catalog:${c.id}`,
    provider: { name: c.name, owner: 'UNKNOWN',
      sourceKind: 'AGGREGATOR_SUPPLEMENTARY' },
    url: { homepage: c.sourceUrl, docs: c.sourceUrl, apiBase: null },
    coverage: { levels: [], countryCodes: ['UNKNOWN'] },
    apiAvailability: 'API_DOCUMENTED',
    access: c.access,
    licence: { name: c.licence, url: null,
      attributionRequired: 'UNKNOWN' },
    freshness: { class: c.freshness, expectedCadenceMs: null,
      ttlMs: null },
    priority: { tier: 'P2', rank: 1,
      fallbackGroup: c.fallbackGroup,
      basis: 'adapter default — set from acquisition priority at wiring' },
    verification: { state: 'RECORDED', verifiedAtMs: null,
      evidence: ['discovery-stac catalog record'] },
    state: statusToState[c.status],
    stateBasis: `discovery catalog status ${c.status}; catalog listing is not a connected feed`,
    existingRefs: { discoveryCatalogId: c.id },
    recordedAtMs: 0, reviewDueMs: null, execution: 'DISABLED',
    ...extras,
  };
}

/* ============================================================
 * 4. Architecture metadata vs observations.
 * GlobalSourceRecord (above) is architecture: who/where/how/
 * under what licence — slow-changing, reviewed on a cadence.
 * An observation is one measured payload at one time for one
 * entity. Observations reference a source by id and carry NO
 * provider/licence/coverage copies (those would drift), and
 * records carry NO observed values (those would go stale in
 * the registry and masquerade as current).
 * ============================================================ */

export interface GlobalSourceObservation {
  sourceId: string;
  /** Lane C entity id where applicable; null = source-level. */
  entityId: string | null;
  /** Hierarchy level the observation describes ('data' layer
   *  hangs off this level). */
  level: GlobalHierarchyLevel;
  observedAtMs: number | null;
  fetchedAtMs: number | null;
  state: GlobalSourceState;
  /** Reference to the stored payload/value, never inline
   *  architecture; null = NO_DATA/UNMEASURED, never 0. */
  valueRef: string | null;
}

const OBSERVATION_FORBIDDEN_KEYS = [
  'provider', 'licence', 'coverage', 'url', 'access',
  'priority', 'apiAvailability',
] as const;
const RECORD_FORBIDDEN_KEYS = [
  'value', 'observedValue', 'valueRef', 'balance', 'price',
  'observedAtMs', 'fetchedAtMs',
] as const;

export function observationProblems(
  o: GlobalSourceObservation & Record<string, unknown>,
  knownSourceIds?: ReadonlySet<string>,
): string[] {
  const out: string[] = [];
  if (!o.sourceId?.trim()) out.push('observation-source-missing');
  if (knownSourceIds && o.sourceId && !knownSourceIds.has(o.sourceId))
    out.push(`observation-unknown-source:${o.sourceId}`);
  if (!GLOBAL_HIERARCHY_LEVELS.includes(o.level))
    out.push(`observation-unknown-level:${o.level}`);
  if (!GLOBAL_SOURCE_STATES.includes(o.state))
    out.push(`observation-unknown-state:${o.state}`);
  for (const k of OBSERVATION_FORBIDDEN_KEYS)
    if (k in o) out.push(`observation-carries-architecture:${k}`);
  if (o.state === 'LIVE'
    && (o.fetchedAtMs == null || o.valueRef == null))
    out.push('observation-live-without-measurement');
  if (o.state === 'SIMULATED' && o.valueRef != null
    && !/simulated/i.test(o.valueRef))
    out.push('observation-simulated-value-unlabelled');
  return out;
}

/* ============================================================
 * 5. Validator. Structural + honesty checks; [] = clean.
 * Executes nothing, authorizes nothing.
 * ============================================================ */

const SECRET_SHAPED =
  /(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN|api[_-]?key=|token=|password=)/i;
const ISO_ALPHA2 = /^[A-Z]{2}$/;

function urlProblems(label: string, u: string | null): string[] {
  if (u === null) return [];
  const out: string[] = [];
  if (!/^https:\/\/[^\s]+$/.test(u))
    out.push(`${label}-not-https-url`);
  if (SECRET_SHAPED.test(u)) out.push(`${label}-secret-shaped`);
  return out;
}

export function globalSourceRecordProblems(
  r: GlobalSourceRecord & Record<string, unknown>,
  nowMs: number,
): string[] {
  const out: string[] = [];
  const id = r.id || '(no-id)';
  if (r.schemaVersion !== GLOBAL_SOURCE_SCHEMA_VERSION)
    out.push(`${id}: schema-version`);
  if (!/^[a-z][a-z0-9-]*:[^\s]+$/.test(r.id ?? ''))
    out.push(`${id}: id-not-namespaced`);
  if (!r.provider?.name?.trim()) out.push(`${id}: provider-missing`);
  if (!r.provider?.owner?.trim())
    out.push(`${id}: owner-missing-use-UNKNOWN`);
  out.push(...urlProblems(`${id}: homepage`, r.url?.homepage ?? null));
  if (!r.url?.homepage) out.push(`${id}: homepage-missing`);
  out.push(...urlProblems(`${id}: docs`, r.url?.docs ?? null));
  out.push(...urlProblems(`${id}: apiBase`, r.url?.apiBase ?? null));
  if (r.apiAvailability === 'NO_API' && r.url?.apiBase)
    out.push(`${id}: NO_API-with-apiBase`);
  if (!API_AVAILABILITIES.includes(r.apiAvailability))
    out.push(`${id}: unknown-apiAvailability`);

  const codes = r.coverage?.countryCodes ?? [];
  if (!codes.length) out.push(`${id}: coverage-countries-empty`);
  if (codes.includes('GLOBAL') && codes.length > 1)
    out.push(`${id}: GLOBAL-mixed-with-codes`);
  if (codes.includes('GLOBAL') && !r.coverage?.globalEvidence?.trim())
    out.push(`${id}: GLOBAL-without-evidence`);
  if (codes.includes('UNKNOWN') && codes.length > 1)
    out.push(`${id}: UNKNOWN-mixed-with-codes`);
  for (const c of codes)
    if (c !== 'GLOBAL' && c !== 'UNKNOWN' && !ISO_ALPHA2.test(c))
      out.push(`${id}: country-code-not-iso-alpha2:${c}`);
  for (const l of r.coverage?.levels ?? [])
    if (!GLOBAL_HIERARCHY_LEVELS.includes(l))
      out.push(`${id}: unknown-level:${l}`);

  if (!r.licence?.name?.trim()) out.push(`${id}: licence-missing`);
  out.push(...urlProblems(`${id}: licence-url`, r.licence?.url ?? null));
  const licenceUnknown = r.licence?.name === 'UNKNOWN';
  if (licenceUnknown
    && (r.state === 'LIVE' || r.state === 'REFERENCE'))
    out.push(`${id}: ${r.state}-with-UNKNOWN-licence`);

  for (const [label, ms] of [
    ['expectedCadenceMs', r.freshness?.expectedCadenceMs],
    ['ttlMs', r.freshness?.ttlMs],
  ] as const)
    if (ms !== null && ms !== undefined
      && (!Number.isFinite(ms) || ms <= 0))
      out.push(`${id}: freshness-${label}-not-positive-or-null`);

  if (!GLOBAL_PRIORITY_TIERS.includes(r.priority?.tier))
    out.push(`${id}: unknown-priority-tier`);
  if (!Number.isInteger(r.priority?.rank) || r.priority.rank < 1)
    out.push(`${id}: priority-rank-not-positive-int`);
  if (!r.priority?.basis?.trim()) out.push(`${id}: priority-basis-missing`);

  const ver = r.verification;
  if (ver?.state === 'VERIFIED') {
    if (!geoSourceCanVerify({
      sourceId: r.id, provider: r.provider?.name ?? '',
      sourceKind: r.provider?.sourceKind ?? 'UNKNOWN',
    })) out.push(`${id}: VERIFIED-by-non-primary-source`);
    if (ver.verifiedAtMs == null || !ver.evidence?.length)
      out.push(`${id}: VERIFIED-without-date-or-evidence`);
    if (licenceUnknown) out.push(`${id}: VERIFIED-with-UNKNOWN-licence`);
  }
  if (ver?.verifiedAtMs != null && ver.verifiedAtMs > nowMs)
    out.push(`${id}: verified-in-future`);

  if (!GLOBAL_SOURCE_STATES.includes(r.state))
    out.push(`${id}: unknown-state`);
  if (!r.stateBasis?.trim()) out.push(`${id}: state-basis-missing`);
  if (r.state === 'LIVE') {
    /* LIVE is a measurement claim, not an architecture claim:
     * it needs a verified source, known licence, a TTL window
     * and a tested/recorded API leg. The measurement itself
     * lives in observations; deriveGlobalSourceState is the
     * only path that may produce LIVE at display time. */
    if (ver?.state !== 'VERIFIED')
      out.push(`${id}: LIVE-without-VERIFIED`);
    if (r.freshness?.ttlMs == null)
      out.push(`${id}: LIVE-without-ttl-window`);
    if (r.apiAvailability !== 'API_CONNECTION_TESTED'
      && r.apiAvailability !== 'API_RECORDED_LIVE')
      out.push(`${id}: LIVE-without-tested-api-leg`);
    if (!/measured/i.test(r.stateBasis ?? ''))
      out.push(`${id}: LIVE-basis-must-name-measurement`);
  }
  if (r.state === 'SIMULATED'
    && !/simulated/i.test(r.stateBasis ?? ''))
    out.push(`${id}: SIMULATED-basis-must-say-simulated`);

  const refs = r.existingRefs ?? {};
  const refCount = [
    refs.provider2100Id, refs.hookupRowId, refs.censusFamily,
    refs.apiRegistryId, refs.discoveryCatalogId,
    refs.registeredSourceId, refs.countryLegCategory,
    refs.masterDomainId,
  ].filter(Boolean).length
    + (refs.gatewayActions?.length ? 1 : 0);
  if (refCount === 0 && r.discoveryCandidate !== true)
    out.push(`${id}: no-existing-ref-not-a-candidate-parallel-registry-risk`);
  for (const a of refs.gatewayActions ?? [])
    if (!/^[a-z][a-zA-Z0-9]*\.[a-zA-Z0-9]+$/.test(a))
      out.push(`${id}: gateway-action-malformed:${a}`);

  for (const k of RECORD_FORBIDDEN_KEYS)
    if (k in r) out.push(`${id}: record-carries-observation:${k}`);
  if (SECRET_SHAPED.test(JSON.stringify(r)))
    out.push(`${id}: secret-shaped-value-present`);
  if (/deepseek/i.test(JSON.stringify(r)))
    out.push(`${id}: excluded-provider-present`);
  if (r.execution !== 'DISABLED')
    out.push(`${id}: execution-not-DISABLED`);
  if (r.reviewDueMs != null && r.recordedAtMs > 0
    && r.reviewDueMs < r.recordedAtMs)
    out.push(`${id}: review-due-before-recorded`);
  return out;
}

export function globalSourceRegistryProblems(
  records: GlobalSourceRecord[],
  nowMs: number,
): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const hookupRefs = new Map<string, string>();
  for (const r of records) {
    if (ids.has(r.id)) out.push(`duplicate-id:${r.id}`);
    ids.add(r.id);
    const h = r.existingRefs?.hookupRowId;
    if (h) {
      if (hookupRefs.has(h))
        out.push(`hookup-row-referenced-twice:${h}`);
      hookupRefs.set(h, r.id);
    }
    out.push(...globalSourceRecordProblems(
      r as GlobalSourceRecord & Record<string, unknown>, nowMs));
  }
  return out;
}

export function globalSourceCounts(records: GlobalSourceRecord[]) {
  const byState = Object.fromEntries(
    GLOBAL_SOURCE_STATES.map((s) => [s, 0]),
  ) as Record<GlobalSourceState, number>;
  const byTier = Object.fromEntries(
    GLOBAL_PRIORITY_TIERS.map((t) => [t, 0]),
  ) as Record<GlobalPriorityTier, number>;
  for (const r of records) {
    byState[r.state] += 1;
    byTier[r.priority.tier] += 1;
  }
  return {
    total: records.length, byState, byTier,
    candidates: records.filter((r) => r.discoveryCandidate).length,
    liveClaims: records.filter((r) => r.state === 'LIVE').length,
  };
}

/* ============================================================
 * 6. Universal Data Discovery — 10 steps, then (only after
 * owner approval) integrate / test / monitor.
 * Steps 1-9 are research-and-prepare only: public docs, no
 * signup, no key, no payment, no scraping past logins/
 * paywalls/captchas. Step 10 is the owner's tap. Nothing in
 * this pipeline auto-signs-up, auto-keys or auto-pays — those
 * flags are literal false and the evaluator enforces them.
 * ============================================================ */

export const DISCOVERY_STEPS = [
  'discover', 'identify-owner', 'read-docs', 'check-licence',
  'check-auth', 'check-cost', 'check-coverage',
  'check-freshness', 'propose', 'owner-approval',
] as const;
export type DiscoveryStep = (typeof DISCOVERY_STEPS)[number];

export const POST_APPROVAL_STAGES = [
  'integrate', 'test', 'monitor',
] as const;
export type PostApprovalStage =
  (typeof POST_APPROVAL_STAGES)[number];

export interface DiscoveryStepInfo {
  step: DiscoveryStep;
  order: number;
  /** Evidence the step must record before the next step. */
  evidenceRequired: string;
  /** Research/prepare only; never an account/key/payment. */
  prepareOnly: boolean;
  ownerApprovalRequired: boolean;
}

export const DISCOVERY_PIPELINE: DiscoveryStepInfo[] = [
  { step: 'discover', order: 1, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Candidate named with source URL; dedupe checked against provider seed (999), matrix (179) and discovery catalogs (42) — already-in rows are referenced, never re-added.' },
  { step: 'identify-owner', order: 2, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Owning organization identified from official pages, or recorded UNKNOWN; sourceKind classified (primary vs aggregator-supplementary).' },
  { step: 'read-docs', order: 3, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Official docs URL recorded; API availability classified (NO_API / documented / wired); hard-API or captcha wall = skip to next candidate.' },
  { step: 'check-licence', order: 4, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Licence name + URL + attribution recorded verbatim; UNKNOWN licence blocks proposal-readiness; catalog metadata licence never covers feed contents.' },
  { step: 'check-auth', order: 5, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Auth class recorded (keyless / free signup / OAuth / restricted); ID-required or card-charge requirement = skip pending owner ruling; no account created in this step.' },
  { step: 'check-cost', order: 6, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Cost class + quota recorded with source; UNKNOWN cost is never spent blind; any paid tier needs named service + exact terms for the owner tap.' },
  { step: 'check-coverage', order: 7, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Hierarchy levels + country codes recorded; GLOBAL only with evidence; gaps named per country, never padded.' },
  { step: 'check-freshness', order: 8, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Freshness class + expected cadence + TTL recorded (null = UNKNOWN); dated/static material never labelled live.' },
  { step: 'propose', order: 9, prepareOnly: true,
    ownerApprovalRequired: false,
    evidenceRequired: 'Proposal assembled: record skeleton, priority tier/rank + basis, fallback group, exact owner step (signup/key/paid) if any, and what turns it on.' },
  { step: 'owner-approval', order: 10, prepareOnly: false,
    ownerApprovalRequired: true,
    evidenceRequired: 'Owner tap recorded (who/when/scope). Approval covers exactly the named signup/key/paid step — nothing broader, nothing automatic after it.' },
];

export interface DiscoveryCandidate {
  /** Proposed record id, 'discovery:<slug>'. */
  id: string;
  providerName: string;
  completedSteps: DiscoveryStep[];
  access: GlobalAccess;
  licenceName: string;
  /** Cost known from official terms; false = UNKNOWN cost. */
  costKnown: boolean;
  needsSignup: boolean;
  needsKey: boolean;
  paid: boolean;
  requiresId: boolean;
  requiresCaptchaWall: boolean;
  /** Exact paid terms shown to the owner; required if paid. */
  paidTerms?: string;
  approval: {
    approvedBy: 'OWNER';
    approvedAtMs: number;
    /** Exact scope approved, e.g. 'free signup + key paste'. */
    scope: string;
  } | null;
  /** Literal-false controls: the pipeline has no auto path. */
  autoSignup: false;
  autoKey: false;
  autoPay: false;
}

export type DiscoveryVerdictState =
  | 'IN_PIPELINE'            // steps 1-9 not all evidenced
  | 'BLOCKED_NAMED_GAP'      // licence/cost/ID/captcha blocker
  | 'READY_FOR_OWNER_TAP'    // proposal complete, awaiting step 10
  | 'APPROVED_TO_INTEGRATE'  // owner tap recorded; integrate/test/monitor may be prepared
  | 'REJECTED_SHAPE';        // malformed candidate / auto flags

export interface DiscoveryVerdict {
  state: DiscoveryVerdictState;
  /** Next step owed, or null when approved. */
  nextStep: DiscoveryStep | PostApprovalStage | null;
  blockers: string[];
  /** What the owner tap must cover; [] = keyless/no owner step. */
  ownerStepRequired: string[];
}

export function evaluateDiscoveryCandidate(
  c: DiscoveryCandidate,
): DiscoveryVerdict {
  const blockers: string[] = [];
  if (!/^discovery:[^\s]+$/.test(c.id ?? ''))
    blockers.push('candidate-id-not-discovery-namespaced');
  if ((c as { autoSignup: unknown }).autoSignup !== false
    || (c as { autoKey: unknown }).autoKey !== false
    || (c as { autoPay: unknown }).autoPay !== false)
    blockers.push('auto-signup-key-pay-must-be-literal-false');
  if (blockers.length)
    return { state: 'REJECTED_SHAPE', nextStep: null,
      blockers, ownerStepRequired: [] };

  const ownerStepRequired: string[] = [];
  if (c.needsSignup) ownerStepRequired.push('owner-tap-signup');
  if (c.needsKey) ownerStepRequired.push('owner-tap-key-paste-secure-box');
  if (c.paid) ownerStepRequired.push('owner-tap-paid-exact-terms');

  if (c.requiresCaptchaWall)
    blockers.push('captcha-or-hard-api-wall-skip-to-next');
  if (c.requiresId)
    blockers.push('id-required-skip-pending-owner-ruling');
  if (c.licenceName === 'UNKNOWN' || !c.licenceName?.trim())
    blockers.push('licence-UNKNOWN-blocks-proposal');
  if (c.paid && !c.costKnown)
    blockers.push('paid-with-UNKNOWN-cost-never-spend-blind');
  if (c.paid && !c.paidTerms?.trim())
    blockers.push('paid-without-exact-terms-for-owner-tap');
  if (c.access === 'UNVERIFIED')
    blockers.push('access-UNVERIFIED-triage-owed');
  if (blockers.length)
    return { state: 'BLOCKED_NAMED_GAP', nextStep: null,
      blockers, ownerStepRequired };

  const done = new Set(c.completedSteps);
  const research = DISCOVERY_STEPS.slice(0, 9);
  const missing = research.filter((s) => !done.has(s));
  /* Steps are ordered: a later step done while an earlier one
   * is missing is a gap, not progress. */
  if (missing.length)
    return { state: 'IN_PIPELINE', nextStep: missing[0],
      blockers: missing.map((s) => `step-owed:${s}`),
      ownerStepRequired };

  if (!c.approval) {
    /* Keyless, free, licence-known candidates still pass step
     * 10 as a recorded owner decision to integrate — approval
     * is never inferred from silence. */
    return { state: 'READY_FOR_OWNER_TAP',
      nextStep: 'owner-approval', blockers: [],
      ownerStepRequired };
  }
  if (c.approval.approvedBy !== 'OWNER'
    || !c.approval.scope?.trim()
    || !Number.isFinite(c.approval.approvedAtMs))
    return { state: 'BLOCKED_NAMED_GAP', nextStep: 'owner-approval',
      blockers: ['approval-record-incomplete'], ownerStepRequired };
  return { state: 'APPROVED_TO_INTEGRATE', nextStep: 'integrate',
    blockers: [], ownerStepRequired };
}

/** Post-approval stages, each with its honesty gate. Integrate
 *  wires a leg (state stays UNVERIFIED/NOT_CONNECTED), test is
 *  a dated probe (CONNECTION_TESTED at best, never LIVE), and
 *  monitor re-derives state from measurements over time. */
export const POST_APPROVAL_GATES: Record<PostApprovalStage, string> = {
  integrate: 'Wire keyless leg or owner-pasted key (Netlify secret NAME only); record enters existing registries first, this layer references it; state UNVERIFIED until tested.',
  test: 'One dated probe; success = CONNECTION_TESTED (REFERENCE) with date, failure named (RATE_LIMITED 429 = hard stop, no retry loop); never LIVE from a probe alone.',
  monitor: 'Freshness/state re-derived per observation via deriveGlobalSourceState; STALE/OFFLINE surface verbatim; licence/cost/coverage re-reviewed by reviewDueMs.',
};

/* ============================================================
 * 7. Self-check: mapping tables complete, hierarchy aligned,
 * pipeline ordered, controls literal-false. [] = holds.
 * ============================================================ */

export function globalSourceHonestyViolations(): string[] {
  const out: string[] = [];
  if (GLOBAL_HIERARCHY.length !== GLOBAL_HIERARCHY_LEVELS.length)
    out.push('hierarchy-length');
  GLOBAL_HIERARCHY.forEach((h, i) => {
    if (h.level !== GLOBAL_HIERARCHY_LEVELS[i])
      out.push(`hierarchy-order:${h.level}`);
    if (h.geoKind && !GEO_ENTITY_KINDS.includes(h.geoKind))
      out.push(`hierarchy-kind-not-lane-c:${h.level}`);
    if (h.additionBeyondLaneC !== (h.geoKind === null))
      out.push(`hierarchy-addition-flag:${h.level}`);
  });
  for (const k of ['country', 'state', 'city', 'neighborhood'] as const)
    if (!GLOBAL_HIERARCHY.some((h) => h.geoKind === k))
      out.push(`lane-c-kind-unmapped:${k}`);
  if (GEO_KINDS_OUTSIDE_HIERARCHY.length
    !== GEO_ENTITY_KINDS.length - 4)
    out.push('geo-kinds-outside-hierarchy-count');

  const hookupStates = Object.values(HOOKUP_TO_SOURCE_STATE);
  if (hookupStates.includes('LIVE'))
    out.push('hookup-status-maps-to-LIVE');
  if (Object.values(FRESHNESS_TO_SOURCE_STATE)
    .filter((s) => s === 'LIVE').length !== 1)
    out.push('freshness-LIVE-mapping-not-unique');
  if (FRESHNESS_TO_SOURCE_STATE.LIVE !== 'LIVE'
    || GEO_FRESHNESS_TO_SOURCE_STATE.FRESH === 'LIVE')
    out.push('fresh-or-cached-maps-to-LIVE');

  const now = 1_800_000_000_000;
  if (deriveGlobalSourceState({ nowMs: now, verified: true,
    connected: true, measuredAtMs: now, ttlMs: 60_000,
    hasValue: true }).state !== 'LIVE')
    out.push('measured-in-ttl-not-LIVE');
  if (deriveGlobalSourceState({ nowMs: now, verified: true,
    connected: true, measuredAtMs: now - 120_000, ttlMs: 60_000,
    hasValue: true }).state !== 'STALE')
    out.push('past-ttl-not-STALE');
  if (deriveGlobalSourceState({ nowMs: now, verified: false,
    connected: true, measuredAtMs: now, ttlMs: 60_000,
    hasValue: true }).state !== 'UNVERIFIED')
    out.push('unverified-measured-claims-LIVE');
  if (deriveGlobalSourceState({ nowMs: now, simulated: true,
    verified: true, connected: true, measuredAtMs: now,
    ttlMs: 60_000, hasValue: true }).state !== 'SIMULATED')
    out.push('simulated-not-SIMULATED');

  if (DISCOVERY_PIPELINE.length !== 10)
    out.push('discovery-not-10-steps');
  DISCOVERY_PIPELINE.forEach((s, i) => {
    if (s.step !== DISCOVERY_STEPS[i] || s.order !== i + 1)
      out.push(`discovery-order:${s.step}`);
    if (i < 9 && (!s.prepareOnly || s.ownerApprovalRequired))
      out.push(`discovery-research-step-not-prepare-only:${s.step}`);
  });
  const approval = DISCOVERY_PIPELINE[9];
  if (!approval.ownerApprovalRequired || approval.prepareOnly)
    out.push('discovery-step-10-not-owner-approval');
  for (const stage of POST_APPROVAL_STAGES)
    if (!POST_APPROVAL_GATES[stage]) out.push(`gate-missing:${stage}`);

  for (const a of EXISTING_REGISTRIES_AUDIT)
    if (!/:\d+/.test(a.citation) || !a.measured20261230)
      out.push(`audit-entry-uncited:${a.file}`);
  return out;
}

export function globalSourceCanExecute(): false { return false; }
