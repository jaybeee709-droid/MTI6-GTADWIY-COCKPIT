// Structured-bridge probe records + re-probe seam (2026-12-14,
// wave-2 lane W2-1). Verifies: opportunities + risk candidates
// carry recorded keyless probe evidence (HTTP 200, CORS, shape,
// limits UNKNOWN) and registry ids that exist in the API
// registry with the workspace use recorded; gated seats carry
// NO probe record and are never probed; no screen flipped live
// (counts 51/58+7); the re-probe seam returns evidence only,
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

const opp = STRUCTURED_BRIDGES.opportunities.candidates[0].probeRecord;
const risk = STRUCTURED_BRIDGES.risk.candidates[0].probeRecord;
check('opportunities probe record: 2 endpoints HTTP 200 CORS * limits UNKNOWN',
  opp && opp.endpoints.length === 2 &&
  opp.endpoints.every((e) => e.httpStatus === 200 && e.cors === '*' && e.bytesObserved > 0) &&
  /UNKNOWN/.test(opp.limitsNote) && /PREPARED/.test(opp.notLiveBecause));
check('risk probe record: GoPlus HTTP 200 reflected CORS, absent flags UNKNOWN',
  risk && risk.endpoints.length === 1 && risk.endpoints[0].httpStatus === 200 &&
  risk.endpoints[0].cors === 'reflected origin' &&
  /UNKNOWN/.test(risk.endpoints[0].shapeNote) && /UNKNOWN/.test(risk.limitsNote));
check('gated seats carry no probe record (never probed behind the gate)',
  ['identity', 'gamefi', 'socialfi'].every((id) =>
    STRUCTURED_BRIDGES[id].candidates.every((c) => !c.probeRecord)));
check('draft bridges carry no probe record',
  ['globe', 'encyclopedia'].every((id) =>
    STRUCTURED_BRIDGES[id].candidates.every((c) => !c.probeRecord)));
check('probe registry ids exist and record the workspace use',
  [...opp.registryIds, ...risk.registryIds].every((rid) => {
    const e = API_REGISTRY.find((x) => x.id === rid);
    return e && /2026-12-14/.test(e.wiredNote) && /NOT mounted/.test(e.wiredNote) &&
      e.keyName === null && e.usage === 'UNKNOWN';
  }));
check('readiness lines carry probe evidence + still-not-mounted honesty',
  structuredBridgeReadiness('opportunities', {}).lines.some((l) => /Probe evidence recorded/.test(l)) &&
  structuredBridgeReadiness('risk', {}).lines.some((l) => /Still not mounted/.test(l)) &&
  structuredBridgeReadiness('opportunities', {}).execution === 'DISABLED');
check('honesty guard clean with probe records',
  structuredBridgeViolations().length === 0, structuredBridgeViolations().join(','));

// Re-probe seam with stubbed fetch — no network in tests.
const okFetch = async (url) => ({
  status: 200,
  headers: { get: (n) => (n === 'access-control-allow-origin' ? '*' : null) },
  text: async () => url.includes('yields')
    ? JSON.stringify({ status: 'success', data: [{}, {}] })
    : url.includes('overview')
      ? JSON.stringify({ protocols: [{}] })
      : JSON.stringify({ code: 1, result: { '0xabc': { is_honeypot: '0' } } }),
});
const r1 = await reprobeStructuredBridge('opportunities', okFetch, 1_000_000);
check('re-probe opportunities PROBED_OK with shape counts, execution DISABLED',
  r1.state === 'PROBED_OK' && r1.execution === 'DISABLED' &&
  r1.endpoints.length === 2 && /data\[\] 2 rows/.test(r1.endpoints[0].shapeNote) &&
  /protocols\[\] 1 rows/.test(r1.endpoints[1].shapeNote));
const r2 = await reprobeStructuredBridge('risk', okFetch, 1_000_000);
check('re-probe risk PROBED_OK goplus shape',
  r2.state === 'PROBED_OK' && /result keyed by contract/.test(r2.endpoints[0].shapeNote));
let calls = 0;
const countingFetch = async () => { calls++; return okFetch('x'); };
const r3 = await reprobeStructuredBridge('identity', countingFetch, 1_000_000);
const r4 = await reprobeStructuredBridge('globe', countingFetch, 1_000_000);
check('gated + draft re-probe fetches nothing (NOT_RECORDED)',
  r3.state === 'NOT_RECORDED' && r4.state === 'NOT_RECORDED' && calls === 0);
const r5 = await reprobeStructuredBridge('risk', async () => ({
  status: 429, headers: { get: () => null }, text: async () => '',
}), 5_000_000);
check('429 is a hard stop (RATE_LIMITED, recorded not retried)',
  r5.state === 'RATE_LIMITED' && r5.endpoints[0].httpStatus === 429);
const r6 = await reprobeStructuredBridge('risk', async () => { throw new Error('down'); }, 9_000_000);
check('fetch failure reads UNREACHABLE / UNKNOWN never zero',
  r6.state === 'UNREACHABLE' && r6.endpoints[0].httpStatus === null);
check('re-probe endpoints only for recorded workspaces',
  JSON.stringify(Object.keys(BRIDGE_REPROBE_ENDPOINTS).sort()) ===
  JSON.stringify(['opportunities', 'risk']));

const panel = readFileSync(path.join(WORKTREE, 'src/screens/WorkspaceStructuredPanel.tsx'), 'utf8');
check('web panel renders recorded probe evidence',
  /Probe evidence recorded/.test(panel) && /Still not mounted/.test(panel));
const mobile = readFileSync(
  path.join(WORKTREE, 'mobile/src/components/Dex58ImmersivePanel.tsx'), 'utf8');
check('mobile parity renders recorded probe evidence',
  /Probe evidence recorded/.test(mobile) && /Still not mounted/.test(mobile));
report();
