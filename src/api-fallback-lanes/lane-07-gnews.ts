/* API fallback lane 7/20 — GNews top headlines (2026-12-26).
 *
 * Self-contained fallback plan only: no fetch, no signup, no key
 * handling, no shared-registry edit. Statuses are recorded truth,
 * not live claims:
 *   GNews    gnews.topHeadlines  NOT_CONNECTED  free ~100/day
 *   Guardian guardian.search     KEY_STORED     (key stored is
 *                                  not connected / not tested)
 *   NYT      nyt.topStories      NOT_CONNECTED
 *   terminal NO_DATA             (never fabricate headlines)
 *
 * Near-limit: at 80% of the primary's ~100/day free quota
 * (~80 calls) step down to the next distinct leg before the
 * quota is exhausted. On 429: hard-stop that provider, never
 * retry it in this chain, switch to a distinct provider once;
 * a second 429 after that switch ends at NO_DATA rather than
 * provider-hopping. Execution stays DISABLED; picking a leg is
 * planning, it does not connect or call anything. */

export type Lane07LegStatus = 'NOT_CONNECTED' | 'KEY_STORED' | 'NO_DATA';

export interface Lane07Leg {
  order: number;
  /** Distinct provider id; null only for the terminal NO_DATA leg. */
  provider: string | null;
  action: string | null;
  status: Lane07LegStatus;
  /** Approximate free quota; null = not recorded here, never 0. */
  freeQuotaPerDayApprox: number | null;
  freeQuotaLabel: string;
  liveClaim: false;
  execution: 'DISABLED';
  note: string;
}

const leg = (l: Lane07Leg): Lane07Leg => Object.freeze(l);

export const LANE_07_LEGS: readonly Lane07Leg[] = Object.freeze([
  leg({
    order: 0,
    provider: 'gnews',
    action: 'gnews.topHeadlines',
    status: 'NOT_CONNECTED',
    freeQuotaPerDayApprox: 100,
    freeQuotaLabel: 'free ~100/day',
    liveClaim: false,
    execution: 'DISABLED',
    note: 'Primary. Not connected: no key placed, no dated probe, no live headlines claimed.',
  }),
  leg({
    order: 1,
    provider: 'guardian',
    action: 'guardian.search',
    status: 'KEY_STORED',
    freeQuotaPerDayApprox: null,
    freeQuotaLabel: 'free tier; quota not recorded in this lane',
    liveClaim: false,
    execution: 'DISABLED',
    note: 'First fallback. KEY_STORED is not connected and not connection-tested.',
  }),
  leg({
    order: 2,
    provider: 'nyt',
    action: 'nyt.topStories',
    status: 'NOT_CONNECTED',
    freeQuotaPerDayApprox: null,
    freeQuotaLabel: 'free tier; quota not recorded in this lane',
    liveClaim: false,
    execution: 'DISABLED',
    note: 'Second fallback. Not connected: no key placed, no dated probe.',
  }),
  leg({
    order: 3,
    provider: null,
    action: null,
    status: 'NO_DATA',
    freeQuotaPerDayApprox: null,
    freeQuotaLabel: 'terminal: no provider',
    liveClaim: false,
    execution: 'DISABLED',
    note: 'Terminal. Show NO_DATA headlines; never invent or reuse stale-as-live headlines.',
  }),
]);

export const API_FALLBACK_LANE = Object.freeze({
  lane: 7,
  id: 'gnews',
  primary: LANE_07_LEGS[0],
  legs: LANE_07_LEGS,
  nearLimit80: Object.freeze({
    thresholdPercent: 80,
    thresholdRatio: 0.8,
    primaryFreeQuotaPerDayApprox: 100,
    /** 80% of ~100/day. Approximate because the quota is approximate. */
    triggerAtCallsApprox: 80,
    action: 'STEP_DOWN_TO_NEXT_DISTINCT_LEG_BEFORE_EXHAUSTION',
  }),
  on429: 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
  execution: 'DISABLED',
  liveClaim: false,
} as const);

export type ApiFallbackLane07 = typeof API_FALLBACK_LANE;

/** True once usage reaches 80% of quota. Unknown usage/quota is
 *  not near-limit (UNMEASURED is not 0 and not exhausted). */
export function isNearLimit80(
  usedToday: number | null | undefined,
  quotaPerDay: number | null | undefined =
    API_FALLBACK_LANE.nearLimit80.primaryFreeQuotaPerDayApprox,
): boolean {
  if (usedToday == null || quotaPerDay == null) return false;
  if (!Number.isFinite(usedToday) || !Number.isFinite(quotaPerDay)) return false;
  if (quotaPerDay <= 0 || usedToday < 0) return false;
  return usedToday >= quotaPerDay * API_FALLBACK_LANE.nearLimit80.thresholdRatio;
}

export interface PickNextLegInput {
  /** Provider just attempted / currently selected, if any. */
  currentProvider?: string | null;
  /** Providers already tried in this chain (never re-picked). */
  triedProviders?: readonly string[];
  /** Providers that failed for non-429 reasons. */
  failedProviders?: readonly string[];
  /** Providers that returned 429: hard-stopped, never retried. */
  rateLimitedProviders?: readonly string[];
  /** True if this chain already switched once because of a 429. */
  switchedOn429?: boolean;
  /** Primary usage today, for the near-limit-80 step-down. */
  primaryUsedToday?: number | null;
  primaryQuotaPerDay?: number | null;
}

/**
 * Pick the next planned leg. Returns the first distinct provider
 * leg not tried/failed/rate-limited, stepping off the primary at
 * near-limit-80, and the terminal NO_DATA leg when the chain is
 * exhausted (or when a second 429 follows a 429 switch: switch
 * once only). The returned leg keeps its honest status —
 * NOT_CONNECTED / KEY_STORED legs must not be called or claimed
 * live on the strength of being picked.
 */
export function pickNextLeg(input: PickNextLegInput = {}): Lane07Leg {
  const terminal = LANE_07_LEGS[LANE_07_LEGS.length - 1];
  const rateLimited = new Set(input.rateLimitedProviders ?? []);

  // 429 switch-once: already switched for a 429 and the current
  // provider also 429'd -> stop at NO_DATA, do not hop again.
  if (
    input.switchedOn429 &&
    input.currentProvider != null &&
    rateLimited.has(input.currentProvider)
  ) {
    return terminal;
  }

  const excluded = new Set<string>([
    ...(input.triedProviders ?? []),
    ...(input.failedProviders ?? []),
    ...rateLimited,
  ]);
  // Asking for the *next* leg never re-picks the current provider,
  // healthy, failed, or rate-limited alike. Omit currentProvider
  // for the initial pick (the primary).
  if (input.currentProvider != null) excluded.add(input.currentProvider);

  const nearLimit = isNearLimit80(
    input.primaryUsedToday,
    input.primaryQuotaPerDay === undefined
      ? API_FALLBACK_LANE.nearLimit80.primaryFreeQuotaPerDayApprox
      : input.primaryQuotaPerDay,
  );

  for (const candidate of LANE_07_LEGS) {
    if (candidate.status === 'NO_DATA' || candidate.provider === null) continue;
    if (excluded.has(candidate.provider)) continue;
    if (nearLimit && candidate.provider === API_FALLBACK_LANE.primary.provider) continue;
    return candidate;
  }
  return terminal;
}

/** Structural / honesty problems in a lane object; [] = clean.
 *  Accepts a (possibly mutated) copy so tests can prove the
 *  checks actually bite. */
export function laneProblems(
  lane: ApiFallbackLane07 = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  const legs = lane.legs ?? [];

  if (lane.lane !== 7) problems.push(`lane must be 7, got ${String(lane.lane)}`);
  if (lane.id !== 'gnews') problems.push(`id must be 'gnews', got ${String(lane.id)}`);
  if (lane.execution !== 'DISABLED') problems.push('execution must be DISABLED');
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (
    lane.on429 !==
    'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE'
  ) {
    problems.push('on429 must hard-stop, never retry, switch distinct provider once');
  }
  if (lane.nearLimit80?.thresholdPercent !== 80 || lane.nearLimit80?.thresholdRatio !== 0.8) {
    problems.push('nearLimit80 threshold must be 80% / 0.8');
  }
  if (lane.nearLimit80?.triggerAtCallsApprox !== 80) {
    problems.push('nearLimit80 trigger must be ~80 calls (80% of ~100/day)');
  }

  const expected: Array<[string | null, string | null, Lane07LegStatus]> = [
    ['gnews', 'gnews.topHeadlines', 'NOT_CONNECTED'],
    ['guardian', 'guardian.search', 'KEY_STORED'],
    ['nyt', 'nyt.topStories', 'NOT_CONNECTED'],
    [null, null, 'NO_DATA'],
  ];
  if (legs.length !== expected.length) {
    problems.push(`legs must be exactly ${expected.length}, got ${legs.length}`);
  }
  expected.forEach(([provider, action, status], i) => {
    const l = legs[i];
    if (!l) return;
    if (l.order !== i) problems.push(`leg ${i} order must be ${i}`);
    if (l.provider !== provider) problems.push(`leg ${i} provider must be ${String(provider)}`);
    if (l.action !== action) problems.push(`leg ${i} action must be ${String(action)}`);
    if (l.status !== status) problems.push(`leg ${i} status must be ${status}, got ${l.status}`);
    if (l.liveClaim !== false) problems.push(`leg ${i} liveClaim must be false`);
    if (l.execution !== 'DISABLED') problems.push(`leg ${i} execution must be DISABLED`);
  });

  if (lane.primary !== legs[0] && lane.primary?.provider !== legs[0]?.provider) {
    problems.push('primary must be the first leg (gnews)');
  }
  if (lane.primary?.freeQuotaPerDayApprox !== 100) {
    problems.push('primary free quota must be ~100/day');
  }

  const providers = legs.map((l) => l.provider).filter((p) => p !== null);
  if (new Set(providers).size !== providers.length) {
    problems.push('fallback providers must be distinct (no same-provider retry)');
  }
  const last = legs[legs.length - 1];
  if (!last || last.status !== 'NO_DATA' || last.provider !== null) {
    problems.push('terminal leg must be NO_DATA with no provider');
  }
  return problems;
}
