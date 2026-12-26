/* API fallback lane 3/20 — Finnhub stock quotes.
 *
 * Design record only: this module wires nothing, fetches nothing,
 * and holds no key or key value. It names the ordered legs a caller
 * should try behind the Finnhub primary so a later integration can
 * chain them without inventing state.
 *
 * Honest labels:
 * - Finnhub finnhub.quote is RECORDED_LIVE (dated measurement,
 *   needs recheck); that is not a live claim now (liveClaim: false).
 * - finnhub.wsSnapshot is NOT_CONNECTED: the relay leg is wired but
 *   not deployed and no snapshot has been measured, so it is named
 *   on the primary record only and is never a fallback leg to try.
 * - Alpha Vantage alphavantage.quote is the fallback behind
 *   Finnhub, but its free quota is only 25/day (per code notes),
 *   so it is sparing: a single quote read when the primary cannot
 *   answer, never a polling loop. Its quote is DELAYED /
 *   EOD-leaning and must be labelled as Alpha Vantage's, with its
 *   own timestamp — never presented as a Finnhub live quote.
 * - A fallback leg answering never proves the primary key works;
 *   the answering leg must be named as itself.
 * - The chain ends at NO_DATA; no price is invented to fill a gap,
 *   and NO_DATA is never reported as zero.
 * - Execution is DISABLED: quote observation only, never trading.
 */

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
  lane: 3,
  id: 'finnhub',
  primary: {
    provider: 'Finnhub',
    gatewayActions: ['finnhub.quote', 'finnhub.wsSnapshot'],
    status: 'RECORDED_LIVE',
  },
  legs: [
    {
      provider: 'Finnhub',
      kind: 'EXISTING_RUNTIME',
      gatewayAction: 'finnhub.quote',
      honestState:
        'RECORDED_LIVE dated measurement via finnhub.quote; not a live claim now, recheck before relying on it; finnhub.wsSnapshot is NOT_CONNECTED (relay not deployed, no measured snapshot) and is never tried as a leg',
      trigger: 'first choice while usage is below the near-limit threshold and no 429 has been seen',
    },
    {
      provider: 'Alpha Vantage',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'alphavantage.quote',
      honestState:
        'existing gateway leg, not yet chained behind finnhub.quote; free quota only 25/day so use sparingly — one quote read, never polling; DELAYED / EOD-leaning, label it Alpha Vantage with its own timestamp; if it answers, name Alpha Vantage — that never proves the Finnhub key',
      trigger: 'primary failed, primary usage reached the near-limit threshold, or primary returned 429 (hard stop, switch once) — sparing single read only, 25/day quota',
    },
    {
      provider: 'NO_DATA',
      kind: 'NO_DATA',
      gatewayAction: null,
      honestState:
        'NO_DATA: no leg answered; report no data, never invent a price and never report zero',
      trigger: 'all legs exhausted',
    },
  ] as ApiFallbackLeg[],
  nearLimit: {
    thresholdPct: 80,
    action: 'switch to next leg before limit',
  },
  on429: 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
  execution: 'DISABLED',
  liveClaim: false,
} as const;

/**
 * Pure leg picker. Returns the index into API_FALLBACK_LANE.legs of
 * the next leg to try, or -1 when the answer is NO_DATA.
 *
 * - Legs in failedLegIndexes are never retried.
 * - usagePct at/above the near-limit threshold skips the primary
 *   (leg 0) so the caller switches before hitting the limit. The
 *   Alpha Vantage leg it switches to is sparing (25/day): one read,
 *   and if that leg has already failed the answer is NO_DATA, not
 *   a return to hammering the near-limit primary.
 * - rateLimited (a 429 from the primary) hard-stops the primary:
 *   it is skipped, never retried, and the next distinct provider
 *   is picked once by this call.
 * - The terminal NO_DATA leg is reported as -1, never as an index
 *   to "try"; finnhub.wsSnapshot (NOT_CONNECTED) is never picked.
 */
export function pickNextLeg(input: {
  failedLegIndexes: number[];
  usagePct: number | null;
  rateLimited: boolean;
}): number {
  const failed = new Set(input.failedLegIndexes);
  const skipPrimary =
    input.rateLimited ||
    (input.usagePct !== null &&
      input.usagePct >= API_FALLBACK_LANE.nearLimit.thresholdPct);
  const legs = API_FALLBACK_LANE.legs;
  for (let i = 0; i < legs.length; i++) {
    if (legs[i].kind === 'NO_DATA') return -1;
    if (failed.has(i)) continue;
    if (i === 0 && skipPrimary) continue;
    return i;
  }
  return -1;
}

/** Structural validator; returns [] when the lane record is sound. */
export function laneProblems(): string[] {
  const problems: string[] = [];
  const lane = API_FALLBACK_LANE;
  const legs = lane.legs;

  if (lane.lane !== 3) problems.push('lane must be 3');
  if (lane.id !== 'finnhub') problems.push("id must be 'finnhub'");
  if (lane.primary.provider !== 'Finnhub') {
    problems.push('primary provider must be Finnhub');
  }
  if (lane.primary.status !== 'RECORDED_LIVE') {
    problems.push('primary status must stay RECORDED_LIVE (dated, not live)');
  }
  if (!lane.primary.gatewayActions.includes('finnhub.quote')) {
    problems.push('primary gatewayActions must include finnhub.quote');
  }
  if (!lane.primary.gatewayActions.includes('finnhub.wsSnapshot')) {
    problems.push('primary gatewayActions must include finnhub.wsSnapshot');
  }

  const expectedOrder = ['Finnhub', 'Alpha Vantage', 'NO_DATA'];
  if (legs.length !== expectedOrder.length) {
    problems.push(`legs must have ${expectedOrder.length} entries`);
  }
  legs.forEach((leg, i) => {
    if (expectedOrder[i] !== undefined && leg.provider !== expectedOrder[i]) {
      problems.push(
        `leg ${i} out of order: expected ${expectedOrder[i]}, got ${leg.provider}`,
      );
    }
    if (!leg.honestState) problems.push(`leg ${i} missing honestState`);
    if (!leg.trigger) problems.push(`leg ${i} missing trigger`);
    if (leg.kind === 'NO_DATA' && i !== legs.length - 1) {
      problems.push('NO_DATA leg must be last');
    }
    if (leg.gatewayAction === 'finnhub.wsSnapshot') {
      problems.push(
        'finnhub.wsSnapshot is NOT_CONNECTED and must never be a leg to try',
      );
    }
    if (
      i > 0 &&
      leg.kind !== 'NO_DATA' &&
      leg.kind !== 'CACHE' &&
      !/never proves the Finnhub key/.test(leg.honestState)
    ) {
      problems.push(
        `fallback leg ${i} must state it never proves the primary key`,
      );
    }
  });

  if (!/finnhub\.wsSnapshot is NOT_CONNECTED/.test(legs[0]?.honestState ?? '')) {
    problems.push('primary leg must label finnhub.wsSnapshot NOT_CONNECTED');
  }
  const alpha = legs.find((leg) => leg.provider === 'Alpha Vantage');
  if (!alpha || alpha.gatewayAction !== 'alphavantage.quote') {
    problems.push('Alpha Vantage fallback leg must use alphavantage.quote');
  } else if (!/25\/day/.test(alpha.honestState + alpha.trigger)) {
    problems.push('Alpha Vantage leg must note the 25/day sparing quota');
  }

  const last = legs[legs.length - 1];
  if (!last || last.kind !== 'NO_DATA' || last.provider !== 'NO_DATA') {
    problems.push('legs must end with the NO_DATA leg');
  }
  if (last && last.gatewayAction !== null) {
    problems.push('NO_DATA leg must have a null gatewayAction');
  }

  const seenProviders = new Set<string>();
  for (const leg of legs) {
    const key = leg.provider.toLowerCase();
    if (seenProviders.has(key)) {
      problems.push(`duplicate provider: ${leg.provider}`);
    }
    seenProviders.add(key);
  }
  const seenActions = new Set<string>();
  for (const leg of legs) {
    if (leg.gatewayAction === null) continue;
    if (seenActions.has(leg.gatewayAction)) {
      problems.push(`duplicate gatewayAction: ${leg.gatewayAction}`);
    }
    seenActions.add(leg.gatewayAction);
  }

  if (lane.nearLimit.thresholdPct !== 80) {
    problems.push('nearLimit.thresholdPct must be 80');
  }
  if (lane.nearLimit.action !== 'switch to next leg before limit') {
    problems.push('nearLimit action must switch before the limit');
  }
  if (
    lane.on429 !==
    'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE'
  ) {
    problems.push('429 rule missing: hard stop, never retry, switch once');
  }
  if (lane.execution !== 'DISABLED') problems.push('execution must be DISABLED');
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');

  return problems;
}
