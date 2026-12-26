/* API fallback lane 10/20 — Mapbox temporary geocoding.
 *
 * Design record only: this module wires nothing, fetches nothing,
 * and holds no key or key value. It names the ordered legs a caller
 * should try behind the Mapbox primary so a later integration can
 * chain them without inventing state.
 *
 * Honest labels:
 * - Mapbox is KEY_STORED (public token stored in Netlify
 *   2026-12-24): not connected, not connection-tested, and not a
 *   live claim now (liveClaim: false).
 * - Mapbox leg is mapbox.geocodeTemporary ONLY: temporary/no-store
 *   results, never stored, cached, or persisted. Permanent
 *   geocoding charges money and is never that endpoint — no
 *   permanent-storage leg may enter this lane (laneProblems
 *   rejects one structurally).
 * - A fallback leg answering never proves the Mapbox token works;
 *   the answering leg must be named as itself.
 * - The chain ends at NO_DATA; no coordinates are invented to
 *   fill a gap, and NO_DATA is never 0,0.
 * - Execution is DISABLED: place lookup observation only.
 */

export type ApiFallbackLegKind =
  | 'EXISTING_RUNTIME'
  | 'EXISTING_LEG_NOT_CHAINED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'CACHE'
  | 'NO_DATA';

export type ApiFallbackStoragePolicy =
  | 'TEMPORARY_NO_STORE'
  | 'PROVIDER_TERMS'
  | 'OSM_POLICY_CACHE_ATTRIBUTION'
  | 'NONE';

export interface ApiFallbackLeg {
  provider: string;
  kind: ApiFallbackLegKind;
  gatewayAction: string | null;
  honestState: string;
  trigger: string;
  storagePolicy: ApiFallbackStoragePolicy;
  permanentStorage: boolean;
}

export const API_FALLBACK_LANE = {
  lane: 10,
  id: 'mapbox',
  primary: {
    provider: 'Mapbox',
    gatewayActions: ['mapbox.geocodeTemporary'],
    status: 'KEY_STORED',
  },
  legs: [
    {
      provider: 'Mapbox',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'mapbox.geocodeTemporary',
      honestState:
        'KEY_STORED_NOT_CONNECTED: public token stored in Netlify 2026-12-24 (MTI6_MAPBOX_PUBLIC_TOKEN by name only), not connection-tested; temporary/no-store geocoding only, results must never be stored — permanent geocoding charges and is never that endpoint',
      trigger: 'first choice while usage is below the near-limit threshold and no 429 has been seen',
      storagePolicy: 'TEMPORARY_NO_STORE',
      permanentStorage: false,
    },
    {
      provider: 'Geoapify',
      kind: 'EXISTING_RUNTIME',
      gatewayAction: 'geo.geocode',
      honestState:
        'existing gateway leg, recorded live on a dated measurement and not remeasured here; geo.geocode can itself fall back to LocationIQ, so the answering source must be named — a Geoapify (or LocationIQ) answer never proves the Mapbox token',
      trigger: 'primary failed, primary usage reached the near-limit threshold, or primary returned 429 (hard stop, switch once)',
      storagePolicy: 'PROVIDER_TERMS',
      permanentStorage: false,
    },
    {
      provider: 'OSM Nominatim',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      gatewayAction: 'osm.geocode',
      honestState:
        'existing keyless leg, NOT_CONFIGURED until the identifying contact config (MTI6_OSM_CONTACT) is set; max 1 request/second app-wide, no autocomplete or bulk querying, ODbL attribution required; if it answers, name OSM Nominatim — that never proves the Mapbox token',
      trigger: 'Geoapify leg failed or was skipped',
      storagePolicy: 'OSM_POLICY_CACHE_ATTRIBUTION',
      permanentStorage: false,
    },
    {
      provider: 'NO_DATA',
      kind: 'NO_DATA',
      gatewayAction: null,
      honestState:
        'NO_DATA: no leg answered; report no data, never invent coordinates and never report 0,0',
      trigger: 'all legs exhausted',
      storagePolicy: 'NONE',
      permanentStorage: false,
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

/**
 * Structural validator; returns [] when the lane record is sound.
 * Accepts an optional lane-shaped record so a mutated copy can be
 * checked — in particular, any permanent-storage leg is rejected:
 * permanent Mapbox geocoding charges money and must never enter
 * this lane, in any position, under any provider name.
 */
export function laneProblems(
  lane: typeof API_FALLBACK_LANE = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  const legs = lane.legs;

  if (lane.lane !== 10) problems.push('lane must be 10');
  if (lane.id !== 'mapbox') problems.push("id must be 'mapbox'");
  if (lane.primary.provider !== 'Mapbox') {
    problems.push('primary provider must be Mapbox');
  }
  if (lane.primary.status !== 'KEY_STORED') {
    problems.push('primary status must stay KEY_STORED (stored, not connected)');
  }
  if (!lane.primary.gatewayActions.includes('mapbox.geocodeTemporary')) {
    problems.push(
      'primary gatewayActions must include mapbox.geocodeTemporary',
    );
  }
  for (const action of lane.primary.gatewayActions) {
    if (/permanent/i.test(action)) {
      problems.push(
        `primary gatewayAction ${action} is permanent geocoding — forbidden, it charges`,
      );
    }
  }

  const expectedOrder = ['Mapbox', 'Geoapify', 'OSM Nominatim', 'NO_DATA'];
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
    /* Permanent-storage rejection is structural, not textual: a
     * warning sentence naming permanent geocoding is fine, but a
     * leg that stores permanently, declares a permanent storage
     * policy, or calls a permanent endpoint is not. */
    if (leg.permanentStorage) {
      problems.push(
        `leg ${i} (${leg.provider}) declares permanentStorage — permanent-storage legs are forbidden in this lane`,
      );
    }
    if (/permanent/i.test(String(leg.storagePolicy))) {
      problems.push(
        `leg ${i} (${leg.provider}) storagePolicy ${leg.storagePolicy} is permanent storage — forbidden in this lane`,
      );
    }
    if (leg.gatewayAction && /permanent/i.test(leg.gatewayAction)) {
      problems.push(
        `leg ${i} (${leg.provider}) gatewayAction ${leg.gatewayAction} is a permanent endpoint — forbidden, it charges`,
      );
    }
    if (
      i > 0 &&
      leg.kind !== 'NO_DATA' &&
      !/never proves the Mapbox token/.test(leg.honestState)
    ) {
      problems.push(
        `fallback leg ${i} must state it never proves the Mapbox token`,
      );
    }
  });

  const primaryLeg = legs[0];
  if (!primaryLeg || primaryLeg.gatewayAction !== 'mapbox.geocodeTemporary') {
    problems.push('leg 0 must be mapbox.geocodeTemporary');
  }
  if (!primaryLeg || primaryLeg.storagePolicy !== 'TEMPORARY_NO_STORE') {
    problems.push('leg 0 storagePolicy must be TEMPORARY_NO_STORE');
  }
  if (primaryLeg && !/never be stored/.test(primaryLeg.honestState)) {
    problems.push('leg 0 honestState must state results must never be stored');
  }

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
