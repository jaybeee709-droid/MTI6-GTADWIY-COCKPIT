/* Lane 20/20 API fallback — FRED economic series (observation only).
 *
 * Self-contained: no shared registry edits, no keys, no signup, no fetch.
 * Primary FRED (fred.series) is NOT_CONNECTED: gateway leg + paste box
 * wired Dec 26, no key yet. Fallback chain, in order:
 *   1. FRED fred.series            NOT_CONNECTED
 *   2. World Bank (keyless)        CANDIDATE_NOT_CONNECTED
 *   3. Labelled stale cache        only if previously measured + labelled
 *   4. NO_DATA                     terminal, never 0, never fabricated
 *
 * Truth rules: economic series are dated observations, never "live".
 * Every served value must carry its series date / as-of date. A stale
 * value without a label is never served. KEY STORED (if that day comes)
 * is not connected; only a dated measured probe promotes a leg.
 * Execution is DISABLED by design; this lane only describes routing.
 */

export type FallbackLegStatus =
  | 'NOT_CONNECTED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'CONNECTED'
  | 'LABELLED_STALE_CACHE'
  | 'NO_DATA';

export interface ApiFallbackLeg {
  /** Stable leg id, unique within the lane. */
  id: string;
  provider: string;
  /** Gateway action name, or null for non-network terminal legs. */
  action: string | null;
  status: FallbackLegStatus;
  /** True only for legs that would make a network call if connected. */
  network: boolean;
  keyless: boolean;
  /** Env var NAME only, never a value. Null when keyless / no key. */
  keyEnvName: string | null;
  /** Series are dated; no leg in this lane may claim live data. */
  liveClaim: false;
  /** What must be shown alongside any value from this leg. */
  labelling: string;
  note: string;
}

export interface ApiFallbackLane {
  lane: 20;
  id: 'fred';
  primary: ApiFallbackLeg;
  legs: readonly ApiFallbackLeg[];
  nearLimit80: {
    thresholdRatio: 0.8;
    /** FRED free-key quota is UNMEASURED here; never invent a number. */
    quota: 'UNMEASURED';
    action: 'STOP_PRIMARY_BEFORE_LIMIT';
    note: string;
  };
  on429: {
    action: 'HARD_STOP';
    retry: false;
    rotateKey: false;
    /** After 429 no network leg is tried; cache/NO_DATA only. */
    networkFallbackAfter429: false;
    note: string;
  };
  access: 'READ_ONLY';
  readOnly: true;
  execution: 'DISABLED';
  liveClaim: false;
}

const FRED_LEG: ApiFallbackLeg = {
  id: 'fred.series',
  provider: 'FRED',
  action: 'fred.series',
  status: 'NOT_CONNECTED',
  network: true,
  keyless: false,
  keyEnvName: 'MTI6_FRED_API_KEY',
  liveClaim: false,
  labelling: 'series id + observation date + units; dated, never live',
  note: 'Dec 26: gateway leg + paste box wired, no key yet, NOT_CONNECTED. '
    + 'Free key later (app box default, or Netlify MTI6_FRED_API_KEY if '
    + 'chosen — NAME only here), then a dated fred.series probe before '
    + 'any promotion. KEY STORED would still not be connected.',
};

const WORLD_BANK_LEG: ApiFallbackLeg = {
  id: 'worldbank.indicator',
  provider: 'World Bank',
  action: null,
  status: 'CANDIDATE_NOT_CONNECTED',
  network: true,
  keyless: true,
  keyEnvName: null,
  liveClaim: false,
  labelling: 'indicator code + country + year/date; dated, never live',
  note: 'Keyless candidate only: not wired, not probed, CANDIDATE_NOT_CONNECTED. '
    + 'World Bank indicators are not a 1:1 substitute for FRED series ids; '
    + 'a leg may only serve an explicitly mapped indicator, labelled with '
    + 'its own code/date/units — never relabelled as FRED data. Needs a '
    + 'dated probe + terms check before wiring.',
};

const STALE_CACHE_LEG: ApiFallbackLeg = {
  id: 'cache.stale-labelled',
  provider: 'Labelled stale cache',
  action: null,
  status: 'LABELLED_STALE_CACHE',
  network: false,
  keyless: true,
  keyEnvName: null,
  liveClaim: false,
  labelling: 'STALE label + original series date + cached-as-of date required',
  note: 'Only previously measured values may be cached and re-served, and '
    + 'only with the stale label and both dates attached. Unlabelled or '
    + 'undated cache is never served; fall through to NO_DATA instead.',
};

const NO_DATA_LEG: ApiFallbackLeg = {
  id: 'terminal.no-data',
  provider: 'NO_DATA',
  action: null,
  status: 'NO_DATA',
  network: false,
  keyless: true,
  keyEnvName: null,
  liveClaim: false,
  labelling: 'NO_DATA shown as-is; never 0, never an estimate',
  note: 'Terminal state when no connected leg and no labelled stale cache '
    + 'exist. NO_DATA is not zero and not UNVERIFIED.',
};

export const API_FALLBACK_LANE: ApiFallbackLane = {
  lane: 20,
  id: 'fred',
  primary: FRED_LEG,
  legs: [FRED_LEG, WORLD_BANK_LEG, STALE_CACHE_LEG, NO_DATA_LEG],
  nearLimit80: {
    thresholdRatio: 0.8,
    quota: 'UNMEASURED',
    action: 'STOP_PRIMARY_BEFORE_LIMIT',
    note: 'At >=80% of a measured quota, stop calling the primary and fall '
      + 'through the chain instead of spending the last headroom. Quota is '
      + 'UNMEASURED until a dated probe measures it; no number is invented.',
  },
  on429: {
    action: 'HARD_STOP',
    retry: false,
    rotateKey: false,
    networkFallbackAfter429: false,
    note: 'On HTTP 429: hard stop all network legs for this lane. No retry, '
      + 'no key rotation, no hammering the fallback provider either. Serve '
      + 'labelled stale cache if present, otherwise NO_DATA.',
  },
  access: 'READ_ONLY',
  readOnly: true,
  execution: 'DISABLED',
  liveClaim: false,
};

export interface PickNextLegState {
  /** Leg ids already tried and failed in this request. */
  failedLegIds?: readonly string[];
  /** Measured usage as a ratio of measured quota (0..1), if known. */
  usageRatio?: number;
  /** HTTP status just received, if any. 429 triggers the hard stop. */
  httpStatus?: number;
  /** A previously measured cache entry exists. */
  hasStaleCache?: boolean;
  /** That cache entry carries stale label + series date + as-of date. */
  staleCacheLabelled?: boolean;
  /**
   * Caller-measured leg status overrides (e.g. after a future dated probe
   * promotes a leg to CONNECTED). Defaults are the honest recorded states;
   * an override is the caller's measurement claim, never assumed here.
   */
  legStates?: Readonly<Record<string, FallbackLegStatus>>;
}

/**
 * Pick the next usable leg, or the NO_DATA terminal leg.
 * Never returns a NOT_CONNECTED / CANDIDATE_NOT_CONNECTED network leg,
 * never returns unlabelled stale cache, and after 429 returns no
 * network leg at all (hard stop).
 */
export function pickNextLeg(state: PickNextLegState = {}): ApiFallbackLeg {
  const failed = new Set(state.failedLegIds ?? []);
  const hardStop = state.httpStatus === 429;
  const nearLimit = typeof state.usageRatio === 'number'
    && state.usageRatio >= API_FALLBACK_LANE.nearLimit80.thresholdRatio;

  for (const leg of API_FALLBACK_LANE.legs) {
    if (failed.has(leg.id)) continue;
    const status = state.legStates?.[leg.id] ?? leg.status;

    if (leg.network) {
      if (hardStop) continue;
      if (status !== 'CONNECTED') continue;
      /* Near-limit: spare the primary; a connected fallback may serve. */
      if (nearLimit && leg.id === API_FALLBACK_LANE.primary.id) continue;
      return { ...leg, status };
    }

    if (leg.status === 'LABELLED_STALE_CACHE') {
      if (state.hasStaleCache === true && state.staleCacheLabelled === true) {
        return leg;
      }
      continue;
    }

    /* NO_DATA terminal. */
    return leg;
  }

  /* Every leg failed/excluded, including NO_DATA being marked failed:
   * still end at NO_DATA rather than inventing a value. */
  return NO_DATA_LEG;
}

/** Invariant check for this lane. Empty array means the lane is honest. */
export function laneProblems(
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  if (lane.lane !== 20) problems.push(`lane must be 20, got ${lane.lane}`);
  if (lane.id !== 'fred') problems.push(`id must be 'fred', got ${lane.id}`);
  if (lane.execution !== 'DISABLED') problems.push('execution must be DISABLED');
  if (lane.liveClaim !== false) problems.push('lane liveClaim must be false');
  if (lane.readOnly !== true || lane.access !== 'READ_ONLY') {
    problems.push('lane must be READ_ONLY');
  }
  if (lane.nearLimit80.thresholdRatio !== 0.8) {
    problems.push('nearLimit80 thresholdRatio must be 0.8');
  }
  if (lane.on429.action !== 'HARD_STOP' || lane.on429.retry !== false
    || lane.on429.rotateKey !== false
    || lane.on429.networkFallbackAfter429 !== false) {
    problems.push('on429 must be HARD_STOP with no retry/rotation/network fallback');
  }
  if (lane.legs.length === 0) problems.push('legs must not be empty');
  if (lane.primary !== lane.legs[0]) problems.push('primary must be legs[0]');
  if (lane.primary.id !== 'fred.series'
    || lane.primary.status !== 'NOT_CONNECTED') {
    problems.push('primary must be fred.series NOT_CONNECTED');
  }

  const ids = new Set<string>();
  for (const leg of lane.legs) {
    if (ids.has(leg.id)) problems.push(`duplicate leg id ${leg.id}`);
    ids.add(leg.id);
    if (leg.liveClaim !== false) problems.push(`${leg.id}: liveClaim must be false`);
    if (!leg.labelling) problems.push(`${leg.id}: labelling required (dated series)`);
    if (leg.keyless && leg.keyEnvName !== null) {
      problems.push(`${leg.id}: keyless leg must not name a key env var`);
    }
    if (leg.keyEnvName !== null && !/^MTI6_[A-Z0-9_]+$/.test(leg.keyEnvName)) {
      problems.push(`${leg.id}: keyEnvName must be an env NAME only`);
    }
  }

  const worldBank = lane.legs.find((l) => l.id === 'worldbank.indicator');
  if (!worldBank || worldBank.status !== 'CANDIDATE_NOT_CONNECTED'
    || worldBank.keyless !== true) {
    problems.push('World Bank leg must be keyless CANDIDATE_NOT_CONNECTED');
  }
  const order = lane.legs.map((l) => l.id).join('>');
  const expected = 'fred.series>worldbank.indicator>cache.stale-labelled>terminal.no-data';
  if (order !== expected) problems.push(`leg order must be ${expected}, got ${order}`);
  const last = lane.legs[lane.legs.length - 1];
  if (!last || last.status !== 'NO_DATA' || last.network) {
    problems.push('last leg must be non-network NO_DATA terminal');
  }
  return problems;
}
