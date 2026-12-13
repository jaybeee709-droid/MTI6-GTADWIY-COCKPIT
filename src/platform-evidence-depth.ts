/* Platform truth + evidence depth (2026-12-13) — the audit
 * package after aa1c7f6. No new source, key, or ungating:
 *  - Risk evidence recorder: per-subject, per-dimension local
 *    records (localStorage, NOT an IndexedDB migration). A
 *    dimension reads UNKNOWN until evidence AND provenance are
 *    recorded for that subject. No score/grade field exists.
 *  - Encyclopedia drill: types/strategies/actions/sub-actions
 *    beneath the Canonical-60, searched from ENCYCLOPEDIA_INDEX
 *    with parent-chain ancestry. Every record stays UNVERIFIED;
 *    VERIFIED still reads NO_DATA.
 *  - Opportunity stage board: recorded scanner entries mapped
 *    onto DISCOVERED -> PREPARED with a hard cap. A recorded
 *    state past the cap (e.g. EXECUTED) is never shown as-is;
 *    it caps at PREPARED and is flagged. No return/APY field.
 *  - Per-token observation: the existing governed keyless
 *    fetchDexPairIntel / fetchGeckoTerminalPrice, wired ONLY
 *    for an explicitly supplied address (user-typed or the
 *    catalogued contract the owner taps to observe).
 *    Observation-only: a price observation verifies neither
 *    identity nor safety; failure reads NO_DATA, never zero.
 * Execution stays DISABLED everywhere in this file. */
import { ENCYCLOPEDIA_INDEX } from './encyclopedia-data';
import { RISK_DIMENSIONS } from './cost-risk-data';
import { OPPORTUNITY_PIPELINE } from './structured-depth';
import type { ScannerEntry } from './opportunity-scanner';
import {
  fetchDexPairIntel, fetchGeckoTerminalPrice, type DexPairIntel,
} from './live-data-prices';
import type { Observation } from './live-data-core';

/* ---------- risk evidence recorder ---------- */

export const RISK_EVIDENCE_KEY = 'mti6_risk_evidence_v1';

export type RiskRecordedState = 'PRESENT' | 'ABSENT';

export interface RiskEvidenceRecord {
  subject: string;
  dimension: string;
  state: RiskRecordedState;
  evidence: string;
  provenance: string;
  recordedAt: number;
  /* Deliberately NO score / grade / weight field. */
}

export interface RiskProfileRow {
  dimension: string;
  /** UNKNOWN until evidence + provenance recorded for subject. */
  state: 'PRESENT' | 'ABSENT' | 'UNKNOWN';
  evidence: string;
  provenance: string;
  recordedAt: number | null;
}

function isValidRecord(r: unknown): r is RiskEvidenceRecord {
  if (!r || typeof r !== 'object') return false;
  const o = r as Record<string, unknown>;
  return (
    typeof o.subject === 'string' && o.subject.trim().length > 0 &&
    typeof o.dimension === 'string' && RISK_DIMENSIONS.includes(o.dimension) &&
    (o.state === 'PRESENT' || o.state === 'ABSENT') &&
    typeof o.evidence === 'string' && o.evidence.trim().length > 0 &&
    typeof o.provenance === 'string' && o.provenance.trim().length > 0 &&
    typeof o.recordedAt === 'number' && Number.isFinite(o.recordedAt) &&
    !('score' in o) && !('grade' in o) && !('weight' in o)
  );
}

export function loadRiskEvidence(): RiskEvidenceRecord[] {
  try {
    const raw = localStorage.getItem(RISK_EVIDENCE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isValidRecord) : [];
  } catch {
    return [];
  }
}

/** Record one dimension observation for one subject. Refuses
 *  (returns null, writes nothing) without a known dimension,
 *  a PRESENT/ABSENT state, evidence, and provenance. The
 *  latest record per subject+dimension wins; history of the
 *  superseded record is not silently kept as current. */
export function recordRiskEvidence(input: {
  subject: string; dimension: string; state: string;
  evidence: string; provenance: string;
}): RiskEvidenceRecord | null {
  const rec: RiskEvidenceRecord = {
    subject: input.subject.trim(),
    dimension: input.dimension,
    state: input.state as RiskRecordedState,
    evidence: input.evidence.trim(),
    provenance: input.provenance.trim(),
    recordedAt: Date.now(),
  };
  if (!isValidRecord(rec)) return null;
  const rest = loadRiskEvidence().filter(
    (r) => !(r.subject === rec.subject && r.dimension === rec.dimension),
  );
  try {
    localStorage.setItem(RISK_EVIDENCE_KEY, JSON.stringify([...rest, rec]));
  } catch {
    return null;
  }
  return rec;
}

/** 19-dimension profile for one subject. Unrecorded dimensions
 *  read UNKNOWN with NO_DATA evidence text — never PRESENT,
 *  never ABSENT, never zero, never scored. */
export function riskProfileForSubject(
  subject: string,
  records: RiskEvidenceRecord[] = loadRiskEvidence(),
): RiskProfileRow[] {
  const mine = new Map(
    records.filter((r) => r.subject === subject.trim()).map((r) => [r.dimension, r]),
  );
  return RISK_DIMENSIONS.map((dimension) => {
    const r = mine.get(dimension);
    return r
      ? { dimension, state: r.state, evidence: r.evidence, provenance: r.provenance, recordedAt: r.recordedAt }
      : {
          dimension, state: 'UNKNOWN' as const,
          evidence: 'NO_DATA — no evidence recorded for this subject on this dimension',
          provenance: 'none recorded', recordedAt: null,
        };
  });
}

export function riskEvidenceSubjects(
  records: RiskEvidenceRecord[] = loadRiskEvidence(),
): string[] {
  return [...new Set(records.map((r) => r.subject))].sort();
}

/* ---------- encyclopedia drill ---------- */

export const ENCYCLOPEDIA_DRILL_LEVELS = ['TYPE', 'STRATEGY', 'ACTION', 'SUB_ACTION'] as const;

export interface EncyclopediaDrillRow {
  id: string; title: string; definition: string;
  level: string; parent: string;
  /** Canonical-60 major this record sits beneath ('' if none resolves). */
  majorId: string; majorTitle: string;
  truthState: 'UNVERIFIED';
}

const INDEX_BY_ID = new Map(ENCYCLOPEDIA_INDEX.map((e) => [e.id, e]));

/** Walk the recorded parent chain to the MAJOR_ACTIVITY ancestor.
 *  Returns null when the chain does not resolve — the record is
 *  then marked with an empty major, never assigned by guessing. */
function majorAncestor(id: string): { id: string; title: string } | null {
  let cur = INDEX_BY_ID.get(id);
  const seen = new Set<string>();
  while (cur && !seen.has(cur.id)) {
    if (cur.level === 'MAJOR_ACTIVITY') return { id: cur.id, title: cur.title };
    seen.add(cur.id);
    cur = cur.parent ? INDEX_BY_ID.get(cur.parent) : undefined;
  }
  return null;
}

export function encyclopediaDrill(opts: {
  query?: string; level?: string; majorId?: string;
  truthFilter?: string; limit?: number;
} = {}): { rows: EncyclopediaDrillRow[]; total: number; note: string } {
  const limit = Math.max(1, Math.min(opts.limit ?? 24, 200));
  if (opts.truthFilter === 'VERIFIED') {
    return {
      rows: [], total: 0,
      note: 'NO_DATA — no encyclopedia record at any level is externally VERIFIED; import status is not verification.',
    };
  }
  const q = (opts.query ?? '').trim().toLowerCase();
  const matched: EncyclopediaDrillRow[] = [];
  for (const e of ENCYCLOPEDIA_INDEX) {
    if (!(ENCYCLOPEDIA_DRILL_LEVELS as readonly string[]).includes(e.level)) continue;
    if (opts.level && opts.level !== 'ALL' && e.level !== opts.level) continue;
    const major = majorAncestor(e.id);
    if (opts.majorId && major?.id !== opts.majorId) continue;
    if (q && !`${e.title} ${e.definition} ${e.level} ${major?.title ?? ''}`.toLowerCase().includes(q)) continue;
    matched.push({
      id: e.id, title: e.title, definition: e.definition,
      level: e.level, parent: e.parent,
      majorId: major?.id ?? '', majorTitle: major?.title ?? 'UNKNOWN — parent chain does not resolve to a Canonical-60 major',
      truthState: 'UNVERIFIED',
    });
  }
  return {
    rows: matched.slice(0, limit),
    total: matched.length,
    note: 'Types/strategies/actions/sub-actions beneath the Canonical-60 are UNVERIFIED imports (TAXONOMY_IMPORTED is an import status, not external verification).',
  };
}

/** Measured level counts from the index itself (never constants). */
export function encyclopediaLevelCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const e of ENCYCLOPEDIA_INDEX) counts[e.level] = (counts[e.level] ?? 0) + 1;
  return counts;
}

/* ---------- opportunity stage board ---------- */

export type OpportunityStage = (typeof OPPORTUNITY_PIPELINE)[number];

export interface OpportunityStageRow {
  id: string; title: string; lane: string; kind: string;
  stage: OpportunityStage;
  /** Next pipeline stage, or null at the PREPARED cap. */
  nextStage: OpportunityStage | null;
  /** Recorded state past the cap / unrecognized, when capped. */
  cappedFrom: string | null;
  evidenceCount: number; sourceCount: number;
  supportStatus: string; freshness: string;
  /* Deliberately NO return / APY / yield / score field. */
}

export interface OpportunityStageBoard {
  stages: { stage: OpportunityStage; count: number }[];
  rows: OpportunityStageRow[];
  cap: 'PREPARED';
  note: string;
}

/** Clamp any recorded pipeline state onto the pipeline. A state
 *  past PREPARED (EXECUTED and friends) caps AT PREPARED and is
 *  flagged — the board never displays execution. An
 *  unrecognized state reads DISCOVERED (observed, nothing more)
 *  and is flagged, never promoted. */
export function clampOpportunityStage(recorded: string | undefined): {
  stage: OpportunityStage; cappedFrom: string | null;
} {
  const s = (recorded ?? 'DISCOVERED').trim().toUpperCase().replace(/ /g, '_');
  if ((OPPORTUNITY_PIPELINE as readonly string[]).includes(s)) {
    return { stage: s as OpportunityStage, cappedFrom: null };
  }
  if (/EXECUT|SIGN|SENT|SETTLED|FILLED|COMPLETED/.test(s)) {
    return { stage: 'PREPARED', cappedFrom: s };
  }
  return { stage: 'DISCOVERED', cappedFrom: s };
}

export function opportunityStageBoard(entries: ScannerEntry[]): OpportunityStageBoard {
  const rows: OpportunityStageRow[] = entries.map((e) => {
    const { stage, cappedFrom } = clampOpportunityStage(e.pipelineStage);
    const idx = OPPORTUNITY_PIPELINE.indexOf(stage);
    return {
      id: e.id, title: e.title, lane: e.lane, kind: e.kind,
      stage,
      nextStage: idx < OPPORTUNITY_PIPELINE.length - 1 ? OPPORTUNITY_PIPELINE[idx + 1] : null,
      cappedFrom,
      evidenceCount: e.evidenceCount, sourceCount: e.sourceCount,
      supportStatus: e.supportStatus, freshness: e.freshness,
    };
  });
  return {
    stages: OPPORTUNITY_PIPELINE.map((stage) => ({
      stage, count: rows.filter((r) => r.stage === stage).length,
    })),
    rows,
    cap: 'PREPARED',
    note: 'Recorded entries only, mapped onto DISCOVERED -> PREPARED. The pipeline ends at PREPARED — never EXECUTED; advancement is through Daniel\u2019s gate, and no return figure is carried.',
  };
}

/* ---------- per-token observation (explicit address only) ---------- */

export interface TokenObservation {
  address: string;
  state: 'OBSERVED' | 'NO_DATA' | 'INVALID_ADDRESS';
  /** Identity is NOT verified by a price/pair observation. */
  truthState: 'UNVERIFIED';
  pairIntel: Observation<DexPairIntel> | null;
  geckoPrice: Observation<{ priceUsd: number }> | null;
  note: string;
}

const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

export interface TokenObservationDeps {
  pairIntel?: (address: string) => Promise<Observation<DexPairIntel>>;
  geckoPrice?: (address: string) => Promise<Observation<{ priceUsd: number }>>;
}

/** Observe ONE explicitly supplied EVM address through the
 *  existing governed keyless fetchers. Never called with a
 *  guessed address: the caller passes a user-typed address or
 *  the catalogued contract the owner chose to observe. The
 *  GeckoTerminal leg is Ethereum-network only (as wired);
 *  DexScreener reports the chain it actually found. Failure
 *  on both legs reads NO_DATA — never a zero price. */
export async function observeTokenAddress(
  address: string,
  deps: TokenObservationDeps = {},
): Promise<TokenObservation> {
  const addr = address.trim();
  if (!EVM_ADDRESS.test(addr)) {
    return {
      address: addr, state: 'INVALID_ADDRESS', truthState: 'UNVERIFIED',
      pairIntel: null, geckoPrice: null,
      note: 'Not a 0x + 40-hex EVM address — nothing was fetched. A contract address is never guessed from a symbol.',
    };
  }
  const pairFn = deps.pairIntel ?? fetchDexPairIntel;
  const geckoFn = deps.geckoPrice ?? fetchGeckoTerminalPrice;
  const [pairIntel, geckoPrice] = await Promise.all([
    pairFn(addr).catch(() => null),
    geckoFn(addr).catch(() => null),
  ]);
  const observed = Boolean(pairIntel?.value || geckoPrice?.value);
  return {
    address: addr,
    state: observed ? 'OBSERVED' : 'NO_DATA',
    truthState: 'UNVERIFIED',
    pairIntel, geckoPrice,
    note: observed
      ? 'Observation only (DexScreener pair intel + GeckoTerminal Ethereum-network price cross-check, keyless, governed). A price/pair observation verifies neither identity nor safety; truthState stays UNVERIFIED. Nothing signs or sends.'
      : 'NO_DATA — neither governed keyless source returned a value for this address. Absence is shown as itself, never as a zero price.',
  };
}

/* ---------- honesty guard ---------- */

export function platformEvidenceViolations(): string[] {
  const bad: string[] = [];
  const profile = riskProfileForSubject('__no_such_subject__', []);
  if (profile.length !== 19) bad.push(`risk-dims:${profile.length}`);
  if (profile.some((r) => r.state !== 'UNKNOWN')) bad.push('risk-default-not-unknown');
  if (profile.some((r) => 'score' in r || 'grade' in r)) bad.push('risk-score-field');
  if (recordRiskEvidence({ subject: 'x', dimension: 'Market risk', state: 'PRESENT', evidence: '', provenance: 'p' }) !== null)
    bad.push('risk-record-without-evidence-accepted');
  if (recordRiskEvidence({ subject: 'x', dimension: 'Not a dimension', state: 'PRESENT', evidence: 'e', provenance: 'p' }) !== null)
    bad.push('risk-record-bad-dimension-accepted');
  const drill = encyclopediaDrill({ limit: 5 });
  if (drill.total <= 0 || drill.rows.some((r) => r.truthState !== 'UNVERIFIED'))
    bad.push('drill-truthstate');
  if (encyclopediaDrill({ truthFilter: 'VERIFIED' }).rows.length !== 0)
    bad.push('drill-verified-claim');
  const board = opportunityStageBoard([]);
  if (board.cap !== 'PREPARED' || board.stages.length !== OPPORTUNITY_PIPELINE.length)
    bad.push('stage-board-cap');
  if (clampOpportunityStage('EXECUTED').stage !== 'PREPARED') bad.push('executed-not-capped');
  const text = JSON.stringify({ profile, drillNote: drill.note, boardNote: board.note });
  if (/guaranteed|win ?rate|confidence score|risk score|risk grade|expected return/i.test(text))
    bad.push('claim-text');
  return bad;
}
