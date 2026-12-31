/* Lane J Master Fallback Engine tests (2026-12-30).
 * Pure model: fetch tripwire, no network, no grants, no execution. */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
const { check, report } = makeChecks('master-fallback-engine');

const worktree = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let m;
if (existsSync(path.join(worktree, 'node_modules', '.bin', 'esbuild'))) {
  m = await loadBundled('src/master-fallback-engine.ts', 'master-fallback-engine');
} else {
  // No install in this worktree: Node >=22 type-stripping loads the
  // erasable-syntax TS directly. Same module, same assertions.
  m = await import(pathToFileURL(
    path.join(worktree, 'src/master-fallback-engine.ts')).href);
}

const base = {
  capability: 'weather.current', coverageKey: 'geo:US-OH',
  licenceClass: 'OPEN_ATTRIBUTION', freshnessClass: 'NEAR_LIVE',
  status: 'WIRED', authReady: true, quotaExhausted: false,
  hardStopped429: false, factors: {},
};
const req = {
  capability: 'weather.current', coverageKey: 'geo:US-OH',
  licenceClass: 'OPEN_ATTRIBUTION', freshnessClass: 'NEAR_LIVE', kind: 'data',
};
const cand = (id, over = {}) => ({ ...base, id, ...over });

/* registry / counts */
const c = m.masterFallbackCounts();
check('validator clean', m.masterFallbackProblems().length === 0,
  m.masterFallbackProblems().join(';'));
check('10 factors, weights sum 1', c.factors === 10 && Math.abs(c.weightSum - 1) < 1e-9);
check('4 hard-gate factors', c.hardGateFactors === 4);
check('29 methods', c.methods === 29, String(c.methods));
check('status split 2 wired / 8 seam / 12 recognized / 7 not-connected',
  c.wiredEvidenced === 2 && c.seamPartial === 8
  && c.recognizedOnly === 12 && c.notConnected === 7, JSON.stringify(c));
check('tiers P1=3 P2=11 P3=6 P4=9',
  c.tiers.P1 === 3 && c.tiers.P2 === 11 && c.tiers.P3 === 6 && c.tiers.P4 === 9,
  JSON.stringify(c.tiers));
check('routers API=12 FILE=11 DEVICE=6',
  c.routers.API_ROUTER === 12 && c.routers.FILE_ROUTER === 11
  && c.routers.DEVICE_ROUTER === 6, JSON.stringify(c.routers));
check('every method routed exactly once',
  m.ROUTER_SEAMS.reduce((n, s) => n + s.routesMethods.length, 0) === 29);
check('wired/seam methods cite evidence',
  m.METHOD_REGISTRY.filter((x) => x.status === 'WIRED_EVIDENCED'
    || x.status === 'SEAM_PARTIAL').every((x) => x.evidence.length > 0));
check('MBTiles/PMTiles/SpatiaLite honest NOT_CONNECTED, no evidence claimed',
  ['mbtiles', 'pmtiles', 'spatialite'].every((id) => {
    const r = m.METHOD_REGISTRY.find((x) => x.id === id);
    return r.status === 'NOT_CONNECTED' && r.evidence.length === 0;
  }));
check('router seams extend, grants disabled, cannot execute',
  m.ROUTER_SEAMS.length === 3 && m.ROUTER_SEAMS.every((s) =>
    s.extendsToolRouter && s.extendsResourceEngine
    && s.grants === 'DISABLED_OWNER_GATED' && s.canExecute === false
    && s.status === 'SEAM_ONLY_NOT_CONNECTED'));
check('protected list covers locked/taxonomy/secret/IDB v3/execution/DEX-CEX naming',
  ['locked-foundations', 'canonical-taxonomy', 'secret-wall', 'indexeddb-v3',
   'execution-disabled', 'dex-and-cex-world-naming']
    .every((n) => m.PROTECTED_LIST.some((x) => x.startsWith(n))));
check('already-in audit cites 8 existing modules', c.alreadyIn === 8);
check('CAN_EXECUTE false', m.MASTER_FALLBACK_CAN_EXECUTE === false);

/* compatibility hard gates: score can never buy past incompatibility */
const perfect = Object.fromEntries(
  m.SELECTION_FACTORS.map((f) => [f.id, 1]));
let out = m.selectFallback(req, [
  cand('wrong-coverage', { coverageKey: 'geo:US-PA', factors: perfect }),
  cand('wrong-licence', { licenceClass: 'PROPRIETARY_AUTHORIZED', factors: perfect }),
  cand('unknown-licence', { licenceClass: 'UNKNOWN', factors: perfect }),
  cand('wrong-freshness', { freshnessClass: 'DATED_SNAPSHOT', factors: perfect }),
  cand('wrong-capability', { capability: 'weather.forecast', factors: perfect }),
  cand('compatible', { factors: { reliability: 0.5 } }),
]);
check('only compatible leg selected despite perfect scores elsewhere',
  out.kind === 'SELECTED' && out.selectedId === 'compatible');
check('rejection reasons named per gate',
  out.rejected.length === 5
  && out.rejected.find((r) => r.id === 'wrong-coverage').reasons.includes('COVERAGE_MISMATCH')
  && out.rejected.find((r) => r.id === 'unknown-licence').reasons.includes('LICENCE_UNKNOWN')
  && out.rejected.find((r) => r.id === 'wrong-freshness').reasons.includes('FRESHNESS_MISMATCH'));
check('validateSelection clean on selected',
  m.validateSelection(req, [cand('compatible', { factors: { reliability: 0.5 } })],
    m.selectFallback(req, [cand('compatible', { factors: { reliability: 0.5 } })])).length === 0);

/* status/auth/quota/429 gates */
out = m.selectFallback(req, [
  cand('not-connected', { status: 'NOT_CONNECTED' }),
  cand('recognized', { status: 'RECOGNIZED_ONLY' }),
  cand('auth-not-ready', { authReady: false }),
  cand('quota-gone', { quotaExhausted: true }),
  cand('hard-429', { hardStopped429: true }),
]);
check('no usable leg -> NO_DATA, nothing substituted',
  out.kind === 'NO_DATA' && out.ranked.length === 0 && out.rejected.length === 5);
check('429 hard stop reason present',
  out.rejected.find((r) => r.id === 'hard-429').reasons.includes('HARD_STOP_429'));

/* scoring: UNKNOWN renormalizes, never zero */
const scored = m.scoreCandidate(cand('x', { factors: { reliability: 1 } }));
check('UNKNOWN factors renormalize out (score 1, coverage 0.12, 9 unknown)',
  scored.score === 1 && Math.abs(scored.evidenceCoverage - 0.12) < 1e-9
  && scored.unknownFactors.length === 9);
out = m.selectFallback(req, [
  cand('thin-evidence', { factors: { reliability: 0.9 } }),
  cand('full-evidence', { factors: perfect }),
]);
check('higher compatible score ranks first',
  out.kind === 'SELECTED' && out.selectedId === 'full-evidence');

/* camera law: different location NEVER the selected camera */
const camReq = {
  capability: 'camera.view', coverageKey: 'geo:US-OH-CLE',
  licenceClass: 'OPEN_ATTRIBUTION', freshnessClass: 'NEAR_LIVE',
  kind: 'camera', locationId: 'cam-i90-exit-170',
};
const cam = (id, locationId, over = {}) => cand(id, {
  capability: 'camera.view', coverageKey: 'geo:US-OH-CLE', locationId, ...over,
});
out = m.selectFallback(camReq, [
  cam('nearby-camera', 'cam-i90-exit-171', { factors: perfect }),
  cam('same-city-camera', 'cam-downtown', { factors: perfect }),
]);
check('different-location cameras never selected -> NO_DATA',
  out.kind === 'NO_DATA' && out.rejected.every((r) =>
    r.reasons.includes('CAMERA_LOCATION_SUBSTITUTION_FORBIDDEN')));
out = m.selectFallback(camReq, [cam('the-camera', 'cam-i90-exit-170')]);
check('exact-location camera selectable',
  out.kind === 'SELECTED' && out.selectedId === 'the-camera');

/* last authorized snapshot: STALE + timestamp, authorized + matching only */
const snap = {
  capability: 'camera.view', coverageKey: 'geo:US-OH-CLE',
  locationId: 'cam-i90-exit-170', authorized: true,
  capturedAtIso: '2026-12-30T18:00:00-05:00', sourceId: 'ohgo',
};
out = m.selectFallback(camReq,
  [cam('nearby-camera', 'cam-i90-exit-171', { factors: perfect })], snap);
check('fallback to last authorized snapshot labelled STALE with timestamp',
  out.kind === 'STALE_SNAPSHOT' && out.label.startsWith('STALE')
  && out.label.includes('2026-12-30T18:00:00-05:00')
  && !/\bLIVE\b/.test(out.label.replace('never LIVE', '')));
check('validateSelection clean on stale snapshot',
  m.validateSelection(camReq, [], out, snap).length === 0);
out = m.selectFallback(camReq, [], { ...snap, authorized: false });
check('unauthorized snapshot refused -> NO_DATA', out.kind === 'NO_DATA');
out = m.selectFallback(camReq, [], { ...snap, locationId: 'cam-other' });
check('other-location snapshot refused -> NO_DATA', out.kind === 'NO_DATA');
out = m.selectFallback(req, [], {
  capability: 'weather.current', coverageKey: 'geo:US-OH', authorized: true,
  capturedAtIso: 'not-a-date', sourceId: 'x',
});
check('timestamp-less snapshot refused -> NO_DATA', out.kind === 'NO_DATA');

/* validator catches a forged incompatible selection */
const forged = {
  kind: 'SELECTED', selectedId: 'wrong-coverage',
  ranked: [{ id: 'wrong-coverage', score: 1, evidenceCoverage: 1, unknownFactors: [] }],
  rejected: [], label: 'forged',
};
check('validator flags incompatible selection',
  m.validateSelection(req,
    [cand('wrong-coverage', { coverageKey: 'geo:US-PA' })], forged).length > 0);

check('no fetch', fetches === 0);
finish(report);
