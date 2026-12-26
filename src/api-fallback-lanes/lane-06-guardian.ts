/* API fallback lane 6/20 — Guardian news headlines.
 *
 * Design record only: this module wires nothing, fetches nothing,
 * signs up for nothing, and holds no key or key value. It names the
 * ordered legs a caller should try behind the Guardian primary so a
 * later integration can chain them without inventing state.
 *
 * Honest labels (recorded 2026-12-26, verify live before relying):
 * - Guardian (guardian.search): key stored in Netlify 2026-12-24,
 *   KEY_STORED. KEY_STORED is not connected and not
 *   connection-tested; a dated measured probe is still owed. It is
 *   the primary by design, not by measurement.
 * - GNews (gnews.topHeadlines): gateway leg wired, no key yet,
 *   NOT_CONNECTED; free tier ~100/day, 429 hard stop.
 * - NYT (nyt.topStories): gateway leg wired, no key yet,
 *   NOT_CONNECTED.
 * - No leg here is live today, so liveClaim is false and the picker
 *   returns NO_DATA (-1) until a caller passes a leg it has actually
 *   measured as connected. A fallback leg answering never proves
 *   the Guardian key; the answering leg must be named as itself.
 * - The chain ends at NO_DATA headlines; no headline is invented to
 *   fill a gap and NO_DATA is never reported as zero headlines
 *   measured.
 * - Execution is DISABLED: headline observation only.
 */

export type ApiFallbackLegKind =
  | 'EXISTING_RUNTIME'
  | 'EXISTING_LEG_NOT_CHAINED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'CACHE'
  | 'NO_DATA';

export interface ApiFallbackLeg {
  id: string;
  provider: string;
  kind: ApiFallbackLegKind;
  gatewayAction: string | null;
  status: string;
  /** KEY_STORED / NO_KEY / NOT_APPLICABLE — never a key value. */
  keyState: 'KEY_STORED' | 'NO_KEY' | 'NOT_APPLICABLE';
  /** True only after a separately verified live connection. Never here. */
  connected: false;
  callable: false;
  liveClaim: false;
  honestState: string;
  trigger: string;
}

export const API_FALLBACK_LANE = {
  lane: 6,
  id: 'guardian',
  primary: {
    id: 'guardian',
    provider: 'Guardian',
    gatewayActions: ['guardian.search'],
    status: 'KEY_STORED',
    connected: false,
    liveClaim: false,
  },
  legs: [
    {
      id: 'guardian',
      provider: 'Guardian',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'guardian.search',
      status: 'KEY_STORED',
      keyState: 'KEY_STORED',
      connected: false,
      callable: false,
      liveClaim: false,
      honestState:
        'Guardian key stored in Netlify 2026-12-24 and gateway leg wired, but KEY_STORED is not connected and not connection-tested; a dated measured guardian.search probe is still owed before any live claim',
      trigger:
        'first choice only once measured connected, while usage is below the near-limit threshold and no 429 has been seen',
    },
    {
      id: 'gnews',
      provider: 'GNews',
      kind: 'CANDIDATE_NOT_CONNECTED',
      gatewayAction: 'gnews.topHeadlines',
      status: 'NOT_CONNECTED',
      keyState: 'NO_KEY',
      connected: false,
      callable: false,
      liveClaim: false,
      honestState:
        'GNews gateway leg wired Dec 26, no key yet: NOT_CONNECTED candidate, free ~100/day; if it answers, name GNews — that never proves the Guardian key',
      trigger:
        'Guardian not connected, failed, at/above the near-limit threshold, or 429 hard-stopped — and only once GNews itself is measured connected; its 429 is a hard stop',
    },
    {
      id: 'nyt',
      provider: 'NYT',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'nyt.topStories',
      status: 'NOT_CONNECTED',
      keyState: 'NO_KEY',
      connected: false,
      callable: false,
      liveClaim: false,
      honestState:
        'NYT Top Stories gateway leg wired Dec 26, no key yet: NOT_CONNECTED until signup, key placement, and a dated measured nyt.topStories probe; if it answers, name NYT — that never proves the Guardian key',
      trigger:
        'GNews leg unavailable, failed, or skipped — and only once NYT itself is measured connected',
    },
    {
      id: 'no-data',
      provider: 'NO_DATA',
      kind: 'NO_DATA',
      gatewayAction: null,
      status: 'NO_DATA',
      keyState: 'NOT_APPLICABLE',
      connected: false,
      callable: false,
      liveClaim: false,
      honestState:
        'NO_DATA headlines: no leg answered; report no data, never invent a headline and never report zero',
      trigger: 'all legs exhausted or none measured connected',
    },
  ] as ApiFallbackLeg[],
  nearLimit80: 80,
  nearLimit: {
    thresholdPct: 80,
    thresholdRatio: 0.8,
    action: 'switch to next leg before limit',
  },
  on429:
    'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
  execution: 'DISABLED',
  connected: false,
  liveClaim: false,
} as const;

/**
 * Pure leg picker. Returns the index into API_FALLBACK_LANE.legs of
 * the next leg to try, or -1 when the answer is NO_DATA.
 *
 * - A leg is pickable only when the caller lists it in
 *   availableLegIndexes, meaning the caller has measured that leg
 *   connected. Recorded status alone never makes a leg pickable:
 *   Guardian is KEY_STORED (not connected) and GNews and NYT are
 *   NOT_CONNECTED, so with no measured legs the honest answer
 *   today is -1 (NO_DATA headlines).
 * - Legs in failedLegIndexes are never retried.
 * - usagePct (primary usage) at/above the near-limit threshold
 *   (80) skips the primary so the caller switches before the limit.
 *   Unknown usage (null) is UNKNOWN, not zero and not near-limit.
 * - rateLimited (a 429 from the primary) hard-stops the primary:
 *   it is skipped, never retried, and the next distinct provider
 *   is picked once by this call. rateLimitedLegIndexes hard-stops
 *   any other leg the same way.
 * - The terminal NO_DATA leg is reported as -1, never as an index
 *   to "try".
 */
export function pickNextLeg(input: {
  failedLegIndexes?: number[];
  usagePct?: number | null;
  rateLimited?: boolean;
  availableLegIndexes?: number[];
  rateLimitedLegIndexes?: number[];
} = {}): number {
  const failed = new Set(input.failedLegIndexes ?? []);
  const available = new Set(input.availableLegIndexes ?? []);
  const hardStopped = new Set(input.rateLimitedLegIndexes ?? []);
  const usagePct = input.usagePct ?? null;
  const skipPrimary =
    input.rateLimited === true ||
    (usagePct !== null &&
      Number.isFinite(usagePct) &&
      usagePct >= API_FALLBACK_LANE.nearLimit.thresholdPct);
  const legs = API_FALLBACK_LANE.legs;
  for (let i = 0; i < legs.length; i++) {
    if (legs[i].kind === 'NO_DATA') return -1;
    if (!available.has(i)) continue;
    if (failed.has(i)) continue;
    if (hardStopped.has(i)) continue;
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

  if (lane.lane !== 6) problems.push('lane must be 6');
  if (lane.id !== 'guardian') problems.push("id must be 'guardian'");
  if (lane.primary.provider !== 'Guardian') {
    problems.push('primary provider must be Guardian');
  }
  if (lane.primary.status !== 'KEY_STORED') {
    problems.push(
      'primary status must stay KEY_STORED (not connected) until measured',
    );
  }
  if (!lane.primary.gatewayActions.includes('guardian.search')) {
    problems.push('primary gatewayActions must include guardian.search');
  }
  if (lane.primary.connected !== false) {
    problems.push('primary must not claim connected while KEY_STORED');
  }

  const expected: Array<[string, ApiFallbackLegKind, string]> = [
    ['Guardian', 'EXISTING_LEG_NOT_CHAINED', 'KEY_STORED'],
    ['GNews', 'CANDIDATE_NOT_CONNECTED', 'NOT_CONNECTED'],
    ['NYT', 'EXISTING_LEG_NOT_CHAINED', 'NOT_CONNECTED'],
    ['NO_DATA', 'NO_DATA', 'NO_DATA'],
  ];
  if (legs.length !== expected.length) {
    problems.push(`legs must have ${expected.length} entries`);
  }
  legs.forEach((leg, i) => {
    const want = expected[i];
    if (want) {
      if (leg.provider !== want[0]) {
        problems.push(
          `leg ${i} out of order: expected ${want[0]}, got ${leg.provider}`,
        );
      }
      if (leg.kind !== want[1]) {
        problems.push(`leg ${i} kind must be ${want[1]}, got ${leg.kind}`);
      }
      if (leg.status !== want[2]) {
        problems.push(
          `leg ${i} status must be ${want[2]}, got ${leg.status}`,
        );
      }
    }
    if (!leg.honestState) problems.push(`leg ${i} missing honestState`);
    if (!leg.trigger) problems.push(`leg ${i} missing trigger`);
    if (leg.connected !== false) {
      problems.push(`leg ${i} must not claim connected`);
    }
    if (leg.callable !== false) problems.push(`leg ${i} must not claim callable`);
    if (leg.liveClaim !== false) problems.push(`leg ${i} liveClaim must be false`);
    if (/live/i.test(leg.status)) {
      problems.push(`leg ${i} status must not claim live: ${leg.status}`);
    }
    if (leg.kind === 'NO_DATA' && i !== legs.length - 1) {
      problems.push('NO_DATA leg must be last');
    }
    if (
      i > 0 &&
      leg.kind !== 'NO_DATA' &&
      !/never proves the Guardian key/.test(leg.honestState)
    ) {
      problems.push(
        `fallback leg ${i} must state it never proves the Guardian key`,
      );
    }
  });

  const last = legs[legs.length - 1];
  if (!last || last.kind !== 'NO_DATA' || last.provider !== 'NO_DATA') {
    problems.push('legs must end with the NO_DATA leg');
  }
  if (last && last.gatewayAction !== null) {
    problems.push('NO_DATA leg gatewayAction must be null');
  }

  const seen = new Set<string>();
  for (const leg of legs) {
    const key = leg.provider.toLowerCase();
    if (seen.has(key)) problems.push(`duplicate provider: ${leg.provider}`);
    seen.add(key);
  }

  if (lane.nearLimit80 !== 80) problems.push('nearLimit80 must be 80');
  if (lane.nearLimit.thresholdPct !== 80) {
    problems.push('nearLimit.thresholdPct must be 80');
  }
  if (lane.nearLimit.thresholdRatio !== 0.8) {
    problems.push('nearLimit.thresholdRatio must be 0.8');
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
  if (lane.connected !== false) problems.push('lane must not claim connected');
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (pickNextLeg() !== -1) {
    problems.push('picker must return NO_DATA (-1) with no measured legs');
  }

  return problems;
}
