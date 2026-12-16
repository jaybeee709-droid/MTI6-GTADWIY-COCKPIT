// Transit / geo NOT_CONNECTED seams (Wave 7 lane H, 2026-12-15).
//
// SEAM RECORD ONLY — this module adds no fetcher, no live call,
// no signup, no key, and no panel/screen mount. It is the single
// honest record for the three transit/geo provider legs
// (Transitland, Geoapify, LocationIQ) so no surface has to infer
// connection from a stored key name.
//
// KEY STORED != CONNECTED. The ladder is:
//   KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED ->
//   PROVIDER_AVAILABLE -> ROUTING_AUTHORIZED
// A key name recorded in Netlify (or a gateway presence flag
// reading true) reaches at most KEY_STORED / BACKEND_CONFIGURED.
// It never, by itself, makes a seam CONNECTED, LIVE, tested, or
// available. This lane ran no connection test, so every seam
// below stays NOT_CONNECTED or NOT_CONFIGURED with health
// UNMEASURED and usage UNKNOWN (UNKNOWN is never zero).
//
// Recorded state this lane was handed (names only, no values):
// - LocationIQ: the earlier token was revoked; a revoked token
//   must never be reused. MTI6_LOCATIONIQ_KEY is therefore
//   NOT_CONFIGURED until Daniel creates a fresh token in the
//   LocationIQ dashboard and places it directly into Netlify
//   env himself — never in chat, code, or this repo.
// - geo.geocode (Geoapify -> LocationIQ chain): NOT_CONFIGURED.
//   Older in-repo records claim a Dec 11, 2026 gateway check;
//   this lane did not re-verify that claim and does not upgrade
//   any seam on its basis. NOT_CONFIGURED here is the current
//   recorded state, not a live probe result.
// - Transitland / Geoapify: env var NAMES are on record
//   (TRANSITLAND_API_KEY, MTI6_GEOAPIFY_KEY). Name-on-record is
//   not a connection test, so both stay NOT_CONNECTED.
//
// Existing proxy legs (transit.stopsNear, transit.departures,
// geo.geocode in netlify/functions/) are named as existing
// surfaces only. Naming them adds no call and claims no live
// answer; when no key is configured those legs already answer
// NOT_CONFIGURED / AUTH_REQUIRED and call nothing upstream.

export type TransitGeoSeamStatus = 'NOT_CONNECTED' | 'NOT_CONFIGURED';
export type TransitGeoHealth = 'UNMEASURED';
export type TransitGeoUsage = 'UNKNOWN';

/** Highest ladder stage this record may claim for a seam. */
export type TransitGeoLadderStage =
  | 'NONE_REVOKED'
  | 'KEY_STORED'
  | 'BACKEND_CONFIGURED'
  | 'CONNECTION_TESTED'
  | 'PROVIDER_AVAILABLE'
  | 'ROUTING_AUTHORIZED';

export const TRANSIT_GEO_LADDER: readonly TransitGeoLadderStage[] = [
  'KEY_STORED',
  'BACKEND_CONFIGURED',
  'CONNECTION_TESTED',
  'PROVIDER_AVAILABLE',
  'ROUTING_AUTHORIZED',
] as const;

export interface TransitGeoSeam {
  id: 'transitland' | 'geoapify' | 'locationiq';
  provider: string;
  domain: 'transit' | 'geocoding';
  /** Existing gateway action name(s); naming is not a live call. */
  gatewayActions: readonly string[];
  /** Netlify env var NAME only. Never a value, never in client. */
  envVarName: string;
  status: TransitGeoSeamStatus;
  healthState: TransitGeoHealth;
  usageState: TransitGeoUsage;
  /** Ceiling this record may claim; never past BACKEND_CONFIGURED. */
  maxStageClaimable: TransitGeoLadderStage;
  /** KEY STORED != CONNECTED, pinned per seam. */
  keyStoredCountsAsConnected: false;
  connectionTested: false;
  providerAvailable: false;
  routingAuthorized: false;
  /** No fetcher is added by this lane. */
  fetcher: null;
  liveCallAdded: false;
  /** True only for LocationIQ: earlier token revoked, never reuse. */
  tokenRevoked: boolean;
  /** What Daniel (owner) would have to do; no step is done here. */
  ownerStep: string;
  note: string;
}

const OWNER_STEP_FRESH_TOKEN =
  'Daniel creates a fresh token in the provider dashboard and places it ' +
  'directly into Netlify env himself (name only in repo/chat); a revoked ' +
  'token is never reused. No signup or key placement is done by this code.';

export const TRANSIT_GEO_SEAMS: readonly TransitGeoSeam[] = [
  {
    id: 'transitland',
    provider: 'Transitland',
    domain: 'transit',
    gatewayActions: ['transit.stopsNear', 'transit.departures'],
    envVarName: 'TRANSITLAND_API_KEY',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    usageState: 'UNKNOWN',
    maxStageClaimable: 'KEY_STORED',
    keyStoredCountsAsConnected: false,
    connectionTested: false,
    providerAvailable: false,
    routingAuthorized: false,
    fetcher: null,
    liveCallAdded: false,
    tokenRevoked: false,
    ownerStep:
      'No owner step taken here. A future authorized wave would ' +
      'connection-test the existing proxy leg before any CONNECTED claim.',
    note:
      'Env var name on record only. KEY STORED != CONNECTED: no ' +
      'connection test ran in this lane, so stops/departures are ' +
      'NOT_CONNECTED here and no stop or departure is claimed.',
  },
  {
    id: 'geoapify',
    provider: 'Geoapify',
    domain: 'geocoding',
    gatewayActions: ['geo.geocode'],
    envVarName: 'MTI6_GEOAPIFY_KEY',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    usageState: 'UNKNOWN',
    maxStageClaimable: 'KEY_STORED',
    keyStoredCountsAsConnected: false,
    connectionTested: false,
    providerAvailable: false,
    routingAuthorized: false,
    fetcher: null,
    liveCallAdded: false,
    tokenRevoked: false,
    ownerStep:
      'No owner step taken here. If Daniel places MTI6_GEOAPIFY_KEY ' +
      'in Netlify env himself, that is KEY STORED only until a ' +
      'future authorized connection test passes.',
    note:
      'Primary leg of the geo.geocode chain on paper. The chain ' +
      'as recorded is NOT_CONFIGURED (see GEO_GEOCODE_CHAIN_STATE); ' +
      'this provider leg is NOT_CONNECTED and claims no geocode result.',
  },
  {
    id: 'locationiq',
    provider: 'LocationIQ',
    domain: 'geocoding',
    gatewayActions: ['geo.geocode'],
    envVarName: 'MTI6_LOCATIONIQ_KEY',
    status: 'NOT_CONFIGURED',
    healthState: 'UNMEASURED',
    usageState: 'UNKNOWN',
    maxStageClaimable: 'NONE_REVOKED',
    keyStoredCountsAsConnected: false,
    connectionTested: false,
    providerAvailable: false,
    routingAuthorized: false,
    fetcher: null,
    liveCallAdded: false,
    tokenRevoked: true,
    ownerStep: OWNER_STEP_FRESH_TOKEN,
    note:
      'Earlier LocationIQ token revoked — never reuse it. ' +
      'MTI6_LOCATIONIQ_KEY is NOT_CONFIGURED until a fresh token ' +
      'is placed by Daniel in Netlify env; even then KEY STORED ' +
      '!= CONNECTED until a connection test passes.',
  },
] as const;

/**
 * Chain-level recorded state for geo.geocode (Geoapify ->
 * LocationIQ). NOT_CONFIGURED is a recorded state, distinct
 * from NO_DATA and from UNKNOWN: nothing is placed, no result
 * is claimed, and no upstream call is added by this record.
 */
export const GEO_GEOCODE_CHAIN_STATE = {
  action: 'geo.geocode',
  status: 'NOT_CONFIGURED',
  chain: ['geoapify', 'locationiq'],
  envVarNames: ['MTI6_GEOAPIFY_KEY', 'MTI6_LOCATIONIQ_KEY'],
  healthState: 'UNMEASURED',
  usageState: 'UNKNOWN',
  liveCallAdded: false,
} as const;

export type TransitGeoAction =
  | 'transit.stopsNear'
  | 'transit.departures'
  | 'geo.geocode';

export interface TransitGeoDerivedState {
  action: TransitGeoAction;
  status: TransitGeoSeamStatus;
  /** Why — always names the KEY STORED != CONNECTED rule. */
  reason: string;
}

/**
 * Derive the honest seam state for a transit/geo action from a
 * gateway presence flag (true = env var exists server-side,
 * false = it does not, null/undefined = gateway did not report).
 *
 * This function can never return CONNECTED/LIVE: presence alone
 * is KEY STORED, and KEY STORED != CONNECTED. Only a future
 * authorized connection test (not this lane, not this function)
 * could move a seam past NOT_CONNECTED.
 */
export function deriveTransitGeoState(
  action: TransitGeoAction,
  gatewayConfigured?: boolean | null,
): TransitGeoDerivedState {
  if (action === 'geo.geocode') {
    // Recorded chain state is NOT_CONFIGURED. A presence flag
    // reading true would be KEY STORED at most — still not a
    // tested connection — so the chain stays NOT_CONFIGURED in
    // this record until Daniel places a fresh key AND a future
    // authorized test passes; that future wave updates the record.
    return {
      action,
      status: 'NOT_CONFIGURED',
      reason:
        gatewayConfigured === true
          ? 'A geocoding env var name is present server-side (KEY STORED at most); KEY STORED != CONNECTED and the LocationIQ token on record was revoked, so geo.geocode stays NOT_CONFIGURED in this record.'
          : 'geo.geocode is NOT_CONFIGURED: no usable geocoding key is recorded (LocationIQ token revoked; MTI6_GEOAPIFY_KEY / MTI6_LOCATIONIQ_KEY names only). KEY STORED != CONNECTED.',
    };
  }
  if (gatewayConfigured === false) {
    return {
      action,
      status: 'NOT_CONFIGURED',
      reason:
        'Gateway reports no Transitland key configured (TRANSITLAND_API_KEY name only). KEY STORED != CONNECTED.',
    };
  }
  return {
    action,
    status: 'NOT_CONNECTED',
    reason:
      gatewayConfigured === true
        ? 'TRANSITLAND_API_KEY presence is KEY STORED at most; KEY STORED != CONNECTED and no connection test ran in this lane.'
        : 'Gateway presence UNKNOWN (not zero, not configured); seam is NOT_CONNECTED and health is UNMEASURED. KEY STORED != CONNECTED.',
  };
}

/** Derived summary — counts from the seam array, never literals. */
export const TRANSIT_GEO_SEAM_SUMMARY = {
  seams: TRANSIT_GEO_SEAMS.length,
  notConnected: TRANSIT_GEO_SEAMS.filter((s) => s.status === 'NOT_CONNECTED').length,
  notConfigured: TRANSIT_GEO_SEAMS.filter((s) => s.status === 'NOT_CONFIGURED').length,
  tokenRevoked: TRANSIT_GEO_SEAMS.filter((s) => s.tokenRevoked).length,
  connectionTested: TRANSIT_GEO_SEAMS.filter((s) => s.connectionTested).length,
  liveCallsAdded: TRANSIT_GEO_SEAMS.filter((s) => s.liveCallAdded).length,
} as const;

/** Self-check: returns problems; empty means the record is honest. */
export function validateTransitGeoSeams(
  seams: readonly TransitGeoSeam[] = TRANSIT_GEO_SEAMS,
): string[] {
  const bad: string[] = [];
  const ids = seams.map((s) => s.id);
  if (new Set(ids).size !== ids.length) bad.push('seam-ids-not-unique');
  for (const required of ['transitland', 'geoapify', 'locationiq'] as const) {
    if (!ids.includes(required)) bad.push(`${required}:missing`);
  }
  for (const s of seams) {
    if (s.status !== 'NOT_CONNECTED' && s.status !== 'NOT_CONFIGURED') {
      bad.push(`${s.id}:status`);
    }
    if (s.healthState !== 'UNMEASURED') bad.push(`${s.id}:health-not-unmeasured`);
    if (s.usageState !== 'UNKNOWN') bad.push(`${s.id}:usage-not-unknown`);
    if (s.keyStoredCountsAsConnected !== false) bad.push(`${s.id}:key-stored-counted`);
    if (s.connectionTested !== false) bad.push(`${s.id}:connection-tested-claimed`);
    if (s.providerAvailable !== false) bad.push(`${s.id}:provider-available-claimed`);
    if (s.routingAuthorized !== false) bad.push(`${s.id}:routing-authorized-claimed`);
    if (s.fetcher !== null) bad.push(`${s.id}:fetcher-wired`);
    if (s.liveCallAdded !== false) bad.push(`${s.id}:live-call-added`);
    if (
      s.maxStageClaimable === 'CONNECTION_TESTED' ||
      s.maxStageClaimable === 'PROVIDER_AVAILABLE' ||
      s.maxStageClaimable === 'ROUTING_AUTHORIZED'
    ) {
      bad.push(`${s.id}:ladder-stage-overclaimed`);
    }
    // Env var NAME shape only — a value would not match this.
    if (!/^[A-Z][A-Z0-9_]*$/.test(s.envVarName)) bad.push(`${s.id}:env-var-not-a-name`);
    if (s.gatewayActions.length === 0) bad.push(`${s.id}:no-gateway-action`);
  }
  const locationiq = seams.find((s) => s.id === 'locationiq');
  if (locationiq) {
    if (!locationiq.tokenRevoked) bad.push('locationiq:revoked-not-recorded');
    if (locationiq.status !== 'NOT_CONFIGURED') bad.push('locationiq:not-not-configured');
    if (locationiq.maxStageClaimable !== 'NONE_REVOKED') {
      bad.push('locationiq:revoked-stage-overclaimed');
    }
    if (!locationiq.ownerStep.includes('fresh token')) {
      bad.push('locationiq:owner-step-missing-fresh-token');
    }
  }
  if (GEO_GEOCODE_CHAIN_STATE.status !== 'NOT_CONFIGURED') {
    bad.push('geo.geocode:chain-not-not-configured');
  }
  // Derivation can never upgrade presence to a connection.
  for (const action of ['transit.stopsNear', 'transit.departures', 'geo.geocode'] as const) {
    for (const flag of [true, false, null, undefined] as const) {
      const derived = deriveTransitGeoState(action, flag);
      if (derived.status !== 'NOT_CONNECTED' && derived.status !== 'NOT_CONFIGURED') {
        bad.push(`${action}:derived-status-upgraded`);
      }
      if (!derived.reason.includes('KEY STORED != CONNECTED')) {
        bad.push(`${action}:derived-reason-missing-key-stored-rule`);
      }
    }
  }
  return bad;
}
