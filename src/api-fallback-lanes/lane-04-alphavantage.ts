// API fallback lane 4/20 — Alpha Vantage stock/FX quote.
//
// Primary: Alpha Vantage via the existing gateway action
// `alphavantage.quote`. RECORDED_LIVE is a dated record
// (re-verified through the gateway 2026-12-26 per
// src/free-api-gateway-seams.ts / src/api-full-hookup-matrix.ts),
// not a live claim made here, and it was not remeasured for
// this lane. Free quota is tiny: 25 requests/day, so this lane
// switches away early (80% = 20 used) instead of polling the
// primary dry.
//
// Fallback: the existing Finnhub quote leg (`finnhub.quote`,
// RECORDED_LIVE dated 2026-12-18, re-verified 2026-12-26 per
// the hookup matrix). That leg exists in the gateway but is not
// chained behind Alpha Vantage in runtime yet, hence
// EXISTING_LEG_NOT_CHAINED — this file only declares the order
// and the picker; wiring the chain is a separate integration
// step. After Finnhub the lane ends at NO_DATA: a quote is
// never invented, and NO_DATA is never shown as 0.
//
// Observation only. Execution is DISABLED: no trade, order,
// signing, or money movement is described or enabled here.
// No keys, no signups, no network calls in this module.

export type ApiFallbackLegKind =
  | 'EXISTING_RUNTIME'
  | 'EXISTING_LEG_NOT_CHAINED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'CACHE'
  | 'NO_DATA';

export interface ApiFallbackLeg {
  provider: string;
  kind: ApiFallbackLegKind;
  gatewayAction: string | null;
  honestState: string;
  trigger: string;
}

export const API_FALLBACK_LANE = {
  lane: 4,
  id: 'alphavantage',
  primary: 'Alpha Vantage',
  // Free-tier ration recorded in the gateway seams; spend
  // sparingly, never poll.
  quotaPerDay: 25,
  legs: [
    {
      provider: 'Alpha Vantage',
      kind: 'EXISTING_RUNTIME',
      gatewayAction: 'alphavantage.quote',
      honestState: 'RECORDED_LIVE',
      trigger:
        'primary; recorded live dated 2026-12-26 (not remeasured here); 25/day quota, DELAYED/EOD-leaning',
    },
    {
      provider: 'Finnhub',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'finnhub.quote',
      honestState: 'RECORDED_LIVE',
      trigger:
        'primary failed, returned 429, or usage reached the near-limit threshold; existing gateway leg, not yet chained behind Alpha Vantage in runtime; recorded live dated 2026-12-18, re-verified 2026-12-26 (not remeasured here)',
    },
    {
      provider: 'NO_DATA',
      kind: 'NO_DATA',
      gatewayAction: null,
      honestState: 'NO_DATA',
      trigger:
        'every quote leg failed or was rate-limited; show NO_DATA, never invent a quote and never show 0',
    },
  ] as ApiFallbackLeg[],
  nearLimit: { thresholdPct: 80, action: 'switch early, quota tiny' },
  on429: 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
  execution: 'DISABLED',
  liveClaim: false,
} as const;

export interface PickNextLegInput {
  /** Indexes into API_FALLBACK_LANE.legs that already failed. */
  failedLegIndexes?: readonly number[] | null;
  /**
   * Primary quota usage, percent of the 25/day ration.
   * null/undefined/NaN = UNKNOWN usage: unknown is not 0 and
   * does not by itself force an early switch.
   */
  usagePct?: number | null;
  /**
   * The provider just tried answered 429. Hard stop for that
   * provider: never retry it in this lane; switch once to a
   * distinct provider.
   */
  rateLimited?: boolean | null;
}

export type PickedLeg = ApiFallbackLeg & { index: number };

/**
 * Pick the next leg to try, in declared order, or null when
 * even the terminal NO_DATA leg is already marked failed.
 *
 * Rules:
 * - A failed leg is never re-picked, and no later leg from a
 *   provider that already failed is picked either (distinct
 *   provider once).
 * - rateLimited hard-stops the primary (Alpha Vantage): it is
 *   skipped even if the caller forgot to mark it failed.
 * - usagePct >= nearLimit.thresholdPct (80% of 25/day) skips
 *   the primary early to preserve the last of the quota.
 * - CANDIDATE_NOT_CONNECTED legs are never picked; a declared
 *   candidate is not a connection.
 * - The NO_DATA leg is the honest terminal: it is returned
 *   when every real quote leg is exhausted.
 */
export function pickNextLeg(input: PickNextLegInput = {}): PickedLeg | null {
  const legs = API_FALLBACK_LANE.legs;
  const failed = new Set<number>();
  for (const i of input?.failedLegIndexes ?? []) {
    if (Number.isInteger(i) && i >= 0 && i < legs.length) failed.add(i);
  }
  const failedProviders = new Set(
    [...failed].map((i) => legs[i].provider),
  );

  const usage =
    typeof input?.usagePct === 'number' && Number.isFinite(input.usagePct)
      ? input.usagePct
      : null;
  const nearLimit =
    usage !== null && usage >= API_FALLBACK_LANE.nearLimit.thresholdPct;
  const rateLimited = input?.rateLimited === true;

  for (let index = 0; index < legs.length; index++) {
    const leg = legs[index];
    if (failed.has(index)) continue;
    if (leg.kind === 'CANDIDATE_NOT_CONNECTED') continue;
    if (leg.kind !== 'NO_DATA' && failedProviders.has(leg.provider)) continue;
    // Primary-only guards: 429 hard stop and near-limit early
    // switch both move off Alpha Vantage to Finnhub.
    if (index === 0 && (rateLimited || nearLimit)) continue;
    return { ...leg, index };
  }
  return null;
}

const VALID_KINDS: readonly string[] = [
  'EXISTING_RUNTIME',
  'EXISTING_LEG_NOT_CHAINED',
  'CANDIDATE_NOT_CONNECTED',
  'CACHE',
  'NO_DATA',
];

/** Structural honesty checks for this lane; [] means sound. */
export function laneProblems(): string[] {
  const problems: string[] = [];
  const lane = API_FALLBACK_LANE;

  if (lane.lane !== 4) problems.push(`lane must be 4, got ${lane.lane}`);
  if (lane.id !== 'alphavantage') problems.push(`id must be alphavantage, got ${lane.id}`);
  if (lane.execution !== 'DISABLED') problems.push('execution must stay DISABLED');
  if (lane.liveClaim !== false) problems.push('liveClaim must stay false: RECORDED_LIVE is dated, not live here');
  if (lane.on429 !== 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE') {
    problems.push('on429 must hard-stop the provider and switch to a distinct provider once');
  }
  if (lane.nearLimit.thresholdPct !== 80) {
    problems.push(`nearLimit.thresholdPct must be 80, got ${lane.nearLimit.thresholdPct}`);
  }
  if (!(lane.quotaPerDay > 0)) problems.push('quotaPerDay must record the tiny 25/day ration');

  const legs = lane.legs;
  if (legs.length < 2) problems.push('lane needs at least a primary and a terminal NO_DATA leg');
  if (legs[0]?.provider !== lane.primary) problems.push('primary must match legs[0].provider');
  if (legs[0]?.kind !== 'EXISTING_RUNTIME') problems.push('primary leg must be EXISTING_RUNTIME');
  if (legs[0]?.gatewayAction !== 'alphavantage.quote') {
    problems.push('primary gatewayAction must be alphavantage.quote');
  }
  if (legs[legs.length - 1]?.kind !== 'NO_DATA') {
    problems.push('last leg must be the terminal NO_DATA leg');
  }

  const seenProviders = new Set<string>();
  legs.forEach((leg, i) => {
    if (!VALID_KINDS.includes(leg.kind)) problems.push(`leg ${i}: invalid kind ${leg.kind}`);
    if (!leg.provider) problems.push(`leg ${i}: provider missing`);
    if (!leg.honestState) problems.push(`leg ${i}: honestState missing`);
    if (!leg.trigger) problems.push(`leg ${i}: trigger missing`);
    if (leg.kind === 'NO_DATA') {
      if (leg.gatewayAction !== null) problems.push(`leg ${i}: NO_DATA leg must have no gatewayAction`);
      if (leg.honestState !== 'NO_DATA') problems.push(`leg ${i}: NO_DATA leg honestState must be NO_DATA`);
    } else if (!leg.gatewayAction) {
      problems.push(`leg ${i}: non-NO_DATA leg needs a gatewayAction`);
    }
    if (leg.kind !== 'NO_DATA') {
      if (seenProviders.has(leg.provider)) {
        problems.push(`leg ${i}: duplicate provider ${leg.provider} breaks distinct-provider-once`);
      }
      seenProviders.add(leg.provider);
    }
  });

  // The declared fallback behind Alpha Vantage is Finnhub, and
  // it must stay labelled not-chained until runtime wiring is
  // actually integrated and measured.
  const finnhub = legs.find((l) => l.provider === 'Finnhub');
  if (!finnhub) problems.push('Finnhub fallback leg missing');
  else {
    if (finnhub.gatewayAction !== 'finnhub.quote') problems.push('Finnhub gatewayAction must be finnhub.quote');
    if (finnhub.kind !== 'EXISTING_LEG_NOT_CHAINED') {
      problems.push('Finnhub leg must stay EXISTING_LEG_NOT_CHAINED until the chain is wired in runtime');
    }
  }

  return problems;
}
