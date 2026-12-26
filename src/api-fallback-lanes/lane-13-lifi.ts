/* API fallback lane 13/20 — LI.FI route quote (observation only).
 *
 * Design record only: this module wires nothing, fetches nothing,
 * and holds no key or key value (env NAMES only). It names the
 * ordered legs behind the LI.FI primary so a later integration can
 * chain them without inventing state.
 *
 * Honest labels:
 * - LI.FI lifi.quote is KEY_STORED: a key is stored, but KEY_STORED
 *   is not connected and not connection-tested (the gateway quote
 *   answered 502 twice on 2026-12-18). liveClaim stays false.
 * - Quote observation only: any transactionRequest in an upstream
 *   answer is dropped, never retained, signed, or sent. There is
 *   NO execution fallback in this lane, ever; a DEX/execution flip
 *   is gated on the owner's explicit ruling.
 * - Relay (relay.quote) is NOT_CONNECTED and Socket (Bungee) is a
 *   REQUEST_ACCESS candidate: both are named in chain order but
 *   neither is callable today, so pickNextLeg skips them rather
 *   than pretending a fallback answered.
 * - The chain ends at a NO_DATA quote; no quote, amount, or rate
 *   is invented to fill a gap, and NO_DATA is never zero.
 * - Execution is DISABLED.
 */

export type ApiFallbackLegKind =
  | 'PRIMARY_KEY_STORED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'CANDIDATE_REQUEST_ACCESS'
  | 'NO_DATA';

export interface ApiFallbackLeg {
  provider: string;
  kind: ApiFallbackLegKind;
  gatewayAction: string | null;
  /** Recorded connection state; KEY_STORED is not connected. */
  status: string;
  /** QUOTE_ONLY for every quote leg; NO_DATA for the terminal leg. */
  access: 'QUOTE_ONLY' | 'NO_DATA';
  /** May a caller attempt this leg today? Unconnected legs: false. */
  callable: boolean;
  /** Env NAME only, never a value; null when no env seam exists. */
  envName: string | null;
  honestState: string;
  trigger: string;
}

export const API_FALLBACK_LANE = {
  lane: 13,
  id: 'lifi',
  primary: {
    provider: 'LI.FI',
    gatewayActions: ['lifi.quote'],
    status: 'KEY_STORED',
    access: 'QUOTE_ONLY',
    observationOnly: true,
    dexFlip: 'GATED_OWNER_RULING_REQUIRED',
  },
  legs: [
    {
      provider: 'LI.FI',
      kind: 'PRIMARY_KEY_STORED',
      gatewayAction: 'lifi.quote',
      status: 'KEY_STORED',
      access: 'QUOTE_ONLY',
      callable: true,
      envName: 'MTI6_LIFI_API_KEY',
      honestState:
        'KEY_STORED, not connected and not connection-tested: key stored, gateway lifi.quote answered 502 twice on 2026-12-18; quote observation only, transactionRequest dropped, never executed or bridged',
      trigger:
        'first choice while usage is below the near-limit threshold and no 429 has been seen',
    },
    {
      provider: 'Relay',
      kind: 'CANDIDATE_NOT_CONNECTED',
      gatewayAction: 'relay.quote',
      status: 'NOT_CONNECTED',
      access: 'QUOTE_ONLY',
      callable: false,
      envName: 'MTI6_RELAY_API_KEY',
      honestState:
        'NOT_CONNECTED: relay.quote handler answers NOT_CONFIGURED without the key and no dated probe has measured it; named as the first fallback in order, but not callable today and never proof the LI.FI key works',
      trigger:
        'primary failed, primary usage reached the near-limit threshold, or primary returned 429 (hard stop, switch once) — once this leg is connected and measured',
    },
    {
      provider: 'Socket (Bungee)',
      kind: 'CANDIDATE_REQUEST_ACCESS',
      gatewayAction: null,
      status: 'REQUEST_ACCESS',
      access: 'QUOTE_ONLY',
      callable: false,
      envName: 'MTI6_SOCKET_API_KEY',
      honestState:
        'REQUEST_ACCESS candidate: affiliate approval still owed, no handler, probe, or env read wired; quote observation only if it is ever approved and measured, never an execution leg',
      trigger:
        'Relay leg failed or was skipped — once access is granted, a handler is wired, and a dated quote probe measures it',
    },
    {
      provider: 'NO_DATA',
      kind: 'NO_DATA',
      gatewayAction: null,
      status: 'NO_DATA',
      access: 'NO_DATA',
      callable: false,
      envName: null,
      honestState:
        'NO_DATA quote: no callable leg answered; report no quote, never invent an amount or rate and never report zero',
      trigger: 'all callable legs exhausted or skipped',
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
 * the next leg to try, or -1 when the answer is the NO_DATA quote.
 *
 * - Legs in failedLegIndexes are never retried.
 * - Non-callable legs (Relay NOT_CONNECTED, Socket REQUEST_ACCESS)
 *   are skipped, never "tried": today a primary failure, near-limit
 *   switch, or 429 therefore lands on NO_DATA, not on a pretend
 *   fallback. Flipping a leg callable takes a later reviewed change
 *   after a dated measurement.
 * - usagePct at/above the near-limit threshold (80) skips the
 *   primary (leg 0) so the caller switches before hitting the limit.
 * - rateLimited (a 429 from the primary) hard-stops the primary:
 *   it is skipped, never retried, and the next distinct provider
 *   is picked once by this call.
 * - The terminal NO_DATA leg is reported as -1, never as an index
 *   to "try". No index returned here is ever an execution leg.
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
    if (!legs[i].callable) continue;
    if (failed.has(i)) continue;
    if (i === 0 && skipPrimary) continue;
    return i;
  }
  return -1;
}

/** Structural validator; returns [] when the lane record is sound.
 *  Accepts a lane-shaped record so a mutated copy can be checked:
 *  any execution leg (execute/sign/send/broadcast/bridge/swap in
 *  its kind, access, or gateway action, or a non-QUOTE_ONLY access)
 *  is rejected — this lane has no execution fallback, ever. */
export function laneProblems(
  lane: typeof API_FALLBACK_LANE = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  const legs = lane.legs as readonly ApiFallbackLeg[];

  if (lane.lane !== 13) problems.push('lane must be 13');
  if (lane.id !== 'lifi') problems.push("id must be 'lifi'");
  if (lane.primary.provider !== 'LI.FI') {
    problems.push('primary provider must be LI.FI');
  }
  if (lane.primary.status !== 'KEY_STORED') {
    problems.push('primary status must stay KEY_STORED (not connected)');
  }
  if (!lane.primary.gatewayActions.includes('lifi.quote')) {
    problems.push('primary gatewayActions must include lifi.quote');
  }
  if (lane.primary.access !== 'QUOTE_ONLY' || !lane.primary.observationOnly) {
    problems.push('primary must stay QUOTE_ONLY observation only');
  }
  if (lane.primary.dexFlip !== 'GATED_OWNER_RULING_REQUIRED') {
    problems.push('DEX flip must stay gated on the owner ruling');
  }

  const expectedOrder = ['LI.FI', 'Relay', 'Socket (Bungee)', 'NO_DATA'];
  const expectedStatus = [
    'KEY_STORED',
    'NOT_CONNECTED',
    'REQUEST_ACCESS',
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
    if (expectedStatus[i] !== undefined && leg.status !== expectedStatus[i]) {
      problems.push(
        `leg ${i} status must stay ${expectedStatus[i]}, got ${leg.status}`,
      );
    }
    if (!leg.honestState) problems.push(`leg ${i} missing honestState`);
    if (!leg.trigger) problems.push(`leg ${i} missing trigger`);
    if (leg.kind === 'NO_DATA' && i !== legs.length - 1) {
      problems.push('NO_DATA leg must be last');
    }
    /* No execution fallback, ever: reject any leg that is not a
     * quote-observation (or terminal NO_DATA) leg, and any leg
     * whose kind/access/action names an execution operation. */
    if (leg.access !== 'QUOTE_ONLY' && leg.access !== 'NO_DATA') {
      problems.push(
        `leg ${i} (${leg.provider}) access ${leg.access} rejected: execution legs are forbidden in this lane`,
      );
    }
    const executionShape = `${leg.kind} ${leg.access} ${leg.gatewayAction ?? ''}`;
    if (/execut|sign|send|broadcast|bridge|swap/i.test(executionShape)) {
      problems.push(
        `leg ${i} (${leg.provider}) rejected: execution leg forbidden, quote observation only`,
      );
    }
    if (
      (leg.status === 'NOT_CONNECTED' || leg.status === 'REQUEST_ACCESS') &&
      leg.callable
    ) {
      problems.push(
        `leg ${i} (${leg.provider}) is ${leg.status} and must not be callable`,
      );
    }
    if (leg.kind === 'NO_DATA' && leg.gatewayAction !== null) {
      problems.push('NO_DATA leg must have no gateway action');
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
