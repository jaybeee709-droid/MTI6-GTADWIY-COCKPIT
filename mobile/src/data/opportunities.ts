/**
 * Mobile Opportunities Layer 4-A + L4-B — pipeline records
 * (Lane B records store). L4-B completes the tail SIMULATED →
 * RANKED → RECOMMENDED → PREPARED under the same truth locks:
 * UNVERIFIED beside every stage, PREPARED terminal, no
 * execution stage or affordance, no return/APY/score.
 *
 * A B1 candidate is not an opportunity until Daniel taps to
 * record it. Records are born DISCOVERED / UNVERIFIED from the
 * derived candidate view only (no auto-promotion, no scan/STAR/
 * worker advance) and move forward one stage per owner tap,
 * Manual advance caps at FRESHNESS_CHECKED. SIMULATED is
 * reachable only by running a simulation (opportunitySimulator);
 * RANKED only by the deterministic evidence-dimension ordering;
 * RECOMMENDED and PREPARED only by Daniel's own taps. STAR,
 * workers, and scans advance nothing (Runtime HOLD, dispatch 0).
 *
 * Boundaries: no return/APY figure or field (B1 candidates carry
 * no sourced return description, so the field is omitted, not
 * invented), no composite score, costs UNKNOWN by name, risk
 * dimensions UNKNOWN with no score/rating/weight/probability,
 * dispatch structurally 0 (Runtime HOLD), execution DISABLED.
 * Stage words are process states, not verification claims: every
 * record stays UNVERIFIED beside its stage.
 *
 * Wave 8 depth (observation integrity): stored records are
 * re-validated at read time. A record that could not have been
 * produced here — VERIFIED, a return/APY/score field, STALE/
 * NO_DATA origin freshness, known chain/protocol/costs/risks
 * B1 evidence cannot source, or a tail stage (SIMULATED and
 * beyond, PREPARED included) without the tail evidence that
 * stage requires — is quarantined: excluded from records/
 * counts/ranked and counted in quarantinedRecords. Recording a
 * candidate likewise refuses STALE/NO_DATA freshness and any
 * board state outside the B1 vocabulary (EXPIRED included).
 * The pipeline still ends at PREPARED; nothing executes.
 *
 * State goes through the Lane B adapter seam (records):
 * PERSISTED_NATIVE where expo-sqlite opened on-device, honest
 * SESSION_ONLY_NOT_PERSISTED fallback where it did not. The
 * measured state is labelled on screen, never assumed.
 *
 * Vocabulary: risk dimensions and cost kinds read from the
 * shared @mti6/knowledge-data cost-risk module through the
 * 7-step Knowledge gate — single canonical home, nothing copied.
 * Named discrepancy: that shared vocabulary carries 12 cost
 * kinds; the web opportunity constants list 14. Mobile shows
 * the shared list it actually reads, all UNKNOWN either way.
 * Stage names mirror the recorded 10-stage pipeline locally
 * (named debt, as B1 named its signal-shape debt). Storage is
 * versioned v2 with read-migration from v1: v1 records load
 * unchanged, writes go to v2 only, nothing is rewritten
 * destructively.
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
import {
  hasForbiddenObservationKey,
  readScanState,
  SCAN_SYMBOLS,
  type RadarCandidateView,
} from './moneyRadarScan';
import {
  clearSimulations,
  createSimulation,
  loadSimulations,
  saveSimulation,
  type MobileSimulationRecord,
} from './opportunitySimulator';

export type { MobileSimulationRecord } from './opportunitySimulator';

/** Canonical 10-stage pipeline. It ends at PREPARED; there is
 * no stage beyond it in this system. */
export const PIPELINE_STAGES = [
  'DISCOVERED',
  'IDENTIFIED',
  'DATA_VERIFIED',
  'RISK_ANALYZED',
  'DEPENDENCIES_CHECKED',
  'FRESHNESS_CHECKED',
  'SIMULATED',
  'RANKED',
  'RECOMMENDED',
  'PREPARED',
] as const;
export type OpportunityStage = (typeof PIPELINE_STAGES)[number];

/** L4-A reachable stages (manual advance cap). */
export const L4A_STAGES = PIPELINE_STAGES.slice(0, 6);
export type L4AStage = (typeof L4A_STAGES)[number];

export const L4A_CAP: L4AStage = 'FRESHNESS_CHECKED';
export const PIPELINE_TERMINAL: OpportunityStage = 'PREPARED';
/** Canonical next step after the manual cap; refused by manual
 * advance, reachable only by running a simulation. */
export const NEXT_STAGE_BEYOND_CAP = 'SIMULATED';

/** Printed on screen wherever the ranked list appears. Ranking
 * orders attention by evidence dimensions; it is not a score
 * and does not certify quality. */
export const RANKING_RULE =
  'Attention order by evidence dimensions only, in this order: freshness ' +
  '(LIVE before CACHED before STALE before NO_DATA), evidence count ' +
  '(more first), source count (more first), board state, not-stale-at-' +
  'record before stale, fewer UNKNOWN fields first. Ties keep record ' +
  'order. There is no numeric score, weight, rating, or probability; ' +
  'ranking orders attention, it does not certify quality.';
export const DISPATCH_PER_RECORD = 0;

export const STAGE_CLAIMS: Record<OpportunityStage, string> = {
  DISCOVERED: 'Owner recorded a B1 candidate. Evidence is single-source and UNVERIFIED.',
  IDENTIFIED: 'Owner named it worth tracking. Nothing about the evidence changed.',
  DATA_VERIFIED: 'Evidence re-read against the signal record; still single-source, still UNVERIFIED.',
  RISK_ANALYZED: 'Canonical risk dimensions listed, each UNKNOWN. No score exists.',
  DEPENDENCIES_CHECKED: 'Named dependencies listed with their states; none is claimed healthy.',
  FRESHNESS_CHECKED: 'Observation age re-derived at tap time; stale evidence stays labelled stale.',
  SIMULATED: 'A SIMULATION_ONLY record exists with UNKNOWN prices, costs, and outcome. Not a forecast, NOT EXECUTED.',
  RANKED: 'Ordered for attention by evidence dimensions only. No score exists; quality is not certified.',
  RECOMMENDED: 'Daniel marked it recommended by his own tap, with dimensions and unknowns shown. A record, not system advice.',
  PREPARED: 'Terminal preparation summary only. Nothing here executes; anything beyond is Daniel\'s separate decision elsewhere.',
};

export interface OpportunityRecord {
  id: string;
  title: string;
  source: 'money-radar-b1';
  verificationStatus: 'UNVERIFIED';
  pipelineState: OpportunityStage;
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
  /** L4-B tail fields; absent on v1 records until reached. */
  simulationId?: string;
  /** Attention-order position from the last ranking run (1-based).
   * An ordering, never a score. */
  rankPosition?: number;
  rankedAt?: number;
  recommendedAt?: number;
  preparedAt?: number;
  preparationSummary?: string;
}

/** Evidence dimensions the ranking orders by — shown, never
 * collapsed into a score. */
export interface EvidenceDimensions {
  freshness: string;
  evidenceCount: number;
  sourceCount: number;
  boardState: string;
  staleAtRecord: boolean;
  unknownFieldCount: number;
}

export function evidenceDimensions(record: OpportunityRecord): EvidenceDimensions {
  return {
    freshness: record.radar.freshness,
    evidenceCount: record.radar.evidenceCount,
    sourceCount: record.radar.sourceCount,
    boardState: record.radar.boardState,
    staleAtRecord: record.radar.staleAtRecord,
    unknownFieldCount:
      4 + // chain, network, protocol, strategy
      record.costs.filter((c) => c.state === 'UNKNOWN').length +
      record.risks.filter((r) => r.state === 'UNKNOWN').length,
  };
}

export function dimensionsNote(record: OpportunityRecord): string {
  const d = evidenceDimensions(record);
  return (
    `freshness ${d.freshness}, evidence ${d.evidenceCount}, sources ${d.sourceCount}, ` +
    `board ${d.boardState}, stale-at-record ${d.staleAtRecord ? 'yes' : 'no'}, ` +
    `UNKNOWN fields ${d.unknownFieldCount} (chain/network/protocol/strategy, all costs, all risk dimensions)`
  );
}

export interface PipelineHistoryEntry {
  recordId: string;
  from: string | null;
  to: OpportunityStage;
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
  /** Per-stage counts from real stored records only. */
  counts: Record<OpportunityStage, number>;
  simulations: MobileSimulationRecord[];
  /** Records at RANKED or beyond, in attention order. */
  ranked: OpportunityRecord[];
  rankingRule: string;
  storageState: string;
  execution: 'DISABLED';
  dispatched: 0;
  /** Stored record/history entries that failed read-time
   * validation and were excluded (measured, never hidden). */
  quarantinedRecords: number;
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

const RECORDS_KEY = 'opportunities:records:v2';
const RECORDS_KEY_V1 = 'opportunities:records:v1';
const HISTORY_KEY = 'opportunities:history:v2';
const HISTORY_KEY_V1 = 'opportunities:history:v1';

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

const BOARD_STATES = ['HOT', 'GROWING', 'DECLINING', 'STALE', 'EXPIRED'] as const;

function isOpportunityRecord(value: unknown): value is OpportunityRecord {
  if (!value || typeof value !== 'object' || hasForbiddenObservationKey(value)) return false;
  const r = value as Record<string, unknown>;
  const radar = r.radar as Record<string, unknown> | null;
  if (!radar || typeof radar !== 'object') return false;
  const stageIdx = (PIPELINE_STAGES as readonly string[]).indexOf(r.pipelineState as string);
  const finitePos = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0;
  const unknownRows = (v: unknown) =>
    Array.isArray(v) &&
    v.every(
      (row) =>
        row && typeof row === 'object' &&
        (row as Record<string, unknown>).state === 'UNKNOWN',
    );
  if (
    typeof r.id !== 'string' || r.id.length === 0 ||
    typeof r.title !== 'string' || r.title.length === 0 ||
    r.source !== 'money-radar-b1' ||
    r.verificationStatus !== 'UNVERIFIED' ||
    stageIdx < 0 ||
    !finitePos(r.createdAt) || !finitePos(r.updatedAt) ||
    !(SCAN_SYMBOLS as readonly string[]).includes(radar.asset as string) ||
    !(BOARD_STATES as readonly string[]).includes(radar.boardState as string) ||
    !Array.isArray(radar.signalIds) || radar.signalIds.length === 0 ||
    !radar.signalIds.every((id) => typeof id === 'string' && id.length > 0) ||
    !Number.isInteger(radar.evidenceCount) || (radar.evidenceCount as number) < 1 ||
    radar.sourceCount !== 1 || radar.support !== 'OBSERVED' ||
    /* Origin freshness: only LIVE/CACHED observations mint, so a
     * STALE/NO_DATA origin could not have been recorded here.
     * (Board ageing to STALE is separate and stays labelled.) */
    (radar.freshness !== 'LIVE' && radar.freshness !== 'CACHED') ||
    typeof radar.staleAtRecord !== 'boolean' ||
    /* B1 evidence sources none of these; UNKNOWN is the only
     * honest value a record produced here can carry. */
    r.chain !== 'UNKNOWN' || r.network !== 'UNKNOWN' ||
    r.protocol !== 'UNKNOWN' || r.strategy !== 'UNKNOWN' ||
    !unknownRows(r.costs) || !unknownRows(r.risks) ||
    !Array.isArray(r.dependencies)
  ) return false;
  /* Tail evidence: each tail stage is reachable only through
   * its own owner action, which leaves its marker. A tail
   * record without the marker was not produced by that action. */
  if (stageIdx >= PIPELINE_STAGES.indexOf('SIMULATED') &&
      !(typeof r.simulationId === 'string' && r.simulationId.length > 0)) return false;
  if (stageIdx >= PIPELINE_STAGES.indexOf('RANKED') &&
      !(Number.isInteger(r.rankPosition) && (r.rankPosition as number) >= 1 && finitePos(r.rankedAt)))
    return false;
  if (stageIdx >= PIPELINE_STAGES.indexOf('RECOMMENDED') && !finitePos(r.recommendedAt))
    return false;
  if (r.pipelineState === 'PREPARED' &&
      !(finitePos(r.preparedAt) &&
        typeof r.preparationSummary === 'string' && r.preparationSummary.length > 0))
    return false;
  return true;
}

interface RecordStore { records: OpportunityRecord[]; quarantined: number }
function loadRecordStore(): RecordStore {
  // Read-migration: v2 first, v1 records load unchanged (when valid).
  const parsed =
    readJson<unknown[]>(RECORDS_KEY) ?? readJson<unknown[]>(RECORDS_KEY_V1);
  if (!Array.isArray(parsed)) return { records: [], quarantined: 0 };
  const seen = new Set<string>();
  const records = parsed.filter(isOpportunityRecord).filter((r) =>
    seen.has(r.id) ? false : (seen.add(r.id), true),
  );
  return { records, quarantined: parsed.length - records.length };
}
function loadRecords(): OpportunityRecord[] {
  return loadRecordStore().records;
}
function isPipelineHistoryEntry(value: unknown): value is PipelineHistoryEntry {
  if (!value || typeof value !== 'object' || hasForbiddenObservationKey(value)) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.recordId === 'string' && e.recordId.length > 0 &&
    (e.from === null ||
      (PIPELINE_STAGES as readonly string[]).includes(e.from as string)) &&
    (PIPELINE_STAGES as readonly string[]).includes(e.to as string) &&
    typeof e.at === 'number' && Number.isFinite(e.at) && e.at > 0 &&
    e.reason === 'NOT RECORDED' &&
    typeof e.note === 'string'
  );
}
interface HistoryStore { history: PipelineHistoryEntry[]; quarantined: number }
function loadHistoryStore(): HistoryStore {
  const parsed =
    readJson<unknown[]>(HISTORY_KEY) ?? readJson<unknown[]>(HISTORY_KEY_V1);
  if (!Array.isArray(parsed)) return { history: [], quarantined: 0 };
  const history = parsed.filter(isPipelineHistoryEntry);
  return { history, quarantined: parsed.length - history.length };
}
function loadHistory(): PipelineHistoryEntry[] {
  return loadHistoryStore().history;
}

function saveRecords(records: OpportunityRecord[]): void {
  writeJson(RECORDS_KEY, records);
}
function appendHistory(entry: PipelineHistoryEntry): void {
  writeJson(HISTORY_KEY, [entry, ...loadHistory()]);
}

export function readOpportunities(now: number = Date.now()): OpportunitiesState {
  const scan = readScanState(now);
  const recordStore = loadRecordStore();
  const historyStore = loadHistoryStore();
  const records = recordStore.records;
  const counts = Object.fromEntries(
    PIPELINE_STAGES.map((s) => [s, 0]),
  ) as Record<OpportunityStage, number>;
  for (const r of records) counts[r.pipelineState] += 1;
  return {
    candidates: scan.candidates,
    hasScanInput: scan.lastScan !== null,
    records,
    history: historyStore.history,
    counts,
    simulations: loadSimulations(),
    ranked: records
      .filter((r) =>
        ['RANKED', 'RECOMMENDED', 'PREPARED'].includes(r.pipelineState),
      )
      .sort((a, b) => (a.rankPosition ?? 999) - (b.rankPosition ?? 999)),
    rankingRule: RANKING_RULE,
    storageState: layerStatus('records').state,
    execution: 'DISABLED',
    dispatched: 0,
    quarantinedRecords:
      recordStore.quarantined + historyStore.quarantined + scan.quarantinedRecords,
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
  /* A B1 candidate derives only from LIVE/CACHED-minted signals
   * in the scan vocabulary; anything else is refused at the
   * boundary, never recorded as DISCOVERED evidence. */
  if (
    candidate.status !== 'DISCOVERED' ||
    candidate.verification !== 'UNVERIFIED' ||
    !(SCAN_SYMBOLS as readonly string[]).includes(candidate.asset) ||
    !(BOARD_STATES as readonly string[]).includes(candidate.boardState) ||
    (candidate.freshness !== 'LIVE' && candidate.freshness !== 'CACHED') ||
    !Array.isArray(candidate.signalIds) || candidate.signalIds.length === 0 ||
    !candidate.signalIds.every((id) => typeof id === 'string' && id.length > 0) ||
    !Number.isInteger(candidate.evidenceCount) || candidate.evidenceCount < 1 ||
    hasForbiddenObservationKey(candidate)
  ) {
    return {
      ok: false,
      created: false,
      record: null,
      refusal:
        'Candidate is outside the B1 observation vocabulary (DISCOVERED/UNVERIFIED, ' +
        'BTC/ETH/SOL, LIVE/CACHED origin); it cannot be recorded. ' +
        'STALE/NO_DATA observations mint nothing and record nothing.',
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
  saveRecords([record, ...loadRecords()]);
  const entry: PipelineHistoryEntry = {
    recordId: record.id,
    from: null,
    to: 'DISCOVERED',
    at: now,
    reason: 'NOT RECORDED',
    note: `Owner recorded ${candidate.asset} candidate (${candidate.boardState} board, ${candidate.freshness} observation).`,
  };
  appendHistory(entry);
  return { ok: true, created: true, record, refusal: null, state: readOpportunities(now) };
}

/** Owner tap only: advance one stage, forward-only, manual cap
 * FRESHNESS_CHECKED. Tail steps refuse here with the action that
 * actually reaches them — never skipped, never silently jumped. */
export function advanceOpportunity(id: string, now: number = Date.now()): AdvanceResult {
  const records = loadRecords();
  const record = records.find((r) => r.id === id) ?? null;
  if (!record) {
    return {
      ok: false,
      record: null,
      refusal: 'No record with that id in the current store.',
      state: readOpportunities(now),
    };
  }
  if (record.pipelineState === 'PREPARED') {
    return {
      ok: false,
      record,
      refusal:
        'PREPARED is terminal. There is no further stage in this system and nothing here executes.',
      state: readOpportunities(now),
    };
  }
  if (record.pipelineState === L4A_CAP) {
    return {
      ok: false,
      record,
      refusal:
        `${NEXT_STAGE_BEYOND_CAP} is reachable only by running a simulation. ` +
        'Use SIMULATE with your amount/currency assumptions.',
      state: readOpportunities(now),
    };
  }
  if (record.pipelineState === 'SIMULATED') {
    return {
      ok: false,
      record,
      refusal: 'RANKED is reachable only by running the evidence-dimension ranking (RANK).',
      state: readOpportunities(now),
    };
  }
  if (record.pipelineState === 'RANKED') {
    return {
      ok: false,
      record,
      refusal: 'RECOMMENDED is Daniel\'s own tap (RECOMMEND), with dimensions and unknowns shown.',
      state: readOpportunities(now),
    };
  }
  if (record.pipelineState === 'RECOMMENDED') {
    return {
      ok: false,
      record,
      refusal: 'PREPARED is Daniel\'s own tap (PREPARE). It is the terminal summary; nothing executes.',
      state: readOpportunities(now),
    };
  }
  const idx = L4A_STAGES.indexOf(record.pipelineState as L4AStage);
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
  saveRecords(records.map((r) => (r.id === id ? updated : r)));
  appendHistory({
    recordId: id,
    from: record.pipelineState,
    to: next,
    at: now,
    reason: 'NOT RECORDED',
    note,
  });
  return { ok: true, record: updated, refusal: null, state: readOpportunities(now) };
}

export interface SimulateResult extends AdvanceResult {
  simulation: MobileSimulationRecord | null;
}

/** Owner tap only: run a simulation at FRESHNESS_CHECKED. The
 * ONLY route to SIMULATED. Amount/currency are Daniel's labelled
 * ASSUMPTIONS; prices, costs, and outcome stay UNKNOWN. */
export function simulateOpportunity(
  id: string,
  amountRaw: string,
  currencyRaw: string,
  now: number = Date.now(),
): SimulateResult {
  const records = loadRecords();
  const record = records.find((r) => r.id === id) ?? null;
  if (!record) {
    return {
      ok: false, record: null, simulation: null,
      refusal: 'No record with that id in the current store.',
      state: readOpportunities(now),
    };
  }
  if (record.pipelineState !== L4A_CAP) {
    return {
      ok: false, record, simulation: null,
      refusal:
        `Simulation runs only at FRESHNESS_CHECKED; this record is ${record.pipelineState}. ` +
        'No stage is skipped.',
      state: readOpportunities(now),
    };
  }
  const simulation = createSimulation(record, amountRaw, currencyRaw, now);
  saveSimulation(simulation);
  const note =
    `Simulation ${simulation.id}: SIMULATION_ONLY, NOT EXECUTED. Amount/currency are ` +
    `owner ASSUMPTIONS (${simulation.inputs.amountAssumption} ${simulation.inputs.currencyAssumption}); ` +
    'prices, costs, and expected outcome UNKNOWN. Not a forecast.';
  const updated: OpportunityRecord = {
    ...record,
    pipelineState: 'SIMULATED',
    simulationId: simulation.id,
    updatedAt: now,
    lastAdvanceNote: note,
  };
  saveRecords(records.map((r) => (r.id === id ? updated : r)));
  appendHistory({
    recordId: id, from: record.pipelineState, to: 'SIMULATED',
    at: now, reason: 'NOT RECORDED', note,
  });
  return { ok: true, record: updated, simulation, refusal: null, state: readOpportunities(now) };
}

const FRESHNESS_ORDER: Record<string, number> = { LIVE: 0, CACHED: 1, STALE: 2, NO_DATA: 3 };
const BOARD_ORDER: Record<string, number> = { HOT: 0, GROWING: 1, DECLINING: 2, STALE: 3, EXPIRED: 4 };

/** Deterministic evidence-dimension comparator. Lexicographic,
 * no weights, no score; ties keep record order (stable sort). */
export function compareByEvidence(a: OpportunityRecord, b: OpportunityRecord): number {
  const da = evidenceDimensions(a);
  const db = evidenceDimensions(b);
  const steps: [number, number][] = [
    [FRESHNESS_ORDER[da.freshness] ?? 9, FRESHNESS_ORDER[db.freshness] ?? 9],
    [-da.evidenceCount, -db.evidenceCount],
    [-da.sourceCount, -db.sourceCount],
    [BOARD_ORDER[da.boardState] ?? 9, BOARD_ORDER[db.boardState] ?? 9],
    [da.staleAtRecord ? 1 : 0, db.staleAtRecord ? 1 : 0],
    [da.unknownFieldCount, db.unknownFieldCount],
  ];
  for (const [x, y] of steps) {
    if (x !== y) return x - y;
  }
  return 0;
}

export interface RankResult {
  ok: boolean;
  ranked: OpportunityRecord[];
  refusal: string | null;
  state: OpportunitiesState;
}

/** Owner tap only: order every SIMULATED (and already RANKED)
 * record by evidence dimensions and move SIMULATED → RANKED.
 * Records beyond RANKED keep their stage and position. */
export function rankOpportunities(now: number = Date.now()): RankResult {
  const records = loadRecords();
  const eligible = records.filter(
    (r) => r.pipelineState === 'SIMULATED' || r.pipelineState === 'RANKED',
  );
  if (eligible.length === 0) {
    return {
      ok: false, ranked: [],
      refusal: 'Nothing to rank: no record is at SIMULATED or RANKED. Ranking never promotes past a simulation.',
      state: readOpportunities(now),
    };
  }
  const ordered = [...eligible].sort(compareByEvidence);
  const position = new Map(ordered.map((r, i) => [r.id, i + 1]));
  const next = records.map((r) => {
    const pos = position.get(r.id);
    if (pos === undefined) return r;
    return {
      ...r,
      pipelineState: 'RANKED' as OpportunityStage,
      rankPosition: pos,
      rankedAt: now,
      updatedAt: now,
      lastAdvanceNote:
        `Attention order ${pos} of ${ordered.length} by evidence dimensions ` +
        `(${dimensionsNote(r)}). No score; quality not certified.`,
    };
  });
  saveRecords(next);
  for (const r of ordered) {
    if (r.pipelineState === 'SIMULATED') {
      appendHistory({
        recordId: r.id, from: 'SIMULATED', to: 'RANKED', at: now,
        reason: 'NOT RECORDED',
        note: `Ranked by evidence dimensions (${dimensionsNote(r)}). ${RANKING_RULE}`,
      });
    }
  }
  const state = readOpportunities(now);
  return { ok: true, ranked: state.ranked, refusal: null, state };
}

/** Owner tap only: RANKED → RECOMMENDED. A recommendation
 * record by Daniel's hand, not advice from the system. */
export function recommendOpportunity(id: string, now: number = Date.now()): AdvanceResult {
  const records = loadRecords();
  const record = records.find((r) => r.id === id) ?? null;
  if (!record) {
    return { ok: false, record: null, refusal: 'No record with that id in the current store.', state: readOpportunities(now) };
  }
  if (record.pipelineState !== 'RANKED') {
    return {
      ok: false, record,
      refusal: `RECOMMENDED is reachable only from RANKED; this record is ${record.pipelineState}.`,
      state: readOpportunities(now),
    };
  }
  const note =
    `Daniel marked RECOMMENDED by his own tap. Dimensions at tap time: ${dimensionsNote(record)}. ` +
    'Record stays UNVERIFIED; this is a record, not system advice.';
  const updated: OpportunityRecord = {
    ...record, pipelineState: 'RECOMMENDED', recommendedAt: now,
    updatedAt: now, lastAdvanceNote: note,
  };
  saveRecords(records.map((r) => (r.id === id ? updated : r)));
  appendHistory({ recordId: id, from: 'RANKED', to: 'RECOMMENDED', at: now, reason: 'NOT RECORDED', note });
  return { ok: true, record: updated, refusal: null, state: readOpportunities(now) };
}

/** Owner tap only: RECOMMENDED → PREPARED, the terminal
 * preparation summary. No execute/sign/send affordance, no
 * wallet address, no handoff link is created. */
export function prepareOpportunity(id: string, now: number = Date.now()): AdvanceResult {
  const records = loadRecords();
  const record = records.find((r) => r.id === id) ?? null;
  if (!record) {
    return { ok: false, record: null, refusal: 'No record with that id in the current store.', state: readOpportunities(now) };
  }
  if (record.pipelineState !== 'RECOMMENDED') {
    return {
      ok: false, record,
      refusal: `PREPARED is reachable only from RECOMMENDED; this record is ${record.pipelineState}.`,
      state: readOpportunities(now),
    };
  }
  const sim = loadSimulations().find((s) => s.id === record.simulationId) ?? null;
  const summary =
    `PREPARED / UNVERIFIED terminal summary. Record ${record.id} (${record.title}); ` +
    `simulation ${sim ? `${sim.id} SIMULATION_ONLY, NOT EXECUTED, assumptions ` +
      `${sim.inputs.amountAssumption} ${sim.inputs.currencyAssumption}, outcome UNKNOWN` : 'UNKNOWN'}; ` +
    `dimensions: ${dimensionsNote(record)}; dependencies: ` +
    `${record.dependencies.map((d) => `${d.name} ${d.state}`).join(' · ')}. ` +
    'Execution is Daniel\'s own hand elsewhere, under a separate decision. Nothing here executes, signs, or hands off.';
  const updated: OpportunityRecord = {
    ...record, pipelineState: 'PREPARED', preparedAt: now,
    preparationSummary: summary, updatedAt: now, lastAdvanceNote: summary,
  };
  saveRecords(records.map((r) => (r.id === id ? updated : r)));
  appendHistory({ recordId: id, from: 'RECOMMENDED', to: 'PREPARED', at: now, reason: 'NOT RECORDED', note: summary });
  return { ok: true, record: updated, refusal: null, state: readOpportunities(now) };
}

/** Honesty guard over a read state (checker surface): pipeline
 * ends at PREPARED with no EXECUTED stage anywhere, every
 * record UNVERIFIED with no return/APY/score field, counts
 * measured from shown records only, dispatch structurally 0. */
export function opportunitiesObservationViolations(
  state: OpportunitiesState = readOpportunities(),
): string[] {
  const bad: string[] = [];
  if (PIPELINE_TERMINAL !== 'PREPARED' ||
      PIPELINE_STAGES[PIPELINE_STAGES.length - 1] !== 'PREPARED' ||
      PIPELINE_STAGES.length !== 10)
    bad.push('pipeline-not-prepared-capped');
  if (state.dispatched !== 0 || DISPATCH_PER_RECORD !== 0) bad.push('dispatch-not-zero');
  if (state.execution !== 'DISABLED') bad.push('execution-not-disabled');
  let counted = 0;
  for (const stage of PIPELINE_STAGES) counted += state.counts[stage];
  if (counted !== state.records.length) bad.push('counts-not-measured-from-records');
  for (const r of state.records) {
    if (!isOpportunityRecord(r)) bad.push(`record-not-producible:${r.id}`);
  }
  for (const h of state.history) {
    if (!isPipelineHistoryEntry(h)) bad.push(`history-not-producible:${h.recordId}`);
  }
  return bad;
}

export function clearOpportunitiesSession(): void {
  storageDelete('records', RECORDS_KEY);
  storageDelete('records', RECORDS_KEY_V1);
  storageDelete('records', HISTORY_KEY);
  storageDelete('records', HISTORY_KEY_V1);
  clearSimulations();
}
