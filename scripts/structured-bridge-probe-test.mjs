// Structured-bridge probe records + re-probe seam (2026-12-14,
// wave-2 lane W2-1; depth lane same day mounted opportunities +
// risk and probed encyclopedia + globe). Verifies: encyclopedia
// + globe candidates carry recorded keyless probe evidence
// (HTTP 200, CORS, shape, limits UNKNOWN) and registry ids that
// exist in the API registry with the workspace use recorded;
// gated seats carry NO probe record and are never probed; the
// re-probe seam returns evidence only,
// 429 is a hard stop, draft/gated fetch nothing; web + mobile
// render the recorded probe evidence.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const { STRUCTURED_BRIDGES, structuredBridgeReadiness, structuredBridgeViolations } =
  await loadBundled('src/structured-bridges.ts', 'structured-bridges-probe');
const { reprobeStructuredBridge, BRIDGE_REPROBE_ENDPOINTS } =
  await loadBundled('src/structured-bridge-probe.ts', 'structured-bridge-probe');
const { API_REGISTRY } =
  await loadBundled('packages/knowledge-data/src/api-registry-core.ts', 'api-registry-probe');

const { check, report } = makeChecks('Structured-bridge probes');

const enc = STRUCTURED_BRIDGES.encyclopedia.candidates[0].probeRecord;
const globe = STRUCTURED_BRIDGES.globe.candidates
  .find((c) => c.probeRecord)?.probeRecord;
check('encyclopedia probe record: protocols HTTP 200 CORS * limits UNKNOWN',
  enc && enc.endpoints.length === 1 && enc.endpoints[0].httpStatus === 200 &&
  enc.endpoints[0].cors === '*' && enc.endpoints[0].bytesObserved > 0 &&
  /UNKNOWN/.test(enc.limitsNote) && /UNVERIFIED/.test(enc.notLiveBecause));
check('globe probe record: Overpass ban body recorded, count UNKNOWN never zero',
  globe && globe.endpoints.length === 1 && globe.endpoints[0].httpStatus === 200 &&
  /banned/.test(globe.endpoints[0].shapeNote) &&
  /UNKNOWN/.test(globe.endpoints[0].shapeNote) && /sphere-only/.test(globe.notLiveBecause));
check('gated seats carry no probe record (never probed behind the gate)',
  ['identity', 'gamefi', 'socialfi'].every((id) =>
    STRUCTURED_BRIDGES[id].candidates.every((c) => !c.probeRecord)));
check('gated drafts deepened: two candidates each, still no probe record',
  ['identity', 'gamefi', 'socialfi'].every((id) =>
    STRUCTURED_BRIDGES[id].candidates.length === 2));
check('probe registry ids exist and record the workspace use',
  [...enc.registryIds, ...globe.registryIds].every((rid) => {
    const e = API_REGISTRY.find((x) => x.id === rid);
    return e && /2026-12-14/.test(e.wiredNote) && /NOT mounted/.test(e.wiredNote) &&
      e.keyName === null && e.usage === 'UNKNOWN';
  }));
check('readiness lines carry probe evidence + still-not-mounted honesty',
  structuredBridgeReadiness('encyclopedia', {}).lines.some((l) => /Probe evidence recorded/.test(l)) &&
  structuredBridgeReadiness('globe', {}).lines.some((l) => /Still not mounted/.test(l)) &&
  structuredBridgeReadiness('encyclopedia', {}).execution === 'DISABLED');
check('honesty guard clean with probe records',
  structuredBridgeViolations().length === 0, structuredBridgeViolations().join(','));

// Re-probe seam with stubbed fetch — no network in tests.
const okFetch = async (url) => ({
  status: 200,
  headers: { get: (n) => (n === 'access-control-allow-origin' ? '*' : null) },
  text: async () => JSON.stringify([{ id: 'aave-v3' }, { id: 'uniswap' }]),
});
const r1 = await reprobeStructuredBridge('encyclopedia', okFetch, 1_000_000);
check('re-probe encyclopedia PROBED_OK, execution DISABLED',
  r1.state === 'PROBED_OK' && r1.execution === 'DISABLED' &&
  r1.endpoints.length === 1 && r1.endpoints[0].httpStatus === 200);
const r2 = await reprobeStructuredBridge('opportunities', okFetch, 1_000_000);
check('mounted-live workspace has no re-probe seam (NOT_RECORDED)',
  r2.state === 'NOT_RECORDED' && r2.endpoints.length === 0);
let calls = 0;
const countingFetch = async () => { calls++; return okFetch('x'); };
const r3 = await reprobeStructuredBridge('identity', countingFetch, 1_000_000);
const r4 = await reprobeStructuredBridge('globe', countingFetch, 1_000_000);
check('gated + banned-globe re-probe fetches nothing (NOT_RECORDED)',
  r3.state === 'NOT_RECORDED' && r4.state === 'NOT_RECORDED' && calls === 0);
const r5 = await reprobeStructuredBridge('encyclopedia', async () => ({
  status: 429, headers: { get: () => null }, text: async () => '',
}), 100_000_000);
check('429 is a hard stop (RATE_LIMITED, recorded not retried)',
  r5.state === 'RATE_LIMITED' && r5.endpoints[0].httpStatus === 429);
const r6 = await reprobeStructuredBridge('encyclopedia', async () => { throw new Error('down'); }, 200_000_000);
check('fetch failure reads UNREACHABLE / UNKNOWN never zero',
  r6.state === 'UNREACHABLE' && r6.endpoints[0].httpStatus === null);
check('re-probe endpoints only for recorded workspaces',
  JSON.stringify(Object.keys(BRIDGE_REPROBE_ENDPOINTS).sort()) ===
  JSON.stringify(['encyclopedia']));

const panel = readFileSync(path.join(WORKTREE, 'src/screens/WorkspaceStructuredPanel.tsx'), 'utf8');
check('web panel renders recorded probe evidence',
  /Probe evidence recorded/.test(panel) && /Still not mounted/.test(panel));
const mobile = readFileSync(
  path.join(WORKTREE, 'mobile/src/components/Dex58ImmersivePanel.tsx'), 'utf8');
check('mobile parity renders recorded probe evidence',
  /Probe evidence recorded/.test(mobile) && /Still not mounted/.test(mobile));
report();
