/* Wave 36 mobile/Galaxy proof prep depth-2 (2026-12-16).
 *
 * Cross-checks the three honesty surfaces that must agree
 * before any device claim is made, without proving anything:
 *  - Wave 13/25 Galaxy session audit (steps start UNMEASURED;
 *    only Daniel's Galaxy A14 5G evidence on the exact build
 *    under test can prove a step).
 *  - Wave 25 Lane B honesty verdict, passed IN by the caller
 *    (mobile tree is not imported from src/): session-only /
 *    unavailable layers must never back a restart-persistence
 *    claim, and its galaxyRestartProof stays UNMEASURED until
 *    the device session itself measures it.
 *  - Wave 25 mobile depth verdict, passed IN: parity 25/25 is
 *    structure, deviceProof UNMEASURED; a MEASURED_LIVE tier
 *    or a promoted deviceProof while the Galaxy session is
 *    unmeasured is flagged, never folded into proof.
 *
 * Prep-complete is not proof: a named build + device with a
 * complete capture checklist is READY_FOR_OWNER_SESSION and
 * still UNMEASURED 0/5. Pure functions; no device access, no
 * fetch, no store write. Execution DISABLED, canExecute false.
 */
import {
  GALAXY_PROOF_STEPS,
  classifyGalaxyProof,
  type GalaxyProofStep,
} from './galaxy-proof-prep';
import {
  auditGalaxySession,
  type GalaxySessionRecord,
} from './galaxy-proof-session-prep';

export interface LaneBHonestyLike {
  defects: string[];
  galaxyRestartProof: string;
  layers: { namespace: string; measuredState: string }[];
  execution: string;
}

export interface MobileDepthLike {
  parityMaintained: boolean;
  deviceProof: string;
  tiers: Record<string, number>;
  defects: string[];
  execution: string;
}

export interface GalaxyProofPacket36 {
  state: 'UNMEASURED' | 'PARTIAL' | 'FAILED' | 'CONFLICTED'
    | 'INVALID_SESSION' | 'PROVEN' | 'BLOCKED_BY_HONESTY_DEFECT';
  proven: number;
  total: number;
  openSteps: GalaxyProofStep[];
  readyForOwnerSession: boolean;
  defects: string[];
  flags: string[];
  ownerQueue: string[];
  deviceProof: 'UNMEASURED' | 'PARTIAL' | 'PROVEN' | 'FAILED';
  label: string;
  execution: 'DISABLED';
  canExecute: false;
}

export function galaxyProofPacket36(
  session: GalaxySessionRecord,
  laneB: LaneBHonestyLike,
  mobileDepth: MobileDepthLike,
  nowMs: number,
  freshnessWindowMs: number,
): GalaxyProofPacket36 {
  const audit = auditGalaxySession(session, nowMs, freshnessWindowMs);
  const defects: string[] = [...audit.defects];
  const flags: string[] = [];

  for (const d of laneB.defects) defects.push(`LANEB: ${d}`);
  for (const d of mobileDepth.defects) defects.push(`MOBILE_DEPTH: ${d}`);
  if (laneB.execution !== 'DISABLED') defects.push('LANEB_EXECUTION_NOT_DISABLED');
  if (mobileDepth.execution !== 'DISABLED') defects.push('MOBILE_DEPTH_EXECUTION_NOT_DISABLED');
  if (!mobileDepth.parityMaintained) {
    defects.push('PARITY_NOT_MAINTAINED — 25/25 claim must not ride a drifted registry');
  }

  // Per-step states from raw evidence (first record per step);
  // the session audit above owns conflict resolution.
  const stepStates = session.buildUnderTest
    ? classifyGalaxyProof(session.evidence, session.buildUnderTest, nowMs, freshnessWindowMs).steps
    : GALAXY_PROOF_STEPS.map((step) => ({ step, state: 'UNMEASURED' as const, label: '' }));
  const openSteps = stepStates
    .filter((s) => s.state !== 'PROVEN_MEASURED')
    .map((s) => s.step);
  const restartProven = stepStates.some(
    (s) => s.step === 'RESTART_PERSISTENCE' && s.state === 'PROVEN_MEASURED');

  // Depth-2 consistency: restart persistence cannot be proven
  // over storage that only lives for the session.
  const weakLayers = laneB.layers.filter((l) =>
    (l.namespace === 'kv' || l.namespace === 'records')
    && l.measuredState !== 'PERSISTED_NATIVE');
  if (restartProven && weakLayers.length > 0) {
    defects.push(
      `RESTART_CLAIM_OVER_WEAK_STORAGE — RESTART_PERSISTENCE proven but `
      + `${weakLayers.map((l) => `${l.namespace}=${l.measuredState}`).join(', ')}; `
      + 'session-only/unavailable storage cannot back a restart claim');
  }
  if (restartProven && laneB.galaxyRestartProof === 'UNMEASURED') {
    flags.push('LANEB_RESTART_STILL_UNMEASURED — Lane B verdict predates the device session; re-audit after it, do not edit the label by hand');
  }
  if (!restartProven && laneB.galaxyRestartProof !== 'UNMEASURED') {
    defects.push(`LANEB_RESTART_OVERCLAIM — galaxyRestartProof=${laneB.galaxyRestartProof} with no proven RESTART_PERSISTENCE step; stays UNMEASURED until Daniel's Galaxy session`);
  }
  if (mobileDepth.deviceProof !== 'UNMEASURED' && audit.state !== 'PROVEN') {
    defects.push(`MOBILE_DEVICE_PROOF_OVERCLAIM — deviceProof=${mobileDepth.deviceProof} while Galaxy session is ${audit.state}`);
  }
  const measuredLive = mobileDepth.tiers.MEASURED_LIVE ?? 0;
  if (measuredLive > 0 && audit.proven === 0) {
    flags.push(`MEASURED_LIVE_WITHOUT_DEVICE_PROOF — ${measuredLive} section(s) MEASURED_LIVE while Galaxy proof is 0/${audit.total}; live tier evidence is not device proof`);
  }

  const honestyDefects = defects.filter((d) =>
    !d.startsWith('CONFLICTED_EVIDENCE') && !d.startsWith('OUT_OF_ORDER')
    && !d.startsWith('SESSION_ABORTED') && !d.startsWith('INVALID_SESSION'));
  let state: GalaxyProofPacket36['state'] = audit.state;
  if (honestyDefects.length > 0 && state !== 'INVALID_SESSION' && state !== 'FAILED') {
    state = 'BLOCKED_BY_HONESTY_DEFECT';
  }
  const readyForOwnerSession = audit.state !== 'INVALID_SESSION'
    && honestyDefects.length === 0
    && audit.captureChecklist.length === GALAXY_PROOF_STEPS.length;
  const deviceProof = audit.state === 'PROVEN' && honestyDefects.length === 0
    ? 'PROVEN'
    : audit.state === 'FAILED' ? 'FAILED'
    : audit.proven > 0 ? 'PARTIAL' : 'UNMEASURED';
  const ownerQueue = openSteps.map((step) =>
    `On Galaxy A14 5G, build ${session.buildUnderTest ?? '(name the build first)'}: run ${step}, record source/build/timestamp/pass-fail/observed label verbatim`);
  return {
    state,
    proven: audit.proven,
    total: audit.total,
    openSteps,
    readyForOwnerSession,
    defects,
    flags,
    ownerQueue,
    deviceProof,
    label: `GALAXY PROOF PACKET ${state} ${audit.proven}/${audit.total} — `
      + (readyForOwnerSession && audit.proven === 0
        ? 'prep complete, READY_FOR_OWNER_SESSION, still UNMEASURED until run on Daniel\'s Galaxy A14 5G'
        : `deviceProof ${deviceProof}; emulator/desktop/unit-test evidence refused`)
      + (defects.length ? `; ${defects.length} defect(s)` : '')
      + (flags.length ? `; ${flags.length} flag(s)` : ''),
    execution: 'DISABLED',
    canExecute: false,
  };
}

/** Self-check on the honest default: named session, no
 *  evidence, clean Lane B/mobile inputs => UNMEASURED 0/5,
 *  ready for owner, nothing proven by prep. */
export function galaxyProofDepth36Violations(): string[] {
  const bad: string[] = [];
  const cleanLaneB: LaneBHonestyLike = {
    defects: [], galaxyRestartProof: 'UNMEASURED', execution: 'DISABLED',
    layers: [
      { namespace: 'records', measuredState: 'SESSION_ONLY_NOT_PERSISTED' },
      { namespace: 'kv', measuredState: 'SESSION_ONLY_NOT_PERSISTED' },
      { namespace: 'secrets', measuredState: 'UNAVAILABLE_NATIVE_MODULE' },
    ],
  };
  const cleanMobile: MobileDepthLike = {
    parityMaintained: true, deviceProof: 'UNMEASURED', execution: 'DISABLED',
    tiers: { STRUCTURE_ONLY: 12, RECORDED_SHELL: 13, MEASURED_LIVE: 0 },
    defects: [],
  };
  const now = 10_000_000;
  const windowMs = 7 * 24 * 60 * 60 * 1000;
  const p = galaxyProofPacket36(
    { buildUnderTest: '5373c23', deviceClass: 'GALAXY_A14_5G', evidence: [] },
    cleanLaneB, cleanMobile, now, windowMs);
  if (p.state !== 'UNMEASURED' || p.proven !== 0 || p.total !== 5) bad.push('default-not-unmeasured-0/5');
  if (!p.readyForOwnerSession) bad.push('default-not-ready-for-owner');
  if (p.deviceProof !== 'UNMEASURED') bad.push('default-device-proof-promoted');
  if (p.openSteps.length !== 5 || p.ownerQueue.length !== 5) bad.push('owner-queue-incomplete');
  if (p.defects.length !== 0) bad.push(`default-defects:${p.defects.join(',')}`);
  if (p.execution !== 'DISABLED' || p.canExecute !== false) bad.push('execution-not-disabled');
  const unnamed = galaxyProofPacket36(
    { evidence: [] }, cleanLaneB, cleanMobile, now, windowMs);
  if (unnamed.state !== 'INVALID_SESSION' || unnamed.readyForOwnerSession) {
    bad.push('unnamed-session-not-invalid');
  }
  return bad;
}
