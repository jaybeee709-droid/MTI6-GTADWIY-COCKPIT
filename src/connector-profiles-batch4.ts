/* MTI6 connector profiles batch 4 (2026-12-31, Daniel: keep
 * adding, keep sweeping). Profiles every provider named by the
 * Dec 31 sweep that is not already profiled:
 *  - 128 provider-sweep-20261231 rows (beyond the 999 seed),
 *  - FlyItalyADSB from fallback-feeds-20261231 (the other 5
 *    fallback finds are already sweep rows — profiled once,
 *    never twice),
 *  - the 42 KEYLESS_420 names still unprofiled after seed 14 +
 *    batch1 93 + batch2 119 + batch3 150 = 376 (5 near-duplicate
 *    keyless names skipped, listed in NEAR_DUP_SKIPPED).
 * Total 171 new; combined profiles 547. Denominators kept
 * separate, never summed wrong: 999 seed -> 418 profiled from
 * seed, 581 seed still unprofiled; sweep/fallback add 129 known
 * providers beyond the seed -> 1,128 known, 547 profiled,
 * 581 known still unprofiled.
 * Hookup/auth/cost/rateLimit carried from sweep/fallback rows
 * where recorded; keyless rows derive like batch3, rateLimit
 * UNKNOWN. Honest CATALOG / NOT_CONNECTED only (KEY_TAP_QUEUED
 * fallback state maps to NOT_CONNECTED profile + gate note).
 * Listing is not connection. Fallback ends NO_DATA, 429/402
 * hard stop, no secrets, execution DISABLED. Erasable TS. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import {
  CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass,
} from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH4_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch4CanExecute(): false { return false; }

export type Batch4CostClass =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_OAUTH'
  | 'FREE_WITH_LIMITS' | 'FREE_WITH_ATTRIBUTION' | 'FREEMIUM'
  | 'PAID' | 'SELF_HOSTABLE' | 'UNKNOWN';
export type Batch4State = 'CATALOG' | 'NOT_CONNECTED';
export type Batch4Source =
  | 'src/provider-sweep-20261231.ts'
  | 'src/fallback-feeds-20261231.ts'
  | 'src/keyless-420-registry.ts';

export interface ConnectorProfileBatch4 {
  id: string;
  name: string;
  category: string;
  hookupMethod: string;
  authClass: AuthClass;
  costClass: Batch4CostClass;
  /** Recorded published limit text, or UNKNOWN. Never invented. */
  rateLimit: string;
  state: Batch4State;
  fallbacks: string[];
  source: Batch4Source;
  sourceClass: string;
  gateNote: string;
  canExecute: false;
}

const slug = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const SECTION_CATEGORY: Record<string, string> = {
  'World Globe/maps/cameras': 'maps-geo',
  'Crypto/DEX': 'crypto-chain',
  'Earnings/commerce': 'commerce-selling',
  'Bots/brains': 'ai-ml',
  'Encyclopedia/knowledge': 'knowledge-education',
  'Transit/transport': 'transport-mobility',
  'Weather/earth': 'weather-climate',
  'News/media': 'news-media',
  'Finance/markets': 'finance-markets',
  'Identity/security': 'security-identity',
  'Files/productivity': 'productivity-files',
  'Voice/avatar': 'communication-social',
};

/* KEYLESS_420 category index -> provider category, only the
 * indices the remaining 42 actually sit in. */
const KEYLESS_CATEGORY: Record<string, string> = {
  'Weather, Radar and Atmosphere': 'weather-climate',
  'Mission Control and Automation': 'productivity-files',
  'Databases and Storage': 'productivity-files',
  'Device, Wireless and Future Robotics': 'iot-device-wireless',
  "Yahawah's World Free-Roam and Drone": 'sports-entertainment',
  'Universal Connection Infrastructure': 'code-dev',
};

/* Near-duplicates of seed/batch profiles: skipped, not profiled
 * twice under a variant name. */
export const BATCH4_NEAR_DUP_SKIPPED = [
  'Open-Meteo noncommercial API',
  'NYC Open Data',
  'Kraken public market-data endpoints',
  'Ethereum public RPC endpoints',
  'MapLibre',
] as const;

const priorNames = new Set([
  ...CONNECTOR_PROFILES.map((p) => norm(p.provider)),
  ...CONNECTOR_PROFILES_BATCH1.map((p) => norm(p.name)),
  ...CONNECTOR_PROFILES_BATCH2.map((p) => norm(p.name)),
  ...CONNECTOR_PROFILES_BATCH3.map((p) => norm(p.name)),
]);

const sweepProfiles: ConnectorProfileBatch4[] =
  PROVIDER_SWEEP_20261231.map((r) => ({
    id: `batch4-${slug(r.name)}`,
    name: r.name,
    category: SECTION_CATEGORY[r.section] ?? 'knowledge-education',
    hookupMethod: r.hookupMethod,
    authClass: r.authClass,
    costClass: r.costClass as Batch4CostClass,
    rateLimit: r.rateLimit,
    state: r.state,
    fallbacks: ['NO_DATA'],
    source: 'src/provider-sweep-20261231.ts',
    sourceClass: r.section,
    gateNote: 'Catalog profile only: sweep listing is not connection; dated probe before any bright claim. ' + r.note,
    canExecute: false,
  }));

const sweepNames = new Set(sweepProfiles.map((r) => norm(r.name)));
const fallbackProfiles: ConnectorProfileBatch4[] =
  FALLBACK_FEEDS_20261231
    .filter((r) => !sweepNames.has(norm(r.name)) && !sweepNames.has(norm(r.name.replace(/ Data API$/i,'')))) /* CEV-OS Data API = sweep CEV-OS */
    .map((r) => ({
      id: `batch4-${slug(r.name)}`,
      name: r.name,
      category: r.category,
      hookupMethod: r.hookupMethod,
      authClass: r.authClass,
      costClass: r.costClass as Batch4CostClass,
      rateLimit: r.rateLimit,
      state: (r.state === 'CATALOG' ? 'CATALOG' : 'NOT_CONNECTED') as Batch4State,
      fallbacks: ['NO_DATA'],
      source: 'src/fallback-feeds-20261231.ts',
      sourceClass: r.state,
      gateNote: r.gateNote,
      canExecute: false,
    }));

const skipped = new Set(BATCH4_NEAR_DUP_SKIPPED.map(norm));
const keylessProfiles: ConnectorProfileBatch4[] = KEYLESS_420
  .filter((e) => !priorNames.has(norm(e.name)) && !skipped.has(norm(e.name)))
  .map((e) => ({
    id: `batch4-${slug(e.name)}`,
    name: e.name,
    category: KEYLESS_CATEGORY[e.category] ?? 'knowledge-education',
    hookupMethod: 'D:rest-https',
    authClass: (e.keyless === 'NEEDS_KEY_OR_ACCOUNT' ? 'B'
      : e.keyless === 'SELF_HOSTED_FREE' ? 'F' : 'A') as AuthClass,
    costClass: (e.keyless === 'KEYLESS_VERIFIED' ? 'FREE_KEYLESS'
      : e.keyless === 'SELF_HOSTED_FREE' ? 'SELF_HOSTABLE'
      : 'UNKNOWN') as Batch4CostClass,
    rateLimit: 'UNKNOWN',
    state: (e.keyless === 'NEEDS_KEY_OR_ACCOUNT'
      ? 'NOT_CONNECTED' : 'CATALOG') as Batch4State,
    fallbacks: ['NO_DATA'],
    source: 'src/keyless-420-registry.ts',
    sourceClass: e.keyless,
    gateNote: 'Catalog only: last unprofiled KEYLESS_420 names; verify endpoint/licence/limits, dated probe before any bright claim.',
    canExecute: false,
  }));

export const CONNECTOR_PROFILES_BATCH4: ConnectorProfileBatch4[] = [
  ...sweepProfiles, ...fallbackProfiles, ...keylessProfiles,
];

const COST_CLASSES = new Set<Batch4CostClass>([
  'FREE_KEYLESS', 'FREE_KEY_REQUIRED', 'FREE_OAUTH', 'FREE_WITH_LIMITS',
  'FREE_WITH_ATTRIBUTION', 'FREEMIUM', 'PAID', 'SELF_HOSTABLE', 'UNKNOWN',
]);

export function connectorProfilesBatch4Problems(
  rows: ConnectorProfileBatch4[] = CONNECTOR_PROFILES_BATCH4,
): string[] {
  const out: string[] = [];
  if (rows.length !== 171) out.push(`batch4:${rows.length}!=171`);
  const categories = new Set(PROVIDER_CATEGORIES.map((c) => c.id));
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  const priorIds = new Set([
    ...CONNECTOR_PROFILES.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH1.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH2.map((p) => p.id),
    ...CONNECTOR_PROFILES_BATCH3.map((p) => p.id),
  ]);
  const named = new Set([
    ...PROVIDER_SWEEP_20261231.map((r) => norm(r.name)),
    ...FALLBACK_FEEDS_20261231.map((r) => norm(r.name)),
    ...KEYLESS_420.map((e) => norm(e.name)),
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
  const bySource = (s: Batch4Source) => rows.filter((r) => r.source === s).length;
  if (bySource('src/provider-sweep-20261231.ts') !== 128)
    out.push('sweep-profiles!=128');
  if (bySource('src/fallback-feeds-20261231.ts') !== 1)
    out.push('fallback-profiles!=1 (5 finds already sweep rows)');
  if (bySource('src/keyless-420-registry.ts') !== 42)
    out.push('keyless-profiles!=42');
  if (connectorProfilesBatch4CanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}

export function connectorProfilesBatch4Counts(
  rows: ConnectorProfileBatch4[] = CONNECTOR_PROFILES_BATCH4,
) {
  const by = (k: (r: ConnectorProfileBatch4) => string) =>
    rows.reduce<Record<string, number>>((m, r) => {
      m[k(r)] = (m[k(r)] ?? 0) + 1; return m;
    }, {});
  const prior = CONNECTOR_PROFILES.length
    + CONNECTOR_PROFILES_BATCH1.length
    + CONNECTOR_PROFILES_BATCH2.length
    + CONNECTOR_PROFILES_BATCH3.length;
  const fromSeed = rows.filter(
    (r) => r.source === 'src/keyless-420-registry.ts').length;
  const beyondSeed = rows.length - fromSeed;
  return {
    total: rows.length,
    priorProfiles: prior,
    combinedProfiles: prior + rows.length,
    providerSeed: 999,
    profiledFromSeed: prior + fromSeed,
    unprofiledSeed: 999 - (prior + fromSeed),
    beyondSeedProviders: beyondSeed,
    knownProviders: 999 + beyondSeed,
    unprofiledKnown: 999 + beyondSeed - (prior + rows.length),
    hookupMethodsUsed: new Set(rows.map((r) => r.hookupMethod)).size,
    bySource: by((r) => r.source),
    byCategory: by((r) => r.category),
    byAuthClass: by((r) => r.authClass),
    byCostClass: by((r) => r.costClass),
    byState: by((r) => r.state),
    rateLimitUnknown: rows.filter((r) => r.rateLimit === 'UNKNOWN').length,
  };
}
