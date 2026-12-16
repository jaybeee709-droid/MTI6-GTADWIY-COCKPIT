/* Wave 50 mobile/Galaxy/Lane B prep depth (2026-12-16,
 * base 3f35e5f).
 *
 * Composes the Wave36 Galaxy proof packet whole and adds the
 * prep layer Daniel's device session needs next, without
 * proving anything:
 *  - a Lane B restart-prep checklist derived from the layer
 *    states passed IN (session-only/unavailable layers are
 *    named as blockers for a restart claim, never relabelled
 *    persisted; kv stays session-only until measured native),
 *  - a session runbook ordering the open Galaxy steps with
 *    the exact evidence fields to capture per step,
 *  - parity honesty: structure parity (25/25) is not device
 *    proof; a parity claim over a drifted registry or a
 *    promoted deviceProof is a defect, flagged here too.
 *
 * Prep-complete is READY_FOR_OWNER_SESSION and still
 * UNMEASURED until Daniel runs it on his Galaxy A14 5G on
 * the named build. Emulator/desktop/unit evidence refused.
 * No device access, no fetch, no store write, no install.
 * Execution DISABLED, canExecute false. */
import {
  galaxyProofPacket36, type GalaxyProofPacket36,
  type LaneBHonestyLike, type MobileDepthLike,
} from './galaxy-proof-depth36';
import { GALAXY_PROOF_STEPS } from './galaxy-proof-prep';
import type { GalaxySessionRecord } from './galaxy-proof-session-prep';

export interface LaneBRestartPrep {
  /** Layers that cannot back a restart-persistence claim yet. */
  blockers: string[];
  /** Layers measured native-persisted (evidence, not prep). */
  persistedNative: string[];
  /** True only when no blocker layer remains — still not
   *  proof; the Galaxy restart step must be run and recorded. */
  restartClaimReady: boolean;
  galaxyRestartProof: string;
  note: string;
}

export interface GalaxyRunbookStep {
  step: string;
  order: number;
  captureFields: string[];
  instruction: string;
}

export interface Wave50Packet {
  packet36: GalaxyProofPacket36;
  laneBPrep: LaneBRestartPrep;
  runbook: GalaxyRunbookStep[];
  defects: string[];
  flags: string[];
  state: GalaxyProofPacket36['state'];
  deviceProof: GalaxyProofPacket36['deviceProof'];
  readyForOwnerSession: boolean;
  label: string;
  execution: 'DISABLED';
  canExecute: false;
}

const CAPTURE_FIELDS = [
  'step', 'source=GALAXY_A14_5G', 'buildId (exact build under test)',
  'measuredAtMs', 'passed (true/false, never inferred)',
  'observed label verbatim',
] as const;

export function laneBRestartPrep(laneB: LaneBHonestyLike): LaneBRestartPrep {
  const blockers: string[] = [];
  const persistedNative: string[] = [];
  for (const l of laneB.layers) {
    if (l.measuredState === 'PERSISTED_NATIVE') persistedNative.push(l.namespace);
    else blockers.push(`${l.namespace}=${l.measuredState}`);
  }
  return {
    blockers,
    persistedNative,
    restartClaimReady: blockers.length === 0,
    galaxyRestartProof: laneB.galaxyRestartProof,
    note: blockers.length === 0
      ? 'Every Lane B layer measured native-persisted; a restart claim still requires the recorded Galaxy RESTART_PERSISTENCE step — prep is not proof.'
      : `Restart claim blocked by ${blockers.join(', ')}: session-only/unavailable storage cannot back restart persistence, and no label here relabels it. galaxyRestartProof stays ${laneB.galaxyRestartProof} until Daniel's Galaxy session measures it.`,
  };
}

export function wave50MobileGalaxyLaneB(
  session: GalaxySessionRecord,
  laneB: LaneBHonestyLike,
  mobileDepth: MobileDepthLike,
  nowMs: number,
  freshnessWindowMs: number,
): Wave50Packet {
  const packet36 = galaxyProofPacket36(
    session, laneB, mobileDepth, nowMs, freshnessWindowMs);
  const laneBPrep = laneBRestartPrep(laneB);
  const defects: string[] = [...packet36.defects];
  const flags: string[] = [...packet36.flags];

  if (!laneBPrep.restartClaimReady
    && laneB.galaxyRestartProof !== 'UNMEASURED') {
    defects.push(
      `W50_RESTART_OVERCLAIM — galaxyRestartProof=${laneB.galaxyRestartProof} `
      + `while Lane B blockers remain (${laneBPrep.blockers.join(', ')})`);
  }
  if (mobileDepth.parityMaintained && mobileDepth.deviceProof !== 'UNMEASURED'
    && packet36.deviceProof === 'UNMEASURED') {
    defects.push(
      'W50_PARITY_AS_DEVICE_PROOF — structure parity promoted to '
      + `deviceProof=${mobileDepth.deviceProof} with Galaxy proof UNMEASURED`);
  }
  if (laneBPrep.blockers.length > 0 && packet36.proven === 0) {
    flags.push(
      `LANEB_PREP_OPEN — ${laneBPrep.blockers.length} layer(s) not native-persisted; `
      + 'owner session can still run, restart step expected UNMEASURED/FAILED until native storage lands');
  }

  const runbook: GalaxyRunbookStep[] = GALAXY_PROOF_STEPS.map((step, i) => ({
    step,
    order: i + 1,
    captureFields: [...CAPTURE_FIELDS],
    instruction: packet36.openSteps.includes(step)
      ? `On Galaxy A14 5G, build ${session.buildUnderTest ?? '(name the build first)'}: run ${step}, capture every field verbatim; a missing field is UNMEASURED, never a pass.`
      : `${step} already PROVEN_MEASURED on the named build; do not re-run to inflate the count.`,
  }));

  const readyForOwnerSession = packet36.readyForOwnerSession
    && defects.length === packet36.defects.length;
  return {
    packet36,
    laneBPrep,
    runbook,
    defects,
    flags,
    state: packet36.state,
    deviceProof: packet36.deviceProof,
    readyForOwnerSession,
    label: `WAVE50 MOBILE/GALAXY/LANEB ${packet36.state} `
      + `${packet36.proven}/${packet36.total} — `
      + (readyForOwnerSession && packet36.proven === 0
        ? 'prep complete, READY_FOR_OWNER_SESSION, deviceProof UNMEASURED '
          + `until run on Daniel's Galaxy A14 5G; Lane B blockers: `
          + `${laneBPrep.blockers.join(', ') || 'none'}`
        : `deviceProof ${packet36.deviceProof}; parity is structure, not device proof`)
      + (defects.length ? `; ${defects.length} defect(s)` : '')
      + (flags.length ? `; ${flags.length} flag(s)` : ''),
    execution: 'DISABLED',
    canExecute: false,
  };
}

/** Self-check on the honest default. */
export function wave50Violations(): string[] {
  const bad: string[] = [];
  const laneB: LaneBHonestyLike = {
    defects: [], galaxyRestartProof: 'UNMEASURED', execution: 'DISABLED',
    layers: [
      { namespace: 'records', measuredState: 'SESSION_ONLY_NOT_PERSISTED' },
      { namespace: 'kv', measuredState: 'SESSION_ONLY_NOT_PERSISTED' },
      { namespace: 'secrets', measuredState: 'UNAVAILABLE_NATIVE_MODULE' },
    ],
  };
  const mobile: MobileDepthLike = {
    parityMaintained: true, deviceProof: 'UNMEASURED', execution: 'DISABLED',
    tiers: { STRUCTURE_ONLY: 12, RECORDED_SHELL: 13, MEASURED_LIVE: 0 },
    defects: [],
  };
  const now = 10_000_000;
  const windowMs = 7 * 24 * 60 * 60 * 1000;
  const p = wave50MobileGalaxyLaneB(
    { buildUnderTest: '3f35e5f', deviceClass: 'GALAXY_A14_5G', evidence: [] },
    laneB, mobile, now, windowMs);
  if (p.state !== 'UNMEASURED' || p.deviceProof !== 'UNMEASURED') bad.push('default-promoted');
  if (!p.readyForOwnerSession) bad.push('default-not-ready');
  if (p.laneBPrep.restartClaimReady) bad.push('restart-ready-over-session-only');
  if (p.laneBPrep.blockers.length !== 3) bad.push('blockers-not-named');
  if (p.runbook.length !== GALAXY_PROOF_STEPS.length) bad.push('runbook-incomplete');
  if (p.runbook.some((r) => r.captureFields.length !== CAPTURE_FIELDS.length)) {
    bad.push('capture-fields-incomplete');
  }
  if (p.execution !== 'DISABLED' || p.canExecute !== false) bad.push('execution-not-disabled');
  const over = wave50MobileGalaxyLaneB(
    { buildUnderTest: '3f35e5f', deviceClass: 'GALAXY_A14_5G', evidence: [] },
    { ...laneB, galaxyRestartProof: 'PROVEN' }, mobile, now, windowMs);
  if (!over.defects.some((d) => d.includes('W50_RESTART_OVERCLAIM'))) {
    bad.push('restart-overclaim-not-flagged');
  }
  return bad;
}
