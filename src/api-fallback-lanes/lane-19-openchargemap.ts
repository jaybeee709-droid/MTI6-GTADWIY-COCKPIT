/* API fallback lane 19/20 — OpenChargeMap (EV charging points).
 *
 * Self-contained: no imports, no shared registry edits, no keys, no
 * signup, no fetch. This file only records the honest fallback plan.
 *
 * Truth state (2026-12-26 records, not re-measured here):
 *   primary  OpenChargeMap  openchargemap.poi  NOT_CONNECTED (no key yet)
 *   fallback NREL           nrel.stations      NOT_CONNECTED (no key yet)
 *   terminal NO_DATA charging points — never 0, never invented points.
 *
 * KEY STORED would not be connected, and neither leg even has a key
 * recorded here: env entries below are NAMES only, never values.
 * liveClaim is false and execution is DISABLED: read-only observation
 * planning only, nothing in this lane can call a provider.
 */

export type ApiFallbackLegRole = 'PRIMARY' | 'FALLBACK' | 'TERMINAL';
export type ApiFallbackLegStatus = 'NOT_CONNECTED' | 'NO_DATA';

export interface ApiFallbackLeg {
  readonly legId: string;
  readonly providerId: string;
  readonly provider: string;
  readonly role: ApiFallbackLegRole;
  /** Gateway action name, or null for the terminal NO_DATA leg. */
  readonly action: string | null;
  readonly status: ApiFallbackLegStatus;
  readonly access: 'READ_ONLY' | 'NONE';
  /** Env var NAME only (one home per key if Daniel chooses Netlify);
   *  null when the leg needs no key. Never a key value. */
  readonly keyEnvName: string | null;
  readonly data: string;
  readonly note: string;
}

export interface ApiFallbackLane {
  readonly lane: 19;
  readonly ofLanes: 20;
  readonly id: 'openchargemap';
  readonly title: string;
  readonly primary: ApiFallbackLeg;
  readonly legs: readonly ApiFallbackLeg[];
  readonly nearLimit80: {
    readonly thresholdPercent: 80;
    readonly action: 'STOP_LEG_AND_PICK_NEXT';
    readonly note: string;
  };
  readonly on429: {
    readonly policy: 'HARD_STOP';
    readonly retry: false;
    readonly action: 'STOP_LEG_AND_PICK_NEXT';
    readonly note: string;
  };
  readonly execution: 'DISABLED';
  readonly liveClaim: false;
  readonly readOnly: true;
}

const PRIMARY_LEG: ApiFallbackLeg = Object.freeze({
  legId: 'openchargemap-poi',
  providerId: 'openchargemap',
  provider: 'OpenChargeMap',
  role: 'PRIMARY',
  action: 'openchargemap.poi',
  status: 'NOT_CONNECTED',
  access: 'READ_ONLY',
  keyEnvName: 'MTI6_OPENCHARGEMAP_API_KEY',
  data: 'EV charging points (POI observation)',
  note: 'Dec 26 next batch: gateway leg + paste box wired, no key yet, '
    + 'NOT_CONNECTED. Email-only signup, key in app box (default) or '
    + 'Netlify MTI6_OPENCHARGEMAP_API_KEY if chosen, then dated '
    + 'openchargemap.poi probe before any live claim.',
});

const FALLBACK_LEG: ApiFallbackLeg = Object.freeze({
  legId: 'nrel-stations',
  providerId: 'nrel',
  provider: 'NREL',
  role: 'FALLBACK',
  action: 'nrel.stations',
  status: 'NOT_CONNECTED',
  access: 'READ_ONLY',
  keyEnvName: 'MTI6_NREL_API_KEY',
  data: 'Alt-fuel stations incl. EV charging (station observation)',
  note: 'Fallback only, not identical coverage to OpenChargeMap POIs. '
    + 'Dec 26 next batch: gateway leg + paste box wired, no key yet, '
    + 'NOT_CONNECTED. Email-only signup, key in app box first or '
    + 'Netlify MTI6_NREL_API_KEY if chosen, then dated nrel.stations probe.',
});

const TERMINAL_LEG: ApiFallbackLeg = Object.freeze({
  legId: 'no-data-charging-points',
  providerId: 'none',
  provider: 'NO_DATA',
  role: 'TERMINAL',
  action: null,
  status: 'NO_DATA',
  access: 'NONE',
  keyEnvName: null,
  data: 'Charging points: NO_DATA',
  note: 'Terminal state when no leg is connected/available. NO_DATA is '
    + 'not 0 charging points and no point, count, or availability is invented.',
});

export const API_FALLBACK_LANE: ApiFallbackLane = Object.freeze({
  lane: 19,
  ofLanes: 20,
  id: 'openchargemap',
  title: 'OpenChargeMap EV charging points, NREL stations fallback',
  primary: PRIMARY_LEG,
  legs: Object.freeze([PRIMARY_LEG, FALLBACK_LEG, TERMINAL_LEG]),
  nearLimit80: Object.freeze({
    thresholdPercent: 80 as const,
    action: 'STOP_LEG_AND_PICK_NEXT' as const,
    note: 'At or above 80% of a leg\'s known quota, stop using that leg '
      + 'and pick the next leg before the hard limit. Unknown quota or '
      + 'usage is UNKNOWN, never treated as 0% used.',
  }),
  on429: Object.freeze({
    policy: 'HARD_STOP' as const,
    retry: false as const,
    action: 'STOP_LEG_AND_PICK_NEXT' as const,
    note: 'On HTTP 429: HARD_STOP that provider leg for this task, no '
      + 'retry and no hammering, pick the next leg, and report the 429. '
      + 'If no leg remains, the result is NO_DATA charging points.',
  }),
  execution: 'DISABLED',
  liveClaim: false,
  readOnly: true,
});

/* ------------------------------------------------------------------ */
/* pickNextLeg: pure planner. It never fetches and never upgrades a    */
/* leg's recorded status on its own — a caller may only pass a leg as  */
/* 'AVAILABLE' after a real dated probe elsewhere proved it. With no  */
/* input, both provider legs are NOT_CONNECTED, so the honest pick is */
/* the terminal NO_DATA leg.                                           */
/* ------------------------------------------------------------------ */

export interface PickNextLegInput {
  /** Caller-measured status override per legId; only 'AVAILABLE' is
   *  pickable. Absent = the leg's recorded status in this file. */
  readonly statusByLegId?: Readonly<Record<string, string>>;
  /** Caller-measured quota usage percent per legId. Absent/null =
   *  UNKNOWN usage, which does not by itself block an AVAILABLE leg
   *  and is never read as 0. */
  readonly usagePercentByLegId?: Readonly<Record<string, number | null | undefined>>;
  readonly failedLegIds?: readonly string[];
  readonly rateLimitedLegIds?: readonly string[];
}

export interface PickNextLegResult {
  readonly leg: ApiFallbackLeg;
  readonly legId: string;
  readonly isTerminal: boolean;
  readonly dataState: 'PROVIDER_LEG' | 'NO_DATA';
  readonly reason:
    | 'PRIMARY_AVAILABLE'
    | 'FALLBACK_AVAILABLE'
    | 'NO_CONNECTED_LEG_NO_DATA';
  readonly skipped: readonly { legId: string; why: string }[];
}

export function pickNextLeg(input: PickNextLegInput = {}): PickNextLegResult {
  const failed = new Set(input.failedLegIds ?? []);
  const rateLimited = new Set(input.rateLimitedLegIds ?? []);
  const skipped: { legId: string; why: string }[] = [];

  for (const leg of API_FALLBACK_LANE.legs) {
    if (leg.role === 'TERMINAL') continue;
    if (rateLimited.has(leg.legId)) {
      skipped.push({ legId: leg.legId, why: '429 HARD_STOP, no retry' });
      continue;
    }
    if (failed.has(leg.legId)) {
      skipped.push({ legId: leg.legId, why: 'leg failed' });
      continue;
    }
    const status = input.statusByLegId?.[leg.legId] ?? leg.status;
    if (status !== 'AVAILABLE') {
      skipped.push({ legId: leg.legId, why: `status ${status}, not AVAILABLE` });
      continue;
    }
    const usage = input.usagePercentByLegId?.[leg.legId];
    if (typeof usage === 'number'
      && usage >= API_FALLBACK_LANE.nearLimit80.thresholdPercent) {
      skipped.push({
        legId: leg.legId,
        why: `usage ${usage}% at/above near-limit 80%`,
      });
      continue;
    }
    return Object.freeze({
      leg,
      legId: leg.legId,
      isTerminal: false,
      dataState: 'PROVIDER_LEG' as const,
      reason: leg.role === 'PRIMARY'
        ? 'PRIMARY_AVAILABLE' as const
        : 'FALLBACK_AVAILABLE' as const,
      skipped: Object.freeze(skipped),
    });
  }

  const terminal = API_FALLBACK_LANE.legs[API_FALLBACK_LANE.legs.length - 1];
  return Object.freeze({
    leg: terminal,
    legId: terminal.legId,
    isTerminal: true,
    dataState: 'NO_DATA' as const,
    reason: 'NO_CONNECTED_LEG_NO_DATA' as const,
    skipped: Object.freeze(skipped),
  });
}

/* ------------------------------------------------------------------ */
/* laneProblems: honesty/shape validator. [] means the lane record is */
/* internally consistent; it does not mean any leg is connected.     */
/* ------------------------------------------------------------------ */

export function laneProblems(
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  const legs = lane.legs ?? [];

  if (lane.lane !== 19) problems.push(`lane must be 19, got ${lane.lane}`);
  if (lane.ofLanes !== 20) problems.push(`ofLanes must be 20, got ${lane.ofLanes}`);
  if (lane.id !== 'openchargemap') problems.push(`id must be openchargemap, got ${lane.id}`);
  if (lane.execution !== 'DISABLED') problems.push('execution must be DISABLED');
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (lane.readOnly !== true) problems.push('readOnly must be true');
  if (lane.nearLimit80?.thresholdPercent !== 80) {
    problems.push('nearLimit80.thresholdPercent must be 80');
  }
  if (lane.nearLimit80?.action !== 'STOP_LEG_AND_PICK_NEXT') {
    problems.push('nearLimit80.action must be STOP_LEG_AND_PICK_NEXT');
  }
  if (lane.on429?.policy !== 'HARD_STOP') problems.push('on429.policy must be HARD_STOP');
  if (lane.on429?.retry !== false) problems.push('on429.retry must be false');
  if (lane.on429?.action !== 'STOP_LEG_AND_PICK_NEXT') {
    problems.push('on429.action must be STOP_LEG_AND_PICK_NEXT');
  }

  if (legs.length !== 3) problems.push(`legs must be exactly 3, got ${legs.length}`);
  const [primary, fallback, terminal] = legs;
  if (!primary || lane.primary !== primary) {
    problems.push('primary must be legs[0]');
  }
  if (primary?.role !== 'PRIMARY' || primary?.providerId !== 'openchargemap'
    || primary?.action !== 'openchargemap.poi') {
    problems.push('legs[0] must be PRIMARY openchargemap openchargemap.poi');
  }
  if (fallback?.role !== 'FALLBACK' || fallback?.providerId !== 'nrel'
    || fallback?.action !== 'nrel.stations') {
    problems.push('legs[1] must be FALLBACK nrel nrel.stations');
  }
  if (terminal?.role !== 'TERMINAL' || terminal?.status !== 'NO_DATA'
    || terminal?.action !== null || terminal?.keyEnvName !== null) {
    problems.push('legs[2] must be TERMINAL NO_DATA with no action/key');
  }
  for (const leg of legs.slice(0, 2)) {
    if (leg.status !== 'NOT_CONNECTED') {
      problems.push(`${leg.legId} status must stay NOT_CONNECTED until a dated probe, got ${leg.status}`);
    }
    if (leg.access !== 'READ_ONLY') problems.push(`${leg.legId} access must be READ_ONLY`);
  }

  const legIds = legs.map((l) => l.legId);
  if (new Set(legIds).size !== legIds.length) problems.push('duplicate legId');
  const actions = legs.map((l) => l.action).filter((a) => a !== null);
  if (new Set(actions).size !== actions.length) problems.push('duplicate action');
  for (const leg of legs) {
    if (leg.keyEnvName !== null
      && !/^MTI6_[A-Z0-9_]+_API_KEY$/.test(leg.keyEnvName)) {
      problems.push(`${leg.legId} keyEnvName must be an MTI6_*_API_KEY name only`);
    }
    if (leg.status !== 'NOT_CONNECTED' && leg.status !== 'NO_DATA') {
      problems.push(`${leg.legId} status must not claim live/connected`);
    }
  }
  return problems;
}
