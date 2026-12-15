/* Structured depth (2026-12-12, package 3; opportunities +
 * risk mounted live 2026-12-14, their recorded depth builders
 * remain the evidence layer under the live panels) — deeper
 * honest surfaces for the structured workspaces (the 2 remaining
 * structured of 58; 53/58 live-leg + 3 gated/no-feed + 0 no-live-leg):
 *  - opportunities: scannerBoard summary rows; pipeline ends at
 *    PREPARED; no return/APY/yield figure is ever carried.
 *  - risk: 19-dimension evidence matrix, UNKNOWN until evidence
 *    is recorded per dimension; NO single score, ever.
 *  - encyclopedia: search + truthState filter over the canonical
 *    60 (imported records, truthState UNVERIFIED — import status
 *    is not external verification).
 *  - globe: registry counts only; crypto stays sphere-only (D6),
 *    no verified crypto location is recorded, no pins claimed.
 *  - identity/gamefi/socialfi: opened honest-live by owner
 *    ruling 2026-12-14; they carry no seat-depth records here.
 *    ai-compute/modular remain gated registry seats with lens
 *    mounts and likewise have no seat-depth records.
 * Pure data builders — the panel wires live local records in.
 * Shared single home (2026-12-13 mobile/tablet parity): web
 * src/structured-depth.ts binds workspace panel coverage
 * (src/workspace-structured-panels.ts, still web-side) and
 * re-exports; mobile imports this contract directly. Coverage
 * is INJECTED, never copied — mobile shows the registry summary
 * and labels live/structured split UNKNOWN until the panel
 * mapping itself moves to packages. Scanner lanes/entry shape
 * are single-homed here; src/opportunity-scanner.ts re-exports. */
import { CANONICAL_60, ENCYCLOPEDIA_COUNTS, ENCYCLOPEDIA_FAMILIES } from './encyclopedia-core';
import { CRYPTO_WORKSPACE_GROUPS, CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { DIMENSION_STATES, PENDING_DIMENSIONS, RISK_DIMENSIONS } from './cost-risk-data';

/* ---------- scanner vocabulary (single home) ---------- */

export interface ScannerEntry {
  id: string;
  kind: 'SIGNAL' | 'CANDIDATE';
  title: string;
  lane: string;
  boardState: string;
  evidenceCount: number;
  sourceCount: number;
  supportStatus: string;
  freshness: string;
  observedAt: number;
  detail: string;
  pipelineStage: string;
}

/** Lanes of the canonical 24 with NO live scanner source yet.
 *  Named honestly on the panel — never filled with invented
 *  coverage. (Trading, Swaps, Liquidity, Yield Farming,
 *  Staking, Lending, Vaults and Governance have sources via
 *  the radar, the yields feed and the registries.) */
export const SCANNER_NO_DATA_LANES: string[] = [
  'Arbitrage', 'Restaking', 'Borrowing', 'Derivatives', 'BTCFi', 'Cross-Chain',
  'NFT-Fi', 'Insurance', 'Oracle', 'RWA', 'DePIN', 'AI Tokens',
  'Nodes', 'Validators', 'Modular Infrastructure', 'Identity Infrastructure',
];

/* ---------- opportunities ---------- */

/** Opportunity pipeline — ends at PREPARED, never EXECUTED. */
export const OPPORTUNITY_PIPELINE = [
  'DISCOVERED', 'IDENTIFIED', 'DATA_VERIFIED', 'RISK_ANALYZED',
  'DEPENDENCIES_CHECKED', 'FRESHNESS_CHECKED', 'SIMULATED',
  'RANKED', 'RECOMMENDED', 'PREPARED',
] as const;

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

/** Single home for the stage clamp (Lane C, 2026-12-15; moved
 *  verbatim from src/platform-evidence-depth.ts, which now
 *  re-exports). A state past PREPARED (EXECUTED and friends)
 *  caps AT PREPARED and is flagged — the board never displays
 *  execution. An unrecognized state reads DISCOVERED (observed,
 *  nothing more) and is flagged, never promoted. */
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

export interface OpportunitySummaryRow {
  title: string; lane: string; kind: string; boardState: string;
  evidenceCount: number; sourceCount: number;
  supportStatus: string; freshness: string;
  /** Hard cap: nothing on this board advances past PREPARED. */
  pipelineCap: 'PREPARED';
}

/** Derived consumer of the stage board above — the same recorded
 *  entries, never a second mapping of them (Lane C unify). */
export function opportunitySummaryRows(entries: ScannerEntry[]): OpportunitySummaryRow[] {
  const board = opportunityStageBoard(entries);
  return entries.map((e, i) => ({
    title: board.rows[i].title, lane: board.rows[i].lane, kind: board.rows[i].kind,
    boardState: e.boardState,
    evidenceCount: board.rows[i].evidenceCount, sourceCount: board.rows[i].sourceCount,
    supportStatus: board.rows[i].supportStatus, freshness: board.rows[i].freshness,
    pipelineCap: board.cap,
  }));
}

export const OPPORTUNITY_NO_DATA_LANES = SCANNER_NO_DATA_LANES;

/* ---------- risk ---------- */

export interface RiskDimensionRow {
  dimension: string;
  /** PRESENT / ABSENT / UNKNOWN — UNKNOWN until evidence recorded. */
  state: string;
  evidence: string;
  evidenceNeeded: string;
}

/** One recorded risk-evidence observation, as the web recorder
 *  (src/platform-evidence-depth.ts) stores it. */
export interface RiskEvidenceRecorded {
  dimension: string;
  state: 'PRESENT' | 'ABSENT';
  evidence: string;
  provenance: string;
  recordedAt: number;
}

export interface RiskEvidenceDerivedRow {
  dimension: string;
  /** UNKNOWN until evidence + provenance recorded. Never zero,
   *  never scored — no score/grade field exists. */
  state: 'PRESENT' | 'ABSENT' | 'UNKNOWN';
  evidence: string;
  provenance: string;
  recordedAt: number | null;
  evidenceNeeded: string;
}

/** Single home for the 19-dimension evidence derivation
 *  (Lane C, 2026-12-15). The static matrix below and the web
 *  per-subject profile are both derived consumers of this one
 *  mapping; `unknownEvidence` only preserves each surface's
 *  existing NO_DATA wording. A recorded row is honoured only
 *  with a known dimension, a PRESENT/ABSENT state, evidence AND
 *  provenance — anything else reads UNKNOWN, never promoted. */
export function deriveRiskEvidenceRows(
  recorded: readonly RiskEvidenceRecorded[],
  unknownEvidence: string,
): RiskEvidenceDerivedRow[] {
  const mine = new Map<string, RiskEvidenceRecorded>();
  for (const r of recorded) {
    if (
      RISK_DIMENSIONS.includes(r.dimension) &&
      (r.state === 'PRESENT' || r.state === 'ABSENT') &&
      r.evidence.trim().length > 0 && r.provenance.trim().length > 0
    ) mine.set(r.dimension, r);
  }
  return RISK_DIMENSIONS.map((dimension) => {
    const r = mine.get(dimension);
    const evidenceNeeded =
      `Recorded ${dimension.toLowerCase()} evidence with provenance before PRESENT/ABSENT may be claimed`;
    return r
      ? {
          dimension, state: r.state, evidence: r.evidence,
          provenance: r.provenance, recordedAt: r.recordedAt, evidenceNeeded,
        }
      : {
          dimension, state: 'UNKNOWN' as const, evidence: unknownEvidence,
          provenance: 'none recorded', recordedAt: null, evidenceNeeded,
        };
  });
}

export function riskEvidenceMatrix(): RiskDimensionRow[] {
  return deriveRiskEvidenceRows(
    [],
    'NO_DATA — no per-dimension evidence recorded for a subject yet',
  ).map((r) => ({
    dimension: r.dimension, state: r.state,
    evidence: r.evidence, evidenceNeeded: r.evidenceNeeded,
  }));
}

export const RISK_PENDING_DIMENSIONS = PENDING_DIMENSIONS;
export const RISK_DIMENSION_STATES = DIMENSION_STATES;

/* ---------- encyclopedia ---------- */

export interface EncyclopediaRow {
  id: string; title: string; definition: string;
  family: string; workspace: string;
  /** Imported canonical record — not external verification. */
  truthState: 'UNVERIFIED';
}

export const ENCYCLOPEDIA_TRUTH_FILTERS = ['ALL', 'UNVERIFIED', 'VERIFIED'] as const;

export function encyclopediaSearch(
  query: string, truthFilter: string,
): { rows: EncyclopediaRow[]; total: number; note: string } {
  const q = query.trim().toLowerCase();
  const all: EncyclopediaRow[] = CANONICAL_60.map((m) => ({ ...m, truthState: 'UNVERIFIED' as const }));
  const rows = all.filter((r) =>
    (truthFilter === 'ALL' || r.truthState === truthFilter) &&
    (!q || `${r.title} ${r.definition} ${r.family} ${r.workspace}`.toLowerCase().includes(q)));
  return {
    rows, total: all.length,
    note: truthFilter === 'VERIFIED'
      ? 'NO_DATA — no canonical record is externally VERIFIED; import status is not verification.'
      : 'Canonical-60 backbone records are UNVERIFIED imports; identity/provenance confirmation never promotes truthState.',
  };
}

export const ENCYCLOPEDIA_TOTALS = ENCYCLOPEDIA_COUNTS;
export const ENCYCLOPEDIA_FAMILY_COUNT = ENCYCLOPEDIA_FAMILIES.length;

/* ---------- globe (D6 sphere-only) ---------- */

export interface WorkspacePanelCoverageLike {
  total: number; live: number; structured: number;
  gatedOrNoFeed?: number; noLiveLeg?: number;
  uncovered: string[]; overlap: string[]; stray: string[];
}

/** Registry summary derivable from the shared workspace data
 *  alone (mobile-safe): totals, gated seats, group counts.
 *  The live/structured panel split needs the web panel mapping
 *  and is NOT guessed here. */
export function globeRegistrySummary(): {
  total: number; gatedSeats: number;
  byGroup: { label: string; count: number }[];
  verifiedCryptoLocations: 'NONE_RECORDED'; d6: string;
} {
  return {
    total: CRYPTO_WORKSPACES.length,
    gatedSeats: CRYPTO_WORKSPACES.filter((w) => w.gated).length,
    byGroup: CRYPTO_WORKSPACE_GROUPS.map((g) => ({
      label: g.label,
      count: CRYPTO_WORKSPACES.filter((w) => w.group === g.id).length,
    })),
    verifiedCryptoLocations: 'NONE_RECORDED',
    d6: 'D6: crypto is sphere-only on the Globe — categories/workspaces open as overlays; no crypto pins or place figures until a sourced, verified location dataset exists.',
  };
}

export function globeRegistryCounts(coverage: WorkspacePanelCoverageLike): {
  total: number; livePanels: number; structuredPanels: number;
  uncovered: string[]; overlap: string[]; stray: string[];
  gatedSeats: number; byGroup: { label: string; count: number }[];
  verifiedCryptoLocations: 'NONE_RECORDED'; d6: string;
} {
  const summary = globeRegistrySummary();
  return {
    total: coverage.total, livePanels: coverage.live, structuredPanels: coverage.structured,
    uncovered: coverage.uncovered, overlap: coverage.overlap, stray: coverage.stray,
    gatedSeats: summary.gatedSeats,
    byGroup: summary.byGroup,
    verifiedCryptoLocations: summary.verifiedCryptoLocations,
    d6: summary.d6,
  };
}

/* ---------- gated seats ---------- */

export interface GatedChecklistItem {
  item: string; state: 'OWNER_GATED' | 'RECORDED_NOT_MOUNTED' | 'NOT_RECORDED';
  evidenceNeeded: string;
}
export interface GatedSeatDepth {
  workspaceId: string; state: 'OWNER_GATED'; mounted: false;
  checklist: GatedChecklistItem[];
}

const seatChecklist = (extra: GatedChecklistItem[]): GatedChecklistItem[] => [
  { item: 'Canonical Major Activity for this seat', state: 'NOT_RECORDED',
    evidenceNeeded: 'Owner records a canonical Major Activity first — none is invented to fill the seat' },
  { item: 'Governed live source for the seat subject', state: 'NOT_RECORDED',
    evidenceNeeded: 'Source recorded in the registry with provenance, cost class and fallback' },
  { item: 'Evidence + truthState discipline', state: 'OWNER_GATED',
    evidenceNeeded: 'Per-record evidence before any figure; discovery is not verification' },
  ...extra,
  { item: 'Owner decision opening the seat', state: 'OWNER_GATED',
    evidenceNeeded: 'Daniel explicitly opens the seat — until then OWNER_GATED, nothing mounted' },
];

/* Owner ruling 2026-12-14 opened identity/gamefi/socialfi.
 * ai-compute/modular remain gated registry seats with lens
 * mounts, but have no seat-depth records, so this record stays
 * empty for API compatibility. */
export const GATED_SEAT_DEPTH: Record<string, GatedSeatDepth> = {};

/* ---------- honesty guard ---------- */

export function structuredDepthViolations(coverage: WorkspacePanelCoverageLike): string[] {
  const bad: string[] = [];
  if (OPPORTUNITY_PIPELINE[OPPORTUNITY_PIPELINE.length - 1] !== 'PREPARED')
    bad.push('pipeline-not-ending-prepared');
  const rows = opportunitySummaryRows([]);
  if (rows.some((r) => r.pipelineCap !== 'PREPARED')) bad.push('row-cap');
  const board = opportunityStageBoard([]);
  if (board.cap !== 'PREPARED' || board.stages.length !== OPPORTUNITY_PIPELINE.length)
    bad.push('stage-board-cap');
  if (clampOpportunityStage('EXECUTED').stage !== 'PREPARED') bad.push('executed-not-capped');
  const matrix = riskEvidenceMatrix();
  if (matrix.length !== 19) bad.push(`risk-dims:${matrix.length}`);
  if (matrix.some((r) => !DIMENSION_STATES.includes(r.state))) bad.push('risk-state-vocab');
  if (matrix.some((r) => 'score' in r || 'grade' in r)) bad.push('risk-score-field');
  const enc = encyclopediaSearch('', 'ALL');
  if (enc.total !== 60 || enc.rows.length !== 60) bad.push(`encyclopedia:${enc.total}/${enc.rows.length}`);
  if (enc.rows.some((r) => r.truthState !== 'UNVERIFIED')) bad.push('encyclopedia-truthstate');
  if (encyclopediaSearch('', 'VERIFIED').rows.length !== 0) bad.push('encyclopedia-verified-claim');
  const globe = globeRegistryCounts(coverage);
  if (globe.byGroup.reduce((n, g) => n + g.count, 0) !== globe.total) bad.push('globe-group-sum');
  if (globe.livePanels + globe.structuredPanels + (coverage.gatedOrNoFeed ?? 0) + (coverage.noLiveLeg ?? 0) - globe.overlap.length !== globe.total)
    bad.push('globe-coverage-sum');
  if (globe.uncovered.length) bad.push(`globe-uncovered:${globe.uncovered.join(',')}`);
  if (globe.overlap.length) bad.push(`globe-overlap:${globe.overlap.join(',')}`);
  if (globe.stray.length) bad.push(`globe-stray:${globe.stray.join(',')}`);
  for (const seat of Object.values(GATED_SEAT_DEPTH)) {
    if (seat.state !== 'OWNER_GATED' || seat.mounted !== false) bad.push(`${seat.workspaceId}:ungated`);
    const w = CRYPTO_WORKSPACES.find((x) => x.id === seat.workspaceId);
    if (!w?.gated) bad.push(`${seat.workspaceId}:not-gated-in-registry`);
  }
  const text = JSON.stringify({ matrix, seats: GATED_SEAT_DEPTH, globe });
  if (/guaranteed|win ?rate|confidence score|risk score|risk grade|expected return|apy/i.test(text))
    bad.push('claim-text');
  return bad;
}
