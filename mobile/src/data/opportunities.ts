/**
 * Mobile Opportunities Layer 4-A — session pipeline records.
 *
 * A B1 candidate is not an opportunity until Daniel taps to
 * record it. Records are born DISCOVERED / UNVERIFIED from the
 * derived candidate view only (no auto-promotion, no scan/STAR/
 * worker advance) and move forward one stage per owner tap,
 * capped at FRESHNESS_CHECKED. The next canonical step,
 * SIMULATED, is reachable only by running a simulation, which
 * is not in this slice — manual advance refuses it with that
 * reason. No simulator, ranking, or pipeline tail lives here,
 * and there is no execution stage or affordance at all.
 *
 * Boundaries: no return/APY figure or field (B1 candidates carry
 * no sourced return description, so the field is omitted, not
 * invented), no composite score, costs UNKNOWN by name, risk
 * dimensions UNKNOWN with no score/rating/weight/probability,
 * dispatch structurally 0 (Runtime HOLD), execution DISABLED.
 * Stage words are process states, not verification claims: every
 * record stays UNVERIFIED beside its stage.
 *
 * State goes through the Lane B adapter seam and is
 * SESSION_ONLY_NOT_PERSISTED today (native packages not
 * installed): records, stage state, and history die with the
 * app process. That session-only ruling is labelled on screen,
 * never papered over with a workaround store.
 *
 * Vocabulary: risk dimensions and cost kinds read from the
 * shared @mti6/knowledge-data cost-risk module through the
 * 7-step Knowledge gate — single canonical home, nothing copied.
 * Named discrepancy: that shared vocabulary carries 12 cost
 * kinds; the web opportunity constants list 14. Mobile shows
 * the shared list it actually reads, all UNKNOWN either way.
 * Stage names mirror the recorded 10-stage pipeline locally
 * (named debt, as B1 named its signal-shape debt); only the
 * first six are reachable in L4-A.
 */
import {
  COST_KINDS,
  RISK_DIMENSIONS,
} from '../../../packages/knowledge-data/src/cost-risk-data';
import {
  STAR_ACTOR,
  checkAccess,
  denialNote,
} from '../../../packages/knowledge-data/src/knowledge-gate';
import { layerStatus, storageDelete, storageGet, storageSet } from '../storage/adapter';
import { readScanState, type RadarCandidateView } from './moneyRadarScan';

export const L4A_STAGES = [
  'DISCOVERED',
  'IDENTIFIED',
  'DATA_VERIFIED',
  'RISK_ANALYZED',
  'DEPENDENCIES_CHECKED',
  'FRESHNESS_CHECKED',
] as const;
export type L4AStage = (typeof L4A_STAGES)[number];

export const L4A_CAP: L4AStage = 'FRESHNESS_CHECKED';
/** Canonical next step after the cap; refused, never jumped. */
export const NEXT_STAGE_BEYOND_CAP = 'SIMULATED';
export const DISPATCH_PER_RECORD = 0;

export const STAGE_CLAIMS: Record<L4AStage, string> = {
  DISCOVERED: 'Owner recorded a B1 candidate. Evidence is single-source and UNVERIFIED.',
  IDENTIFIED: 'Owner named it worth tracking. Nothing about the evidence changed.',
  DATA_VERIFIED: 'Evidence re-read against the signal record; still single-source, still UNVERIFIED.',
  RISK_ANALYZED: 'Canonical risk dimensions listed, each UNKNOWN. No score exists.',
  DEPENDENCIES_CHECKED: 'Named dependencies listed with their states; none is claimed healthy.',
  FRESHNESS_CHECKED: 'Observation age re-derived at tap time; stale evidence stays labelled stale.',
};

export interface OpportunityRecord {
  id: string;
  title: string;
  source: 'money-radar-b1';
  verificationStatus: 'UNVERIFIED';
  pipelineState: L4AStage;
  createdAt: number;
  updatedAt: number;
  radar: {
    asset: string;
    boardState: string;
    signalIds: string[];
    evidenceCount: number;
    sourceCount: 1;
    support: 'OBSERVED';
    freshness: string;
    /** True when the candidate board state was STALE at record time. */
    staleAtRecord: boolean;
  };
  /** Fields B1 evidence cannot source — UNKNOWN, never guessed. */
  chain: 'UNKNOWN';
  network: 'UNKNOWN';
  protocol: 'UNKNOWN';
  strategy: 'UNKNOWN';
  costs: { kind: string; label: string; state: 'UNKNOWN' }[];
  risks: { dimension: string; state: 'UNKNOWN' }[];
  dependencies: { name: string; state: string }[];
  lastAdvanceNote: string | null;
}

export interface PipelineHistoryEntry {
  recordId: string;
  from: string | null;
  to: L4AStage;
  at: number;
  /** Never invented: NOT RECORDED unless Daniel supplies one. */
  reason: 'NOT RECORDED';
  note: string;
}

export interface OpportunitiesState {
  candidates: RadarCandidateView[];
  /** False = no scan input yet, not a measured zero. */
  hasScanInput: boolean;
  records: OpportunityRecord[];
  history: PipelineHistoryEntry[];
  /** Per-stage counts from real session records only. */
  counts: Record<L4AStage, number>;
  storageState: string;
  execution: 'DISABLED';
  dispatched: 0;
  gateRefusal: string | null;
}

export interface RecordResult {
  ok: boolean;
  created: boolean;
  record: OpportunityRecord | null;
  refusal: string | null;
  state: OpportunitiesState;
}

export interface AdvanceResult {
  ok: boolean;
  record: OpportunityRecord | null;
  refusal: string | null;
  state: OpportunitiesState;
}

const RECORDS_KEY = 'opportunities:records:v1';
const HISTORY_KEY = 'opportunities:history:v1';

function readJson<T>(key: string): T | null {
  try {
    const raw = storageGet('records', key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function writeJson(key: string, value: unknown): void {
  storageSet('records', key, JSON.stringify(value));
}

/** Reads of canonical vocabulary pass the shared 7-step gate,
 * the same encyclopedia-counts check L1–L3 use (the gate has no
 * opportunities domain; none is invented here). */
function gateRefusal(): string | null {
  const verdict = checkAccess(
    { actor: STAR_ACTOR, domain: 'encyclopedia', query: { kind: 'counts' }, by: 'owner' },
    {},
  );
  if (verdict.verdict === 'ALLOWED') return null;
  return verdict.verdict === 'DENIED'
    ? denialNote(verdict.deniedFor, verdict.axis, 'encyclopedia')
    : verdict.reason;
}

function loadRecords(): OpportunityRecord[] {
  const parsed = readJson<OpportunityRecord[]>(RECORDS_KEY);
  return Array.isArray(parsed)
    ? parsed.filter((r) => r && typeof r.id === 'string' && (L4A_STAGES as readonly string[]).includes(r.pipelineState))
    : [];
}
function loadHistory(): PipelineHistoryEntry[] {
  const parsed = readJson<PipelineHistoryEntry[]>(HISTORY_KEY);
  return Array.isArray(parsed) ? parsed.filter((e) => e && typeof e.at === 'number') : [];
}

export function readOpportunities(now: number = Date.now()): OpportunitiesState {
  const scan = readScanState(now);
  const records = loadRecords();
  const counts = Object.fromEntries(L4A_STAGES.map((s) => [s, 0])) as Record<L4AStage, number>;
  for (const r of records) counts[r.pipelineState] += 1;
  return {
    candidates: scan.candidates,
    hasScanInput: scan.lastScan !== null,
    records,
    history: loadHistory(),
    counts,
    storageState: layerStatus('records').state,
    execution: 'DISABLED',
    dispatched: 0,
    gateRefusal: gateRefusal(),
  };
}

function dedupeKey(asset: string, signalIds: string[]): string {
  return `${asset}|${[...signalIds].sort().join(',')}`;
}

/** Owner tap only: record one B1 candidate at DISCOVERED.
 * EXPIRED candidates are refused; STALE records carry the
 * staleness on the record; re-tapping shows the existing
 * record, never a duplicate. */
export function recordCandidate(
  candidate: RadarCandidateView,
  now: number = Date.now(),
): RecordResult {
  const refusal = gateRefusal();
  if (refusal) {
    return { ok: false, created: false, record: null, refusal, state: readOpportunities(now) };
  }
  if (candidate.boardState === 'EXPIRED') {
    return {
      ok: false,
      created: false,
      record: null,
      refusal: 'Candidate board state is EXPIRED at tap time; it cannot be recorded.',
      state: readOpportunities(now),
    };
  }
  const key = dedupeKey(candidate.asset, candidate.signalIds);
  const existing = loadRecords().find(
    (r) => dedupeKey(r.radar.asset, r.radar.signalIds) === key,
  );
  if (existing) {
    return { ok: true, created: false, record: existing, refusal: null, state: readOpportunities(now) };
  }
  const record: OpportunityRecord = {
    id: `opp-${candidate.asset.toLowerCase()}-${now}`,
    title: `${candidate.asset} price-signal candidate`,
    source: 'money-radar-b1',
    verificationStatus: 'UNVERIFIED',
    pipelineState: 'DISCOVERED',
    createdAt: now,
    updatedAt: now,
    radar: {
      asset: candidate.asset,
      boardState: candidate.boardState,
      signalIds: [...candidate.signalIds],
      evidenceCount: candidate.evidenceCount,
      sourceCount: 1,
      support: 'OBSERVED',
      freshness: candidate.freshness,
      staleAtRecord: candidate.boardState === 'STALE',
    },
    chain: 'UNKNOWN',
    network: 'UNKNOWN',
    protocol: 'UNKNOWN',
    strategy: 'UNKNOWN',
    costs: COST_KINDS.map((c) => ({ kind: c.kind, label: c.label, state: 'UNKNOWN' as const })),
    risks: RISK_DIMENSIONS.map((dimension) => ({ dimension, state: 'UNKNOWN' as const })),
    dependencies: [
      { name: 'CoinGecko key leg (Netlify)', state: 'UNKNOWN' },
      { name: 'Deploy Preview proxy', state: 'UNKNOWN' },
      { name: 'Session storage (Lane B seam)', state: layerStatus('records').state },
    ],
    lastAdvanceNote: null,
  };
  writeJson(RECORDS_KEY, [record, ...loadRecords()]);
  const entry: PipelineHistoryEntry = {
    recordId: record.id,
    from: null,
    to: 'DISCOVERED',
    at: now,
    reason: 'NOT RECORDED',
    note: `Owner recorded ${candidate.asset} candidate (${candidate.boardState} board, ${candidate.freshness} observation).`,
  };
  writeJson(HISTORY_KEY, [entry, ...loadHistory()]);
  return { ok: true, created: true, record, refusal: null, state: readOpportunities(now) };
}

/** Owner tap only: advance one stage, forward-only, capped at
 * FRESHNESS_CHECKED. At the cap the SIMULATED step is refused
 * with its reason — never skipped, never silently jumped. */
export function advanceOpportunity(id: string, now: number = Date.now()): AdvanceResult {
  const records = loadRecords();
  const record = records.find((r) => r.id === id) ?? null;
  if (!record) {
    return {
      ok: false,
      record: null,
      refusal: 'No session record with that id (records are session-only; a restart clears them).',
      state: readOpportunities(now),
    };
  }
  const idx = L4A_STAGES.indexOf(record.pipelineState);
  if (record.pipelineState === L4A_CAP) {
    return {
      ok: false,
      record,
      refusal:
        `${NEXT_STAGE_BEYOND_CAP} is reachable only by running a simulation, ` +
        'which is not in this slice. The record caps at FRESHNESS_CHECKED.',
      state: readOpportunities(now),
    };
  }
  const next = L4A_STAGES[idx + 1];
  let note = STAGE_CLAIMS[next];
  if (next === 'FRESHNESS_CHECKED') {
    const scan = readScanState(now);
    const rows = scan.signals.filter((s) => record.radar.signalIds.includes(s.id));
    if (rows.length === 0) {
      note = 'Signal evidence no longer in this session; observation age UNKNOWN, labelled stale.';
    } else {
      const newest = Math.max(...rows.map((s) => s.observedAt));
      const ageDays = (now - newest) / 86_400_000;
      note =
        `Newest signal observation is ${ageDays.toFixed(1)} day(s) old at tap time` +
        (ageDays > 7 ? ' — stale evidence, labelled stale.' : '.');
    }
  }
  const updated: OpportunityRecord = {
    ...record,
    pipelineState: next,
    updatedAt: now,
    lastAdvanceNote: note,
  };
  writeJson(RECORDS_KEY, records.map((r) => (r.id === id ? updated : r)));
  const entry: PipelineHistoryEntry = {
    recordId: id,
    from: record.pipelineState,
    to: next,
    at: now,
    reason: 'NOT RECORDED',
    note,
  };
  writeJson(HISTORY_KEY, [entry, ...loadHistory()]);
  return { ok: true, record: updated, refusal: null, state: readOpportunities(now) };
}

export function clearOpportunitiesSession(): void {
  storageDelete('records', RECORDS_KEY);
  storageDelete('records', HISTORY_KEY);
}
