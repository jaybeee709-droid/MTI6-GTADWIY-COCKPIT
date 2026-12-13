/* Bot harvester rotation (Track D, Daniel 2026-12-13).
 *
 * STAR supervises; the 12 canonical Tribe principals are the only
 * harvesters. Collector roles are ASSIGNMENTS that rotate tick to
 * tick — identity never changes, no invented bot names. Each tick
 * every principal holds exactly one harvest lane and all 12 lanes
 * are covered exactly once; over 12 ticks each principal works
 * every lane. A lane assignment is a RECORDED task: the collection
 * outcome is whatever the tick actually observed (keyless probe /
 * queued free-key / NO_DATA) — assignment alone is never claimed
 * as activity, data, or earnings. Execution stays DISABLED.
 *
 * Server mirror: netlify/functions/mti6-bot-runtime-core.mjs
 * (HARVEST_LANES / LAWFUL_COLLECTION_POLICY) — parity is tested in
 * scripts/bot-harvester-rotation-test.mjs. Change both together. */
import { FEDERATED_CATEGORIES, FEDERATED_OWNERS } from './federated-data';
import { BANNED_METHODS, SOURCE_ORDER, type RefreshTierId, type SourceType } from './data-acquisition';
import { TRIBE_PRINCIPALS } from './worlds-data';

export const HARVESTER_SUPERVISOR = 'STAR' as const;
export const CANONICAL_HARVESTERS: readonly string[] =
  TRIBE_PRINCIPALS.map((p) => p.displayName);

/** Lawful collection policy stamped into every tick task record. */
export const LAWFUL_COLLECTION_POLICY = {
  id: 'LAWFUL_PUBLIC_ONLY_V1',
  sourceOrder: SOURCE_ORDER,
  rule: 'Official API/feed/dataset/RSS/node/owner-import first; permitted public page last (terms+robots allow, human-scale, attributed, cached).',
  banned: BANNED_METHODS,
  onBlocked: 'Record NO_DATA / QUEUED with reason — never bypass, evade, or improvise a source.',
  execution: 'DISABLED',
} as const;

export interface HarvestLane {
  id: string;
  /** Federated category this lane harvests (must exist in catalog). */
  categoryId: string;
  domain: 'CRYPTO' | 'EARNINGS' | 'WORLD' | 'INFRA';
  /** Assignment role only — never a principal identity. */
  collectorRole: string;
  sourceType: SourceType;
  refreshTier: RefreshTierId;
  collects: string;
}

export const HARVEST_LANES: readonly HarvestLane[] = [
  { id: 'lane-crypto-prices', categoryId: 'crypto-prices', domain: 'CRYPTO', collectorRole: 'Crypto Collector', sourceType: 'OFFICIAL_API', refreshTier: 'ULTRA_LIVE', collects: 'asset prices from wired/keyless price APIs' },
  { id: 'lane-dex-pools', categoryId: 'dex-pairs-pools', domain: 'CRYPTO', collectorRole: 'Crypto Collector', sourceType: 'OFFICIAL_API', refreshTier: 'LIVE', collects: 'DEX pairs/pools liquidity and volume observations' },
  { id: 'lane-rpc-federation', categoryId: 'rpc-federation', domain: 'INFRA', collectorRole: 'Crypto Collector', sourceType: 'BLOCKCHAIN_NODE', refreshTier: 'ULTRA_LIVE', collects: 'public RPC head/health reads (observation only, no broadcast)' },
  { id: 'lane-earnings', categoryId: 'earnings', domain: 'EARNINGS', collectorRole: 'Opportunity Collector', sourceType: 'OFFICIAL_API', refreshTier: 'STANDARD', collects: 'earnings opportunity feeds; records stay UNVERIFIED, no amount claimed' },
  { id: 'lane-jobs', categoryId: 'jobs-feeds', domain: 'EARNINGS', collectorRole: 'Opportunity Collector', sourceType: 'OFFICIAL_FEED', refreshTier: 'STANDARD', collects: 'public jobs/grants feeds within terms' },
  { id: 'lane-cashback', categoryId: 'cashback-retail', domain: 'EARNINGS', collectorRole: 'Commerce Collector', sourceType: 'OFFICIAL_API', refreshTier: 'ACTIVE', collects: 'cashback/deals/rewards listings within terms' },
  { id: 'lane-geocoding', categoryId: 'geocoding', domain: 'WORLD', collectorRole: 'Globe Collector', sourceType: 'OFFICIAL_API', refreshTier: 'SLOW', collects: 'places/boundaries via governed geocoding lanes' },
  { id: 'lane-weather', categoryId: 'weather', domain: 'WORLD', collectorRole: 'Globe Collector', sourceType: 'OFFICIAL_API', refreshTier: 'LIVE', collects: 'weather observations from official/keyless lanes' },
  { id: 'lane-transit', categoryId: 'transit', domain: 'WORLD', collectorRole: 'Globe Collector', sourceType: 'OFFICIAL_FEED', refreshTier: 'LIVE', collects: 'transit feeds published for reuse' },
  { id: 'lane-threat-intel', categoryId: 'threat-intel', domain: 'INFRA', collectorRole: 'Security Collector', sourceType: 'OFFICIAL_FEED', refreshTier: 'ACTIVE', collects: 'threat advisories/vulnerability feeds' },
  { id: 'lane-real-estate', categoryId: 'real-estate-public', domain: 'WORLD', collectorRole: 'Property Collector', sourceType: 'PUBLIC_DATASET', refreshTier: 'STANDARD', collects: 'county/assessor + HUD/Census aggregates (no listing-site scraping)' },
  { id: 'lane-news', categoryId: 'news-knowledge', domain: 'WORLD', collectorRole: 'Globe Collector', sourceType: 'RSS_FEED', refreshTier: 'ACTIVE', collects: 'news/knowledge RSS published for reuse, attributed' },
];

export interface HarvesterAssignment {
  principal: string;
  supervisor: typeof HARVESTER_SUPERVISOR;
  tickIndex: number;
  laneId: string;
  categoryId: string;
  domain: HarvestLane['domain'];
  collectorRole: string;
  sourceType: SourceType;
  refreshTier: RefreshTierId;
  collects: string;
  policyId: typeof LAWFUL_COLLECTION_POLICY.id;
  /** Assignment is recorded; outcome comes from the tick record. */
  state: 'RECORDED';
  execution: 'DISABLED';
}

const normTick = (t: number) => (Number.isInteger(t) && t > 0 ? t : 1);

/** Deterministic rotation: lane = (principalIndex + tick) mod 12. */
export function harvesterAssignmentFor(principal: string, tickIndex: number): HarvesterAssignment | null {
  const i = CANONICAL_HARVESTERS.indexOf(principal);
  if (i < 0) return null; // non-canonical names never harvest
  const tick = normTick(tickIndex);
  const lane = HARVEST_LANES[(i + tick) % HARVEST_LANES.length];
  return {
    principal, supervisor: HARVESTER_SUPERVISOR, tickIndex: tick,
    laneId: lane.id, categoryId: lane.categoryId, domain: lane.domain,
    collectorRole: lane.collectorRole, sourceType: lane.sourceType,
    refreshTier: lane.refreshTier, collects: lane.collects,
    policyId: LAWFUL_COLLECTION_POLICY.id, state: 'RECORDED', execution: 'DISABLED',
  };
}

export function harvesterRotation(tickIndex: number): HarvesterAssignment[] {
  return CANONICAL_HARVESTERS
    .map((p) => harvesterAssignmentFor(p, tickIndex))
    .filter((a): a is HarvesterAssignment => a !== null);
}

export function harvesterRotationStarLine(tickIndex = 1): string {
  const rows = harvesterRotation(tickIndex);
  const byDomain = (d: string) => rows.filter((r) => r.domain === d).length;
  return `Bot harvester rotation: STAR supervises all ${rows.length} canonical Tribe principals — no other bot names harvest. Each tick every principal holds one recorded harvest lane and all ${HARVEST_LANES.length} lanes are covered once (CRYPTO ${byDomain('CRYPTO')}, EARNINGS ${byDomain('EARNINGS')}, WORLD ${byDomain('WORLD')}, INFRA ${byDomain('INFRA')}); lanes rotate so each principal works every lane over ${HARVEST_LANES.length} ticks. Collector roles are assignments only. Lawful collection only (${LAWFUL_COLLECTION_POLICY.id}): official API/feed/dataset/RSS/node/owner-import first, permitted public page last; paywall/CAPTCHA/bot-protection bypass, ToS evasion, private harvesting and scraping people are banned — blocked means recorded NO_DATA/QUEUED, never improvised. An assignment is a recorded task, not claimed activity or earnings; execution is DISABLED.`;
}

export function harvesterRotationViolations(): string[] {
  const bad: string[] = [];
  if (CANONICAL_HARVESTERS.length !== 12) bad.push('not-12-principals');
  if (!CANONICAL_HARVESTERS.every((p) => FEDERATED_OWNERS.includes(p))) bad.push('non-canonical-harvester');
  if (HARVEST_LANES.length !== 12) bad.push('not-12-lanes');
  for (const lane of HARVEST_LANES) {
    if (!FEDERATED_CATEGORIES.some((c) => c.id === lane.categoryId)) bad.push(`lane-category-${lane.id}`);
    if (!SOURCE_ORDER.includes(lane.sourceType)) bad.push(`lane-source-${lane.id}`);
  }
  for (let tick = 1; tick <= 12; tick++) {
    const rows = harvesterRotation(tick);
    if (new Set(rows.map((r) => r.laneId)).size !== 12) bad.push(`tick-${tick}-lanes-not-unique`);
    if (new Set(rows.map((r) => r.principal)).size !== 12) bad.push(`tick-${tick}-principals-not-unique`);
    if (!rows.every((r) => r.supervisor === 'STAR' && r.execution === 'DISABLED')) bad.push(`tick-${tick}-supervision`);
  }
  // Full cycle: JUDAH sees every lane across 12 ticks.
  const seen = new Set(Array.from({ length: 12 }, (_, k) => harvesterAssignmentFor('JUDAH', k + 1)?.laneId));
  if (seen.size !== 12) bad.push('full-cycle-incomplete');
  if (harvesterAssignmentFor('NOT_A_TRIBE', 1) !== null) bad.push('invented-name-accepted');
  return bad;
}
