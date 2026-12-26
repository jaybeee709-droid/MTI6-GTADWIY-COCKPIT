/**
 * API fallback lane 5/20 — OpenWeather current weather.
 *
 * Self-contained descriptor only: no fetch, no keys, no signup, no shared
 * edits. It records the ordered fallback chain behind the existing
 * `openweather.current` gateway action so an integrator can wire it later
 * without guessing states.
 *
 * Truth rules for this lane:
 * - Primary is OpenWeather FREE current weather only. Its state is
 *   RECORDED_LIVE (dated 2026-12-18, measured via gateway), NOT a fresh
 *   live claim — `liveClaim` stays false until re-measured.
 * - The card / pay-per-call tier of OpenWeather is NEVER a leg here.
 *   `laneProblems()` rejects any such leg structurally.
 * - Open-Meteo (keyless) is the distinct-provider fallback CANDIDATE. It
 *   exists elsewhere in the app but is NOT chained behind
 *   `openweather.current`, so for this lane it is CANDIDATE_NOT_CONNECTED
 *   and is never picked until an integrator marks it connected after
 *   wiring + a dated test.
 * - Cache is the existing 10-minute in-memory weather-sky cache: a real
 *   past reading, served only inside its window and labelled with age.
 * - Terminal leg is NO_DATA. Weather is never invented: no default
 *   temperature, condition, or "probably clear" fallback exists.
 * - Execution is DISABLED: this file describes routing, it runs nothing.
 */

export type ApiFallbackLegKind =
  | 'EXISTING_RUNTIME'
  | 'EXISTING_LEG_NOT_CHAINED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'CACHE'
  | 'NO_DATA';

export interface ApiFallbackLeg {
  /** Stable leg id, unique inside the lane. */
  id: string;
  /** Provider identity; a 429 switch must land on a DISTINCT provider. */
  provider: string;
  kind: ApiFallbackLegKind;
  /** Gateway action / seam name, when one exists. */
  action: string | null;
  /** Honest connection state of this leg for THIS lane. */
  state: string;
  /** True only for keyless legs (no key to store or leak). */
  keyless: boolean;
  /** A leg may claim live only with a dated measurement behind it. */
  liveClaim: boolean;
  note: string;
}

export const API_FALLBACK_LANE = {
  lane: 5,
  id: 'openweather',
  family: 'weather',
  primary: {
    legId: 'openweather-current',
    provider: 'openweather',
    action: 'openweather.current',
    state: 'RECORDED_LIVE',
    recordedAt: '2026-12-18',
    tier: 'FREE_CURRENT_ONLY',
    /** The card / pay-per-call tier is forbidden in this lane, always. */
    neverOneCall: true,
    liveClaim: false,
  },
  /** Ordered fallback chain: first usable leg wins, NO_DATA is terminal. */
  legs: [
    {
      id: 'openweather-current',
      provider: 'openweather',
      kind: 'EXISTING_RUNTIME',
      action: 'openweather.current',
      state: 'RECORDED_LIVE',
      keyless: false,
      liveClaim: false,
      note: 'Existing gateway action, free current weather only, measured LIVE via gateway 2026-12-18 (dated, not re-measured). Card/pay-per-call tier never enabled or called.',
    },
    {
      id: 'open-meteo-current',
      provider: 'open-meteo',
      kind: 'CANDIDATE_NOT_CONNECTED',
      action: null,
      state: 'CANDIDATE_NOT_CONNECTED',
      keyless: true,
      liveClaim: false,
      note: 'Keyless distinct-provider fallback candidate. Present elsewhere in the app but NOT chained behind openweather.current; wire + dated-test before marking connected. Until then this leg is skipped, never assumed.',
    },
    {
      id: 'weather-sky-cache',
      provider: 'openweather',
      kind: 'CACHE',
      action: 'openweather.current',
      state: 'CACHE_10_MIN',
      keyless: false,
      liveClaim: false,
      note: 'Existing 10-minute in-memory cache per rounded point (weather-sky). A real past reading only, served inside its window and labelled with its age; expired cache is NO_DATA, not fresh weather.',
    },
    {
      id: 'no-data',
      provider: 'none',
      kind: 'NO_DATA',
      action: null,
      state: 'NO_DATA',
      keyless: true,
      liveClaim: false,
      note: 'Terminal leg. Weather is never invented: no default temperature, condition, or estimated sky.',
    },
  ] as ApiFallbackLeg[],
  /** At/above 80% of a leg quota, stop leaning on it and switch once. */
  nearLimit: 0.8,
  nearLimitPercent: 80,
  on429: 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
  execution: 'DISABLED',
  liveClaim: false,
  weatherNeverInvented: true,
} as const;

export type ApiFallbackLane = typeof API_FALLBACK_LANE;

export interface PickNextLegState {
  /** Leg ids that already failed for this request. */
  failedLegIds?: readonly string[];
  /** Leg ids whose provider answered 429: hard stop, never retry them. */
  rateLimitedLegIds?: readonly string[];
  /** Quota usage fraction 0..1 per leg id; >= nearLimit means switch. */
  usageFractionByLegId?: Readonly<Record<string, number>>;
  /**
   * Candidate legs an integrator has actually wired + dated-tested.
   * A CANDIDATE_NOT_CONNECTED leg is pickable only when listed here.
   */
  connectedLegIds?: readonly string[];
  /** Whether a cached reading exists for the requested point. */
  cacheAvailable?: boolean;
  /** Age of that cached reading; older than the window means NO_DATA. */
  cacheAgeMs?: number;
}

/** Existing weather-sky cache window (src/weather-sky-paint.ts). */
export const LANE_05_CACHE_MAX_AGE_MS = 10 * 60 * 1000;

/**
 * Pick the next usable leg in chain order. Pure routing decision only —
 * it performs no fetch and grants no execution.
 *
 * - 429 / failed / near-limit (>=80%) legs are skipped, never retried.
 * - A candidate leg is skipped until explicitly marked connected.
 * - Cache is picked only when present and inside its 10-minute window.
 * - Otherwise the terminal NO_DATA leg is returned.
 */
export function pickNextLeg(
  state: PickNextLegState = {},
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): ApiFallbackLeg {
  const failed = new Set(state.failedLegIds ?? []);
  const rateLimited = new Set(state.rateLimitedLegIds ?? []);
  const connected = new Set(state.connectedLegIds ?? []);
  const usage = state.usageFractionByLegId ?? {};
  // Providers hard-stopped by 429: no other leg of that provider either,
  // except CACHE, which makes no new provider call.
  const stoppedProviders = new Set(
    lane.legs.filter((l) => rateLimited.has(l.id)).map((l) => l.provider),
  );

  for (const leg of lane.legs) {
    if (leg.kind === 'NO_DATA') return leg;
    if (failed.has(leg.id) || rateLimited.has(leg.id)) continue;
    if (leg.kind !== 'CACHE' && stoppedProviders.has(leg.provider)) continue;
    const used = usage[leg.id];
    if (typeof used === 'number' && used >= lane.nearLimit) continue;
    if (leg.kind === 'CANDIDATE_NOT_CONNECTED' && !connected.has(leg.id)) continue;
    if (leg.kind === 'CACHE') {
      if (!state.cacheAvailable) continue;
      if (typeof state.cacheAgeMs === 'number' && state.cacheAgeMs > LANE_05_CACHE_MAX_AGE_MS) continue;
    }
    return leg;
  }
  return lane.legs[lane.legs.length - 1];
}

const KIND_ORDER: Record<ApiFallbackLegKind, number> = {
  EXISTING_RUNTIME: 0,
  EXISTING_LEG_NOT_CHAINED: 1,
  CANDIDATE_NOT_CONNECTED: 2,
  CACHE: 3,
  NO_DATA: 4,
};

/** Structural check for the forbidden card / pay-per-call tier. */
function isForbiddenTierLeg(leg: ApiFallbackLeg): boolean {
  const fields = [leg.id, leg.provider, leg.action ?? '', leg.state]
    .join(' ')
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
  return fields.includes('onecall');
}

/**
 * Validate a lane descriptor; returns human-readable problems ([] = ok).
 * Rejects, among other things, ANY leg for the forbidden card /
 * pay-per-call tier, a live claim without measurement, a candidate
 * presented as connected, and a chain that does not end in NO_DATA.
 */
export function laneProblems(lane: ApiFallbackLane = API_FALLBACK_LANE): string[] {
  const problems: string[] = [];
  if (lane.lane !== 5) problems.push(`lane must be 5, got ${lane.lane}`);
  if (lane.id !== 'openweather') problems.push(`id must be 'openweather', got '${lane.id}'`);
  if (lane.execution !== 'DISABLED') problems.push('execution must stay DISABLED');
  if (lane.liveClaim !== false) problems.push('liveClaim must stay false until re-measured');
  if (lane.nearLimit !== 0.8) problems.push(`nearLimit must be 0.8 (80%), got ${lane.nearLimit}`);
  if (lane.on429 !== 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE') {
    problems.push('on429 must hard-stop the provider, never retry, switch distinct provider once');
  }
  if (lane.primary.action !== 'openweather.current') {
    problems.push(`primary action must be openweather.current, got '${lane.primary.action}'`);
  }
  if (lane.primary.state !== 'RECORDED_LIVE') {
    problems.push('primary state must be RECORDED_LIVE (dated), not a fresh live claim');
  }
  if (lane.primary.neverOneCall !== true) {
    problems.push('primary.neverOneCall must be true: free current tier only');
  }

  const legs = lane.legs;
  if (legs.length === 0) {
    problems.push('legs must not be empty');
    return problems;
  }
  if (legs[0].id !== lane.primary.legId) problems.push('first leg must be the primary leg');
  if (legs[legs.length - 1].kind !== 'NO_DATA') {
    problems.push('chain must end in NO_DATA: weather is never invented');
  }

  const seen = new Set<string>();
  let lastRank = -1;
  for (const leg of legs) {
    if (seen.has(leg.id)) problems.push(`duplicate leg id '${leg.id}'`);
    seen.add(leg.id);
    const rank = KIND_ORDER[leg.kind];
    if (rank === undefined) problems.push(`leg '${leg.id}' has unknown kind '${leg.kind}'`);
    else if (rank < lastRank) problems.push(`leg '${leg.id}' (${leg.kind}) is out of chain order`);
    else lastRank = rank;
    if (isForbiddenTierLeg(leg)) {
      problems.push(`leg '${leg.id}' is the forbidden card/pay-per-call tier: never a leg in this lane`);
    }
    if (leg.liveClaim) problems.push(`leg '${leg.id}' claims live without a dated measurement in this lane`);
    if (leg.kind === 'CANDIDATE_NOT_CONNECTED' && leg.state !== 'CANDIDATE_NOT_CONNECTED') {
      problems.push(`candidate leg '${leg.id}' must stay CANDIDATE_NOT_CONNECTED until wired + tested`);
    }
  }

  const candidate = legs.find((l) => l.kind === 'CANDIDATE_NOT_CONNECTED');
  if (!candidate) {
    problems.push('a distinct-provider CANDIDATE_NOT_CONNECTED fallback leg is required');
  } else if (candidate.provider === lane.primary.provider) {
    problems.push('fallback candidate must be a DISTINCT provider from the primary');
  }
  return problems;
}
