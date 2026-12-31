/* MTI6 connector profiles batch 5 (2026-12-31, Daniel: keep
 * adding, keep sweeping). Profiles every provider named by the
 * Dec 31 sweep batch 2 that is not already profiled:
 *  - provider-sweep2-20261231 (123 rows),
 *  - camera-source-sweep-20261231 (68 official sources),
 *  - earning-source-sweep-20261231 (94 sources).
 * Dedupe by normalized name against seed 14 + batch1 93 +
 * batch2 119 + batch3 150 + batch4 171 = 547 prior profiles,
 * and within batch 5 itself (first source wins: sweep2, then
 * camera, then earning). Hookup/auth/cost/rateLimit carried
 * from sweep rows; camera hookups map onto the 113
 * (HLS->C:hls, WMS_WMTS->C:wms-wmts, RTSP->E:rtsp,
 * HTTPS_STILLS/LINK_OUT->D:rest-https), camera rateLimit
 * UNKNOWN as recorded. Denominators separate, never summed
 * wrong: 999 seed unchanged (418 profiled from seed, 581 seed
 * still unprofiled); batch5 names are beyond the seed, so
 * known providers grow by exactly the new-profile count and
 * known-unprofiled stays the 581 seed remainder.
 * Honest CATALOG / NOT_CONNECTED only. Listing is not
 * connection. Fallback ends NO_DATA, 429/402 hard stop, no
 * secrets, execution DISABLED. Erasable TS. */
import {
  CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass,
} from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { CAMERA_SOURCE_SWEEP_20261231 } from './camera-source-sweep-20261231.ts';
import { EARNING_SOURCE_SWEEP_20261231 } from './earning-source-sweep-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH5_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch5CanExecute(): false { return false; }

export type Batch5CostClass =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_OAUTH'
  | 'FREE_WITH_LIMITS' | 'FREE_WITH_ATTRIBUTION' | 'FREEMIUM'
  | 'PAID' | 'SELF_HOSTABLE' | 'UNKNOWN';
export type Batch5State = 'CATALOG' | 'NOT_CONNECTED';
export type Batch5Source =
  | 'src/provider-sweep2-20261231.ts'
  | 'src/camera-source-sweep-20261231.ts'
  | 'src/earning-source-sweep-20261231.ts';

export interface ConnectorProfileBatch5 {
  id: string;
  name: string;
  category: string;
  hookupMethod: string;
  authClass: AuthClass;
  costClass: Batch5CostClass;
  /** Recorded published limit text, or UNKNOWN. Never invented. */
  rateLimit: string;
  state: Batch5State;
  fallbacks: string[];
  source: Batch5Source;
  sourceClass: string;
  gateNote: string;
  canExecute: false;
}

const slug = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const SECTION_CATEGORY: Record<string, string> = {
  'Government open data': 'government-open-data',
  'Transit agencies worldwide': 'transport-mobility',
  'Cameras/weather stations': 'maps-geo',
  'Space/earth observation': 'space-earth',
  'Health/public data': 'health',
  'Education': 'knowledge-education',
  'Jobs/gig': 'commerce-selling',
  'Real estate': 'commerce-selling',
  'Agriculture/food': 'energy-environment',
  'Energy/grid': 'energy-environment',
  'Maritime/aviation': 'maritime-aviation',
  'Sports': 'sports-entertainment',
  'Games': 'sports-entertainment',
  'AI models/tools': 'ai-ml',
  'Dev infra': 'code-dev',
  'Messaging/social federation': 'communication-social',
};

const CAMERA_HOOKUP: Record<string, string> = {
  HLS: 'C:hls',
  WMS_WMTS: 'C:wms-wmts',
  RTSP: 'E:rtsp',
  HTTPS_STILLS: 'D:rest-https',
  LINK_OUT: 'D:rest-https',
};

const priorNames = new Set([
  ...CONNECTOR_PROFILES.map((p) => norm(p.provider)),
  ...CONNECTOR_PROFILES_BATCH1.map((p) => norm(p.name)),
  ...CONNECTOR_PROFILES_BATCH2.map((p) => norm(p.name)),
  ...CONNECTOR_PROFILES_BATCH3.map((p) => norm(p.name)),
  ...CONNECTOR_PROFILES_BATCH4.map((p) => norm(p.name)),
]);

const seen = new Set<string>();
const fresh = (name: string): boolean => {
  const n = norm(name);
  if (priorNames.has(n) || seen.has(n)) return false;
  seen.add(n);
  return true;
};

const sweep2Profiles: ConnectorProfileBatch5[] =
  PROVIDER_SWEEP2_20261231.filter((r) => fresh(r.name)).map((r) => ({
    id: `batch5-${slug(r.name)}`,
    name: r.name,
    category: SECTION_CATEGORY[r.section] ?? 'knowledge-education',
    hookupMethod: r.hookupMethod,
    authClass: r.authClass,
    costClass: r.costClass as Batch5CostClass,
    rateLimit: r.rateLimit,
    state: r.state,
    fallbacks: ['NO_DATA'],
    source: 'src/provider-sweep2-20261231.ts',
    sourceClass: r.section,
    gateNote: 'Catalog profile only: sweep listing is not connection; dated probe before any bright claim. ' + r.note,
    canExecute: false,
  }));

const cameraProfiles: ConnectorProfileBatch5[] =
  CAMERA_SOURCE_SWEEP_20261231.filter((r) => fresh(r.name)).map((r) => ({
    id: `batch5-${slug(r.name)}`,
    name: r.name,
    category: 'maps-geo',
    hookupMethod: CAMERA_HOOKUP[r.hookup] ?? 'D:rest-https',
    authClass: (r.authClass === 'B' ? 'B' : 'A') as AuthClass,
    costClass: r.costClass as Batch5CostClass,
    rateLimit: r.rateLimit,
    state: r.authClass === 'B' ? 'NOT_CONNECTED' : 'CATALOG',
    fallbacks: ['NO_DATA'],
    source: 'src/camera-source-sweep-20261231.ts',
    sourceClass: `${r.region}/${r.category}/${r.country}`,
    gateNote: 'Catalog profile only: official camera source not connected; lawful public exterior only, stills near-live at best. ' + r.lawfulNote,
    canExecute: false,
  }));

const earningProfiles: ConnectorProfileBatch5[] =
  EARNING_SOURCE_SWEEP_20261231.filter((r) => fresh(r.name)).map((r) => ({
    id: `batch5-${slug(r.name)}`,
    name: r.name,
    category: r.category === 'AI Service Opportunities'
      ? 'ai-ml' : 'commerce-selling',
    hookupMethod: r.hookupMethod,
    authClass: r.authClass,
    costClass: r.costClass as Batch5CostClass,
    rateLimit: r.rateLimit,
    state: r.state,
    fallbacks: ['NO_DATA'],
    source: 'src/earning-source-sweep-20261231.ts',
    sourceClass: r.category,
    gateNote: 'Catalog profile only: earning source not connected; pipeline ceiling PREPARED, profits only, Daniel approves/signs. ' + r.note,
    canExecute: false,
  }));

export const CONNECTOR_PROFILES_BATCH5: ConnectorProfileBatch5[] = [
  ...sweep2Profiles, ...cameraProfiles, ...earningProfiles,
];

/** Names in the three sweeps skipped as already profiled or
 * duplicate within batch 5 — derived, never hand-counted. */
export const BATCH5_SKIPPED_DUPLICATES =
  PROVIDER_SWEEP2_20261231.length + CAMERA_SOURCE_SWEEP_20261231.length
  + EARNING_SOURCE_SWEEP_20261231.length - CONNECTOR_PROFILES_BATCH5.length;

const COST_CLASSES = new Set<Batch5CostClass>([
  'FREE_KEYLESS', 'FREE_KEY_REQUIRED', 'FREE_OAUTH', 'FREE_WITH_LIMITS',
  'FREE_WITH_ATTRIBUTION', 'FREEMIUM', 'PAID', 'SELF_HOSTABLE', 'UNKNOWN',
]);

export function connectorProfilesBatch5Problems(
  rows: ConnectorProfileBatch5[] = CONNECTOR_PROFILES_BATCH5,
): string[] {
  const out: string[] = [];
  const categories = new Set(PROVIDER_CATEGORIES.map((c) => c.id));
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  const priorIds = new Set([
    ...CONNECTOR_PROFILES.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH1.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH2.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH3.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH4.map((p) => p.id),
  ]);
  const named = new Set([
    ...PROVIDER_SWEEP2_20261231.map((r) => norm(r.name)),
    ...CAMERA_SOURCE_SWEEP_20261231.map((r) => norm(r.name)),
    ...EARNING_SOURCE_SWEEP_20261231.map((r) => norm(r.name)),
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
    if (!named.has(norm(r.name))) out.push(`not-named-in-repo:${r.name}`);
    if (!categories.has(r.category)) out.push(`category:${r.id}:${r.category}`);
    if (!hookups.has(r.hookupMethod)) out.push(`hookup-not-in-113:${r.id}:${r.hookupMethod}`);
    if (!'ABCDEFG'.includes(r.authClass)) out.push(`auth:${r.id}`);
    if (!COST_CLASSES.has(r.costClass)) out.push(`cost:${r.id}:${r.costClass}`);
    if (!r.rateLimit) out.push(`rateLimit-empty:${r.id}`);
    if (r.state !== 'CATALOG' && r.state !== 'NOT_CONNECTED')
      out.push(`state-not-honest:${r.id}:${r.state}`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA')
      out.push(`fallback-not-no-data:${r.id}`);
    if (!r.gateNote) out.push(`gate:${r.id}`);
    if (r.canExecute !== false) out.push(`execute:${r.id}`);
  }
  if (connectorProfilesBatch5CanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}

export function connectorProfilesBatch5Counts(
  rows: ConnectorProfileBatch5[] = CONNECTOR_PROFILES_BATCH5,
) {
  const by = (k: (r: ConnectorProfileBatch5) => string) =>
    rows.reduce<Record<string, number>>((m, r) => {
      m[k(r)] = (m[k(r)] ?? 0) + 1; return m;
    }, {});
  const prior = CONNECTOR_PROFILES.length
    + CONNECTOR_PROFILES_BATCH1.length
    + CONNECTOR_PROFILES_BATCH2.length
    + CONNECTOR_PROFILES_BATCH3.length
    + CONNECTOR_PROFILES_BATCH4.length;
  return {
    total: rows.length,
    priorProfiles: prior,
    combinedProfiles: prior + rows.length,
    providerSeed: 999,
    profiledFromSeed: 418,
    unprofiledSeed: 581,
    knownProvidersBefore: 1128,
    knownProviders: 1128 + rows.length,
    unprofiledKnown: 1128 + rows.length - (prior + rows.length),
    skippedDuplicates: BATCH5_SKIPPED_DUPLICATES,
    hookupMethodsUsed: new Set(rows.map((r) => r.hookupMethod)).size,
    bySource: by((r) => r.source),
    byCategory: by((r) => r.category),
    byAuthClass: by((r) => r.authClass),
    byCostClass: by((r) => r.costClass),
    byState: by((r) => r.state),
    rateLimitUnknown: rows.filter((r) => r.rateLimit === 'UNKNOWN').length,
  };
}
