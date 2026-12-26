// API fallback lane 9/20 — Geoapify geocode (geo family).
//
// Self-contained lane descriptor + pure leg picker. No imports, no fetch,
// no key values (env NAMES only), no shared-file edits. Wiring this lane
// into a gateway/registry is a separate integration step.
//
// Chain (in order):
//   1. Geoapify geocode          — primary, geo family RECORDED_LIVE (dated
//                                  record, NOT a live claim; re-measure
//                                  before calling it live).
//   2. Mapbox temporary geocode  — KEY_STORED (stored != connected/tested);
//                                  temporary results only, never cached or
//                                  stored as permanent geocode data.
//   3. OSM Nominatim             — keyless leg, gated on a configured
//                                  contact identity, hard cap 1 req/s for
//                                  the whole app, attribution required.
//   4. NO_DATA                   — terminal. Honest empty state; never a
//                                  fabricated coordinate, never 0,0.
//
// LocationIQ is deliberately NOT a leg: its tokens were revoked and the
// stored MTI6_LOCATIONIQ_KEY validity is unverified, so geo.geocode must
// not fall back to it. laneProblems() rejects any lane that adds it back.
//
// Execution is DISABLED and liveClaim is false: this file describes the
// fallback order and its guards only. It performs no requests.

export type FallbackLegState =
  | 'RECORDED_LIVE' // measured live at some past date; dated, not current
  | 'KEY_STORED' // key/token stored; not connection-tested, not live
  | 'KEYLESS' // no key needed; still gated by its own policy fields
  | 'NO_DATA'; // terminal honest-empty state

export interface ApiFallbackLeg {
  /** Stable leg id, unique within the lane. */
  id: string;
  provider: string;
  role: 'primary' | 'fallback' | 'terminal';
  /** Gateway action this leg serves, or null for the terminal leg. */
  action: string | null;
  state: FallbackLegState;
  /** Env var NAME holding the key/token (never a value), or null. */
  keyEnvName: string | null;
  keyless: boolean;
  /** True when results are temporary-only and must not be cached/stored. */
  temporaryOnly: boolean;
  /** True when a configured contact identity is required before use. */
  contactConfigGated: boolean;
  /** Whole-app request cap for this leg, or null when not capped here. */
  maxRequestsPerSecond: number | null;
  attribution: string | null;
  note: string;
}

export interface ApiFallbackLane {
  lane: number;
  id: string;
  family: string;
  capability: string;
  /** The primary leg (same object as legs[0]). */
  primary: ApiFallbackLeg;
  /** Full ordered chain: primary, fallbacks, terminal NO_DATA. */
  legs: ApiFallbackLeg[];
  /** At >=80% of a leg's quota, move to the next leg before exhaustion. */
  nearLimit80: {
    thresholdPercent: 80;
    action: 'SWITCH_TO_NEXT_LEG';
    note: string;
  };
  /** A 429 is a hard stop for that provider: no retry, no key rotation. */
  on429: {
    action: 'HARD_STOP';
    scope: 'PROVIDER';
    retrySameProvider: false;
    rotateKeys: false;
    /** A different provider leg may be tried once; never the same one. */
    nextDistinctLegAllowed: true;
    exhaustedResult: 'NO_DATA';
    note: string;
  };
  execution: 'DISABLED';
  liveClaim: false;
}

const GEOAPIFY_LEG: ApiFallbackLeg = {
  id: 'geoapify',
  provider: 'Geoapify',
  role: 'primary',
  action: 'geo.geocode',
  state: 'RECORDED_LIVE',
  keyEnvName: 'MTI6_GEOAPIFY_KEY',
  keyless: false,
  temporaryOnly: false,
  contactConfigGated: false,
  maxRequestsPerSecond: null,
  attribution: null,
  note: 'Geo family recorded live on a past date (dated record only, not a current live claim). Re-measure before claiming live; a fallback answering proves nothing about this leg.',
};

const MAPBOX_LEG: ApiFallbackLeg = {
  id: 'mapbox-temporary-geocode',
  provider: 'Mapbox',
  role: 'fallback',
  action: 'mapbox.geocodeTemporary',
  state: 'KEY_STORED',
  keyEnvName: 'MTI6_MAPBOX_PUBLIC_TOKEN',
  keyless: false,
  temporaryOnly: true,
  contactConfigGated: false,
  maxRequestsPerSecond: null,
  attribution: '© Mapbox © OpenStreetMap',
  note: 'KEY_STORED is not connected: token stored, leg not connection-tested. Temporary geocoding only — results must not be cached or stored as permanent data.',
};

const NOMINATIM_LEG: ApiFallbackLeg = {
  id: 'osm-nominatim',
  provider: 'OSM Nominatim',
  role: 'fallback',
  action: 'geo.geocode',
  state: 'KEYLESS',
  keyEnvName: null,
  keyless: true,
  temporaryOnly: false,
  contactConfigGated: true,
  maxRequestsPerSecond: 1,
  attribution: '© OpenStreetMap contributors',
  note: 'Keyless leg, usable only when a contact identity is configured (contact config gated). Hard cap 1 request/second for the whole app; tap-only, cache results, keep attribution.',
};

const NO_DATA_LEG: ApiFallbackLeg = {
  id: 'no-data',
  provider: 'NO_DATA',
  role: 'terminal',
  action: null,
  state: 'NO_DATA',
  keyEnvName: null,
  keyless: true,
  temporaryOnly: false,
  contactConfigGated: false,
  maxRequestsPerSecond: null,
  attribution: null,
  note: 'Terminal honest-empty state. NO_DATA is not zero and not a coordinate: never fabricate a result or fall through to a revoked/unverified provider.',
};

export const API_FALLBACK_LANE: ApiFallbackLane = {
  lane: 9,
  id: 'geoapify',
  family: 'geo',
  capability: 'geocode',
  primary: GEOAPIFY_LEG,
  legs: [GEOAPIFY_LEG, MAPBOX_LEG, NOMINATIM_LEG, NO_DATA_LEG],
  nearLimit80: {
    thresholdPercent: 80,
    action: 'SWITCH_TO_NEXT_LEG',
    note: 'When a leg reaches 80% of its known quota, switch to the next eligible leg before exhaustion instead of spending the last of the quota. Unknown quota is UNMEASURED, never treated as 0% used.',
  },
  on429: {
    action: 'HARD_STOP',
    scope: 'PROVIDER',
    retrySameProvider: false,
    rotateKeys: false,
    nextDistinctLegAllowed: true,
    exhaustedResult: 'NO_DATA',
    note: 'On HTTP 429, hard-stop that provider for this task: no retry, no lower-rate retry, no key rotation. One move to the next distinct leg is allowed; if every leg is stopped, the result is NO_DATA.',
  },
  execution: 'DISABLED',
  liveClaim: false,
};

export interface PickNextLegOptions {
  /** Contact identity configured for the Nominatim leg. Default false. */
  contactConfigured?: boolean;
  /** Leg ids already exhausted / hard-stopped; skipped when picking. */
  exhaustedLegIds?: readonly string[];
}

/**
 * Pure picker: given the leg that just failed / hit its limit, return the
 * next eligible leg in chain order. Skips exhausted legs and skips the
 * contact-gated Nominatim leg unless contactConfigured is true. Returns
 * the terminal NO_DATA leg when nothing eligible remains, and null only
 * for an unknown current leg id.
 */
export function pickNextLeg(
  currentLegId: string,
  options: PickNextLegOptions = {},
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): ApiFallbackLeg | null {
  const index = lane.legs.findIndex((leg) => leg.id === currentLegId);
  if (index === -1) return null;
  const exhausted = new Set(options.exhaustedLegIds ?? []);
  for (let i = index + 1; i < lane.legs.length; i++) {
    const leg = lane.legs[i];
    if (leg.role === 'terminal') return leg;
    if (exhausted.has(leg.id)) continue;
    if (leg.contactConfigGated && options.contactConfigured !== true) continue;
    return leg;
  }
  return lane.legs[lane.legs.length - 1];
}

/** True when usage is at/above the 80% near-limit threshold. */
export function isNearLimit80(used: number, limit: number): boolean {
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0) return false;
  return (used / limit) * 100 >= API_FALLBACK_LANE.nearLimit80.thresholdPercent;
}

const EXPECTED_ORDER = ['geoapify', 'mapbox-temporary-geocode', 'osm-nominatim', 'no-data'];

/**
 * Structural guard for this lane. Returns a list of problems; an empty
 * list means the lane matches its contract. In particular, any
 * LocationIQ leg (revoked token / unverified key) is rejected outright.
 */
export function laneProblems(lane: ApiFallbackLane = API_FALLBACK_LANE): string[] {
  const problems: string[] = [];
  if (lane.lane !== 9) problems.push(`lane must be 9, got ${lane.lane}`);
  if (lane.id !== 'geoapify') problems.push(`id must be 'geoapify', got '${lane.id}'`);
  if (lane.execution !== 'DISABLED') problems.push('execution must be DISABLED');
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (lane.nearLimit80?.thresholdPercent !== 80) problems.push('nearLimit80 threshold must be 80');
  if (lane.on429?.action !== 'HARD_STOP') problems.push('on429 action must be HARD_STOP');
  if (lane.on429?.retrySameProvider !== false) problems.push('on429 must forbid retrying the same provider');
  if (lane.on429?.rotateKeys !== false) problems.push('on429 must forbid key rotation');

  const ids = lane.legs.map((leg) => leg.id);
  if (ids.join(',') !== EXPECTED_ORDER.join(',')) {
    problems.push(`leg order must be ${EXPECTED_ORDER.join(' -> ')}, got ${ids.join(' -> ') || '(none)'}`);
  }
  if (lane.primary?.id !== 'geoapify') problems.push('primary must be the geoapify leg');
  if (lane.legs[0] !== lane.primary && lane.legs[0]?.id !== lane.primary?.id) {
    problems.push('primary must be legs[0]');
  }

  for (const leg of lane.legs) {
    if (/locationiq/i.test(leg.id) || /locationiq/i.test(leg.provider)) {
      problems.push(
        `leg '${leg.id}' rejected: LocationIQ token is revoked/unverified and must not be a fallback leg`,
      );
    }
  }

  const [geoapify, mapbox, nominatim, terminal] = lane.legs;
  if (geoapify && geoapify.state !== 'RECORDED_LIVE') {
    problems.push('geoapify primary state must be RECORDED_LIVE (dated), not a live claim');
  }
  if (mapbox) {
    if (mapbox.state !== 'KEY_STORED') problems.push('mapbox leg state must be KEY_STORED (stored != connected)');
    if (mapbox.temporaryOnly !== true) problems.push('mapbox leg must be temporaryOnly');
  }
  if (nominatim) {
    if (nominatim.keyless !== true || nominatim.keyEnvName !== null) {
      problems.push('nominatim leg must be keyless with no key env name');
    }
    if (nominatim.contactConfigGated !== true) problems.push('nominatim leg must be contact-config gated');
    if (nominatim.maxRequestsPerSecond !== 1) problems.push('nominatim leg must cap at 1 request/second');
  }
  if (terminal && (terminal.role !== 'terminal' || terminal.state !== 'NO_DATA')) {
    problems.push('last leg must be the terminal NO_DATA leg');
  }
  return problems;
}
