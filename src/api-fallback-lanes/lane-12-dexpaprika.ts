/* API fallback lane 12/20 — DexPaprika (observation only).
 *
 * Self-contained lane record: no imports, no network call, no env
 * value read, no key material, no signup. KEY_STORED is not
 * connected and is not a live claim. Fallback order:
 *   DexPaprika (dexpaprika.token, KEY_STORED)
 *   -> GeckoTerminal (keyless, CANDIDATE_NOT_CONNECTED)
 *   -> sovereign price chain leg (CANDIDATE_NOT_CONNECTED)
 *   -> NO_DATA (terminal; never a fabricated price, never zero)
 * Near-limit (80%) switches to the next leg before exhaustion.
 * An actual 429 is a HARD_STOP for the lane: no retry, no
 * fallback bypass. Execution is DISABLED throughout.
 */

export type ApiFallbackLegState =
  | 'KEY_STORED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'NO_DATA';

export interface ApiFallbackLeg {
  order: number;
  id: string;
  provider: string;
  /** Gateway action name, or null when no action is wired. */
  action: string | null;
  state: ApiFallbackLegState;
  keyMode: 'KEY_STORED' | 'KEYLESS' | 'INTERNAL' | 'NONE';
  /** Env NAME only (never a value), or null. */
  envName: string | null;
  observationOnly: true;
  execution: 'DISABLED';
  liveClaim: false;
  terminal: boolean;
  note: string;
}

export interface PickNextLegOptions {
  /** HTTP status from the current leg, when known. 429 hard-stops. */
  status?: number;
  /** Failure reason label; '429' / 'RATE_LIMITED' hard-stop. */
  reason?: string;
  /** Leg ids already failed/exhausted in this run; skipped. */
  failedIds?: Iterable<string>;
  /** Fraction of the current leg's quota used, 0..1, when known. */
  usageRatio?: number;
}

export const API_FALLBACK_LANE = {
  lane: 12,
  of: 20,
  id: 'dexpaprika',
  primary: 'dexpaprika.token',
  primaryProvider: 'DexPaprika',
  primaryState: 'KEY_STORED' as ApiFallbackLegState,
  observationOnly: true,
  execution: 'DISABLED',
  liveClaim: false,
  nearLimit80: {
    threshold: 0.8,
    thresholdPercent: 80,
    action: 'SWITCH_TO_NEXT_LEG',
    note: 'At >=80% of the current leg quota, move to the next leg before exhaustion; do not wait for a 429.',
  },
  on429: {
    action: 'HARD_STOP',
    retry: false,
    fallbackBypass: false,
    terminalState: 'NO_DATA',
    note: 'HTTP 429 hard-stops the whole lane for this run: no retry, no switching legs to bypass the limit, result is NO_DATA.',
  },
  legs: [
    {
      order: 0,
      id: 'dexpaprika',
      provider: 'DexPaprika',
      action: 'dexpaprika.token',
      state: 'KEY_STORED',
      keyMode: 'KEY_STORED',
      envName: 'MTI6_DEXPAPRIKA_API_KEY',
      observationOnly: true,
      execution: 'DISABLED',
      liveClaim: false,
      terminal: false,
      note: 'Primary. Key stored in Netlify (2026-12-24); KEY_STORED is not connected, not tested live here, no live claim.',
    },
    {
      order: 1,
      id: 'geckoterminal',
      provider: 'GeckoTerminal',
      action: null,
      state: 'CANDIDATE_NOT_CONNECTED',
      keyMode: 'KEYLESS',
      envName: null,
      observationOnly: true,
      execution: 'DISABLED',
      liveClaim: false,
      terminal: false,
      note: 'Keyless fallback candidate only; not connected, no action wired, no live claim.',
    },
    {
      order: 2,
      id: 'sovereign-price-chain',
      provider: 'Sovereign price chain',
      action: null,
      state: 'CANDIDATE_NOT_CONNECTED',
      keyMode: 'INTERNAL',
      envName: null,
      observationOnly: true,
      execution: 'DISABLED',
      liveClaim: false,
      terminal: false,
      note: 'Internal sovereign price chain leg; candidate only in this lane, observation only, no live claim.',
    },
    {
      order: 3,
      id: 'no-data',
      provider: 'NO_DATA',
      action: null,
      state: 'NO_DATA',
      keyMode: 'NONE',
      envName: null,
      observationOnly: true,
      execution: 'DISABLED',
      liveClaim: false,
      terminal: true,
      note: 'Terminal: report NO_DATA. Never fabricate a price and never report NO_DATA as zero.',
    },
  ] as ApiFallbackLeg[],
} as const;

/** True when usage has reached the 80% near-limit switch point. */
export function shouldSwitchNearLimit(usageRatio: number): boolean {
  return Number.isFinite(usageRatio)
    && usageRatio >= API_FALLBACK_LANE.nearLimit80.threshold;
}

/** Execution is disabled by design in this lane, always. */
export function canExecuteApiFallbackLane12(): false {
  return false;
}

function isHardStop(options: PickNextLegOptions): boolean {
  return options.status === 429
    || options.reason === '429'
    || options.reason === 'RATE_LIMITED'
    || options.reason === 'HARD_STOP';
}

/**
 * Next leg after `current` (leg id, order index, or null/undefined
 * to start at the primary), skipping failedIds. Returns the
 * terminal NO_DATA leg when real legs are exhausted, and null
 * after the terminal leg, for an unknown current leg, or on a
 * 429 hard stop (no retry, no fallback bypass).
 */
export function pickNextLeg(
  current?: string | number | null,
  options: PickNextLegOptions = {},
): ApiFallbackLeg | null {
  if (isHardStop(options)) return null;
  const legs = API_FALLBACK_LANE.legs;
  let start: number;
  if (current === null || current === undefined) {
    start = 0;
  } else if (typeof current === 'number') {
    if (!Number.isInteger(current) || current < 0 || current >= legs.length) return null;
    start = current + 1;
  } else {
    const idx = legs.findIndex((leg) => leg.id === current);
    if (idx < 0) return null;
    start = idx + 1;
  }
  const failed = new Set(options.failedIds ?? []);
  for (let i = start; i < legs.length; i += 1) {
    const leg = legs[i];
    if (leg.terminal) return leg;
    if (!failed.has(leg.id)) return leg;
  }
  return null;
}

/** Invariant check; returns problem strings, [] when clean. */
export function laneProblems(
  lane: typeof API_FALLBACK_LANE = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  if (lane.lane !== 12) problems.push('lane must be 12');
  if (lane.id !== 'dexpaprika') problems.push('id must be dexpaprika');
  if (lane.primary !== 'dexpaprika.token') problems.push('primary must be dexpaprika.token');
  if (lane.primaryState !== 'KEY_STORED') problems.push('primaryState must be KEY_STORED');
  if (lane.execution !== 'DISABLED') problems.push('execution must be DISABLED');
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (lane.observationOnly !== true) problems.push('observationOnly must be true');
  if (lane.nearLimit80?.threshold !== 0.8) problems.push('nearLimit80 threshold must be 0.8');
  if (lane.nearLimit80?.action !== 'SWITCH_TO_NEXT_LEG') {
    problems.push('nearLimit80 action must be SWITCH_TO_NEXT_LEG');
  }
  if (lane.on429?.action !== 'HARD_STOP') problems.push('on429 action must be HARD_STOP');
  if (lane.on429?.retry !== false) problems.push('on429 retry must be false');
  if (lane.on429?.fallbackBypass !== false) problems.push('on429 fallbackBypass must be false');

  const legs = lane.legs ?? [];
  const expected: Array<[string, ApiFallbackLegState]> = [
    ['dexpaprika', 'KEY_STORED'],
    ['geckoterminal', 'CANDIDATE_NOT_CONNECTED'],
    ['sovereign-price-chain', 'CANDIDATE_NOT_CONNECTED'],
    ['no-data', 'NO_DATA'],
  ];
  if (legs.length !== expected.length) {
    problems.push(`legs must have ${expected.length} entries`);
  }
  const seen = new Set<string>();
  legs.forEach((leg, i) => {
    if (seen.has(leg.id)) problems.push(`duplicate leg id ${leg.id}`);
    seen.add(leg.id);
    if (leg.order !== i) problems.push(`leg ${leg.id} order must be ${i}`);
    if (expected[i] && (leg.id !== expected[i][0] || leg.state !== expected[i][1])) {
      problems.push(`leg ${i} must be ${expected[i][0]} ${expected[i][1]}`);
    }
    if (leg.execution !== 'DISABLED') problems.push(`leg ${leg.id} execution must be DISABLED`);
    if (leg.liveClaim !== false) problems.push(`leg ${leg.id} liveClaim must be false`);
    if (leg.observationOnly !== true) problems.push(`leg ${leg.id} must be observationOnly`);
    if (leg.terminal !== (leg.state === 'NO_DATA')) {
      problems.push(`leg ${leg.id} terminal must match NO_DATA state`);
    }
  });
  const gecko = legs.find((leg) => leg.id === 'geckoterminal');
  if (gecko && gecko.keyMode !== 'KEYLESS') problems.push('geckoterminal must be KEYLESS');
  const primary = legs[0];
  if (primary && primary.action !== 'dexpaprika.token') {
    problems.push('primary leg action must be dexpaprika.token');
  }
  return problems;
}
