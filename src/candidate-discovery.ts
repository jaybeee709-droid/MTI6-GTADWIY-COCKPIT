/* Candidate Discovery expansion (2026-12-11).
 *
 * Audit at development 07882d62: governed discovery already exists in
 * several deliberately separate stores — EntityCandidates and
 * ResourceEngine in the vanilla layer (IndexedDB, owner gates), plus
 * React localStorage candidate registries for DEX / Bridge / Pool /
 * Vault / Relationship / Contract evidence and Money Radar opportunity
 * candidates. What was missing was one governed READ index across the
 * React registries: cross-lane dedupe review, provenance/evidence gaps,
 * stale review, and an intake contract that routes new proposals into
 * the EXISTING pipelines instead of creating a duplicate universe.
 *
 * This module creates no store and writes nothing. Every normalized
 * record remains CANDIDATE / UNVERIFIED. A name match is only a review
 * collision — never identity proof and never a merge. Strong review
 * clusters require a shared network-qualified contract anchor or the
 * same source id. Promotion/registration stays with Daniel's gates;
 * execution is disabled.
 */
import { loadBridgeCandidates } from './bridge-registry';
import { loadContractEntries } from './contract-registry';
import { loadDexCandidates, loadRelationshipCandidates } from './dex-registry';
import { listRadarCandidates } from './money-radar-candidates';
import { loadPoolCandidates, loadVaultCandidates } from './pool-vault-registry';

export type CandidateLane =
  | 'DEX'
  | 'BRIDGE'
  | 'POOL'
  | 'VAULT'
  | 'RELATIONSHIP'
  | 'CONTRACT'
  | 'MONEY_RADAR';

export interface DiscoveryCandidate {
  key: string;
  lane: CandidateLane;
  id: string;
  name: string;
  candidateClass: string;
  chains: string[];
  source: string;
  status: 'CANDIDATE';
  truthState: 'UNVERIFIED';
  discoveredAt: number | null;
  updatedAt: number | null;
  /** Network-qualified anchors only, e.g. ethereum:0x… */
  anchors: string[];
  evidence: string[];
  gaps: string[];
  nextAction: string;
}

export interface DedupeCluster {
  kind: 'STRONG_ANCHOR' | 'SAME_SOURCE_ID' | 'NAME_COLLISION_REVIEW' | 'URL_MATCH_REVIEW';
  signal: string;
  candidateKeys: string[];
  verdict: 'REVIEW_ONLY_NOT_MERGED';
}

export interface CandidateDiscoveryIndex {
  candidates: DiscoveryCandidate[];
  clusters: DedupeCluster[];
  summary: {
    total: number;
    byLane: Record<CandidateLane, number>;
    withProvenance: number;
    withAnchor: number;
    withGaps: number;
    stale: number;
    clusters: number;
    strongClusters: number;
  };
}

export const CANDIDATE_STALE_DAYS = 90;
const LANES: CandidateLane[] = ['DEX', 'BRIDGE', 'POOL', 'VAULT', 'RELATIONSHIP', 'CONTRACT', 'MONEY_RADAR'];

function norm(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

function gapsFor(c: Omit<DiscoveryCandidate, 'gaps' | 'nextAction'>, now: number): string[] {
  const gaps: string[] = [];
  if (!c.source.trim()) gaps.push('MISSING_PROVENANCE_SOURCE');
  if (c.chains.length === 0 && c.lane !== 'MONEY_RADAR') gaps.push('MISSING_NETWORK_QUALIFICATION');
  if (c.anchors.length === 0 && c.evidence.length === 0) gaps.push('NO_ANCHOR_OR_EVIDENCE_REF');
  if (c.discoveredAt === null) gaps.push('DISCOVERY_TIME_UNKNOWN');
  else if (now - c.discoveredAt > CANDIDATE_STALE_DAYS * 86_400_000) gaps.push('STALE_OVER_90_DAYS');
  if (c.lane === 'CONTRACT' && c.candidateClass === 'UNKNOWN') gaps.push('CONTRACT_ROLE_UNKNOWN');
  if (c.lane === 'MONEY_RADAR' && /STALE|EXPIRED/.test(c.candidateClass)) gaps.push('RADAR_BOARD_STALE_OR_EXPIRED');
  return gaps;
}

function finish(c: Omit<DiscoveryCandidate, 'gaps' | 'nextAction'>, now: number): DiscoveryCandidate {
  const gaps = gapsFor(c, now);
  const nextAction = gaps.includes('MISSING_PROVENANCE_SOURCE')
    ? 'Attach source provenance before any review'
    : gaps.includes('NO_ANCHOR_OR_EVIDENCE_REF')
      ? 'Collect an official/registry/on-chain evidence reference'
      : gaps.includes('MISSING_NETWORK_QUALIFICATION')
        ? 'Qualify identity by network; name/ticker alone is not identity'
        : gaps.includes('STALE_OVER_90_DAYS')
          ? 'Refresh discovery evidence or retire through owner review'
          : 'Owner-gate review only; remains UNVERIFIED';
  return { ...c, gaps, nextAction };
}

type PlacementLike = {
  id: string; name: string; cls: string; subclass: string; chains: string[];
  url: string | null; github: string | null; tokenSymbol: string | null;
  tokenAddress: string | null; source: string; discoveredAt: number; updatedAt: number;
};

function placement(lane: CandidateLane, c: PlacementLike, now: number): DiscoveryCandidate {
  const anchors = c.tokenAddress
    ? c.chains.map((chain) => `${norm(chain)}:${c.tokenAddress!.toLowerCase()}`)
    : [];
  const evidence = [c.url, c.github].filter((x): x is string => !!x);
  return finish({
    key: `${lane}:${c.id}`, lane, id: c.id, name: c.name,
    candidateClass: `${c.cls}/${c.subclass}`, chains: [...c.chains],
    source: c.source, status: 'CANDIDATE', truthState: 'UNVERIFIED',
    discoveredAt: c.discoveredAt, updatedAt: c.updatedAt, anchors, evidence,
  }, now);
}

export function buildCandidateDiscoveryIndex(now = Date.now()): CandidateDiscoveryIndex {
  const candidates: DiscoveryCandidate[] = [
    ...loadDexCandidates().map((c) => placement('DEX', c, now)),
    ...loadBridgeCandidates().map((c) => placement('BRIDGE', c, now)),
    ...loadPoolCandidates().map((c) => placement('POOL', c, now)),
    ...loadVaultCandidates().map((c) => placement('VAULT', c, now)),
    ...loadRelationshipCandidates().map((r) => finish({
      key: `RELATIONSHIP:${r.id}`, lane: 'RELATIONSHIP', id: r.id,
      name: `${r.from} —${r.relation}→ ${r.to}`, candidateClass: r.relation,
      chains: [], source: r.source, status: 'CANDIDATE', truthState: 'UNVERIFIED',
      discoveredAt: r.at, updatedAt: r.at, anchors: [], evidence: [],
    }, now)),
    ...loadContractEntries().map((e) => finish({
      key: `CONTRACT:${e.id}`, lane: 'CONTRACT', id: e.id,
      name: e.name ?? e.address, candidateClass: e.role, chains: [e.network],
      source: e.sourceUrl, status: 'CANDIDATE', truthState: 'UNVERIFIED',
      discoveredAt: e.checkedAt, updatedAt: e.checkedAt,
      anchors: [`${norm(e.network)}:${e.address.toLowerCase()}`],
      evidence: [e.sourceUrl, ...(e.implementationAddress ? [`implementation:${e.network}:${e.implementationAddress}`] : [])],
    }, now)),
    ...listRadarCandidates().map((r) => finish({
      key: `MONEY_RADAR:${r.id}`, lane: 'MONEY_RADAR', id: r.id, name: r.asset,
      candidateClass: r.boardState || 'UNKNOWN', chains: [],
      source: `Money Radar signals: ${r.signalIds.join(', ') || 'unrecorded'}`,
      status: 'CANDIDATE', truthState: 'UNVERIFIED',
      discoveredAt: null, updatedAt: null, anchors: [],
      evidence: r.signalIds.map((id) => `signal:${id}`),
    }, now)),
  ];

  const clusters: DedupeCluster[] = [];
  const addClusters = (kind: DedupeCluster['kind'], values: (c: DiscoveryCandidate) => string[]) => {
    const by = new Map<string, string[]>();
    for (const c of candidates) for (const v of values(c)) {
      if (!v) continue;
      by.set(v, [...(by.get(v) ?? []), c.key]);
    }
    for (const [signal, keys] of by) {
      const unique = [...new Set(keys)];
      if (unique.length > 1) clusters.push({ kind, signal, candidateKeys: unique, verdict: 'REVIEW_ONLY_NOT_MERGED' });
    }
  };
  addClusters('STRONG_ANCHOR', (c) => c.anchors);
  addClusters('SAME_SOURCE_ID', (c) => [norm(c.id)]);
  addClusters('NAME_COLLISION_REVIEW', (c) => [norm(c.name)]);
  addClusters('URL_MATCH_REVIEW', (c) => c.evidence.filter((e) => /^https?:\/\//.test(e)).map(norm));

  const byLane = Object.fromEntries(LANES.map((l) => [l, 0])) as Record<CandidateLane, number>;
  for (const c of candidates) byLane[c.lane] += 1;
  return {
    candidates,
    clusters,
    summary: {
      total: candidates.length,
      byLane,
      withProvenance: candidates.filter((c) => c.source.trim()).length,
      withAnchor: candidates.filter((c) => c.anchors.length > 0).length,
      withGaps: candidates.filter((c) => c.gaps.length > 0).length,
      stale: candidates.filter((c) => c.gaps.includes('STALE_OVER_90_DAYS')).length,
      clusters: clusters.length,
      strongClusters: clusters.filter((c) => c.kind === 'STRONG_ANCHOR').length,
    },
  };
}

/* ---------------- governed intake contract ---------------- */

export type DiscoveryProposalKind = 'ENTITY' | 'RESOURCE' | 'OPPORTUNITY' | 'CONTRACT';
export interface DiscoveryProposal {
  kind: DiscoveryProposalKind;
  name: string;
  source: string;
  evidenceRef: string;
  actorRef: string;
  networkRef?: string;
  contractAddress?: string;
  ticker?: string;
  [key: string]: unknown;
}

export const DISCOVERY_ROUTES: Record<DiscoveryProposalKind, string> = {
  ENTITY: 'EntityCandidates pipeline (DISCOVERED → PREPARED, owner EntityGate after)',
  RESOURCE: 'ResourceEngine candidate pipeline (owner approval before connection)',
  OPPORTUNITY: 'Opportunity store at DISCOVERED / UNVERIFIED (pipeline caps at PREPARED)',
  CONTRACT: 'Contract Discovery Registry evidence notebook (no canonical write)',
};

const FORBIDDEN = /^(price|apy|apr|tvl|balance|holdings|earnings|profit|return|roi|yield|income|revenue|volume|liquidity|execute|execution|sign|privatekey|seedphrase|apikey|secret|password)$/;

export function validateDiscoveryProposal(p: DiscoveryProposal): { ok: boolean; errors: string[]; route: string | null } {
  const errors: string[] = [];
  if (!p || !(p.kind in DISCOVERY_ROUTES)) errors.push('kind must route to an existing pipeline: ENTITY, RESOURCE, OPPORTUNITY, or CONTRACT.');
  if (!p?.name?.trim()) errors.push('name is required.');
  if (!p?.source?.trim()) errors.push('source provenance is required — discovery without provenance is refused.');
  if (!p?.evidenceRef?.trim()) errors.push('evidenceRef is required.');
  if (!p?.actorRef?.trim()) errors.push('actorRef is required — discovery is actor-recorded.');
  if (p?.contractAddress && !p.networkRef?.trim()) errors.push('contractAddress needs networkRef; an unqualified anchor is not identity evidence.');
  if (p?.ticker && !p.networkRef?.trim() && !p.contractAddress) errors.push('ticker alone is not identity; add network qualification or a network-qualified anchor.');
  for (const [k, v] of Object.entries(p ?? {})) {
    const nk = k.toLowerCase().replace(/[-_]/g, '');
    if (FORBIDDEN.test(nk)) errors.push(`Forbidden field on a discovery proposal: ${k}.`);
    if ((k === 'truthState' || k === 'verificationStatus') && v !== 'UNVERIFIED') {
      errors.push('Discovery proposals are always UNVERIFIED; verification is never promoted here.');
    }
  }
  return { ok: errors.length === 0, errors, route: errors.length === 0 ? DISCOVERY_ROUTES[p.kind] : null };
}

export function candidateDiscoveryHonestyViolations(index: CandidateDiscoveryIndex): string[] {
  const bad: string[] = [];
  for (const c of index.candidates) {
    if (c.status !== 'CANDIDATE' || c.truthState !== 'UNVERIFIED') bad.push(`${c.key}:truth`);
    if (!c.nextAction) bad.push(`${c.key}:next-action`);
  }
  for (const cl of index.clusters) if (cl.verdict !== 'REVIEW_ONLY_NOT_MERGED') bad.push(`${cl.signal}:merged`);
  return bad;
}
