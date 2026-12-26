/* API fallback lane 2/20 — CoinMarketCap (primary).
 *
 * Declaration only: this module fetches nothing, probes nothing,
 * signs up for nothing, and holds no key names or values. It records
 * the ordered fallback chain to use when the primary cannot answer,
 * so a future wiring slice has one honest map to implement against.
 *
 * Primary: CoinMarketCap Basic via gateway cmc.* (cmc.keyInfo is the
 * probe surface; cmc.quotesLatest / cmc.listingsLatest /
 * cmc.globalMetrics are the price reads). Status RECORDED_LIVE is a
 * dated measurement on record (2026-12-16/18 gateway records), NOT
 * remeasured here and NOT a current live claim. Free Basic limits
 * apply, which is why near-limit and 429 behaviour are spelled out.
 *
 * Fallback order behind the primary:
 *   CoinGecko leg -> sovereign chain -> labelled stale cache -> NO_DATA
 *
 * Honesty rules baked into the data:
 * - A fallback leg answering NEVER proves the primary key works; the
 *   answering leg must be named as the source.
 * - Stale cache is labelled stale, with its age, never as fresh.
 * - NO_DATA is terminal and is not zero, not an empty price, not $0.
 * - On 429 the rate-limited provider is hard-stopped for this lane:
 *   never retry it, switch once to a distinct provider.
 * - Execution DISABLED. Observation only; no orders, no signing.
 * - Revoked providers are absent from every leg. */

export type ApiFallbackLegKind =
  | 'EXISTING_RUNTIME'
  | 'EXISTING_LEG_NOT_CHAINED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'CACHE'
  | 'NO_DATA';

export interface ApiFallbackLeg {
  provider: string;
  kind: ApiFallbackLegKind;
  /** Gateway action that would serve this leg, or null when the leg
   *  has no gateway action (cache / NO_DATA). */
  gatewayAction: string | null;
  /** What is actually true about this leg today — no live claim. */
  honestState: string;
  /** When this leg is entered. */
  trigger: string;
}

export interface ApiFallbackLane {
  lane: number;
  id: string;
  primary: {
    provider: string;
    gatewayActions: string[];
    status: string;
  };
  /** Ordered chain: index 0 is the primary, then each fallback in
   *  order, ending in the terminal NO_DATA leg. */
  legs: ApiFallbackLeg[];
  nearLimit: { thresholdPct: number; action: string };
  on429: string;
  execution: 'DISABLED';
  liveClaim: false;
}

export const API_FALLBACK_LANE: ApiFallbackLane = {
  lane: 2,
  id: 'coinmarketcap',
  primary: {
    provider: 'CoinMarketCap',
    gatewayActions: [
      'cmc.keyInfo',
      'cmc.quotesLatest',
      'cmc.listingsLatest',
      'cmc.globalMetrics',
    ],
    status: 'RECORDED_LIVE',
  },
  legs: [
    {
      provider: 'CoinMarketCap',
      kind: 'EXISTING_RUNTIME',
      gatewayAction: 'cmc.quotesLatest',
      honestState:
        'RECORDED_LIVE dated (2026-12-16/18 gateway records), not ' +
        'remeasured here, no current live claim; free Basic limits ' +
        'apply; cmc.keyInfo is the probe surface for re-measurement.',
      trigger:
        'First choice for every read while usage is below the ' +
        'near-limit threshold and no 429 hard-stop is in force.',
    },
    {
      provider: 'CoinGecko',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'crypto.simplePrice',
      honestState:
        'Existing gateway leg (crypto.* / market.prices, ' +
        'RECORDED_LIVE dated 2026-12-26 re-verification) but NOT ' +
        'chained behind CoinMarketCap in runtime yet; wiring this ' +
        'chain is a separate slice. Its answer proves nothing about ' +
        'the CoinMarketCap key.',
      trigger:
        'Primary failed, errored, is near its free Basic limit, or ' +
        'is 429 hard-stopped.',
    },
    {
      provider: 'Sovereign Data Federation',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'sovereign.prices',
      honestState:
        'Existing sovereign.prices chain (CONFIGURED_UNTESTED, no ' +
        'dated measurement naming the answering lane) but NOT ' +
        'chained behind CoinMarketCap yet. Its internal chain ' +
        'contains CoinMarketCap and CoinGecko steps: when entered ' +
        'from this lane those steps must be skipped (already failed ' +
        'or hard-stopped), leaving its distinct legs (e.g. ' +
        'DefiLlama, CoinPaprika) to answer; the answering internal ' +
        'lane must be named.',
      trigger:
        'CoinGecko leg also failed or is unavailable; enter the ' +
        'sovereign chain with the already-failed providers skipped.',
    },
    {
      provider: 'Labelled stale cache',
      kind: 'CACHE',
      gatewayAction: null,
      honestState:
        'Last recorded values only, served explicitly labelled ' +
        'STALE with their recorded age; never presented as fresh, ' +
        'live, or current. No cache entry means fall through, not ' +
        'an invented value.',
      trigger:
        'Every live-capable leg failed or is hard-stopped and a ' +
        'recorded value exists to serve as labelled stale.',
    },
    {
      provider: 'NO_DATA',
      kind: 'NO_DATA',
      gatewayAction: null,
      honestState:
        'Terminal: no leg answered and no labelled stale value ' +
        'exists. NO_DATA is not zero, not $0.00, and not an empty ' +
        'price list pretending to be a measurement.',
      trigger: 'All previous legs failed, hard-stopped, or empty.',
    },
  ],
  nearLimit: {
    thresholdPct: 80,
    action:
      'At or above 80% of the free Basic quota, stop spending ' +
      'CoinMarketCap calls on routine reads and switch to the ' +
      'CoinGecko leg, reserving the remaining quota; name ' +
      'CoinGecko as the answering source. Usage unknown is not ' +
      'usage zero: unknown usage does not by itself trigger or ' +
      'clear this switch.',
  },
  on429:
    'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
  execution: 'DISABLED',
  liveClaim: false,
};

export interface PickNextLegInput {
  /** Indexes into API_FALLBACK_LANE.legs that already failed. */
  failedLegIndexes?: readonly number[];
  /** Primary quota usage percent, or null/undefined when unknown
   *  (unknown is not zero). */
  usagePct?: number | null;
  /** True when the primary returned 429: hard-stop it, never retry. */
  rateLimited?: boolean;
}

/** Pure: pick the next leg index to try, or -1 when none remain.
 *  The primary (index 0) is skipped when it failed, when it is 429
 *  hard-stopped, or when known usage is at/above the near-limit
 *  threshold. Fallback legs are taken in declared order, skipping
 *  failed ones; the terminal NO_DATA leg is returned like any other
 *  leg so the caller renders NO_DATA instead of inventing a value.
 *  -1 means even NO_DATA was marked failed — nothing honest remains. */
export function pickNextLeg(input: PickNextLegInput = {}): number {
  const failed = new Set(input?.failedLegIndexes ?? []);
  const usage = input?.usagePct;
  const primaryBlocked =
    input?.rateLimited === true ||
    (typeof usage === 'number' &&
      Number.isFinite(usage) &&
      usage >= API_FALLBACK_LANE.nearLimit.thresholdPct);
  for (let i = 0; i < API_FALLBACK_LANE.legs.length; i++) {
    if (failed.has(i)) continue;
    if (i === 0 && primaryBlocked) continue;
    return i;
  }
  return -1;
}

const LEG_KINDS: readonly string[] = [
  'EXISTING_RUNTIME',
  'EXISTING_LEG_NOT_CHAINED',
  'CANDIDATE_NOT_CONNECTED',
  'CACHE',
  'NO_DATA',
];

/** Validator: returns a list of problems with the lane declaration;
 *  an empty list means the declaration is internally honest. */
export function laneProblems(
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  if (lane.lane !== 2) problems.push(`lane must be 2, got ${lane.lane}`);
  if (lane.id !== 'coinmarketcap')
    problems.push(`id must be 'coinmarketcap', got '${lane.id}'`);
  if (lane.execution !== 'DISABLED')
    problems.push('execution must be DISABLED');
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (lane.nearLimit?.thresholdPct !== 80)
    problems.push('nearLimit.thresholdPct must be 80');
  if (!lane.nearLimit?.action) problems.push('nearLimit.action missing');
  if (
    lane.on429 !==
    'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE'
  )
    problems.push('on429 must be the hard-stop rule');
  if (!lane.primary?.provider) problems.push('primary.provider missing');
  if (!lane.primary?.gatewayActions?.length)
    problems.push('primary.gatewayActions missing');
  if (!lane.primary?.status) problems.push('primary.status missing');

  const legs = lane.legs ?? [];
  if (legs.length < 2) problems.push('legs must include fallbacks + NO_DATA');
  if (legs[0]?.provider !== lane.primary?.provider)
    problems.push('legs[0] must be the primary provider');
  const last = legs[legs.length - 1];
  if (!last || last.kind !== 'NO_DATA' || last.provider !== 'NO_DATA')
    problems.push('chain must end in the NO_DATA leg');

  const seen = new Set<string>();
  legs.forEach((leg, i) => {
    const key = (leg.provider ?? '').trim().toLowerCase();
    if (!key) problems.push(`legs[${i}].provider missing`);
    if (seen.has(key))
      problems.push(`duplicate provider in chain: ${leg.provider}`);
    seen.add(key);
    if (!LEG_KINDS.includes(leg.kind))
      problems.push(`legs[${i}].kind not allowed: ${leg.kind}`);
    if (leg.gatewayAction !== null && typeof leg.gatewayAction !== 'string')
      problems.push(`legs[${i}].gatewayAction must be string or null`);
    if (!leg.honestState) problems.push(`legs[${i}].honestState missing`);
    if (!leg.trigger) problems.push(`legs[${i}].trigger missing`);
    if (new RegExp('deep'+'seek','i').test(`${leg.provider} ${leg.honestState}`))
      problems.push(`legs[${i}] names a revoked provider`);
    if (leg.kind === 'CACHE' && !/stale/i.test(leg.honestState))
      problems.push(`legs[${i}] cache must be labelled stale`);
    if (leg.kind === 'NO_DATA' && i !== legs.length - 1)
      problems.push('NO_DATA leg must be terminal, not mid-chain');
  });
  if (new RegExp('deep'+'seek','i').test(JSON.stringify(lane)))
    problems.push('revoked provider named somewhere in the lane');
  return problems;
}
