/* Encyclopedia evidence layer (Lane D, 2026-12-14) — per-record
 * existence-evidence seams against the DefiLlama protocols index
 * (probed live 2026-12-14: HTTP 200, CORS *, 9,249 rows,
 * 9,888,849 bytes; no rate-limit headers — limits UNKNOWN).
 *
 * This layer makes a future promotion ruling POSSIBLE; it
 * promotes nothing. A protocol listing is existence evidence for
 * protocol entities only. Every encyclopedia record stays
 * UNVERIFIED with identity anchor UNKNOWN until the owner rules
 * per record class and identity anchors are matched one by one.
 * Match states are recorded honestly:
 *   MATCH_CANDIDATE — exactly one index row matches the record
 *                     title exactly (normalized name or slug);
 *   AMBIGUOUS       — more than one row matches; a human must
 *                     disambiguate, never auto-picked;
 *   NO_MATCH        — no exact match; absence of a listing is
 *                     not evidence the record is wrong.
 * Fuzzy matching is deliberately absent: a near-name is not an
 * identity anchor. Canonical generated data is never edited
 * here — this module only reads the frozen index. */

import {
  ENCYCLOPEDIA_INDEX,
  type EncyclopediaIndexEntry,
} from './encyclopedia-data';
import { ancestryOf, type EncyclopediaLevel } from './encyclopedia-explorer';

/** Trimmed protocol-index row — only identity fields are kept;
 *  TVL/price/change fields are never read as evidence. */
export interface ProtocolIndexRow {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  chains: string[];
  url: string | null;
}

export const EVIDENCE_SOURCE = {
  registryId: 'defillama-protocols',
  label: 'DefiLlama Protocols index',
  endpoint: 'https://api.llama.fi/protocols',
  probedAt: '2026-12-14T21:57Z',
  probeNote:
    'HTTP 200, CORS *, 9,249 rows, 9,888,849 bytes; no rate-limit headers observed — limits UNKNOWN, never assumed unlimited. Heavy payload: fetch only on explicit owner/coordinator action, cache 600 s, trim to identity fields.',
  cacheTtlSeconds: 600,
} as const;

export type EvidenceMatchState = 'MATCH_CANDIDATE' | 'AMBIGUOUS' | 'NO_MATCH';

export interface RecordEvidence {
  recordId: string;
  recordTitle: string;
  level: string;
  state: EvidenceMatchState;
  /** How the match was made — exact normalized name and/or slug. */
  matchedBy: ('NAME' | 'SLUG')[];
  /** Candidate rows (1 for MATCH_CANDIDATE, >1 for AMBIGUOUS). */
  candidates: ProtocolIndexRow[];
  provenance: {
    source: string;
    registryId: string;
    matchedAt: string | null;
    indexRows: number | null;
  };
  /** Evidence never promotes. */
  truthState: 'UNVERIFIED';
  identityAnchor: 'UNKNOWN';
  promotion: 'REQUIRES_OWNER_RULING_PER_RECORD_CLASS';
}

export function normalizeIdentity(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

export function slugifyIdentity(value: string): string {
  return normalizeIdentity(value).replace(/ /g, '-');
}

/** Trim a raw index payload to identity rows. Unknown shapes
 *  yield no rows — UNKNOWN, never fabricated rows. */
export function trimProtocolIndex(payload: unknown): ProtocolIndexRow[] {
  if (!Array.isArray(payload)) return [];
  const rows: ProtocolIndexRow[] = [];
  for (const raw of payload) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.name !== 'string' || typeof r.slug !== 'string') continue;
    rows.push({
      id: typeof r.id === 'string' || typeof r.id === 'number' ? String(r.id) : r.slug,
      name: r.name,
      slug: r.slug,
      category: typeof r.category === 'string' ? r.category : null,
      chains: Array.isArray(r.chains)
        ? r.chains.filter((c): c is string => typeof c === 'string')
        : [],
      url: typeof r.url === 'string' ? r.url : null,
    });
  }
  return rows;
}

export interface ProtocolIndexLookup {
  byName: Map<string, ProtocolIndexRow[]>;
  bySlug: Map<string, ProtocolIndexRow[]>;
  rows: number;
}

export function buildProtocolLookup(rows: ProtocolIndexRow[]): ProtocolIndexLookup {
  const byName = new Map<string, ProtocolIndexRow[]>();
  const bySlug = new Map<string, ProtocolIndexRow[]>();
  for (const row of rows) {
    const n = normalizeIdentity(row.name);
    const s = row.slug.toLowerCase();
    byName.set(n, [...(byName.get(n) ?? []), row]);
    bySlug.set(s, [...(bySlug.get(s) ?? []), row]);
  }
  return { byName, bySlug, rows: rows.length };
}

export function evidenceForRecord(
  entry: EncyclopediaIndexEntry,
  lookup: ProtocolIndexLookup,
  matchedAt: string | null = null,
): RecordEvidence {
  const nameHits = lookup.byName.get(normalizeIdentity(entry.title)) ?? [];
  const slugHits = lookup.bySlug.get(slugifyIdentity(entry.title)) ?? [];
  const seen = new Map<string, ProtocolIndexRow>();
  for (const row of [...nameHits, ...slugHits]) seen.set(row.id, row);
  const candidates = [...seen.values()];
  const matchedBy: ('NAME' | 'SLUG')[] = [];
  if (nameHits.length > 0) matchedBy.push('NAME');
  if (slugHits.length > 0) matchedBy.push('SLUG');
  return {
    recordId: entry.id,
    recordTitle: entry.title,
    level: entry.level,
    state:
      candidates.length === 1
        ? 'MATCH_CANDIDATE'
        : candidates.length > 1
          ? 'AMBIGUOUS'
          : 'NO_MATCH',
    matchedBy,
    candidates,
    provenance: {
      source: EVIDENCE_SOURCE.label,
      registryId: EVIDENCE_SOURCE.registryId,
      matchedAt,
      indexRows: lookup.rows,
    },
    truthState: 'UNVERIFIED',
    identityAnchor: 'UNKNOWN',
    promotion: 'REQUIRES_OWNER_RULING_PER_RECORD_CLASS',
  };
}

export interface EvidenceCoverageSlice {
  total: number;
  matchCandidate: number;
  ambiguous: number;
  noMatch: number;
}

export interface EvidenceCoverage {
  source: typeof EVIDENCE_SOURCE;
  matchedAt: string | null;
  indexRows: number;
  totals: EvidenceCoverageSlice;
  byLevel: Record<string, EvidenceCoverageSlice>;
  /** Keyed by family record id; descendants roll up via ancestry. */
  byFamily: Record<string, EvidenceCoverageSlice & { title: string }>;
  /** Keyed by major-activity record id. */
  byMajor: Record<string, EvidenceCoverageSlice & { title: string }>;
  /** Records with a single candidate — the promotion-ruling queue. */
  candidateQueue: RecordEvidence[];
  ambiguousQueue: RecordEvidence[];
  truthState: 'UNVERIFIED';
  note: string;
}

const emptySlice = (): EvidenceCoverageSlice => ({
  total: 0, matchCandidate: 0, ambiguous: 0, noMatch: 0,
});

function tally(slice: EvidenceCoverageSlice, state: EvidenceMatchState): void {
  slice.total += 1;
  if (state === 'MATCH_CANDIDATE') slice.matchCandidate += 1;
  else if (state === 'AMBIGUOUS') slice.ambiguous += 1;
  else slice.noMatch += 1;
}

/** Coverage over the whole frozen index against one index read.
 *  Pure derivation: no record edited, nothing promoted. */
export function evidenceCoverage(
  rows: ProtocolIndexRow[],
  matchedAt: string | null = null,
): EvidenceCoverage {
  const lookup = buildProtocolLookup(rows);
  const totals = emptySlice();
  const byLevel: Record<string, EvidenceCoverageSlice> = {};
  const byFamily: EvidenceCoverage['byFamily'] = {};
  const byMajor: EvidenceCoverage['byMajor'] = {};
  const candidateQueue: RecordEvidence[] = [];
  const ambiguousQueue: RecordEvidence[] = [];

  for (const entry of ENCYCLOPEDIA_INDEX) {
    const ev = evidenceForRecord(entry, lookup, matchedAt);
    tally(totals, ev.state);
    byLevel[entry.level] ??= emptySlice();
    tally(byLevel[entry.level], ev.state);
    const ancestry = ancestryOf(entry.id);
    for (const step of ancestry.chain) {
      if (step.level === 'FAMILY') {
        byFamily[step.id] ??= { ...emptySlice(), title: step.title };
        tally(byFamily[step.id], ev.state);
      }
      if (step.level === 'MAJOR_ACTIVITY') {
        byMajor[step.id] ??= { ...emptySlice(), title: step.title };
        tally(byMajor[step.id], ev.state);
      }
    }
    if (ev.state === 'MATCH_CANDIDATE') candidateQueue.push(ev);
    if (ev.state === 'AMBIGUOUS') ambiguousQueue.push(ev);
  }

  return {
    source: EVIDENCE_SOURCE,
    matchedAt,
    indexRows: rows.length,
    totals,
    byLevel,
    byFamily,
    byMajor,
    candidateQueue,
    ambiguousQueue,
    truthState: 'UNVERIFIED',
    note:
      'Existence-evidence candidates only. No record is verified or promoted by a match; promotion requires an owner ruling per record class with identity anchors matched one by one. NO_MATCH is not evidence a record is wrong.',
  };
}

/** Honesty guard: evidence output must never claim verification. */
export function evidenceHonestyViolations(coverage: EvidenceCoverage): string[] {
  const violations: string[] = [];
  if (coverage.truthState !== 'UNVERIFIED') violations.push('coverage truthState promoted');
  for (const ev of [...coverage.candidateQueue, ...coverage.ambiguousQueue]) {
    if (ev.truthState !== 'UNVERIFIED') violations.push(`${ev.recordId} promoted`);
    if (ev.identityAnchor !== 'UNKNOWN') violations.push(`${ev.recordId} anchor invented`);
    if (ev.state === 'MATCH_CANDIDATE' && ev.candidates.length !== 1) {
      violations.push(`${ev.recordId} candidate count != 1`);
    }
    if (ev.state === 'AMBIGUOUS' && ev.candidates.length < 2) {
      violations.push(`${ev.recordId} ambiguous with <2 candidates`);
    }
  }
  const t = coverage.totals;
  if (t.matchCandidate + t.ambiguous + t.noMatch !== t.total) {
    violations.push('totals do not sum');
  }
  return violations;
}

export type { EncyclopediaLevel };

/* --- Class-level category evidence ---
 * Measured 2026-12-14 against the live index: exact title
 * matching yields 0 MATCH_CANDIDATE / 0 AMBIGUOUS / 2,784
 * NO_MATCH — the taxonomy is protocol-neutral by design, so
 * record titles are activity names, not protocol names. That is
 * the honest result, recorded, not worked around with fuzzy
 * matching. The evidence that DOES exist is class-level:
 * DefiLlama categories are existence evidence that an activity
 * class is real and populated. The mapping below is a recorded
 * CANDIDATE mapping (category -> family), never an approved
 * mapping: a ruling adopts or rejects each row. Categories with
 * no clear family home stay UNMAPPED; families with no category
 * stay NO_EVIDENCE. Counts come from the index read, never
 * hard-coded. */

export interface CategoryMappingCandidate {
  category: string;
  familyId: string;
  rationale: string;
}

export const CATEGORY_MAPPING_CANDIDATES: CategoryMappingCandidate[] = [
  { category: 'Dexs', familyId: 'family-swaps-routing', rationale: 'DEX venues are the swap/routing activity class' },
  { category: 'DEX Aggregator', familyId: 'family-swaps-routing', rationale: 'Aggregators route swaps' },
  { category: 'Perps Aggregator', familyId: 'family-derivatives-synthetics', rationale: 'Perpetuals aggregation is derivatives' },
  { category: 'Bridge Aggregator', familyId: 'family-cross-chain', rationale: 'Bridge aggregation is cross-chain' },
  { category: 'Bridge', familyId: 'family-cross-chain', rationale: 'Bridges move assets cross-chain' },
  { category: 'Canonical Bridge', familyId: 'family-cross-chain', rationale: 'Canonical bridges are cross-chain' },
  { category: 'Cross Chain Bridge', familyId: 'family-cross-chain', rationale: 'Named cross-chain' },
  { category: 'Lending', familyId: 'family-lending-borrowing', rationale: 'Named lending' },
  { category: 'Uncollateralized Lending', familyId: 'family-lending-borrowing', rationale: 'Lending variant' },
  { category: 'CDP', familyId: 'family-lending-borrowing', rationale: 'CDP minting is collateralized borrowing' },
  { category: 'CDP Manager', familyId: 'family-lending-borrowing', rationale: 'CDP management' },
  { category: 'Liquidations', familyId: 'family-lending-borrowing', rationale: 'Liquidation is a lending-market activity' },
  { category: 'Yield', familyId: 'family-farming-yield', rationale: 'Yield venues' },
  { category: 'Farm', familyId: 'family-farming-yield', rationale: 'Named farming' },
  { category: 'Leveraged Farming', familyId: 'family-farming-yield', rationale: 'Farming variant' },
  { category: 'Yield Aggregator', familyId: 'family-vaults-structured', rationale: 'Aggregators package yield into vault-like products' },
  { category: 'Yield Lottery', familyId: 'family-vaults-structured', rationale: 'Structured yield product' },
  { category: 'Risk Curators', familyId: 'family-vaults-structured', rationale: 'Curators manage vault risk' },
  { category: 'Liquid Staking', familyId: 'family-staking-restaking', rationale: 'Named staking' },
  { category: 'Staking Pool', familyId: 'family-staking-restaking', rationale: 'Named staking' },
  { category: 'Restaking', familyId: 'family-staking-restaking', rationale: 'Named restaking' },
  { category: 'Liquid Restaking', familyId: 'family-staking-restaking', rationale: 'Named restaking' },
  { category: 'Derivatives', familyId: 'family-derivatives-synthetics', rationale: 'Named derivatives' },
  { category: 'Options', familyId: 'family-derivatives-synthetics', rationale: 'Options are derivatives' },
  { category: 'Options Vault', familyId: 'family-derivatives-synthetics', rationale: 'Options strategy vaults' },
  { category: 'Synthetics', familyId: 'family-derivatives-synthetics', rationale: 'Named synthetics' },
  { category: 'Basis Trading', familyId: 'family-arbitrage', rationale: 'Basis trades are arbitrage-class' },
  { category: 'Liquidity Manager', familyId: 'family-liquidity', rationale: 'Named liquidity' },
  { category: 'Liquidity Automation', familyId: 'family-liquidity', rationale: 'Named liquidity' },
  { category: 'Algo-Stables', familyId: 'family-stablecoins', rationale: 'Algorithmic stablecoins' },
  { category: 'Stablecoin Issuer', familyId: 'family-stablecoins', rationale: 'Named stablecoin' },
  { category: 'Stablecoin Wrapper', familyId: 'family-stablecoins', rationale: 'Named stablecoin' },
  { category: 'Partially Algorithmic Stablecoin', familyId: 'family-stablecoins', rationale: 'Named stablecoin' },
  { category: 'Dual-Token Stablecoin', familyId: 'family-stablecoins', rationale: 'Named stablecoin' },
  { category: 'Reserve Currency', familyId: 'family-stablecoins', rationale: 'Reserve-currency protocols issue stable-value tokens' },
  { category: 'RWA', familyId: 'family-rwa-structured-credit', rationale: 'Named RWA' },
  { category: 'Insurance', familyId: 'family-insurance-risk', rationale: 'Named insurance' },
  { category: 'Prediction Market', familyId: 'family-prediction-oracles', rationale: 'Named prediction' },
  { category: 'Oracle', familyId: 'family-prediction-oracles', rationale: 'Named oracles' },
  { category: 'Payments', familyId: 'family-payments-settlement', rationale: 'Named payments' },
  { category: 'Crypto Card Issuer', familyId: 'family-payments-settlement', rationale: 'Cards settle payments' },
  { category: 'NFT Marketplace', familyId: 'family-nftfi', rationale: 'NFT venues' },
  { category: 'NFT Lending', familyId: 'family-nftfi', rationale: 'Named NFT-Fi' },
  { category: 'NftFi', familyId: 'family-nftfi', rationale: 'Named NFT-Fi' },
  { category: 'NFT Automated Strategies', familyId: 'family-nftfi', rationale: 'NFT strategy automation' },
  { category: 'Anchor BTC', familyId: 'family-btcfi', rationale: 'BTCFi anchor products' },
  { category: 'Restaked BTC', familyId: 'family-btcfi', rationale: 'BTC restaking' },
  { category: 'Decentralized BTC', familyId: 'family-btcfi', rationale: 'BTC wrappers/bridges' },
  { category: 'MEV', familyId: 'family-mev-block', rationale: 'Named MEV' },
  { category: 'Block Builders', familyId: 'family-mev-block', rationale: 'Block building is MEV infrastructure' },
  { category: 'DePIN', familyId: 'family-depin-compute', rationale: 'Named DePIN' },
  { category: 'Gaming', familyId: 'family-gamefi-socialfi-media', rationale: 'GameFi class (category observed; gated seat untouched)' },
  { category: 'SoFi', familyId: 'family-gamefi-socialfi-media', rationale: 'SocialFi class (category observed; gated seat untouched)' },
  { category: 'Luck Games', familyId: 'family-gamefi-socialfi-media', rationale: 'Game-class venues' },
  { category: 'Launchpad', familyId: 'family-capital-formation', rationale: 'Launchpads form capital' },
  { category: 'Privacy', familyId: 'family-privacy-identity', rationale: 'Named privacy' },
  { category: 'Identity & Reputation', familyId: 'family-privacy-identity', rationale: 'Named identity (category observed; gated seat untouched)' },
  { category: 'Wallets', familyId: 'family-wallet-asset-operations', rationale: 'Named wallets' },
  { category: 'CEX', familyId: 'family-trading-markets', rationale: 'Centralized trading venues' },
  { category: 'Trading App', familyId: 'family-trading-markets', rationale: 'Trading venues' },
  { category: 'Mining Pools', familyId: 'family-mining-nodes-validators', rationale: 'Named mining' },
  { category: 'Gamified Mining', familyId: 'family-mining-nodes-validators', rationale: 'Mining-class apps' },
  { category: 'Governance Incentives', familyId: 'family-governance-dao', rationale: 'Governance activity' },
  { category: 'Onchain Voting', familyId: 'family-governance-dao', rationale: 'Governance activity' },
];

export interface CategoryEvidence {
  category: string;
  /** Protocols in this category in the index read; null before a read. */
  protocolCount: number | null;
  state: 'MAPPING_CANDIDATE' | 'UNMAPPED';
  familyId: string | null;
  rationale: string | null;
}

export interface FamilyEvidence {
  familyId: string;
  title: string;
  records: number;
  categories: CategoryEvidence[];
  /** Sum of mapped category counts; null before a read. */
  mappedProtocolCount: number | null;
  state: 'CLASS_EVIDENCE_CANDIDATE' | 'NO_EVIDENCE';
  truthState: 'UNVERIFIED';
}

export interface CategoryCoverage {
  matchedAt: string | null;
  indexRows: number;
  families: FamilyEvidence[];
  unmappedCategories: CategoryEvidence[];
  familiesWithEvidence: number;
  familiesTotal: number;
  note: string;
}

/** Class-level coverage from one index read (or rows=null for the
 *  recorded candidate mapping with counts UNKNOWN). */
export function categoryCoverage(
  rows: ProtocolIndexRow[] | null,
  matchedAt: string | null = null,
): CategoryCoverage {
  const counts = new Map<string, number>();
  if (rows) {
    for (const row of rows) {
      const cat = row.category ?? 'UNKNOWN';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
  }
  const familyTitles = new Map<string, string>();
  const familyRecords = new Map<string, number>();
  for (const entry of ENCYCLOPEDIA_INDEX) {
    if (entry.level === 'FAMILY') familyTitles.set(entry.id, entry.title);
    const fam = ancestryOf(entry.id).chain.find((s) => s.level === 'FAMILY');
    if (fam) familyRecords.set(fam.id, (familyRecords.get(fam.id) ?? 0) + 1);
  }
  const mappedCats = new Set(CATEGORY_MAPPING_CANDIDATES.map((m) => m.category));
  const families: FamilyEvidence[] = [...familyTitles.entries()].map(([familyId, title]) => {
    const categories = CATEGORY_MAPPING_CANDIDATES
      .filter((m) => m.familyId === familyId)
      .map((m) => ({
        category: m.category,
        protocolCount: rows ? (counts.get(m.category) ?? 0) : null,
        state: 'MAPPING_CANDIDATE' as const,
        familyId,
        rationale: m.rationale,
      }));
    return {
      familyId,
      title,
      records: familyRecords.get(familyId) ?? 0,
      categories,
      mappedProtocolCount: rows
        ? categories.reduce((sum, c) => sum + (c.protocolCount ?? 0), 0)
        : null,
      state: categories.length > 0 ? 'CLASS_EVIDENCE_CANDIDATE' : 'NO_EVIDENCE',
      truthState: 'UNVERIFIED',
    };
  });
  const unmappedCategories: CategoryEvidence[] = rows
    ? [...counts.entries()]
        .filter(([cat]) => !mappedCats.has(cat))
        .sort((a, b) => b[1] - a[1])
        .map(([category, protocolCount]) => ({
          category, protocolCount, state: 'UNMAPPED', familyId: null, rationale: null,
        }))
    : [];
  return {
    matchedAt,
    indexRows: rows?.length ?? 0,
    families,
    unmappedCategories,
    familiesWithEvidence: families.filter((f) => f.state === 'CLASS_EVIDENCE_CANDIDATE').length,
    familiesTotal: families.length,
    note:
      'Class-level existence evidence only: a populated DefiLlama category shows the activity class is real; it verifies no individual record. Mapping rows are candidates for an owner ruling, not approved mappings. Gated seats (identity/gamefi/socialfi) are untouched by category observation.',
  };
}
