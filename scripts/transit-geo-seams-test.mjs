/* Transit/geo NOT_CONNECTED seams (Wave 7 lane H, 2026-12-15)
 * contract test. Record only — no network, no fetcher. Pins:
 * exactly Transitland/Geoapify/LocationIQ, env var NAMES only,
 * LocationIQ token revoked + NOT_CONFIGURED, geo.geocode chain
 * NOT_CONFIGURED, KEY STORED != CONNECTED in every derivation
 * (presence true/false/unknown can never upgrade to a
 * connection), health UNMEASURED / usage UNKNOWN, no secret
 * material or live-call surface in the seam module, existing
 * proxy action names still present (read-only), and the
 * validator catching tampered seams. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

const S = await loadBundled(
  'packages/knowledge-data/src/transit-geo-seams.ts', 'transit-geo-seams');
const { check, report } = makeChecks('Transit/geo seams');

check('exactly 3 seams: transitland,geoapify,locationiq',
  S.TRANSIT_GEO_SEAMS.map((s) => s.id).join(',') ===
    'transitland,geoapify,locationiq');
check('env var names only, exact',
  S.TRANSIT_GEO_SEAMS.map((s) => s.envVarName).join(',') ===
    'TRANSITLAND_API_KEY,MTI6_GEOAPIFY_KEY,MTI6_LOCATIONIQ_KEY'
  && S.TRANSIT_GEO_SEAMS.every((s) => /^[A-Z][A-Z0-9_]*$/.test(s.envVarName)));
check('gateway actions exact per seam',
  S.TRANSIT_GEO_SEAMS[0].gatewayActions.join(',') ===
    'transit.stopsNear,transit.departures'
  && S.TRANSIT_GEO_SEAMS[1].gatewayActions.join(',') === 'geo.geocode'
  && S.TRANSIT_GEO_SEAMS[2].gatewayActions.join(',') === 'geo.geocode');

const byId = Object.fromEntries(S.TRANSIT_GEO_SEAMS.map((s) => [s.id, s]));
check('Transitland + Geoapify NOT_CONNECTED, LocationIQ NOT_CONFIGURED',
  byId.transitland.status === 'NOT_CONNECTED'
  && byId.geoapify.status === 'NOT_CONNECTED'
  && byId.locationiq.status === 'NOT_CONFIGURED');
check('LocationIQ token revoked, stage NONE_REVOKED, fresh-token owner step',
  byId.locationiq.tokenRevoked === true
  && byId.locationiq.maxStageClaimable === 'NONE_REVOKED'
  && byId.locationiq.ownerStep.includes('fresh token')
  && byId.locationiq.ownerStep.includes('never reused')
  && byId.transitland.tokenRevoked === false
  && byId.geoapify.tokenRevoked === false);
check('geo.geocode chain NOT_CONFIGURED, chain + env names exact',
  S.GEO_GEOCODE_CHAIN_STATE.action === 'geo.geocode'
  && S.GEO_GEOCODE_CHAIN_STATE.status === 'NOT_CONFIGURED'
  && S.GEO_GEOCODE_CHAIN_STATE.chain.join(',') === 'geoapify,locationiq'
  && S.GEO_GEOCODE_CHAIN_STATE.envVarNames.join(',') ===
    'MTI6_GEOAPIFY_KEY,MTI6_LOCATIONIQ_KEY'
  && S.GEO_GEOCODE_CHAIN_STATE.liveCallAdded === false);
check('every seam: UNMEASURED health, UNKNOWN usage, nothing tested/available/routed',
  S.TRANSIT_GEO_SEAMS.every((s) => s.healthState === 'UNMEASURED'
    && s.usageState === 'UNKNOWN'
    && s.keyStoredCountsAsConnected === false
    && s.connectionTested === false
    && s.providerAvailable === false
    && s.routingAuthorized === false
    && s.fetcher === null
    && s.liveCallAdded === false));
check('ladder exact and no seam claims past KEY_STORED',
  S.TRANSIT_GEO_LADDER.join(',') ===
    'KEY_STORED,BACKEND_CONFIGURED,CONNECTION_TESTED,PROVIDER_AVAILABLE,ROUTING_AUTHORIZED'
  && S.TRANSIT_GEO_SEAMS.every((s) =>
    s.maxStageClaimable === 'KEY_STORED' || s.maxStageClaimable === 'NONE_REVOKED'));
check('no LIVE / CONNECTED claim anywhere in seam data',
  !JSON.stringify(S.TRANSIT_GEO_SEAMS).includes('"LIVE"')
  && !JSON.stringify(S.TRANSIT_GEO_SEAMS).includes('"CONNECTED"')
  && !JSON.stringify(S.GEO_GEOCODE_CHAIN_STATE).includes('"LIVE"'));
check('summary derived from seams (3 = 2 NOT_CONNECTED + 1 NOT_CONFIGURED, 0 tested, 0 live)',
  S.TRANSIT_GEO_SEAM_SUMMARY.seams === S.TRANSIT_GEO_SEAMS.length
  && S.TRANSIT_GEO_SEAM_SUMMARY.notConnected === 2
  && S.TRANSIT_GEO_SEAM_SUMMARY.notConfigured === 1
  && S.TRANSIT_GEO_SEAM_SUMMARY.tokenRevoked === 1
  && S.TRANSIT_GEO_SEAM_SUMMARY.connectionTested === 0
  && S.TRANSIT_GEO_SEAM_SUMMARY.liveCallsAdded === 0);

// Derivation table: presence can never upgrade KEY STORED to a
// connection, for any action, for any flag value.
const table = [
  ['transit.stopsNear', true, 'NOT_CONNECTED'],
  ['transit.stopsNear', false, 'NOT_CONFIGURED'],
  ['transit.stopsNear', null, 'NOT_CONNECTED'],
  ['transit.stopsNear', undefined, 'NOT_CONNECTED'],
  ['transit.departures', true, 'NOT_CONNECTED'],
  ['transit.departures', false, 'NOT_CONFIGURED'],
  ['transit.departures', null, 'NOT_CONNECTED'],
  ['geo.geocode', true, 'NOT_CONFIGURED'],
  ['geo.geocode', false, 'NOT_CONFIGURED'],
  ['geo.geocode', null, 'NOT_CONFIGURED'],
  ['geo.geocode', undefined, 'NOT_CONFIGURED'],
];
check('deriveTransitGeoState table exact, reason always names KEY STORED rule',
  table.every(([action, flag, want]) => {
    const got = S.deriveTransitGeoState(action, flag);
    return got.action === action && got.status === want
      && got.reason.includes('KEY STORED != CONNECTED');
  }));
check('unknown presence is UNKNOWN, never zero/configured, in reason',
  S.deriveTransitGeoState('transit.stopsNear', null).reason.includes('UNKNOWN'));

check('validator clean on shipped seams',
  S.validateTransitGeoSeams().length === 0);
check('validator catches tampered seams (tested claim, fetcher, un-revoked, upgraded stage)',
  (() => {
    const tamper = (patch) => S.TRANSIT_GEO_SEAMS.map((s) =>
      s.id === 'locationiq' ? { ...s, ...patch } : s);
    return S.validateTransitGeoSeams(tamper({ connectionTested: true })).length > 0
      && S.validateTransitGeoSeams(tamper({ fetcher: () => {} })).length > 0
      && S.validateTransitGeoSeams(tamper({ tokenRevoked: false })).length > 0
      && S.validateTransitGeoSeams(tamper({ status: 'NOT_CONNECTED' })).length > 0
      && S.validateTransitGeoSeams(tamper({ maxStageClaimable: 'PROVIDER_AVAILABLE' })).length > 0
      && S.validateTransitGeoSeams(tamper({ keyStoredCountsAsConnected: true })).length > 0
      && S.validateTransitGeoSeams(S.TRANSIT_GEO_SEAMS.slice(0, 2)).length > 0;
  })());

// Source hygiene: record-only module, names only.
const src = readFileSync(path.join(
  WORKTREE, 'packages/knowledge-data/src/transit-geo-seams.ts'), 'utf8');
check('seam module has no fetch/XHR/WebSocket/import surface',
  !/\bfetch\s*\(/.test(src) && !src.includes('XMLHttpRequest')
  && !src.includes('WebSocket') && !/^import /m.test(src));
check('seam module carries no secret-shaped material or provider URL with key param',
  !/(api[_-]?key|apikey|token|secret)\s*[:=]\s*['"][A-Za-z0-9._-]{12,}['"]/i.test(src)
  && !/[?&](apiKey|apikey|key)=/.test(src)
  && !src.includes('process.env'));
check('web shim re-exports the single home',
  readFileSync(path.join(WORKTREE, 'src/transit-geo-seams.ts'), 'utf8')
    .includes('packages/knowledge-data/src/transit-geo-seams'));

// Existing proxy legs are named, not rewired: action names must
// still exist server-side (read-only check, no live call).
const proxyTransit = readFileSync(path.join(
  WORKTREE, 'netlify/functions/mti6-proxy-transit.mjs'), 'utf8');
const proxyPipelines = readFileSync(path.join(
  WORKTREE, 'netlify/functions/mti6-proxy-pipelines.mjs'), 'utf8');
check('existing proxy action names present (transit.* + geo.geocode NOT_CONFIGURED leg)',
  proxyTransit.includes('transit.stopsNear')
  && proxyTransit.includes('transit.departures')
  && proxyPipelines.includes('geo.geocode')
  && proxyPipelines.includes('NOT_CONFIGURED'));


// Geo 429 HARD STOP (Lane A 2026-12-26): Geoapify 429 -> LocationIQ never called.
{
  const { handleGeocode } = await import(
    pathToFileURL(path.join(WORKTREE, 'netlify/functions/mti6-proxy-pipelines.mjs')).href);
  const calls = [];
  const res = await handleGeocode({ q: 'Albany' },
    { geoapify: 'g-test', locationiq: 'l-test' },
    { fetchImpl: async (url) => { calls.push(url);
        return { ok: false, status: 429, headers: { get: () => '45' },
          json: async () => ({}) }; } });
  const body = await res.json();
  check('geoapify 429 hard stop RATE_LIMITED, locationiq not called',
    res.status === 429 && body.error.code === 'RATE_LIMITED'
    && body.error.hardStop === true && calls.length === 1
    && calls[0].includes('geoapify'));
}
report();
