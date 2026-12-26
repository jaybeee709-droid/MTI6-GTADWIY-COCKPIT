/* MTI6 API fallback lane 14/20 — Relay quote (observation only).
 *
 * Self-contained lane record: no imports, no fetch, no signup, no
 * key values (env NAMES only), no execution. It only declares the
 * ordered fallback chain and the pure chooser/validator over it.
 *
 * Chain (honest states on record, 2026-12-26):
 *   1. Relay  relay.quote  NOT_CONNECTED — signup blocked on a
 *      human checkbox; no key stored, handler answers
 *      NOT_CONFIGURED. Quote observation only if ever connected.
 *   2. LI.FI  lifi.quote   KEY_STORED — key stored is NOT
 *      connected: KEY_STORED -> BACKEND_CONFIGURED ->
 *      CONNECTION_TESTED -> PROVIDER_AVAILABLE -> routing
 *      authorized. Not usable until a dated probe passes.
 *   3. Socket (Bungee)     CANDIDATE — REQUEST_ACCESS on record,
 *      no handler wired, no key. Candidate only, never usable.
 *   4. NO_DATA             terminal — honest empty result.
 *      NO_DATA is never 0, never a fabricated quote.
 *
 * No leg is usable today, so pickNextLeg() honestly returns
 * NO_DATA. Execution DISABLED, liveClaim false, money OWNER_ONLY.
 * Any DEX/execution flip needs the owner's specific ruling.
 * DeepSeek is REVOKED and absent. */

export type LaneLegStatus =
  | 'NOT_CONNECTED'
  | 'KEY_STORED'
  | 'CANDIDATE'
  | 'CONFIGURED_UNTESTED'
  | 'RECORDED_LIVE'
  | 'NO_DATA';

export type LaneLegRole = 'PRIMARY' | 'FALLBACK' | 'CANDIDATE' | 'TERMINAL';

export interface ApiFallbackLeg {
  /** 1-based position in the fallback chain. */
  order: number;
  id: string;
  provider: string;
  /** Gateway action name, or null for the terminal NO_DATA leg. */
  action: string | null;
  role: LaneLegRole;
  status: LaneLegStatus;
  /** True only when a dated measurement makes the leg callable.
   *  KEY_STORED / CANDIDATE / NOT_CONNECTED are never usable. */
  usableNow: boolean;
  observationOnly: true;
  /** Env NAMES only, never values; [] = none. */
  keyEnvNames: string[];
  blocker: string;
  nextStep: string;
}

export interface ApiFallbackLane {
  lane: 14;
  id: 'relay';
  capability: 'cross-chain quote observation';
  observationOnly: true;
  execution: 'DISABLED';
  liveClaim: false;
  primary: ApiFallbackLeg;
  legs: ApiFallbackLeg[];
  terminal: 'NO_DATA';
  nearLimit80: {
    thresholdPercent: 80;
    action: 'PREFER_NEXT_LEG_BEFORE_LIMIT';
    /** Unknown quota stays UNKNOWN (null); never assumed 0/full. */
    unknownQuota: 'UNKNOWN';
    note: string;
  };
  on429: {
    action: 'HARD_STOP';
    scope: 'PROVIDER';
    retry: 'NEVER_SAME_PROVIDER_THIS_RUN';
    fallthrough: 'NEXT_LEG_OR_NO_DATA';
    note: string;
  };
}

const LEGS: ApiFallbackLeg[] = [
  {
    order: 1,
    id: 'relay',
    provider: 'Relay',
    action: 'relay.quote',
    role: 'PRIMARY',
    status: 'NOT_CONNECTED',
    usableNow: false,
    observationOnly: true,
    keyEnvNames: ['MTI6_RELAY_API_KEY'],
    blocker:
      'NOT_CONNECTED: signup blocked on a human checkbox; no key ' +
      'stored, gateway handler answers NOT_CONFIGURED.',
    nextStep:
      'Owner completes the human checkbox / signup, key placed by ' +
      'env NAME only, then one dated relay.quote probe; quote only.',
  },
  {
    order: 2,
    id: 'lifi',
    provider: 'LI.FI',
    action: 'lifi.quote',
    role: 'FALLBACK',
    status: 'KEY_STORED',
    usableNow: false,
    observationOnly: true,
    keyEnvNames: ['MTI6_LIFI_API_KEY'],
    blocker:
      'KEY_STORED is not connected and not connection-tested; ' +
      'no dated passing lifi.quote probe on record.',
    nextStep:
      'Verify env NAME presence, then one dated lifi.quote probe ' +
      '(quote only, transactionRequest dropped).',
  },
  {
    order: 3,
    id: 'socket',
    provider: 'Socket (Bungee)',
    action: null,
    role: 'CANDIDATE',
    status: 'CANDIDATE',
    usableNow: false,
    observationOnly: true,
    keyEnvNames: ['MTI6_SOCKET_API_KEY'],
    blocker:
      'Candidate only: REQUEST_ACCESS on record, affiliate ' +
      'approval pending, no handler wired, no key stored.',
    nextStep:
      'Affiliate approval first, then handler + dated quote ' +
      'probe; quote only. Never silently promoted to usable.',
  },
  {
    order: 4,
    id: 'no-data',
    provider: 'NO_DATA',
    action: null,
    role: 'TERMINAL',
    status: 'NO_DATA',
    usableNow: false,
    observationOnly: true,
    keyEnvNames: [],
    blocker: 'Terminal honest empty result when no leg is usable.',
    nextStep: 'Report NO_DATA; never fabricate a quote or a zero.',
  },
];

export const API_FALLBACK_LANE: ApiFallbackLane = {
  lane: 14,
  id: 'relay',
  capability: 'cross-chain quote observation',
  observationOnly: true,
  execution: 'DISABLED',
  liveClaim: false,
  primary: LEGS[0],
  legs: LEGS,
  terminal: 'NO_DATA',
  nearLimit80: {
    thresholdPercent: 80,
    action: 'PREFER_NEXT_LEG_BEFORE_LIMIT',
    unknownQuota: 'UNKNOWN',
    note:
      'At >=80% of a known quota, prefer the next usable leg ' +
      'before the limit is hit; if every usable leg is >=80%, ' +
      'pick the least-used one. Unknown quota is UNKNOWN, ' +
      'never treated as 0% or 100%.',
  },
  on429: {
    action: 'HARD_STOP',
    scope: 'PROVIDER',
    retry: 'NEVER_SAME_PROVIDER_THIS_RUN',
    fallthrough: 'NEXT_LEG_OR_NO_DATA',
    note:
      'A 429 hard-stops that provider for the rest of the run: ' +
      'no retry, no hammering, no alternate endpoint for the ' +
      'same provider. Fall through to the next leg or NO_DATA.',
  },
};

export interface PickNextLegState {
  /** Percent of known quota used per leg id; null/absent = UNKNOWN. */
  usedPercentByLegId?: Record<string, number | null | undefined>;
  /** Leg ids that returned 429 this run: hard-stopped, skipped. */
  hardStoppedLegIds?: readonly string[];
  /** Leg ids already tried/exhausted this run: skipped. */
  exhaustedLegIds?: readonly string[];
}

export interface PickNextLegResult {
  leg: ApiFallbackLeg | null;
  state: 'LEG_SELECTED' | 'NO_DATA';
  reason:
    | 'FIRST_USABLE_BELOW_NEAR_LIMIT'
    | 'ALL_USABLE_NEAR_LIMIT_LEAST_USED'
    | 'NO_USABLE_LEG';
}

/** Pure chooser over the declared chain. A leg is eligible only
 *  when usableNow, not hard-stopped (429), and not exhausted.
 *  Among eligible legs, those below the 80% near-limit threshold
 *  (or with UNKNOWN quota) win in chain order; if all eligible
 *  legs are >=80%, the least-used one is picked. No eligible leg
 *  means honest NO_DATA — never a KEY_STORED/CANDIDATE leg.
 *  `legs` is injectable so future measured states can be tested
 *  without falsifying today's record. */
export function pickNextLeg(
  state: PickNextLegState = {},
  legs: readonly ApiFallbackLeg[] = API_FALLBACK_LANE.legs,
): PickNextLegResult {
  const stopped = new Set(state.hardStoppedLegIds ?? []);
  const exhausted = new Set(state.exhaustedLegIds ?? []);
  const used = state.usedPercentByLegId ?? {};
  const threshold = API_FALLBACK_LANE.nearLimit80.thresholdPercent;

  const eligible = legs.filter(
    (leg) =>
      leg.role !== 'TERMINAL' &&
      leg.usableNow &&
      !stopped.has(leg.id) &&
      !exhausted.has(leg.id),
  );
  if (eligible.length === 0) {
    return { leg: null, state: 'NO_DATA', reason: 'NO_USABLE_LEG' };
  }
  const belowNearLimit = eligible.filter((leg) => {
    const pct = used[leg.id];
    return pct === null || pct === undefined || pct < threshold;
  });
  if (belowNearLimit.length > 0) {
    return {
      leg: belowNearLimit[0],
      state: 'LEG_SELECTED',
      reason: 'FIRST_USABLE_BELOW_NEAR_LIMIT',
    };
  }
  const leastUsed = [...eligible].sort(
    (a, b) => (used[a.id] ?? 0) - (used[b.id] ?? 0),
  )[0];
  return {
    leg: leastUsed,
    state: 'LEG_SELECTED',
    reason: 'ALL_USABLE_NEAR_LIMIT_LEAST_USED',
  };
}

/** Structural/truth validator. Returns [] when the lane record is
 *  internally honest; every problem is named, never swallowed. */
export function laneProblems(
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  if (lane.lane !== 14) problems.push(`lane must be 14, got ${lane.lane}`);
  if (lane.id !== 'relay') problems.push(`id must be relay, got ${lane.id}`);
  if (lane.execution !== 'DISABLED') {
    problems.push('execution must stay DISABLED');
  }
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (lane.observationOnly !== true) {
    problems.push('observationOnly must be true');
  }
  if (lane.terminal !== 'NO_DATA') problems.push('terminal must be NO_DATA');
  if (lane.nearLimit80.thresholdPercent !== 80) {
    problems.push('nearLimit80 threshold must be 80');
  }
  if (lane.on429.action !== 'HARD_STOP') {
    problems.push('on429 action must be HARD_STOP');
  }
  if (lane.on429.retry !== 'NEVER_SAME_PROVIDER_THIS_RUN') {
    problems.push('on429 must never retry the same provider this run');
  }

  const expected: Array<[string, LaneLegStatus, LaneLegRole]> = [
    ['relay', 'NOT_CONNECTED', 'PRIMARY'],
    ['lifi', 'KEY_STORED', 'FALLBACK'],
    ['socket', 'CANDIDATE', 'CANDIDATE'],
    ['no-data', 'NO_DATA', 'TERMINAL'],
  ];
  if (lane.legs.length !== expected.length) {
    problems.push(
      `legs must be exactly ${expected.length}, got ${lane.legs.length}`,
    );
  }
  const seen = new Set<string>();
  lane.legs.forEach((leg, i) => {
    if (leg.order !== i + 1) {
      problems.push(`leg ${leg.id} order must be ${i + 1}, got ${leg.order}`);
    }
    if (seen.has(leg.id)) problems.push(`duplicate leg id ${leg.id}`);
    seen.add(leg.id);
    const want = expected[i];
    if (want && (leg.id !== want[0] || leg.status !== want[1] || leg.role !== want[2])) {
      problems.push(
        `leg ${i + 1} must be ${want[0]}/${want[1]}/${want[2]}, ` +
          `got ${leg.id}/${leg.status}/${leg.role}`,
      );
    }
    if (leg.observationOnly !== true) {
      problems.push(`leg ${leg.id} must be observationOnly`);
    }
    if (
      leg.usableNow &&
      leg.status !== 'RECORDED_LIVE' &&
      leg.status !== 'CONFIGURED_UNTESTED'
    ) {
      problems.push(
        `leg ${leg.id} is ${leg.status} and must not be usableNow`,
      );
    }
    for (const name of leg.keyEnvNames) {
      if (!/^MTI6_[A-Z0-9_]+$/.test(name)) {
        problems.push(`leg ${leg.id} key env NAME malformed: ${name}`);
      }
    }
    if (/deepseek/i.test(leg.provider) || /deepseek/i.test(leg.id)) {
      problems.push('DeepSeek is REVOKED and must be absent');
    }
  });
  if (lane.primary !== lane.legs[0]) {
    problems.push('primary must be legs[0] (Relay)');
  }
  if (!/human checkbox/i.test(lane.legs[0]?.blocker ?? '')) {
    problems.push('primary blocker must name the human checkbox');
  }
  const last = lane.legs[lane.legs.length - 1];
  if (!last || last.status !== 'NO_DATA' || last.role !== 'TERMINAL') {
    problems.push('last leg must be the terminal NO_DATA leg');
  }
  return problems;
}
