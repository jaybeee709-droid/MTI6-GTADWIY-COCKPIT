/* API fallback lane 18/20 — NREL stations (2026-12-26).
 *
 * Self-contained truth record + leg picker. No fetch, no keys, no
 * signup, no shared-file wiring: this module only describes the
 * fallback order and picks the next honest leg from caller-supplied
 * state. Nothing here connects a provider or claims live data.
 *
 * Primary:  NREL/NLR `nrel.stations` — NOT_CONNECTED (gateway leg +
 *           paste box wired Dec 26, no key yet, no dated probe).
 * Fallback: OpenChargeMap `openchargemap.poi` — NOT_CONNECTED (same
 *           Dec 26 state). It is also NARROWER than the primary:
 *           EV charging points only, not NREL's full alt-fuel station
 *           set. Its rows must never be relabelled as NREL stations
 *           or presented as covering non-EV fuels.
 * Terminal: NO_DATA stations. `stations: null`, never an empty list
 *           dressed up as "zero stations" — NO_DATA is not 0.
 *
 * Rate discipline: at >=80% of a leg's known quota, stop spending
 * that leg and move to the next one (nearLimit80). On HTTP 429 the
 * leg is HARD_STOP: no retry, no backoff loop, no hammering that
 * provider again in this run — move to the next leg or NO_DATA.
 * Execution is DISABLED and liveClaim is false throughout: station
 * observation only, never a transaction.
 */

export type LaneLegStatus = 'NOT_CONNECTED' | 'CONNECTED' | 'NO_DATA';
export type LaneLegRole = 'PRIMARY' | 'FALLBACK' | 'TERMINAL';

export interface ApiFallbackLeg {
  order: number;
  role: LaneLegRole;
  /** Provider id, or 'no-data' for the terminal leg. */
  id: string;
  provider: string | null;
  /** Gateway action name, or null for the terminal leg. */
  action: string | null;
  status: LaneLegStatus;
  /** True only when a dated measured probe has proven the leg. */
  usable: boolean;
  /** Env var NAME only — never a key value. Null for terminal. */
  keyEnvName: string | null;
  /** What this leg can honestly cover. */
  scope: string;
  note: string;
}

export const API_FALLBACK_LANE = {
  lane: 18,
  id: 'nrel',
  capability: 'alt-fuel / EV station observation',
  primary: {
    id: 'nrel',
    provider: 'NREL/NLR',
    action: 'nrel.stations',
    status: 'NOT_CONNECTED' as LaneLegStatus,
    keyEnvName: 'MTI6_NREL_API_KEY',
    scope: 'US+CA authoritative alt-fuel stations',
    nextTest:
      'Owner signup + key placement (app box first, or Netlify ' +
      'MTI6_NREL_API_KEY if chosen — one home only), then a dated ' +
      'measured nrel.stations probe before any connected claim.',
  },
  legs: [
    {
      order: 1,
      role: 'PRIMARY',
      id: 'nrel',
      provider: 'NREL/NLR',
      action: 'nrel.stations',
      status: 'NOT_CONNECTED',
      usable: false,
      keyEnvName: 'MTI6_NREL_API_KEY',
      scope: 'US+CA authoritative alt-fuel stations',
      note: 'Gateway leg + paste box wired Dec 26; no key yet, NOT_CONNECTED.',
    },
    {
      order: 2,
      role: 'FALLBACK',
      id: 'openchargemap',
      provider: 'OpenChargeMap',
      action: 'openchargemap.poi',
      status: 'NOT_CONNECTED',
      usable: false,
      keyEnvName: 'MTI6_OPENCHARGEMAP_API_KEY',
      scope: 'EV charging points only — narrower than NREL alt-fuel stations',
      note:
        'Gateway leg + paste box wired Dec 26; no key yet, NOT_CONNECTED. ' +
        'EV-only rows must never be relabelled as NREL stations or as ' +
        'covering non-EV fuels.',
    },
    {
      order: 3,
      role: 'TERMINAL',
      id: 'no-data',
      provider: null,
      action: null,
      status: 'NO_DATA',
      usable: false,
      keyEnvName: null,
      scope: 'NO_DATA stations',
      note: 'Honest end of the lane: stations stay null (NO_DATA), never 0.',
    },
  ] as ApiFallbackLeg[],
  /** Terminal payload shape when no leg is usable. */
  noData: { status: 'NO_DATA', stations: null },
  nearLimit80: {
    threshold: 0.8,
    action: 'STOP_THIS_LEG_SWITCH_TO_NEXT',
    note:
      'At >=80% of a leg\u2019s known quota, stop spending that leg ' +
      'before the limit is hit and move to the next leg or NO_DATA. ' +
      'Unknown quota is UNMEASURED, never treated as 0% used.',
  },
  on429: 'HARD_STOP_NO_RETRY_THIS_PROVIDER',
  on429Note:
    'HTTP 429 hard-stops that provider for this run: no retry, no ' +
    'backoff loop, no further requests to it. Move to the next leg ' +
    'or NO_DATA stations.',
  readOnly: true,
  execution: 'DISABLED',
  liveClaim: false,
} as const;

export interface PickNextLegState {
  /** Leg ids already tried and failed in this run. */
  failedIds?: readonly string[];
  /** Leg ids that returned HTTP 429 — hard-stopped, never retried. */
  rateLimitedIds?: readonly string[];
  /**
   * Fraction of known quota used per leg id (0..1). A leg at >=0.8
   * is skipped (nearLimit80). Missing entry = UNMEASURED, not 0.
   */
  usageRatioById?: Readonly<Record<string, number>>;
  /**
   * Caller-measured status overrides, e.g. after a dated probe
   * proves a leg CONNECTED. Without an override every provider leg
   * stays NOT_CONNECTED and the picker returns the NO_DATA terminal.
   */
  statusById?: Readonly<Record<string, LaneLegStatus>>;
}

/**
 * Pick the next honest leg: the first provider leg (in order) that
 * is proven CONNECTED, not failed, not 429-hard-stopped, and below
 * the 80% near-limit threshold. If none qualifies, return the
 * terminal NO_DATA leg — never a NOT_CONNECTED leg dressed as usable.
 */
export function pickNextLeg(state: PickNextLegState = {}): ApiFallbackLeg {
  const failed = new Set(state.failedIds ?? []);
  const stopped = new Set(state.rateLimitedIds ?? []);
  for (const leg of API_FALLBACK_LANE.legs) {
    if (leg.role === 'TERMINAL') return leg;
    const status = state.statusById?.[leg.id] ?? leg.status;
    if (status !== 'CONNECTED') continue;
    if (failed.has(leg.id) || stopped.has(leg.id)) continue;
    const usage = state.usageRatioById?.[leg.id];
    if (usage !== undefined && usage >= API_FALLBACK_LANE.nearLimit80.threshold) {
      continue;
    }
    return { ...leg, status, usable: true };
  }
  // Unreachable while the terminal leg exists; kept honest regardless.
  return API_FALLBACK_LANE.legs[API_FALLBACK_LANE.legs.length - 1];
}

/** Invariant check for this lane record. Empty array = sound. */
export function laneProblems(
  lane: typeof API_FALLBACK_LANE = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  if (lane.lane !== 18) problems.push(`lane must be 18, got ${lane.lane}`);
  if (lane.id !== 'nrel') problems.push(`id must be 'nrel', got '${lane.id}'`);
  if (lane.execution !== 'DISABLED') {
    problems.push(`execution must be DISABLED, got '${lane.execution}'`);
  }
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (lane.readOnly !== true) problems.push('readOnly must be true');
  if (lane.on429 !== 'HARD_STOP_NO_RETRY_THIS_PROVIDER') {
    problems.push(`on429 must hard-stop the provider, got '${lane.on429}'`);
  }
  if (lane.nearLimit80.threshold !== 0.8) {
    problems.push(`nearLimit80 threshold must be 0.8, got ${lane.nearLimit80.threshold}`);
  }
  if (lane.primary.action !== 'nrel.stations') {
    problems.push(`primary action must be nrel.stations, got '${lane.primary.action}'`);
  }
  if (lane.primary.status !== 'NOT_CONNECTED') {
    problems.push(`primary must stay NOT_CONNECTED until a dated probe, got '${lane.primary.status}'`);
  }
  const [first, second, last] = lane.legs;
  if (lane.legs.length !== 3) {
    problems.push(`expected 3 legs (primary, fallback, terminal), got ${lane.legs.length}`);
  }
  if (first?.id !== 'nrel' || first?.role !== 'PRIMARY') {
    problems.push('first leg must be the NREL primary');
  }
  if (second?.id !== 'openchargemap' || second?.action !== 'openchargemap.poi') {
    problems.push('second leg must be the OpenChargeMap POI fallback');
  }
  if (second?.status !== 'NOT_CONNECTED') {
    problems.push(`fallback must stay NOT_CONNECTED until a dated probe, got '${second?.status}'`);
  }
  if (last?.role !== 'TERMINAL' || last?.status !== 'NO_DATA' || last?.action !== null) {
    problems.push('last leg must be the NO_DATA terminal with no action');
  }
  lane.legs.forEach((leg, i) => {
    if (leg.order !== i + 1) problems.push(`leg ${leg.id} order must be ${i + 1}`);
    if (leg.status !== 'CONNECTED' && leg.usable) {
      problems.push(`leg ${leg.id} is ${leg.status} but marked usable`);
    }
    if (leg.keyEnvName !== null && !/^MTI6_[A-Z_]+$/.test(leg.keyEnvName)) {
      problems.push(`leg ${leg.id} keyEnvName must be an env NAME only`);
    }
  });
  if (lane.noData.status !== 'NO_DATA' || lane.noData.stations !== null) {
    problems.push('noData must be NO_DATA with stations null (never 0)');
  }
  return problems;
}
