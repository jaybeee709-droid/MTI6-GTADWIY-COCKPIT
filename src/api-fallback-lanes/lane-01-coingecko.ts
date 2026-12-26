/* API fallback lane 1/20 — CoinGecko crypto prices.
 *
 * Design record only: this module wires nothing, fetches nothing,
 * and holds no key or key value. It names the ordered legs a caller
 * should try behind the CoinGecko primary so a later integration can
 * chain them without inventing state.
 *
 * Honest labels:
 * - CoinGecko is RECORDED_LIVE (dated measurement, needs recheck);
 *   that is not a live claim now (liveClaim: false).
 * - A fallback leg answering never proves the primary key works;
 *   the answering leg must be named as itself.
 * - The stale-cache leg is labelled stale, never live.
 * - The chain ends at NO_DATA; no price is invented to fill a gap.
 * - Execution is DISABLED: price observation only, never trading.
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
  lane: 1,
  id: 'coingecko',
  primary: {
    provider: 'CoinGecko',
    gatewayActions: ['crypto.simplePrice', 'market.prices'],
    status: 'RECORDED_LIVE',
  },
  legs: [
    {
      provider: 'CoinGecko',
      kind: 'EXISTING_RUNTIME',
      gatewayAction: 'crypto.simplePrice',
      honestState:
        'RECORDED_LIVE dated measurement via crypto.simplePrice / market.prices; not a live claim now, recheck before relying on it',
      trigger: 'first choice while usage is below the near-limit threshold and no 429 has been seen',
    },
    {
      provider: 'CoinMarketCap',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'cmc.quotesLatest',
      honestState:
        'existing gateway leg, not yet chained behind crypto.simplePrice / market.prices; if it answers, name CoinMarketCap — that never proves the CoinGecko key',
      trigger: 'primary failed, primary usage reached the near-limit threshold, or primary returned 429 (hard stop, switch once)',
    },
    {
      provider: 'DefiLlama',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'sovereign.prices',
      honestState:
        'existing keyless leg inside the sovereign price chain, not yet chained directly behind the primary actions; if it answers, name DefiLlama — that never proves the CoinGecko key',
      trigger: 'CoinMarketCap leg failed or was skipped',
    },
    {
      provider: 'CoinPaprika',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'sovereign.prices',
      honestState:
        'existing keyless leg inside the sovereign price chain, not yet chained directly behind the primary actions; if it answers, name CoinPaprika — that never proves the CoinGecko key',
      trigger: 'DefiLlama leg failed or was skipped',
    },
    {
      provider: 'labelled stale cache',
      kind: 'CACHE',
      gatewayAction: 'sovereign.cache',
      honestState:
        'stale cache only: serve last recorded prices labelled stale with their recorded time, never labelled live',
      trigger: 'every upstream leg failed or was skipped and a recorded price exists',
    },
    {
      provider: 'NO_DATA',
      kind: 'NO_DATA',
      gatewayAction: null,
      honestState:
        'NO_DATA: no leg answered and no usable cache exists; report no data, never invent a price and never report zero',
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
 *   (leg 0) so the caller switches before hitting the limit.
 * - rateLimited (a 429 from the primary) hard-stops the primary:
 *   it is skipped, never retried, and the next distinct provider
 *   is picked once by this call.
 * - The terminal NO_DATA leg is reported as -1, never as an index
 *   to "try".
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

  if (lane.lane !== 1) problems.push('lane must be 1');
  if (lane.id !== 'coingecko') problems.push("id must be 'coingecko'");
  if (lane.primary.provider !== 'CoinGecko') {
    problems.push('primary provider must be CoinGecko');
  }
  if (lane.primary.status !== 'RECORDED_LIVE') {
    problems.push('primary status must stay RECORDED_LIVE (dated, not live)');
  }
  if (!lane.primary.gatewayActions.includes('crypto.simplePrice')) {
    problems.push('primary gatewayActions must include crypto.simplePrice');
  }
  if (!lane.primary.gatewayActions.includes('market.prices')) {
    problems.push('primary gatewayActions must include market.prices');
  }

  const expectedOrder = [
    'CoinGecko',
    'CoinMarketCap',
    'DefiLlama',
    'CoinPaprika',
    'labelled stale cache',
    'NO_DATA',
  ];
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
    if (leg.kind === 'CACHE' && !/stale/i.test(leg.honestState)) {
      problems.push('cache leg honestState must label it stale');
    }
    if (
      i > 0 &&
      leg.kind !== 'NO_DATA' &&
      leg.kind !== 'CACHE' &&
      !/never proves the CoinGecko key/.test(leg.honestState)
    ) {
      problems.push(
        `fallback leg ${i} must state it never proves the primary key`,
      );
    }
  });

  const last = legs[legs.length - 1];
  if (!last || last.kind !== 'NO_DATA' || last.provider !== 'NO_DATA') {
    problems.push('legs must end with the NO_DATA leg');
  }

  const seen = new Set<string>();
  for (const leg of legs) {
    const key = leg.provider.toLowerCase();
    if (seen.has(key)) problems.push(`duplicate provider: ${leg.provider}`);
    seen.add(key);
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
