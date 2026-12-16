// Wave50 mobile/Galaxy/Lane B prep depth. Pins: prep-complete
// is UNMEASURED (never proof), real Lane B + mobile verdicts
// cross-check, Lane B blockers named (kv session-only),
// restart/parity overclaims are defects, runbook complete
// with capture fields, execution DISABLED, no fetch.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave50-mobile-galaxy-laneb');
const m = await loadBundled('src/wave50-mobile-galaxy-laneb-depth.ts', 'wave50-mobile');
const laneBMod = await loadBundled('mobile/src/data/laneBHonesty.ts', 'lane-b-honesty-w50');
const adapter = await loadBundled('mobile/src/storage/adapter.ts', 'lane-b-adapter-w50');
const depthMod = await loadBundled('mobile/src/data/depthWave25.ts', 'depth-wave25-w50');
const now = 10_000_000;
const windowMs = 7 * 24 * 60 * 60 * 1000;
const realLaneB = laneBMod.auditLaneBHonesty(
  adapter.LANE_B_LAYERS.map((l) => ({ namespace: l.namespace, measuredState: l.state })),
  adapter.REACTIVE_LAYER.state);
const realMobile = depthMod.mobileDepthWave25(undefined, [], { nowMs: now, freshnessWindowMs: windowMs });
const session = { buildUnderTest: '3f35e5f', deviceClass: 'GALAXY_A14_5G', evidence: [] };
const p = m.wave50MobileGalaxyLaneB(session, realLaneB, realMobile, now, windowMs);
console.log('wave50:', p.label);
check('violations empty (honest default self-check)', m.wave50Violations().length === 0, m.wave50Violations().join(','));
check('real inputs: UNMEASURED 0/5, ready for owner, deviceProof UNMEASURED, no defects',
  p.state === 'UNMEASURED' && p.packet36.proven === 0 && p.packet36.total === 5
  && p.readyForOwnerSession === true && p.deviceProof === 'UNMEASURED' && p.defects.length === 0);
check('Lane B prep: blockers named, restart not ready, proof UNMEASURED',
  p.laneBPrep.restartClaimReady === false && p.laneBPrep.blockers.length >= 1
  && p.laneBPrep.galaxyRestartProof === 'UNMEASURED'
  && p.laneBPrep.note.includes('cannot back restart persistence'));
check('runbook: 5 ordered steps, capture fields complete, build named',
  p.runbook.length === 5 && p.runbook.every((r, i) => r.order === i + 1 && r.captureFields.length === 6)
  && p.runbook[0].instruction.includes('3f35e5f') && p.runbook[0].instruction.includes('Galaxy A14 5G'));
check('restart overclaim over blockers is a defect',
  m.wave50MobileGalaxyLaneB(session, { ...realLaneB, galaxyRestartProof: 'PROVEN' }, realMobile, now, windowMs)
    .defects.some((d) => d.includes('W50_RESTART_OVERCLAIM') || d.includes('LANEB_RESTART_OVERCLAIM')));
check('parity promoted to deviceProof is a defect',
  m.wave50MobileGalaxyLaneB(session, realLaneB, { ...realMobile, deviceProof: 'PROVEN' }, now, windowMs)
    .defects.some((d) => d.includes('W50_PARITY_AS_DEVICE_PROOF') || d.includes('MOBILE_DEVICE_PROOF_OVERCLAIM')));
check('unnamed build not ready, never proven by prep',
  (() => { const u = m.wave50MobileGalaxyLaneB({ evidence: [] }, realLaneB, realMobile, now, windowMs);
    return u.readyForOwnerSession === false && u.deviceProof === 'UNMEASURED'; })());
check('execution DISABLED, canExecute false, zero fetch calls',
  p.execution === 'DISABLED' && p.canExecute === false && fetchCalls === 0);
check('doc records UNMEASURED + Galaxy A14 5G owner session',
  (() => { const doc = readFileSync(path.join(WORKTREE, 'docs/WAVE50-MOBILE-GALAXY-LANEB-PREP-2026-12-16.md'), 'utf8');
    return doc.includes('UNMEASURED') && doc.includes('Galaxy A14 5G') && doc.includes('DISABLED'); })());
report();
