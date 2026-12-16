// Wave 36 Galaxy/mobile proof prep depth-2 cross-check.
// Pins: prep-complete is UNMEASURED 0/5 (never proof), real
// Lane B + mobile-depth verdicts cross-check clean, restart
// claim over session-only storage is a defect, promoted
// deviceProof/restart labels are defects, MEASURED_LIVE
// without device proof is flagged only, execution DISABLED.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave36-galaxy-proof-depth');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/galaxy-proof-depth36.ts', 'galaxy-proof-depth36');
const g = await loadBundled('src/galaxy-proof-prep.ts', 'galaxy-proof-prep-w36');
const laneBMod = await loadBundled('mobile/src/data/laneBHonesty.ts', 'lane-b-honesty-w36');
const adapter = await loadBundled('mobile/src/storage/adapter.ts', 'lane-b-adapter-w36');
const depthMod = await loadBundled('mobile/src/data/depthWave25.ts', 'depth-wave25-w36');

const now = 10_000_000;
const windowMs = 7 * 24 * 60 * 60 * 1000;
const realLaneB = laneBMod.auditLaneBHonesty(
  adapter.LANE_B_LAYERS.map((l) => ({ namespace: l.namespace, measuredState: l.state })),
  adapter.REACTIVE_LAYER.state);
const realMobile = depthMod.mobileDepthWave25(undefined, [], { nowMs: now, freshnessWindowMs: windowMs });
const session = (evidence, extra = {}) => ({
  buildUnderTest: '5373c23', deviceClass: 'GALAXY_A14_5G', evidence, ...extra,
});
const ev = (step, extra = {}) => ({
  step, source: 'GALAXY_A14_5G', buildId: '5373c23', measuredAtMs: now - 5000, passed: true, ...extra,
});
const packet = (s, lb = realLaneB, md = realMobile) =>
  m.galaxyProofPacket36(s, lb, md, now, windowMs);

check('violations empty (honest default self-check)',
  m.galaxyProofDepth36Violations().length === 0,
  m.galaxyProofDepth36Violations().join(','));
check('real Lane B + mobile verdicts: named session, no evidence -> UNMEASURED 0/5, ready, no defects',
  (() => { const p = packet(session([]));
    return p.state === 'UNMEASURED' && p.proven === 0 && p.total === 5
      && p.readyForOwnerSession === true && p.defects.length === 0
      && p.deviceProof === 'UNMEASURED' && p.openSteps.length === 5
      && /READY_FOR_OWNER_SESSION/.test(p.label) && /UNMEASURED/.test(p.label); })());
check('real inputs honest: Lane B restart UNMEASURED, mobile parity 25/25 deviceProof UNMEASURED',
  realLaneB.galaxyRestartProof === 'UNMEASURED' && realLaneB.defects.length === 0
  && realMobile.parityMaintained === true && realMobile.deviceProof === 'UNMEASURED'
  && realMobile.sectionsTotal === 25);
check('unnamed build/device -> INVALID_SESSION, not ready, 0 proven',
  packet({ evidence: [] }).state === 'INVALID_SESSION'
  && packet({ evidence: [] }).readyForOwnerSession === false
  && packet(session([], { deviceClass: 'EMULATOR' })).state === 'INVALID_SESSION');
check('emulator evidence all steps -> still UNMEASURED 0/5',
  packet(session(g.GALAXY_PROOF_STEPS.map((s) => ev(s, { source: 'EMULATOR' })))).proven === 0);
check('restart proven over session-only kv/records -> BLOCKED_BY_HONESTY_DEFECT',
  (() => { const p = packet(session([ev('RESTART_PERSISTENCE')]));
    return p.state === 'BLOCKED_BY_HONESTY_DEFECT'
      && p.defects.some((d) => /RESTART_CLAIM_OVER_WEAK_STORAGE/.test(d))
      && p.flags.some((f) => /LANEB_RESTART_STILL_UNMEASURED/.test(f)); })());
check('restart proven + PERSISTED_NATIVE layers -> no weak-storage defect, PARTIAL stands',
  (() => { const lb = { ...realLaneB, layers: realLaneB.layers.map((l) =>
      l.namespace === 'secrets' ? l : { ...l, measuredState: 'PERSISTED_NATIVE' }) };
    const p = packet(session([ev('RESTART_PERSISTENCE')]), lb);
    return p.state === 'PARTIAL' && !p.defects.some((d) => /WEAK_STORAGE/.test(d)); })());
check('Lane B restart label promoted without proven step -> overclaim defect',
  packet(session([]), { ...realLaneB, galaxyRestartProof: 'PROVEN' })
    .defects.some((d) => /LANEB_RESTART_OVERCLAIM/.test(d)));
check('mobile deviceProof promoted while session unmeasured -> overclaim defect',
  packet(session([]), realLaneB, { ...realMobile, deviceProof: 'PROVEN' })
    .defects.some((d) => /MOBILE_DEVICE_PROOF_OVERCLAIM/.test(d)));
check('parity drift / Lane B defects carried, blocked, not ready',
  (() => { const p = packet(session([]),
      { ...realLaneB, defects: ['SESSION_ONLY_OVERCLAIM kv'] },
      { ...realMobile, parityMaintained: false });
    return p.state === 'BLOCKED_BY_HONESTY_DEFECT' && p.readyForOwnerSession === false
      && p.defects.some((d) => d.startsWith('LANEB:'))
      && p.defects.some((d) => /PARITY_NOT_MAINTAINED/.test(d)); })());
check('MEASURED_LIVE tier with 0 device proof -> flag only, still UNMEASURED',
  (() => { const p = packet(session([]), realLaneB,
      { ...realMobile, tiers: { ...realMobile.tiers, MEASURED_LIVE: 1 } });
    return p.state === 'UNMEASURED'
      && p.flags.some((f) => /MEASURED_LIVE_WITHOUT_DEVICE_PROOF/.test(f)); })());
check('measured failure -> FAILED distinct from UNMEASURED; owner queue names open steps',
  (() => { const p = packet(session([ev('RENDER_360PX', { passed: false })]));
    return p.state === 'FAILED' && p.deviceProof === 'FAILED'
      && p.ownerQueue.length === p.openSteps.length
      && p.ownerQueue.every((q) => /Galaxy A14 5G/.test(q) && /5373c23/.test(q)); })());
check('execution DISABLED, canExecute false on every packet shape',
  [packet(session([])), packet({ evidence: [] })]
    .every((p) => p.execution === 'DISABLED' && p.canExecute === false));
check('doc: UNMEASURED prep, Galaxy A14 5G, Lane B honesty named',
  (() => { const d = read('docs/WAVE36-GALAXY-PROOF-DEPTH-2026-12-16.md');
    return d.includes('UNMEASURED') && d.includes('Galaxy A14 5G')
      && d.includes('SESSION_ONLY'); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());
