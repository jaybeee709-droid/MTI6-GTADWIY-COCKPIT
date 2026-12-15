/* Encyclopedia evidence depth (Evidence 2, 2026-12-15) — depth
 * honesty over the Lane D class-evidence layer. Nothing here
 * promotes: 2,784 records stay UNVERIFIED, anchor UNKNOWN.
 * Additions: corrected candidate count (64, doc said 65),
 * major-bearing vs stub split (20/20 + 5/8, never flat 25/28),
 * depth bands, SECONDARY mapping candidates (corroboration only,
 * never counted in mapped totals), strong unmapped candidates
 * awaiting owner ruling, second-source registry candidates for
 * the 3 NO_EVIDENCE families (UNPROBED), and UNKNOWN-never-zero
 * category reads. */

import { ENCYCLOPEDIA_INDEX } from './encyclopedia-data';
import { ancestryOf } from './encyclopedia-explorer';
import {
  CATEGORY_MAPPING_CANDIDATES,
  categoryCoverage,
  type ProtocolIndexRow,
} from './encyclopedia-evidence';

export const MAPPING_CANDIDATE_COUNT = CATEGORY_MAPPING_CANDIDATES.length; // 64

export interface FamilyDepth {
  familyId: string;
  title: string;
  records: number;
  majors: number;
  stub: boolean;
  primaryCategories: number;
  mappedProtocolCount: number | null;
  band: 'NO_EVIDENCE' | 'THIN' | 'DEVELOPING' | 'BROAD' | 'UNKNOWN_PRE_READ';
  truthState: 'UNVERIFIED';
}

/** Depth bands are a display derivation, thresholds recorded:
 *  THIN = 1 category or <25 mapped protocols; BROAD = >=3
 *  categories and >=100 protocols; else DEVELOPING. Pre-read
 *  protocol counts are UNKNOWN, band uses category count only
 *  and says so. */
export function familyDepth(rows: ProtocolIndexRow[] | null): FamilyDepth[] {
  const cov = categoryCoverage(rows);
  const majorsByFamily = new Map<string, number>();
  for (const e of ENCYCLOPEDIA_INDEX) {
    if (e.level !== 'MAJOR_ACTIVITY') continue;
    const fam = ancestryOf(e.id).chain.find((s) => s.level === 'FAMILY');
    if (fam) majorsByFamily.set(fam.id, (majorsByFamily.get(fam.id) ?? 0) + 1);
  }
  return cov.families.map((f) => {
    const majors = majorsByFamily.get(f.familyId) ?? 0;
    let band: FamilyDepth['band'];
    if (f.state === 'NO_EVIDENCE') band = 'NO_EVIDENCE';
    else if (f.mappedProtocolCount === null) band = 'UNKNOWN_PRE_READ';
    else if (f.categories.length === 1 || f.mappedProtocolCount < 25) band = 'THIN';
    else if (f.categories.length >= 3 && f.mappedProtocolCount >= 100) band = 'BROAD';
    else band = 'DEVELOPING';
    return {
      familyId: f.familyId, title: f.title, records: f.records, majors,
      stub: majors === 0, primaryCategories: f.categories.length,
      mappedProtocolCount: f.mappedProtocolCount, band, truthState: 'UNVERIFIED',
    };
  });
}

export function depthHeadline(rows: ProtocolIndexRow[] | null) {
  const d = familyDepth(rows);
  const majorBearing = d.filter((f) => !f.stub);
  const stubs = d.filter((f) => f.stub);
  return {
    familiesTotal: d.length,
    majorBearingWithEvidence: majorBearing.filter((f) => f.band !== 'NO_EVIDENCE').length,
    majorBearingTotal: majorBearing.length,
    stubsWithEvidence: stubs.filter((f) => f.band !== 'NO_EVIDENCE').length,
    stubsTotal: stubs.length,
    noEvidence: d.filter((f) => f.band === 'NO_EVIDENCE').map((f) => f.title),
    note: 'Quote as major-bearing + stub split, never flat 25/28. Class evidence verifies no individual record.',
  };
}

/** SECONDARY candidates: corroboration for a second family.
 *  Never counted in mapped totals (no double-counting); adoption
 *  needs owner ruling like primary rows. */
export const SECONDARY_MAPPING_CANDIDATES = [
  { category: 'Dexs', familyId: 'family-liquidity', rationale: 'DEX pools are liquidity provision; primary stays Swaps & Routing' },
  { category: 'CDP', familyId: 'family-derivatives-synthetics', rationale: 'CDP minting creates synthetic debt; primary stays Lending' },
  { category: 'NFT Lending', familyId: 'family-lending-borrowing', rationale: 'NFT-collateral loans; primary stays NFT-Fi' },
  { category: 'Restaked BTC', familyId: 'family-staking-restaking', rationale: 'BTC restaking; primary stays BTCFi' },
  { category: 'Staking Pool', familyId: 'family-mining-nodes-validators', rationale: 'Validator operation evidence; primary stays Staking' },
  { category: 'DePIN', familyId: 'family-mining-nodes-validators', rationale: 'Node operation evidence; primary stays DePIN/Compute' },
] as const;

/** Strong unmapped candidates awaiting owner ruling — NOT mapped
 *  until ruled. Counts from Dec 14 read where known, else null. */
export const UNMAPPED_STRONG_CANDIDATES = [
  { category: 'Onchain Capital Allocator', familyId: 'family-vaults-structured', protocolsDec14: 84, rationale: 'Operator/curator/agent vaults deployed into strategies' },
  { category: 'Indexes', familyId: 'family-vaults-structured', protocolsDec14: 94, rationale: 'Structured basket products; alternative Trading & Markets — owner picks' },
  { category: 'Interest Rate Derivatives', familyId: 'family-derivatives-synthetics', protocolsDec14: null, rationale: 'Named derivatives' },
  { category: 'Exotic Options', familyId: 'family-derivatives-synthetics', protocolsDec14: null, rationale: 'Options variant' },
  { category: 'OTC Marketplace', familyId: 'family-trading-markets', protocolsDec14: null, rationale: 'Peer-to-peer trading venues' },
  { category: 'DCA Tools', familyId: 'family-trading-markets', protocolsDec14: null, rationale: 'Algorithmic execution' },
  { category: 've-Incentive Automator', familyId: 'family-governance-dao', protocolsDec14: null, rationale: 'Gauge & incentive markets major' },
  { category: 'DAO Service Provider', familyId: 'family-governance-dao', protocolsDec14: null, rationale: 'DAO operations' },
  { category: 'Staking Rental', familyId: 'family-staking-restaking', protocolsDec14: null, rationale: 'Named staking variant' },
  { category: 'Collateral Management', familyId: 'family-lending-borrowing', protocolsDec14: null, rationale: 'Collateral operations' },
  { category: 'AI Agents', familyId: 'family-depin-compute', protocolsDec14: 42, rationale: 'Decentralized compute participation; mapping must not open gated AI seat' },
  { category: 'Decentralized AI', familyId: 'family-depin-compute', protocolsDec14: null, rationale: 'Compute class; gated-seat caveat as AI Agents' },
] as const;

/** Keep-unmapped guard list: force-fitting manufactures evidence. */
export const KEEP_UNMAPPED = [
  'Interface', 'Services', 'Chain', 'CeDeFi', 'Telegram Bot',
  'Volume Boosting', 'Ponzi', 'Meme', 'Physical TCG',
] as const;

/** Second-source registry candidates for NO_EVIDENCE families.
 *  UNPROBED: no wiring claim until HTTP/CORS/limits verified.
 *  Registry counts never merge into DefiLlama protocol counts. */
export const SECOND_SOURCE_CANDIDATES = [
  { familyId: 'family-modular-zk', title: 'Modular / ZK Infrastructure', source: 'ETHBEAT (ex-L2BEAT) public API + ZK catalog', probeState: 'UNPROBED', note: 'Docs say keyless; older review said key-gated — probe decides' },
  { familyId: 'family-modular-zk', title: 'Modular / ZK Infrastructure', source: 'growthepie DA endpoints', probeState: 'UNPROBED', note: 'DA sub-class only' },
  { familyId: 'family-desci-ip-rights', title: 'DeSci / IP / Rights', source: 'Snapshot spaces (curated seed list)', probeState: 'UNPROBED', note: 'DAO existence only; seed provenance is the evidence' },
  { familyId: 'family-desci-ip-rights', title: 'DeSci / IP / Rights', source: 'First-party IP registries (Molecule/VitaDAO/Bio)', probeState: 'UNPROBED', note: 'Manual snapshot candidate; ToS check first' },
  { familyId: 'family-refi-environmental', title: 'ReFi / Environmental Markets', source: 'Regen Ledger ecocredit module', probeState: 'UNPROBED', note: 'Registry is the market infrastructure; public host to probe' },
  { familyId: 'family-refi-environmental', title: 'ReFi / Environmental Markets', source: 'Climate Action Data Trust meta-registry', probeState: 'UNPROBED', note: 'Credit-market existence; on-chain link must be shown' },
] as const;

/** UNKNOWN-never-zero: a mapped category absent from a read is
 *  UNKNOWN (renamed/removed/unread), never 0 protocols. */
export function categoryReadState(
  rows: ProtocolIndexRow[] | null,
  category: string,
): { state: 'READ' | 'UNKNOWN_ABSENT' | 'UNKNOWN_PRE_READ'; protocolCount: number | null } {
  if (!rows) return { state: 'UNKNOWN_PRE_READ', protocolCount: null };
  const n = rows.filter((r) => r.category === category).length;
  return n > 0
    ? { state: 'READ', protocolCount: n }
    : { state: 'UNKNOWN_ABSENT', protocolCount: null };
}

export function depthHonestyViolations(rows: ProtocolIndexRow[] | null): string[] {
  const v: string[] = [];
  const d = familyDepth(rows);
  if (d.length !== 28) v.push(`families ${d.length} != 28`);
  if (d.some((f) => f.truthState !== 'UNVERIFIED')) v.push('depth promoted');
  const h = depthHeadline(rows);
  if (h.majorBearingTotal !== 20 || h.stubsTotal !== 8) v.push('stub split drifted');
  if (h.noEvidence.length !== 3) v.push('NO_EVIDENCE count drifted');
  const primary = new Set(CATEGORY_MAPPING_CANDIDATES.map((m) => m.category));
  for (const s of SECONDARY_MAPPING_CANDIDATES) {
    if (!primary.has(s.category)) v.push(`secondary ${s.category} has no primary`);
  }
  for (const u of UNMAPPED_STRONG_CANDIDATES) {
    if (primary.has(u.category)) v.push(`unmapped candidate ${u.category} already mapped`);
    if ((KEEP_UNMAPPED as readonly string[]).includes(u.category)) v.push(`${u.category} on keep-unmapped list`);
  }
  return v;
}
