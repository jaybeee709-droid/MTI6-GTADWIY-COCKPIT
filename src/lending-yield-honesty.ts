/* lending-yield-honesty.ts — Wave 8 W8-3 lending/yield honesty slice.
 *
 * One pure guard shared by every lending/yield surface so the rules
 * cannot drift per panel:
 *
 *  - A rate is OBSERVED only when a connected source reported it,
 *    with its source name and fetch time attached. Anything else is
 *    NOT_CONNECTED (no source wired) or NO_DATA (source wired but
 *    answered without the figure) — the two labels are never swapped.
 *  - NOT_CONNECTED / NO_DATA rows carry NO APY and NO earnings
 *    figure. A figure is never derived for them: not from a supply
 *    rate, not from pool APY × a balance, not from TVL, not from a
 *    neighbouring protocol. Crypto earning rates (what Daniel would
 *    personally earn) stay NOT_CONNECTED — no wallet/position is on
 *    record, so personal earnings are UNKNOWN, never $0 and never
 *    projected from an observed pool APY.
 *  - Observation only: canExecute is false on every row this module
 *    describes. Showing a rate prepares nothing and executes nothing.
 *  - Provenance/freshness labels are exact: freshness is read from
 *    the observation status verbatim (LIVE/CACHED → CURRENT, STALE →
 *    STALE, anything else → UNKNOWN), never assumed CURRENT.
 *  - Garbage is excluded, not repaired: a negative, non-finite, or
 *    over-cap APY is dropped (or read as NO_DATA on a side leg),
 *    never clamped into a plausible-looking number. The 500% cap
 *    matches the Beefy precedent (live-data-tier1.ts).
 *
 * Pure: no fetch, no storage, no taxonomy, no execution path.
 */

/** APY sanity cap in PERCENT (500%). Above this the source row is
 *  garbage and is excluded, never displayed. */
export const MAX_YIELD_PCT = 500;

/** True only for a finite APY percent inside [0, MAX_YIELD_PCT]. */
export function isSaneYieldPct(v: number | null | undefined): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= MAX_YIELD_PCT;
}

/** The value when sane, otherwise null (= NO_DATA on that leg).
 *  Never clamps, never substitutes a neighbouring figure. */
export function saneYieldPctOrNull(v: number | null | undefined): number | null {
  return isSaneYieldPct(v) ? v : null;
}

/** Decimal rate (0.0543) → percent (5.43) when sane, else null. */
export function saneDecimalToPctOrNull(v: number | null | undefined): number | null {
  if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  return saneYieldPctOrNull(v * 100);
}

export type YieldRateState = 'OBSERVED' | 'NOT_CONNECTED' | 'NO_DATA';

export interface YieldRateRow {
  id: string;
  label: string;
  state: YieldRateState;
  /** Percent, source-reported. Null unless state is OBSERVED. */
  apyPct: number | null;
  /** Personal earnings figure. Always null here: crypto earning
   *  rates are NOT_CONNECTED, so no earnings figure is derived. */
  earnings: number | null;
  /** Source name. Required (non-empty) for OBSERVED rows. */
  source: string | null;
  /** Fetch time (ms epoch). Required for OBSERVED rows. */
  fetchedAt: number | null;
  /** Rate window label, e.g. 'CURRENT' | '24H AVG'. Required for
   *  OBSERVED rows so a window is never silently assumed. */
  window: string | null;
  observationOnly: true;
  canExecute: false;
}

/** Build a NOT_CONNECTED row: no source wired, no figure, ever. */
export function notConnectedYieldRow(id: string, label: string, reason: string): YieldRateRow & { reason: string } {
  return {
    id,
    label,
    state: 'NOT_CONNECTED',
    apyPct: null,
    earnings: null,
    source: null,
    fetchedAt: null,
    window: null,
    observationOnly: true,
    canExecute: false,
    reason,
  };
}

/** Crypto earning legs with no connected source. Each reads
 *  NOT_CONNECTED with no APY/earnings figure derived — pool APY
 *  observations elsewhere on the surface never fill these in. */
export const CRYPTO_EARNING_NOT_CONNECTED = [
  notConnectedYieldRow(
    'personal-crypto-earnings',
    'Personal crypto earnings',
    'No wallet or position is on record; earnings are UNKNOWN, never derived from pool APY and never $0.',
  ),
  notConnectedYieldRow(
    'incentive-emissions',
    'Incentive emission / reward-token rate',
    'The yields feed carries no reward-emission fields here; no reward rate is derived from pool APY.',
  ),
  notConnectedYieldRow(
    'restaking-earning-rate',
    'Restaking earning rate (EigenLayer / Babylon)',
    'EigenLayer and Babylon do not appear in the yields source; they stay NOT_CONNECTED, never estimated.',
  ),
  notConnectedYieldRow(
    'uncovered-borrow-rates',
    'Borrow rates — Aave / Compound / Sky / SparkLend',
    'No keyless borrow-rate source is wired; borrow APYs are never derived from supply APYs.',
  ),
] as const;

/** Exact freshness from an observation status. LIVE and CACHED are
 *  CURRENT (CACHED still carries its fetchedAt on the chip); STALE
 *  stays STALE; NO_DATA or anything unrecognised is UNKNOWN —
 *  freshness is never upgraded by assumption. */
export function freshnessFromObsStatus(status: string): 'CURRENT' | 'STALE' | 'UNKNOWN' {
  if (status === 'LIVE' || status === 'CACHED') return 'CURRENT';
  if (status === 'STALE') return 'STALE';
  return 'UNKNOWN';
}

/** Display text for a row's rate. NOT_CONNECTED / NO_DATA render
 *  their exact state label — never a number, never $0, never '—'
 *  that could be read as zero. An OBSERVED row whose figure or
 *  provenance is incomplete degrades to NO_DATA rather than
 *  showing an unprovenanced number. */
export function yieldRateDisplay(row: YieldRateRow): string {
  if (row.state === 'NOT_CONNECTED') return 'NOT_CONNECTED';
  if (row.state === 'NO_DATA') return 'NO_DATA';
  if (
    !isSaneYieldPct(row.apyPct) ||
    !row.source || !row.source.trim() ||
    row.fetchedAt === null || !Number.isFinite(row.fetchedAt) ||
    row.fetchedAt <= 0 || row.fetchedAt > Date.now() ||
    !row.window || !row.window.trim()
  ) {
    return 'NO_DATA';
  }
  return `${row.apyPct.toFixed(2)}%`;
}

/** Checker: every honesty violation in a set of yield rows.
 *  Empty array = honest. Used by the W8-3 checker test and
 *  available to any surface that assembles rows. */
export function checkYieldHonesty(rows: readonly YieldRateRow[]): string[] {
  const bad: string[] = [];
  const seenIds = new Set<string>();
  for (const r of rows) {
    if (!r.id || !r.id.trim()) bad.push('row without id');
    else if (seenIds.has(r.id)) bad.push(`${r.id}: duplicate row id`);
    seenIds.add(r.id);
    if (!['OBSERVED', 'NOT_CONNECTED', 'NO_DATA'].includes(r.state))
      bad.push(`${r.id}: state outside vocabulary (${String(r.state)})`);
    if (r.canExecute !== false) bad.push(`${r.id}: execution not disabled`);
    if (r.observationOnly !== true) bad.push(`${r.id}: not observation-only`);
    if (r.earnings !== null) bad.push(`${r.id}: earnings figure derived (crypto earning rates are NOT_CONNECTED)`);
    if (r.state === 'NOT_CONNECTED' || r.state === 'NO_DATA') {
      if (r.apyPct !== null) bad.push(`${r.id}: ${r.state} row carries an APY figure`);
      if (r.fetchedAt !== null) bad.push(`${r.id}: ${r.state} row carries a fetch time for a figure it does not have`);
      if (r.window !== null) bad.push(`${r.id}: ${r.state} row carries a rate window for a figure it does not have`);
    } else {
      if (!isSaneYieldPct(r.apyPct)) bad.push(`${r.id}: OBSERVED without a sane APY`);
      if (!r.source || !r.source.trim()) bad.push(`${r.id}: OBSERVED without a source label`);
      if (r.fetchedAt === null || !Number.isFinite(r.fetchedAt) || r.fetchedAt <= 0)
        bad.push(`${r.id}: OBSERVED without a valid fetch time`);
      else if (r.fetchedAt > Date.now())
        bad.push(`${r.id}: OBSERVED fetch time is in the future — not evidence`);
      if (!r.window || !r.window.trim()) bad.push(`${r.id}: OBSERVED without a window label`);
    }
  }
  return bad;
}

/* ---------------- Wave16 relayed yield-row audit ----------------
 * checkYieldHonesty trusts the row shape. Relayed rows are
 * re-audited as unknown: earnings/APY figures nested anywhere,
 * canExecute/observationOnly not exactly false/true, and the
 * Wave8 row rules via checkYieldHonesty once shape holds.
 * Crypto earning rates stay NOT_CONNECTED; no APY is derived,
 * clamped, or filled from a neighbouring row. */
export interface RelayedYieldAudit {
  checked: number;
  honestCount: number;
  quarantined: { index: number; reasons: string[] }[];
  canExecute: false;
  observationOnly: true;
  cryptoEarningState: 'NOT_CONNECTED';
}

export function auditRelayedYieldRows(rows: readonly unknown[]): RelayedYieldAudit {
  const quarantined: { index: number; reasons: string[] }[] = [];
  const shapeOk: YieldRateRow[] = [];
  const shapeIndex: number[] = [];
  rows.forEach((raw, index) => {
    const reasons: string[] = [];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      quarantined.push({ index, reasons: ['not-a-record'] });
      return;
    }
    const r = raw as Record<string, unknown>;
    const walk = (v: unknown, path: string, seen: Set<object>): void => {
      if (!v || typeof v !== 'object' || seen.has(v)) return;
      seen.add(v);
      if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${path}[${i}]`, seen)); return; }
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        if ((k === 'earnings' || k === 'expectedReturn' || k === 'returnPct') &&
            x !== null && x !== undefined)
          reasons.push(`derived-figure:${path ? `${path}.` : ''}${k}`);
        if (k === 'canExecute' && x !== false) reasons.push('canExecute-not-false');
        if (k === 'observationOnly' && x !== true) reasons.push('observationOnly-not-true');
        walk(x, path ? `${path}.${k}` : k, seen);
      }
    };
    walk(raw, '', new Set());
    if (typeof r.id !== 'string' || typeof r.label !== 'string' ||
        typeof r.state !== 'string' || !('apyPct' in r) || !('source' in r) ||
        !('fetchedAt' in r) || !('window' in r))
      reasons.push('row-shape-incomplete');
    if (reasons.length) quarantined.push({ index, reasons });
    else { shapeOk.push(raw as YieldRateRow); shapeIndex.push(index); }
  });
  const rowViolations = checkYieldHonesty(shapeOk);
  if (rowViolations.length) {
    /* Attribute each violation to its row id prefix when present;
     * unattributed violations quarantine the whole shape-ok set
     * rather than letting a forged row ride along. */
    const byId = new Map<string, string[]>();
    for (const v of rowViolations) {
      const id = v.split(':')[0];
      byId.set(id, [...(byId.get(id) ?? []), v]);
    }
    shapeOk.forEach((row, i) => {
      const reasons = byId.get(row.id) ?? [];
      if (reasons.length) quarantined.push({ index: shapeIndex[i], reasons });
    });
    const attributed = new Set([...byId.keys()]);
    if (rowViolations.some((v) => !shapeOk.some((r) => r.id === v.split(':')[0]) || !attributed.has(v.split(':')[0])))
      for (let i = 0; i < shapeOk.length; i++)
        if (!quarantined.some((q) => q.index === shapeIndex[i]))
          quarantined.push({ index: shapeIndex[i], reasons: ['row-honesty-violation-unattributed'] });
  }
  quarantined.sort((a, b) => a.index - b.index);
  return {
    checked: rows.length,
    honestCount: rows.length - quarantined.length,
    quarantined, canExecute: false, observationOnly: true,
    cryptoEarningState: 'NOT_CONNECTED',
  };
}
