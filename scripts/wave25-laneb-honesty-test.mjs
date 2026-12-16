// Wave 25 Lane B honesty audit. Pins: real adapter layers
// (Node harness = honest fallback) audit clean, session-only
// claimed saved = defect, PERSISTED_NATIVE needs probe
// evidence, secrets tenant/provider-key defect, reactive==kv,
// Galaxy restart proof UNMEASURED always here.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave25-laneb-honesty');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('mobile/src/data/laneBHonesty.ts', 'lane-b-honesty');
const adapter = await loadBundled('mobile/src/storage/adapter.ts', 'lane-b-adapter-w25');

const realClaims = adapter.LANE_B_LAYERS.map((l) => ({
  namespace: l.namespace, measuredState: l.state,
  probeMeasuredAtMs: l.state === 'PERSISTED_NATIVE' ? Date.now() : null,
  probeDeviceClass: l.state === 'PERSISTED_NATIVE' ? 'NODE_HARNESS' : null,
}));
check('real adapter layers audit clean with reactive==kv (honest fallback in harness)',
  (() => { const v = m.auditLaneBHonesty(realClaims, adapter.REACTIVE_LAYER.state);
    return v.defects.length === 0 && v.reactiveMatchesKv === true
      && v.layers.length === 3 && v.galaxyRestartProof === 'UNMEASURED'; })());
check('harness states are fallback-honest (no fake PERSISTED_NATIVE in Node)',
  adapter.LANE_B_LAYERS.every((l) => l.state !== 'PERSISTED_NATIVE')
  && adapter.layerStatus('secrets').state === 'UNAVAILABLE_NATIVE_MODULE');
check('SESSION_ONLY claimed saved/survives-restart -> overclaim defect',
  ['saved', 'persisted', 'survives restart', 'stored on device'].every((claim) =>
    m.auditLaneBHonesty([{ namespace: 'kv', measuredState: 'SESSION_ONLY_NOT_PERSISTED', claimedLabel: claim }])
      .defects.some((d) => /SESSION_ONLY_OVERCLAIM/.test(d))));
check('UNAVAILABLE secrets claimed stored -> defect (refused outright)',
  m.auditLaneBHonesty([{ namespace: 'secrets', measuredState: 'UNAVAILABLE_NATIVE_MODULE', claimedLabel: 'stored on device' }])
    .defects.some((d) => /UNAVAILABLE_OVERCLAIM/.test(d)));
check('PERSISTED_NATIVE without probe evidence -> UNVERIFIED_CLAIM; with probe clean',
  m.auditLaneBHonesty([{ namespace: 'records', measuredState: 'PERSISTED_NATIVE' }])
    .defects.some((d) => /UNVERIFIED_CLAIM/.test(d))
  && m.auditLaneBHonesty([{ namespace: 'records', measuredState: 'PERSISTED_NATIVE',
      probeMeasuredAtMs: 123, probeDeviceClass: 'GALAXY_A14_5G' }]).defects.length === 0);
check('secrets holding provider keys -> tenant defect at any state',
  m.auditLaneBHonesty([{ namespace: 'secrets', measuredState: 'PERSISTED_NATIVE',
    probeMeasuredAtMs: 123, probeDeviceClass: 'GALAXY_A14_5G',
    secretsTenantClaim: 'provider API keys' }])
    .defects.some((d) => /SECRETS_TENANT_DEFECT/.test(d)));
check('reactive PERSISTED over session-only kv -> mismatch defect',
  m.auditLaneBHonesty(
    [{ namespace: 'kv', measuredState: 'SESSION_ONLY_NOT_PERSISTED' }], 'PERSISTED_NATIVE')
    .defects.some((d) => /REACTIVE_KV_MISMATCH/.test(d)));
check('honest labels exact per state; restart proof UNMEASURED; execution off',
  (() => { const v = m.auditLaneBHonesty(realClaims, adapter.REACTIVE_LAYER.state);
    return v.layers.every((l) => l.honestLabel.includes(l.measuredState))
      && v.execution === 'DISABLED' && v.canExecute === false; })());
check('doc: Lane B honesty + UNMEASURED restart proof named',
  (() => { const d = read('docs/WAVE25-LANEB-HONESTY-2026-12-16.md');
    return d.includes('SESSION_ONLY_NOT_PERSISTED') && d.includes('UNMEASURED'); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());
