/* Opportunity Scanner (v214) — the unified board the owner's
 * relayed design asked for (reconciliation:
 * OPPORTUNITY-SCANNER-RECONCILIATION-2026-11-24.md).
 *
 * One ranked board over everything the bots already find:
 * Money Radar signals + radar/opportunity candidates, each
 * entry tagged to a DEX and CEX World lane (the canonical 24
 * contents in js/worlds.js govern — lanes are those names).
 *
 * Ranking is by EVIDENCE DIMENSIONS ONLY — board state,
 * evidence count, source count, support status, freshness,
 * recency. This platform publishes NO composite opportunity
 * score (no 0–100, no Gold/Silver/Bronze): a score would be a
 * number the evidence does not carry. Candidates are
 * UNVERIFIED until Daniel's gate. The scanner never executes;
 * execution lives only in the Swap Desk's owner-sign flow.
 *
 * Wave 8 depth (observation integrity): stored records are not
 * trusted at read time. A candidate pipeline state past the cap
 * (EXECUTED and friends) is clamped to PREPARED and flagged in
 * its detail — never displayed as a stage; unrecognized states
 * read DISCOVERED. Board/freshness/support vocabularies are
 * whitelisted (bogus reads STALE/UNKNOWN, never HOT/LIVE),
 * evidence/source counts are finite non-negative or 0, and a
 * candidate with no recorded timestamp carries observedAt 0
 * (age UNKNOWN) instead of a fabricated "now" recency. */
import { loadSignals, boardStateAt, type MoneySignal } from './money-radar';
/* ScannerEntry + SCANNER_NO_DATA_LANES are single-homed in the
 * shared structured-depth contract (packages/knowledge-data,
 * mobile/tablet parity 2026-12-13) and re-exported here so
 * scanner callers keep their API. */
import {
  SCANNER_NO_DATA_LANES,
  clampOpportunityStage,
  type ScannerEntry,
} from './structured-depth';

export { SCANNER_NO_DATA_LANES, type ScannerEntry };

const PROJECT_LANES: [RegExp, string][] = [
  [/aave|compound|morpho|spark|euler|venus|kamino|marginfi/i, 'Lending'],
  [/lido|rocket|ether\.?fi|stakewise|frax/i, 'Staking'],
  [/uniswap|pancake|sushi|curve|balancer|raydium|aerodrome|velodrome|orca/i, 'Swaps'],
  [/yearn|beefy|convex|pendle/i, 'Yield Farming'],
];

export function laneForProject(name: string | null | undefined): string | null {
  if (!name) return null;
  for (const [re, lane] of PROJECT_LANES) if (re.test(name)) return lane;
  return null;
}

function laneForSignal(s: MoneySignal): string {
  if (s.radarType === 'Governance' || s.signalType === 'GOVERNANCE_PROPOSAL') return 'Governance';
  if (s.signalType === 'NEW_PROTOCOL') return 'Swaps';
  if (s.radarType === 'Market') return 'Trading';
  if (s.poolKey || /^(POOL_|TVL_|APY_|VOLUME_)/.test(s.signalType)) {
    return laneForProject(s.protocol) ?? laneForProject(s.entity) ?? 'Yield Farming';
  }
  return laneForProject(s.protocol) ?? 'Trading';
}

const STATE_WEIGHT: Record<string, number> = {
  HOT: 0, NEW: 1, GROWING: 2, READY_FOR_REVIEW: 3, DECLINING: 4, STALE: 5, EXPIRED: 6,
};

const BOARD_VOCAB = new Set([
  'HOT', 'NEW', 'GROWING', 'DECLINING', 'STALE', 'EXPIRED', 'READY_FOR_REVIEW',
]);
const FRESHNESS_VOCAB = new Set(['CURRENT', 'LIVE', 'CACHED', 'STALE', 'NO_DATA', 'UNKNOWN']);
const SUPPORT_VOCAB = new Set(['OBSERVED', 'SUPPORTED', 'STRONGLY SUPPORTED']);

function honestCount(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}
function honestBoard(v: unknown): string {
  const b = typeof v === 'string' ? v.trim().toUpperCase().replace(/ /g, '_') : '';
  return BOARD_VOCAB.has(b) ? b.replace(/_/g, ' ') : 'STALE';
}
function honestFreshness(v: unknown): string {
  const f = typeof v === 'string' ? v.trim().toUpperCase() : '';
  return FRESHNESS_VOCAB.has(f) ? f : 'UNKNOWN';
}
function honestSupport(v: unknown): string {
  const f = typeof v === 'string' ? v.trim().toUpperCase() : '';
  return SUPPORT_VOCAB.has(f) ? f : 'UNKNOWN';
}

interface OppLoose {
  id: string;
  title: string;
  pipelineState?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  radar?: {
    type?: string;
    boardState?: string;
    evidenceCount?: number;
    sourceCount?: number;
    supportStatus?: string;
    freshness?: string;
  };
  protocolRef?: { name?: string } | string;
  [k: string]: unknown;
}

function loadOpps(): OppLoose[] {
  try {
    const raw = localStorage.getItem('mti6_opportunities_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as OppLoose[]) : [];
  } catch {
    return [];
  }
}

/* Wave12 observation quarantine: a stored record carrying a
 * return/APY/score figure, a future-dated observation, or a
 * duplicate id is excluded and counted — never shown, never
 * repaired. Observation only; pipeline cap stays PREPARED. */
const FORBIDDEN_OBSERVATION_FIELDS = [
  'apy', 'apyPct', 'return', 'returnPct', 'expectedReturn',
  'earnings', 'score', 'confidence', 'canExecute',
] as const;
function carriesForbiddenFigure(rec: unknown): boolean {
  if (!rec || typeof rec !== 'object') return true;
  /* Wave31: deep — a figure nested in radar/evidence/meta
   * quarantines exactly like a top-level one (the relayed audit
   * already scanned deep; the stored-record path did not). */
  const found: string[] = [];
  deepForbiddenObservationFields(rec, '', found, new Set());
  return found.length > 0;
}

/* Wave31: a return figure in TEXT ("APY 42%", "12% yield") is a
 * figure even with no apy field — titles/details must not carry
 * what the field quarantine forbids. */
const FIGURE_TEXT = /\b(?:apy|return|yield|earnings)\b[^.]{0,24}?\d+(?:\.\d+)?\s*%|\d+(?:\.\d+)?\s*%\s*(?:apy|return|yield|earnings)\b/i;
function carriesFigureText(...texts: unknown[]): boolean {
  return texts.some((t) => typeof t === 'string' && FIGURE_TEXT.test(t));
}
export const OBSERVATION_FUTURE_SKEW_MS = 5 * 60_000;

export function scannerBoard(limit = 60): {
  entries: ScannerEntry[];
  laneCounts: Record<string, number>;
  signalCount: number;
  candidateCount: number;
  quarantinedCount: number;
} {
  const now = Date.now();
  const entries: ScannerEntry[] = [];
  const signals = loadSignals();
  let quarantinedCount = 0;
  const seenIds = new Set<string>();
  for (const s of signals) {
    if (carriesForbiddenFigure(s) || seenIds.has(`sig-${s.id}`) ||
        carriesFigureText(s.entity, Array.isArray(s.evidence) ? s.evidence[0] : null) ||
        (typeof s.observedAt === 'number' && s.observedAt > now + OBSERVATION_FUTURE_SKEW_MS)) {
      quarantinedCount += 1;
      continue;
    }
    seenIds.add(`sig-${s.id}`);
    const observedAt =
      typeof s.observedAt === 'number' && Number.isFinite(s.observedAt) && s.observedAt > 0
        ? s.observedAt
        : 0;
    entries.push({
      id: `sig-${s.id}`,
      kind: 'SIGNAL',
      title: `${s.entity}${s.asset ? ` · ${s.asset}` : ''} — ${s.signalType.replace(/_/g, ' ')}`,
      lane: laneForSignal(s),
      /* No attested observation time => STALE, never the stored
       * board claim; a bogus stored board reads STALE too. */
      boardState: observedAt === 0 ? 'STALE' : honestBoard(boardStateAt(s, now)),
      evidenceCount: honestCount(s.evidenceCount),
      sourceCount: honestCount(s.sourceCount),
      supportStatus: honestSupport(s.supportStatus),
      freshness: honestFreshness(s.freshness),
      observedAt,
      detail: Array.isArray(s.evidence) && typeof s.evidence[0] === 'string' ? s.evidence[0] : '',
      pipelineStage: 'DISCOVERED',
    });
  }
  let candidateCount = 0;
  for (const o of loadOpps()) {
    if (!o.radar || typeof o.id !== 'string' || typeof o.title !== 'string') continue;
    const recordedAtEarly = [o.updatedAt, o.createdAt].find(
      (v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0,
    );
    if (carriesForbiddenFigure(o) || seenIds.has(`opp-${o.id}`) ||
        carriesFigureText(o.title) ||
        (recordedAtEarly !== undefined && recordedAtEarly > now + OBSERVATION_FUTURE_SKEW_MS)) {
      quarantinedCount += 1;
      continue;
    }
    seenIds.add(`opp-${o.id}`);
    candidateCount += 1;
    const protoName =
      typeof o.protocolRef === 'object' && o.protocolRef ? o.protocolRef.name : undefined;
    /* Pipeline cap at the read boundary: a recorded state past
     * PREPARED clamps to PREPARED and is flagged; it is never
     * shown as EXECUTED (or any past-cap stage). */
    const { stage, cappedFrom } = clampOpportunityStage(o.pipelineState);
    const recordedAt = [o.updatedAt, o.createdAt].find(
      (v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0,
    );
    entries.push({
      id: `opp-${o.id}`,
      kind: 'CANDIDATE',
      title: o.title,
      lane: laneForProject(protoName) ?? laneForProject(o.title) ?? 'Yield Farming',
      boardState: o.radar.boardState === undefined ? 'READY FOR REVIEW' : honestBoard(o.radar.boardState),
      evidenceCount: honestCount(o.radar.evidenceCount),
      sourceCount: honestCount(o.radar.sourceCount),
      supportStatus: o.radar.supportStatus === undefined ? 'OBSERVED' : honestSupport(o.radar.supportStatus),
      freshness: honestFreshness(o.radar.freshness),
      /* No recorded timestamp => 0 (age UNKNOWN), never "now". */
      observedAt: recordedAt ?? 0,
      detail:
        `Pipeline: ${stage}` +
        (cappedFrom && stage === 'PREPARED'
          ? ' (recorded state past the PREPARED cap — capped, never EXECUTED)'
          : cappedFrom
            ? ' (unrecognized recorded state — reads DISCOVERED, never promoted)'
            : '') +
        ` · UNVERIFIED — advances only through Daniel's gate.` +
        (recordedAt ? '' : ' Recorded time UNKNOWN.'),
      pipelineStage: stage,
    });
  }
  entries.sort((a, b) => {
    const w = (STATE_WEIGHT[a.boardState.replace(/ /g, '_')] ?? 3) - (STATE_WEIGHT[b.boardState.replace(/ /g, '_')] ?? 3);
    if (w !== 0) return w;
    if (b.evidenceCount !== a.evidenceCount) return b.evidenceCount - a.evidenceCount;
    if (b.sourceCount !== a.sourceCount) return b.sourceCount - a.sourceCount;
    return b.observedAt - a.observedAt;
  });
  /* Wave31: limit is clamped honest (NaN/negative used to slice
   * silently wrong) and laneCounts describe the RETURNED board,
   * so lane sum == entries shown, never a hidden larger total. */
  const safeLimit = Number.isFinite(limit)
    ? Math.min(500, Math.max(0, Math.floor(limit)))
    : 0;
  const shown = entries.slice(0, safeLimit);
  const laneCounts: Record<string, number> = {};
  for (const e of shown) laneCounts[e.lane] = (laneCounts[e.lane] ?? 0) + 1;
  return { entries: shown, laneCounts, signalCount: signals.length, candidateCount, quarantinedCount };
}

/** Honesty guard over a scanner board (checker surface): no
 * entry past PREPARED, no EXECUTED stage, counts finite, and
 * board/freshness/support inside their vocabularies. */
export function scannerObservationViolations(
  board: ReturnType<typeof scannerBoard> = scannerBoard(),
): string[] {
  const bad: string[] = [];
  const seenEntryIds = new Set<string>();
  for (const e of board.entries) {
    if (seenEntryIds.has(e.id)) bad.push(`duplicate-entry:${e.id}`);
    seenEntryIds.add(e.id);
    if (typeof e.observedAt !== 'number' || !Number.isFinite(e.observedAt) || e.observedAt < 0)
      bad.push(`observedAt-invalid:${e.id}`);
    else if (e.observedAt > Date.now() + OBSERVATION_FUTURE_SKEW_MS)
      bad.push(`observedAt-future:${e.id}`);
    if (clampOpportunityStage(e.pipelineStage).cappedFrom !== null)
      bad.push(`stage-past-cap:${e.id}`);
    if (!BOARD_VOCAB.has(e.boardState.replace(/ /g, '_'))) bad.push(`board-vocab:${e.id}`);
    if (!FRESHNESS_VOCAB.has(e.freshness)) bad.push(`freshness-vocab:${e.id}`);
    if (!SUPPORT_VOCAB.has(e.supportStatus) && e.supportStatus !== 'UNKNOWN')
      bad.push(`support-vocab:${e.id}`);
    if (!Number.isFinite(e.evidenceCount) || e.evidenceCount < 0 ||
        !Number.isFinite(e.sourceCount) || e.sourceCount < 0)
      bad.push(`count-not-honest:${e.id}`);
    if ('return' in e || 'apy' in e || 'score' in e) bad.push(`forbidden-field:${e.id}`);
    if (carriesFigureText(e.title, e.detail)) bad.push(`figure-in-text:${e.id}`);
  }
  return bad;
}

export function scannerSummaryText(): string {
  const b = scannerBoard(5);
  const lanes = Object.entries(b.laneCounts)
    .sort((x, y) => y[1] - x[1])
    .map(([l, n]) => `${l} ${n}`)
    .join(' · ');
  const top = b.entries
    .map((e, i) => `${i + 1}. [${e.lane}] ${e.title} (${e.boardState}; evidence ${e.evidenceCount}, sources ${e.sourceCount}, ${e.supportStatus})`)
    .join(' ');
  return (
    `Opportunity Scanner — one board over everything the bots find: ${b.signalCount} radar signals, ${b.candidateCount} candidates. ` +
    (lanes ? `Lanes with live findings: ${lanes}. ` : 'No findings yet — run a Money Radar scan from Bot Operations. ') +
    (top ? `Top by evidence: ${top}. ` : '') +
    `Ranked by evidence dimensions only — this platform publishes no opportunity scores, and every candidate is UNVERIFIED until your gate. ` +
    `Lanes still NO_DATA (no source connected): ${SCANNER_NO_DATA_LANES.join(', ')}. The scanner discovers and ranks; it never executes — execution is the Swap Desk, signed by you.`
  );
}

/* ---------------- Wave16 relayed-entry audit ----------------
 * Wave12 quarantined stored signals/candidates at board-build
 * time. A relayed board (another surface/session handing entries
 * in) bypasses that build, so entries are re-audited whole:
 * return/APY/score/earnings figures nested anywhere, a pipeline
 * stage past the PREPARED cap, vocab outside board/freshness/
 * support, non-integer counts, future observation, duplicate id.
 * Observation only: this audit prepares nothing, caps at
 * PREPARED, and derives no return. */
export interface RelayedOpportunityAudit {
  checked: number;
  honestCount: number;
  quarantined: { index: number; reasons: string[] }[];
  pipelineCap: 'PREPARED';
  canExecute: false;
  observationOnly: true;
}

function deepForbiddenObservationFields(value: unknown, path: string, out: string[], seen: Set<object>): void {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((v, i) => deepForbiddenObservationFields(v, `${path}[${i}]`, out, seen));
    return;
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if ((FORBIDDEN_OBSERVATION_FIELDS as readonly string[]).includes(k) &&
        v !== undefined && v !== null && v !== false)
      out.push(`forbidden-figure:${path ? `${path}.` : ''}${k}`);
    deepForbiddenObservationFields(v, path ? `${path}.${k}` : k, out, seen);
  }
}

export function auditRelayedOpportunityEntries(
  entries: readonly unknown[],
  now = Date.now(),
): RelayedOpportunityAudit {
  const quarantined: { index: number; reasons: string[] }[] = [];
  const seenIds = new Set<string>();
  entries.forEach((raw, index) => {
    const reasons: string[] = [];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      quarantined.push({ index, reasons: ['not-a-record'] });
      return;
    }
    const e = raw as Record<string, unknown>;
    deepForbiddenObservationFields(raw, '', reasons, new Set());
    if (typeof e.id !== 'string' || !e.id.trim()) reasons.push('id-missing');
    else if (seenIds.has(e.id)) reasons.push('duplicate-id');
    else seenIds.add(e.id);
    if (typeof e.title !== 'string' || !e.title.trim()) reasons.push('title-missing');
    if (carriesFigureText(e.title, e.detail)) reasons.push('figure-in-text');
    if (clampOpportunityStage(e.pipelineStage as string | undefined).cappedFrom !== null ||
        (typeof e.pipelineStage === 'string' && e.pipelineStage !== clampOpportunityStage(e.pipelineStage).stage))
      reasons.push('stage-past-prepared-cap');
    if (typeof e.boardState !== 'string' || !BOARD_VOCAB.has(e.boardState.replace(/ /g, '_')))
      reasons.push('board-vocab');
    if (typeof e.freshness !== 'string' || !FRESHNESS_VOCAB.has(e.freshness))
      reasons.push('freshness-vocab');
    if (typeof e.supportStatus !== 'string' ||
        (!SUPPORT_VOCAB.has(e.supportStatus) && e.supportStatus !== 'UNKNOWN'))
      reasons.push('support-vocab');
    for (const f of ['evidenceCount', 'sourceCount'] as const)
      if (typeof e[f] !== 'number' || !Number.isInteger(e[f]) || (e[f] as number) < 0)
        reasons.push(`${f}-not-a-count`);
    if (typeof e.observedAt !== 'number' || !Number.isFinite(e.observedAt) || e.observedAt < 0)
      reasons.push('observedAt-invalid');
    else if (e.observedAt > now + OBSERVATION_FUTURE_SKEW_MS)
      reasons.push('observedAt-future');
    if (reasons.length) quarantined.push({ index, reasons });
  });
  return {
    checked: entries.length,
    honestCount: entries.length - quarantined.length,
    quarantined, pipelineCap: 'PREPARED', canExecute: false, observationOnly: true,
  };
}
