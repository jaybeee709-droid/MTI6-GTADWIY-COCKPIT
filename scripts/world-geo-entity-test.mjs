/* Lane C world geo entity + freshness (2026-12-30): plain node,
 * no network, no bundler — Node type-stripping imports the pure
 * .ts directly. Fixtures only; nothing here proves a live source. */
import * as g from '../src/world-geo-entity.ts';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};
const NOW = 1_800_000_000_000;
const MIN = 60_000, DAY = 24 * 60 * MIN;
const cam = (patch = {}) => ({
  id: 'camera:caltrans-i5-north', kind: 'camera', name: 'I-5 north',
  parentId: 'state:us-ca', countryCode: 'US',
  coords: { lat: 40, lon: -74, precision: 'EXACT' },
  source: { sourceId: 'caltrans', provider: 'Caltrans', sourceKind: 'PRIMARY_OFFICIAL' },
  verification: 'VERIFIED', observedAtMs: NOW, fetchedAtMs: NOW,
  upstreamStatus: 'OK', simulated: false, staleFlag: false, ...patch,
});
const allPass = g.GEO_PIPELINE_STAGES.map((stage) => ({ stage, state: 'PASS', atMs: NOW }));

// ids + kinds
check('canonical ids make/parse round-trip per kind',
  g.GEO_ENTITY_KINDS.every((k) => {
    const id = g.makeGeoEntityId(k, 'us-ny-1');
    const p = g.parseGeoEntityId(id);
    return id === `${k}:us-ny-1` && p.kind === k && p.slug === 'us-ny-1';
  }));
check('bad slugs/kinds refused, never repaired',
  g.makeGeoEntityId('city', 'New York!') === null
  && g.makeGeoEntityId('planet', 'earth') === null
  && g.parseGeoEntityId('city:') === null
  && g.parseGeoEntityId('nocolon') === null
  && g.parseGeoEntityId(null) === null);
check('entity violations: id-kind mismatch, self-parent, missing source',
  g.geoEntityViolations(cam({ id: 'city:x' })).includes('id-kind-mismatch')
  && g.geoEntityViolations(cam({ parentId: 'camera:caltrans-i5-north' })).includes('parent-is-self')
  && g.geoEntityViolations(cam({ source: { sourceId: '', provider: '', sourceKind: 'UNKNOWN' } })).includes('source-missing'));
check('clean entity has no violations', g.geoEntityViolations(cam()).length === 0);

// coordinates: never clamped, never swapped, null never 0,0
check('coords plottable/unknown/out-of-range/swap-suspect',
  g.geoCoordinateState({ lat: 40, lon: -74, precision: 'EXACT' }) === 'PLOTTABLE'
  && g.geoCoordinateState(null) === 'UNKNOWN'
  && g.geoCoordinateState({ lat: NaN, lon: 0, precision: 'UNKNOWN' }) === 'UNKNOWN'
  && g.geoCoordinateState({ lat: 40, lon: 200, precision: 'EXACT' }) === 'OUT_OF_RANGE'
  && g.geoCoordinateState({ lat: 120, lon: 40, precision: 'EXACT' }) === 'SWAP_SUSPECT');

// thresholds per kind
check('every kind has ordered positive thresholds',
  g.GEO_ENTITY_KINDS.every((k) => {
    const t = g.GEO_FRESHNESS_THRESHOLDS[k];
    return t.freshMs > 0 && t.staleAfterMs > t.freshMs && t.basis.length > 0;
  }));
check('fast kinds age in minutes, geography in months',
  g.GEO_FRESHNESS_THRESHOLDS.camera.staleAfterMs === 60 * MIN
  && g.GEO_FRESHNESS_THRESHOLDS.hazard.freshMs === 15 * MIN
  && g.GEO_FRESHNESS_THRESHOLDS.country.freshMs === 180 * DAY
  && g.GEO_FRESHNESS_THRESHOLDS.business.staleAfterMs < g.GEO_FRESHNESS_THRESHOLDS.city.staleAfterMs);

// freshness derivation
check('camera fresh<=10m, aging<=60m, stale after',
  g.deriveGeoFreshness(cam({ observedAtMs: NOW - 10 * MIN }), NOW).freshness === 'FRESH'
  && g.deriveGeoFreshness(cam({ observedAtMs: NOW - 30 * MIN }), NOW).freshness === 'AGING'
  && g.deriveGeoFreshness(cam({ observedAtMs: NOW - 61 * MIN }), NOW).freshness === 'STALE');
check('same age, different kind: 30d-old country FRESH, camera STALE',
  g.deriveGeoFreshness(cam({ kind: 'country', observedAtMs: NOW - 30 * DAY }), NOW).freshness === 'FRESH'
  && g.deriveGeoFreshness(cam({ observedAtMs: NOW - 30 * DAY }), NOW).freshness === 'STALE');
check('observed preferred over fetched; fetched fallback labelled',
  g.deriveGeoFreshness(cam({ observedAtMs: NOW - 5 * MIN, fetchedAtMs: NOW }), NOW).basis === 'OBSERVED'
  && g.deriveGeoFreshness(cam({ observedAtMs: null }), NOW).basis === 'FETCHED');
check('no/future timestamp = UNKNOWN, ageMs null never 0/now',
  (() => { const r = g.deriveGeoFreshness(cam({ observedAtMs: null, fetchedAtMs: null }), NOW);
    return r.freshness === 'UNKNOWN' && r.ageMs === null && r.basis === null; })()
  && g.deriveGeoFreshness(cam({ observedAtMs: NOW + MIN, fetchedAtMs: NOW + MIN }), NOW).freshness === 'UNKNOWN');
check('SIMULATED/OFFLINE/UNAVAILABLE beat a fresh timestamp',
  g.deriveGeoFreshness(cam({ simulated: true }), NOW).freshness === 'SIMULATED'
  && g.deriveGeoFreshness(cam({ upstreamStatus: 'OFFLINE' }), NOW).freshness === 'OFFLINE'
  && g.deriveGeoFreshness(cam({ upstreamStatus: 'UNAVAILABLE' }), NOW).freshness === 'UNAVAILABLE');
check('source stale flag = STALE even when young; unstated flags do not invent',
  g.deriveGeoFreshness(cam({ staleFlag: true }), NOW).freshness === 'STALE'
  && g.deriveGeoFreshness(cam({ simulated: null, staleFlag: null, upstreamStatus: null }), NOW).freshness === 'FRESH');
check('FRESH label never claims LIVE',
  !/\bLIVE\b/.test(g.deriveGeoFreshness(cam(), NOW).label.replace('NOT LIVE', '')));

// source verification controls + PocketWorld policy
check('only primary/owner sources can verify',
  g.geoSourceCanVerify(cam().source) === true
  && g.geoSourceCanVerify({ sourceId: 'pocketworld.earth', provider: 'PocketWorld', sourceKind: 'AGGREGATOR_SUPPLEMENTARY' }) === false
  && g.geoSourceCanVerify({ sourceId: 'bundled', provider: 'Bundled', sourceKind: 'STATIC_BUNDLED' }) === false
  && g.geoSourceCanVerify(null) === false);
check('VERIFIED by aggregator is a violation',
  g.geoEntityViolations(cam({
    source: { sourceId: 'pocketworld.earth', provider: 'PocketWorld', sourceKind: 'AGGREGATOR_SUPPLEMENTARY' },
  })).includes('verified-by-non-primary-source'));
check('PocketWorld supplementary-not-foundation constants',
  g.POCKETWORLD_POLICY.role === 'SUPPLEMENTARY_NOT_FOUNDATION'
  && g.POCKETWORLD_POLICY.canBeSoleSource === false
  && g.POCKETWORLD_POLICY.canVerifyEntity === false
  && g.POCKETWORLD_POLICY.primarySourcePreferred === true
  && g.POCKETWORLD_POLICY.simulatedNeverLive === true
  && g.POCKETWORLD_POLICY.staleSurfacedVerbatim === true
  && g.POCKETWORLD_POLICY.windyWebcamLeg === 'NOT_WIRED_CATALOG_ONLY'
  && g.POCKETWORLD_POLICY.freshnessFallback === 'UNKNOWN_FRESHNESS');

// pipeline validator
check('pipeline stage order is Source->...->Globe',
  g.GEO_PIPELINE_STAGES.join('>') === 'SOURCE>VERIFICATION>TIMESTAMP>NORMALIZATION>WORLD_ENGINE>GLOBE');
check('clean verified fresh record = GLOBE_CURRENT',
  (() => { const r = g.validateGeoPipeline(cam(), allPass, NOW);
    return r.presentation === 'GLOBE_CURRENT' && r.globeEligible && r.violations.length === 0
      && r.furthestStage === 'GLOBE'; })());
check('stale-but-valid record = GLOBE_STALE_LABELLED, still eligible labelled',
  (() => { const r = g.validateGeoPipeline(cam({ observedAtMs: NOW - 2 * 60 * MIN }), allPass, NOW);
    return r.presentation === 'GLOBE_STALE_LABELLED' && r.globeEligible
      && r.freshness.freshness === 'STALE'; })());
check('OFFLINE/UNAVAILABLE/SIMULATED/UNKNOWN freshness = CATALOG_ONLY',
  ['OFFLINE', 'UNAVAILABLE'].every((s) =>
    g.validateGeoPipeline(cam({ upstreamStatus: s }), allPass, NOW).presentation === 'CATALOG_ONLY')
  && g.validateGeoPipeline(cam({ simulated: true }), allPass, NOW).presentation === 'CATALOG_ONLY'
  && g.validateGeoPipeline(cam({ observedAtMs: null, fetchedAtMs: null }), allPass, NOW).presentation === 'CATALOG_ONLY');
check('aggregator-only record catalog-only until primary corroboration',
  (() => { const agg = cam({ verification: 'RECORDED',
      source: { sourceId: 'pocketworld.earth', provider: 'PocketWorld', sourceKind: 'AGGREGATOR_SUPPLEMENTARY' } });
    return g.geoIsSupplementaryOnly(agg)
      && g.validateGeoPipeline(agg, allPass, NOW).presentation === 'CATALOG_ONLY'
      && g.validateGeoPipeline({ ...agg, corroboratedByPrimarySource: true }, allPass, NOW).presentation === 'GLOBE_CURRENT'; })());
check('DISCOVERED cannot pass VERIFICATION stage',
  (() => { const r = g.validateGeoPipeline(cam({ verification: 'DISCOVERED' }), allPass, NOW);
    return r.violations.includes('verification-pass-while-discovered')
      && r.presentation === 'CATALOG_ONLY'; })());
check('missing/out-of-order/duplicate/gap stages flagged',
  g.validateGeoPipeline(cam(), allPass.slice(0, 3), NOW).violations.includes('stage-missing:GLOBE')
  && g.validateGeoPipeline(cam(), [...allPass].reverse(), NOW).violations.some((v) => v.startsWith('stage-out-of-order'))
  && g.validateGeoPipeline(cam(), [...allPass, allPass[0]], NOW).violations.includes('stage-duplicate:SOURCE')
  && g.validateGeoPipeline(cam(), allPass.map((s) =>
    s.stage === 'TIMESTAMP' ? { ...s, state: 'FAIL' } : s), NOW)
    .violations.includes('stage-pass-over-gap:NORMALIZATION'));
check('stage times backwards/future flagged',
  g.validateGeoPipeline(cam(), allPass.map((s, i) => ({ ...s, atMs: NOW - i * MIN })), NOW)
    .violations.some((v) => v.startsWith('stage-time-backwards'))
  && g.validateGeoPipeline(cam(), allPass.map((s) => ({ ...s, atMs: NOW + MIN })), NOW)
    .violations.some((v) => v.startsWith('stage-time-invalid')));
check('point kind without coords catalog-only; malformed/REJECTED refused',
  g.validateGeoPipeline(cam({ coords: null }), allPass, NOW).presentation === 'CATALOG_ONLY'
  && g.validateGeoPipeline(cam({ coords: { lat: 120, lon: 40, precision: 'EXACT' } }), allPass, NOW).presentation === 'REFUSED'
  && g.validateGeoPipeline(cam({ verification: 'REJECTED' }), allPass, NOW).presentation === 'REFUSED');
check('furthest stage stops at first non-pass',
  g.validateGeoPipeline(cam(), allPass.map((s) =>
    s.stage === 'NORMALIZATION' ? { ...s, state: 'SKIPPED' }
      : s.stage === 'WORLD_ENGINE' || s.stage === 'GLOBE' ? { ...s, state: 'UNKNOWN' } : s), NOW)
    .furthestStage === 'TIMESTAMP');

check('self-check honesty violations empty', g.worldGeoHonestyViolations().length === 0,
  g.worldGeoHonestyViolations().join(','));
check('execution disabled literal', g.WORLD_GEO_CAN_EXECUTE === false);

console.log(`\nworld-geo-entity: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
