/* Data Acquisition Federation — priority, vault, harvesters,
 * archive (Daniel 2026-12-13, on the 48-domain Federated Data
 * catalog + Sovereign layer).
 *
 * How MTI6 acquires data, in order, lawfully:
 *  PRIORITY — keyless wired first, then free-key signups already
 *    in flight, then documented routes, then owner-gated /
 *    not-connected. Paid/KYC/card is always Daniel's decision,
 *    never a bot queue item. Priority is a qualitative rank with
 *    a stated reason — no numeric score.
 *  VAULT — every key is a Netlify env NAME in this registry;
 *    values live only in Netlify env / Secure Vault. Status is
 *    CONFIGURED only when a gateway verify action answered,
 *    REJECTED when the provider refused it, PLANNED while a
 *    free signup is in flight, UNKNOWN otherwise.
 *  HARVESTERS — canonical Tribe principals harvest their domains
 *    by lawful methods only: official APIs, government open
 *    data, public portals within terms, recorded entries.
 *    Banned: scraping people, people-search brokers, bulk
 *    scraping against terms, auth/CAPTCHA bypass, listing-site
 *    scraping. A harvester that cannot work lawfully records
 *    NO_DATA — it never improvises a source.
 *  ARCHIVE — every acquisition lands as a provenance record
 *    (source, lane, timestamp, privacy class, hash when bytes
 *    exist). Recovery points are kept, never trashed on
 *    rotation; removal only if corrupted/duplicated/identical.
 *    Backup creation itself stays paused until Daniel resumes. */

import { FEDERATED_CATEGORIES, privacyFor, type FederatedCategory } from './federated-data';

/* ---------------- priority ---------------- */

export type AcquisitionPriority = 'P0_WIRED' | 'P1_FREE_KEY' | 'P2_DOCUMENTED' | 'P3_GATED';

export interface PriorityRow {
  categoryId: string;
  title: string;
  owner: string;
  priority: AcquisitionPriority;
  reason: string;
  nextAction: string;
}

export function priorityFor(category: FederatedCategory): PriorityRow {
  const states = category.routes.map((r) => r.state);
  const planned = category.routes.find((r) => r.state === 'PLANNED');
  let priority: AcquisitionPriority;
  let reason: string;
  let nextAction: string;
  if (states.includes('WIRED')) {
    priority = 'P0_WIRED';
    reason = 'A wired lane already serves; keep it measured and cached.';
    nextAction = planned
      ? `Finish free-key signup: ${planned.provider} (${planned.keyName ?? 'no key name'}).`
      : 'Probe health on schedule; record archive provenance.';
  } else if (planned) {
    priority = 'P1_FREE_KEY';
    reason = 'No wired lane yet; a free-key signup is the shortest lawful path.';
    nextAction = `Complete free signup: ${planned.provider} (${planned.keyName ?? 'no key name'}), key to Netlify, verify, then wire.`;
  } else if (states.includes('DOCUMENTED')) {
    priority = 'P2_DOCUMENTED';
    reason = 'Documented lawful routes exist; none wired yet.';
    nextAction = 'Wire the documented primary lane or record why it stays documented.';
  } else {
    priority = 'P3_GATED';
    reason = 'Owner-gated or not connected; no lawful lane today.';
    nextAction = 'Wait for Daniel ruling/connection; terminal NO_DATA meanwhile.';
  }
  return { categoryId: category.id, title: category.title, owner: category.owner, priority, reason, nextAction };
}

export function acquisitionQueue(): PriorityRow[] {
  const rank: Record<AcquisitionPriority, number> =
    { P0_WIRED: 0, P1_FREE_KEY: 1, P2_DOCUMENTED: 2, P3_GATED: 3 };
  return FEDERATED_CATEGORIES.map(priorityFor)
    .sort((a, b) => rank[a.priority] - rank[b.priority] || a.categoryId.localeCompare(b.categoryId));
}

/* ---------------- vault ---------------- */

export type VaultStatus = 'CONFIGURED' | 'REJECTED' | 'PLANNED' | 'UNKNOWN';

export interface VaultEntry {
  keyName: string;
  provider: string;
  categoryId: string;
  status: VaultStatus;
  contexts: string;
  verifyAction: string | null;
  note: string;
}

/** Keys a gateway verify action has actually answered for
 *  (presence proven, value never recorded here). */
const VAULT_CONFIGURED = new Set([
  'MTI6_CMC_API_KEY', 'MTI6_COINGECKO_API_KEY', 'MTI6_GEOAPIFY_KEY',
  'MTI6_LOCATIONIQ_KEY', 'MTI6_WINDY_API_KEY', 'TRANSITLAND_API_KEY',
  'ALCHEMY_API_KEY', 'ETHERSCAN_API_KEY', 'MTI6_STAR_API_KEY',
  'GEMINI_API_KEY', 'ANTHROPIC_API_KEY', 'VITE_MTI6_REOWN_PROJECT_ID',
]);
/** Present in Netlify but refused by the provider live. */
const VAULT_REJECTED = new Set(['MTI6_HELIUS_API_KEY']);

export function vaultEntries(): VaultEntry[] {
  const byKey = new Map<string, VaultEntry>();
  for (const category of FEDERATED_CATEGORIES) {
    for (const route of category.routes) {
      if (!route.keyName || byKey.has(route.keyName)) continue;
      const status: VaultStatus = VAULT_REJECTED.has(route.keyName)
        ? 'REJECTED'
        : VAULT_CONFIGURED.has(route.keyName)
          ? 'CONFIGURED'
          : route.state === 'PLANNED' ? 'PLANNED' : 'UNKNOWN';
      byKey.set(route.keyName, {
        keyName: route.keyName,
        provider: route.provider,
        categoryId: category.id,
        status,
        contexts: 'Production + Deploy Previews + Branch deploys + Preview Server (Local empty)',
        verifyAction: route.verifyAction,
        note: status === 'REJECTED'
          ? 'Provider refused the placed value live — clean re-copy from dashboard to Netlify, never chat.'
          : status === 'CONFIGURED'
            ? 'Presence proven by gateway verify; value never leaves Netlify env.'
            : status === 'PLANNED'
              ? 'Free signup in flight; dashboard -> Netlify directly, then verify before claiming.'
              : 'Recorded name only; presence unproven — UNKNOWN, never assumed configured.',
      });
    }
  }
  return [...byKey.values()].sort((a, b) => a.keyName.localeCompare(b.keyName));
}

/* ---------------- harvesters ---------------- */

export const HARVEST_METHODS = [
  'official API (keyless or free-key, within terms)',
  'government open data published for reuse',
  'official public portal within terms, human-scale',
  'recorded entry by Daniel with provenance',
] as const;

export const HARVEST_BANNED = [
  'scraping people or personal profiles',
  'people-search / data-broker sources',
  'bulk scraping against terms of use',
  'auth, CAPTCHA, or rate-limit bypass',
  'listing-site scraping (Zillow/Airbnb/Realtor/Redfin)',
  'inferring identity from public records',
] as const;

export interface HarvesterRow {
  principal: string;
  domains: string[];
  cadence: string;
  methods: readonly string[];
  banned: readonly string[];
}

export function harvesters(): HarvesterRow[] {
  const byOwner = new Map<string, string[]>();
  for (const c of FEDERATED_CATEGORIES) {
    byOwner.set(c.owner, [...(byOwner.get(c.owner) ?? []), c.id]);
  }
  return [...byOwner.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([principal, domains]) => ({
      principal,
      domains,
      cadence: principal === 'STAR'
        ? 'supervises every tick; routes, never harvests personal data'
        : 'server tick rotation (15m) + on-demand probe; page-open workbench for deep harvest',
      methods: HARVEST_METHODS,
      banned: HARVEST_BANNED,
    }));
}

/* ---------------- archive ---------------- */

export interface ArchiveRecord {
  categoryId: string;
  provider: string;
  lane: string;
  capturedAt: string;
  privacy: string;
  /** SHA-256 hex when bytes exist; null for observation records. */
  sha256: string | null;
  state: 'RECORDED' | 'RECOVERY_POINT' | 'MILESTONE';
}

export const ARCHIVE_POLICY = {
  retention: 'Recovery points are historical, never trashed on rotation; remove only if corrupted, duplicated, or superseded by an identical package.',
  provenance: 'Every record carries source, lane, timestamp, and privacy class; UNVERIFIED stays UNVERIFIED until evidence promotes it.',
  backupPause: 'Drive/email backup creation is PAUSED until Daniel says resume — archive policy records, it does not upload.',
  secretRule: 'Archive never contains key values, passwords, seeds, or personal profiles.',
} as const;

export function archiveRecordValid(r: ArchiveRecord): string[] {
  const bad: string[] = [];
  if (!FEDERATED_CATEGORIES.some((c) => c.id === r.categoryId)) bad.push('unknown-category');
  if (!r.provider || !r.lane) bad.push('missing-source');
  if (!r.capturedAt || Number.isNaN(Date.parse(r.capturedAt))) bad.push('bad-timestamp');
  if (r.sha256 !== null && !/^[0-9a-f]{64}$/.test(r.sha256)) bad.push('bad-sha256');
  if (r.privacy !== privacyFor(r.categoryId)) bad.push('privacy-mismatch');
  return bad;
}

/* ---------------- summary / STAR / violations ---------------- */

export function acquisitionSummary() {
  const queue = acquisitionQueue();
  const vault = vaultEntries();
  const byPriority = (p: AcquisitionPriority) => queue.filter((q) => q.priority === p).length;
  const byStatus = (s: VaultStatus) => vault.filter((v) => v.status === s).length;
  return {
    domains: FEDERATED_CATEGORIES.length,
    p0: byPriority('P0_WIRED'), p1: byPriority('P1_FREE_KEY'),
    p2: byPriority('P2_DOCUMENTED'), p3: byPriority('P3_GATED'),
    vaultKeys: vault.length,
    vaultConfigured: byStatus('CONFIGURED'), vaultRejected: byStatus('REJECTED'),
    vaultPlanned: byStatus('PLANNED'), vaultUnknown: byStatus('UNKNOWN'),
    harvesters: harvesters().length,
  };
}

export function acquisitionStarLine(): string {
  const s = acquisitionSummary();
  return `Data Acquisition Federation: ${s.domains} domains queued P0 wired ${s.p0} / P1 free-key ${s.p1} / P2 documented ${s.p2} / P3 gated ${s.p3}. Vault registry holds ${s.vaultKeys} key NAMES — ${s.vaultConfigured} CONFIGURED (verify-proven), ${s.vaultRejected} REJECTED (Helius re-copy), ${s.vaultPlanned} PLANNED signups, ${s.vaultUnknown} UNKNOWN presence. ${s.harvesters} harvesters (STAR + Tribe owners) work lawful methods only — no scraping people, ever. Archive keeps provenance + recovery points; backup uploads stay paused until Daniel resumes.`;
}

export function acquisitionViolations(): string[] {
  const bad: string[] = [];
  const queue = acquisitionQueue();
  if (queue.length !== FEDERATED_CATEGORIES.length) bad.push('queue-not-all-domains');
  for (const v of vaultEntries()) {
    if (!/^[A-Z][A-Z0-9_]+$/.test(v.keyName)) bad.push(`vault-keyname-${v.keyName}`);
    if (v.status === 'CONFIGURED' && !VAULT_CONFIGURED.has(v.keyName)) bad.push(`vault-unproven-${v.keyName}`);
  }
  for (const h of harvesters()) {
    if (h.domains.length === 0) bad.push(`harvester-empty-${h.principal}`);
    if (!h.banned.some((b) => b.includes('scraping people'))) bad.push(`harvester-ban-${h.principal}`);
  }
  const sample: ArchiveRecord = {
    categoryId: 'crypto-prices', provider: 'CoinMarketCap Basic', lane: 'SECONDARY',
    capturedAt: '2026-12-13T12:00:00Z', privacy: privacyFor('crypto-prices'),
    sha256: null, state: 'RECORDED',
  };
  if (archiveRecordValid(sample).length) bad.push('archive-sample-invalid');
  return bad;
}

/* ---------------- compliant crawler policy (Daniel 2026-12-13,
 * lawful only) ----------------
 * Source order is fixed; permitted public-page collection is
 * LAST and only where terms/robots/law allow, human-scale,
 * attributed, cached. The relayed spec listed paywall/bot-
 * protection/CAPTCHA bypass, ToS evasion, private-information
 * harvesting and credential scraping as "allowed" — REJECTED
 * by Daniel's lawful-only ruling; they are banned methods and
 * a record claiming them is a policy violation. */

export const SOURCE_ORDER = [
  'OFFICIAL_API', 'OFFICIAL_FEED', 'PUBLIC_DATASET', 'RSS_FEED',
  'BLOCKCHAIN_NODE', 'OWNER_IMPORTED', 'PERMITTED_PUBLIC_PAGE',
] as const;
export type SourceType = (typeof SOURCE_ORDER)[number];

export const ALLOWED_METHODS = [
  'open API within terms (keyless or free-key)',
  'official data feed / RSS published for reuse',
  'government / public dataset published for reuse',
  'public blockchain node read (observation only)',
  'OpenStreetMap ecosystem within usage policy + caching',
  'public protocol documentation',
  'public business listing where terms permit',
  'public real-estate / assessor information where permitted',
  'owner-imported data with provenance',
  'permitted public page collection: terms + robots allow, human-scale, attributed, cached',
] as const;

export const BANNED_METHODS = [
  ...HARVEST_BANNED,
  'paywall circumvention',
  'bot-protection circumvention',
  'CAPTCHA bypass or solving services',
  'terms-of-service evasion',
  'private-information harvesting',
  'scraping with Daniel private credentials / private accounts',
  'rotating identity/IP to evade rate limits or bans',
] as const;

export type ConfidenceState = 'VERIFIED' | 'UNVERIFIED' | 'ESTIMATED' | 'UNKNOWN';
export interface ProvenanceRecord {
  source: string;
  sourceType: SourceType;
  collectionMethod: string;
  collectedAt: string;
  lastRefresh: string;
  /** Qualitative only — never a numeric confidence score. */
  confidence: ConfidenceState;
  verificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'NO_DATA';
}

export function provenanceValid(r: ProvenanceRecord): string[] {
  const bad: string[] = [];
  if (!r.source) bad.push('missing-source');
  if (!SOURCE_ORDER.includes(r.sourceType)) bad.push('bad-source-type');
  if (!r.collectionMethod) bad.push('missing-method');
  if (BANNED_METHODS.some((b) => r.collectionMethod.toLowerCase().includes(
    b.split(' ')[0].toLowerCase()) && /bypass|circumvent|evasion|harvesting people|private/.test(r.collectionMethod.toLowerCase())))
    bad.push('banned-method');
  if (Number.isNaN(Date.parse(r.collectedAt))) bad.push('bad-collected-at');
  if (Number.isNaN(Date.parse(r.lastRefresh))) bad.push('bad-last-refresh');
  if (Date.parse(r.lastRefresh) < Date.parse(r.collectedAt)) bad.push('refresh-before-collect');
  if (r.confidence === 'VERIFIED' && r.verificationStatus !== 'VERIFIED') bad.push('confidence-overclaims');
  return bad;
}

export const TRUTHFULNESS_RULE =
  'MTI6 never invents prices, balances, deliveries, property values, market data, or bot progress. Unavailable = NO DATA AVAILABLE, UNKNOWN never zero.';

/* Collector Tribes are assignment roles on canonical owners. */
export const COLLECTOR_TRIBES = [
  { role: 'Globe Collector', collects: 'countries, cities, roads, places, boundaries', domains: ['geocoding', 'maps-tiles', 'government-local', 'public-directory'] },
  { role: 'Property Collector', collects: 'county/assessor records, HUD/Census aggregates (no listing-site scraping)', domains: ['real-estate-public', 'housing-rentals'] },
  { role: 'Commerce Collector', collects: 'businesses, directories, retail intelligence within terms', domains: ['cashback-retail', 'food-grocery', 'public-directory'] },
  { role: 'Crypto Collector', collects: 'assets, protocols, pools, networks, DEX data', domains: ['crypto-prices', 'dex-pairs-pools', 'protocols-tvl', 'rpc-federation'] },
  { role: 'Security Collector', collects: 'threat intelligence, advisories, vulnerability feeds', domains: ['threat-intel', 'security-token', 'device-security'] },
  { role: 'Opportunity Collector', collects: 'cashback, deals, rewards, jobs/grants feeds', domains: ['earnings', 'jobs-feeds', 'cashback-retail'] },
] as const;

export const CRAWLER_PIPELINE = [
  'External Sources', 'Source Connectors', 'Collection Workers',
  'Validation Engine', 'Federation Layer', 'Cache Layer',
  'Knowledge Archive', 'World Engine', 'STAR',
] as const;

export const CACHE_LAYERS = [
  { id: 'L1_FAST', ttl: 'seconds to minutes', holds: 'prices, gas fees, markets, weather' },
  { id: 'L2_OPERATIONAL', ttl: 'hours', holds: 'businesses, maps, protocols, listings aggregates' },
  { id: 'L3_HISTORICAL', ttl: 'permanent', holds: 'knowledge, research, relationships, entity history' },
  { id: 'L4_OWNER', ttl: 'never deleted without owner approval', holds: 'projects, intelligence, world data; backup uploads paused until Daniel resumes' },
] as const;

/* ---------------- refresh intervals + smart refresh ---------------- */

export const REFRESH_TIERS = [
  { id: 'ULTRA_LIVE', minSeconds: 5, maxSeconds: 30, examples: 'crypto prices, gas, RPC health, security status' },
  { id: 'LIVE', minSeconds: 60, maxSeconds: 300, examples: 'market activity, yields, validators, delivery status' },
  { id: 'ACTIVE', minSeconds: 900, maxSeconds: 3600, examples: 'real-estate aggregates, business updates, news, governance' },
  { id: 'STANDARD', minSeconds: 21600, maxSeconds: 86400, examples: 'public records, directories, opportunities, store locations' },
  { id: 'SLOW', minSeconds: 86400, maxSeconds: 2592000, examples: 'cities, counties, countries, boundaries' },
  { id: 'MANUAL', minSeconds: null, maxSeconds: null, examples: 'historical, owner, imported research records — refresh on validation only' },
] as const;
export type RefreshTierId = (typeof REFRESH_TIERS)[number]['id'];

export interface RefreshInput {
  tier: RefreshTierId;
  /** Seconds since last refresh; null = never measured (UNKNOWN). */
  ageSeconds: number | null;
  usage: 'HIGH' | 'NORMAL' | 'LOW';
  changeLikelihood: 'HIGH' | 'NORMAL' | 'LOW';
  sourceCost: 'FREE' | 'METERED' | 'UNKNOWN';
  recentFailures: 'NONE' | 'SOME' | 'REPEATED';
}
export interface RefreshDecision {
  decision: 'USE_CACHE' | 'REFRESH' | 'REFRESH_BACKOFF' | 'MANUAL_ONLY' | 'NO_DATA';
  reason: string;
  checkOrder: string[];
}

/** Qualitative smart refresh — no numeric score. STAR checks
 *  archive -> cache -> federation -> approved external first. */
export function refreshDecision(input: RefreshInput): RefreshDecision {
  const checkOrder = ['knowledge archive', 'cache', 'federation providers', 'approved external source'];
  const tier = REFRESH_TIERS.find((t) => t.id === input.tier);
  if (!tier) return { decision: 'NO_DATA', reason: 'Unknown refresh tier — NO DATA AVAILABLE.', checkOrder };
  if (tier.id === 'MANUAL') return { decision: 'MANUAL_ONLY', reason: 'Manual + validation tier; refresh only when Daniel/validation asks.', checkOrder };
  if (input.ageSeconds === null || !Number.isFinite(input.ageSeconds) || input.ageSeconds < 0)
    return { decision: 'REFRESH', reason: 'Age UNKNOWN (never measured) — refresh from approved source, record provenance; never assume fresh.', checkOrder };
  const max = tier.maxSeconds as number;
  const min = tier.minSeconds as number;
  // High usage / high change likelihood pulls toward min; metered
  // cost / low usage pushes toward max. Qualitative bounds only.
  let bound = max;
  if (input.usage === 'HIGH' || input.changeLikelihood === 'HIGH') bound = min;
  else if (input.usage === 'NORMAL' && input.sourceCost === 'FREE') bound = Math.floor((min + max) / 2);
  if (input.ageSeconds < bound)
    return { decision: 'USE_CACHE', reason: `Age ${input.ageSeconds}s within ${tier.id} bound ${bound}s — serve cache, no external call.`, checkOrder };
  if (input.recentFailures === 'REPEATED')
    return { decision: 'REFRESH_BACKOFF', reason: 'Stale but source repeatedly failing — back off, serve labelled stale cache or NO DATA, never hammer or bypass limits.', checkOrder };
  return { decision: 'REFRESH', reason: `Age ${input.ageSeconds}s past ${tier.id} bound ${bound}s — refresh via source order, validate, cache, archive.`, checkOrder };
}

export function compliantCrawlerStarLine(): string {
  return `Compliant crawler (lawful only): source order ${SOURCE_ORDER.join(' > ')}. Banned: paywall/bot-protection/CAPTCHA bypass, ToS evasion, private-information harvesting, credential scraping, scraping people. Cache L1 fast / L2 operational / L3 historical / L4 owner (never deleted without Daniel). Refresh Ultra-Live 5-30s to Slow 1-30d + Manual; STAR checks archive, cache, federation before any external call. Unavailable = NO DATA AVAILABLE.`;
}

export function compliantCrawlerViolations(): string[] {
  const bad: string[] = [];
  if (SOURCE_ORDER[SOURCE_ORDER.length - 1] !== 'PERMITTED_PUBLIC_PAGE') bad.push('public-page-not-last');
  for (const needle of ['paywall', 'CAPTCHA', 'terms-of-service evasion', 'private-information', 'scraping people'])
    if (!BANNED_METHODS.some((b) => b.toLowerCase().includes(needle.toLowerCase()))) bad.push(`ban-missing-${needle}`);
  if (CACHE_LAYERS.length !== 4) bad.push('cache-layers');
  if (REFRESH_TIERS.length !== 6) bad.push('refresh-tiers');
  for (const c of COLLECTOR_TRIBES)
    for (const d of c.domains)
      if (!FEDERATED_CATEGORIES.some((f) => f.id === d)) bad.push(`collector-domain-${d}`);
  const good: ProvenanceRecord = {
    source: 'CoinGecko', sourceType: 'OFFICIAL_API', collectionMethod: 'open API within terms',
    collectedAt: '2026-12-13T12:20:00Z', lastRefresh: '2026-12-13T12:20:00Z',
    confidence: 'UNVERIFIED', verificationStatus: 'UNVERIFIED',
  };
  if (provenanceValid(good).length) bad.push('provenance-sample-invalid');
  if (refreshDecision({ tier: 'ULTRA_LIVE', ageSeconds: 10, usage: 'LOW', changeLikelihood: 'LOW', sourceCost: 'FREE', recentFailures: 'NONE' }).decision !== 'USE_CACHE') bad.push('refresh-cache');
  if (refreshDecision({ tier: 'SLOW', ageSeconds: 99999999, usage: 'LOW', changeLikelihood: 'LOW', sourceCost: 'FREE', recentFailures: 'REPEATED' }).decision !== 'REFRESH_BACKOFF') bad.push('refresh-backoff');
  return bad;
}
