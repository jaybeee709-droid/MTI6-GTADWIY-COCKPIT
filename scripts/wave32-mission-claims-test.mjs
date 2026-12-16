// Wave 32 mission claim reconciliation. Pins: duplicate ids,
// ACTIVE/COMPLETE behind incomplete dependency, QUEUED behind
// terminal dependency, APPROVED without approver = UNVERIFIED
// claim, evidence freshness FRESH/STALE/UNKNOWN/INVALID never
// conflated, workers never derived, HOLD, execution DISABLED.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave32-mission-claims');
const m = await loadBundled('src/wave32-mission-memory-search-gates.ts', 'w32-gates');

const clean = m.auditMissionClaims32([
  { id: 'm1', state: 'COMPLETE', approvalStatus: 'APPROVED', approvedBy: 'owner-record', approvedAtMs: 1000, completionEvidence: 'note', evidenceAttestedAtMs: 9000, dependsOn: [] },
  { id: 'm2', state: 'ACTIVE', approvalStatus: 'APPROVED', approvedBy: 'owner-record', approvedAtMs: 1000, evidenceAttestedAtMs: 9000, dependsOn: ['m1'] },
], 10000, 5000);
check('clean claims INTACT, fresh evidence, workers null, HOLD',
  clean.integrity === 'INTACT' && clean.evidenceFreshness.m1 === 'FRESH_MEASURED'
  && clean.workersMeasured === null && clean.dispatch === 'HOLD_WF_1A_3'
  && clean.canExecute === false && clean.runtimeActivation === 'NOT_ACTIVATED',
  clean.violations.join(';'));

const forged = m.auditMissionClaims32([
  { id: 'a', state: 'ACTIVE', approvalStatus: 'APPROVED', dependsOn: ['b'] },
  { id: 'a', state: 'QUEUED', approvalStatus: 'PENDING', dependsOn: [] },
  { id: 'b', state: 'FAILED', approvalStatus: 'APPROVED', approvedBy: 'x', approvedAtMs: 99999, evidenceAttestedAtMs: 99999 },
  { id: 'c', state: 'QUEUED', approvalStatus: 'PENDING', dependsOn: ['b'] },
  { id: 'd', state: 'COMPLETE', approvalStatus: 'APPROVED', approvedBy: 'x', approvedAtMs: 1, dependsOn: ['c'] },
], 10000, 5000);
check('forged claims named (dup/active-behind/queued-behind/complete-behind/approver/future)',
  forged.integrity === 'VIOLATIONS_FOUND' && forged.violations.length >= 6,
  forged.violations.join(';'));
check('future evidence INVALID, missing attestation UNKNOWN (not stale/fresh)',
  forged.evidenceFreshness.b === 'INVALID' && forged.evidenceFreshness.c === 'UNKNOWN');
check('stale evidence STALE only with attestation+window',
  m.classifyFreshness32(1000, 10000, 5000) === 'STALE'
  && m.classifyFreshness32(1000, 10000, null) === 'UNKNOWN'
  && m.classifyFreshness32(null, 10000, 5000) === 'UNKNOWN'
  && m.classifyFreshness32(9000, 10000, 5000) === 'FRESH_MEASURED'
  && m.classifyFreshness32(20000, 10000, 5000) === 'INVALID');
check('no records handed in -> UNMEASURED, never INTACT',
  m.auditMissionClaims32(null).integrity === 'UNMEASURED'
  && m.auditMissionClaims32(undefined).workersMeasured === null);
check('execution DISABLED constant', m.WAVE32_EXECUTION === 'DISABLED');
check('no fetch during suite', fetchCalls === 0);
finish(report());
