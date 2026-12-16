/* Wave 13 mobile/device Galaxy proof prep (2026-12-15).
 *
 * The open device proofs (rendered 360px, Galaxy restart
 * persistence, preview unlock-and-approve, offline precache
 * inspection, wake-lock behaviour) can only be proven on
 * Daniel's Galaxy A14 5G. This module is the prep: a checklist
 * state machine that refuses to let anything else stand in.
 *
 * Rules:
 *  - Every step starts UNMEASURED. UNMEASURED is not failed and
 *    not passed; it means the device check has not run.
 *  - Evidence must name the device class GALAXY_A14_5G, a build
 *    id, and a timestamp. Emulator, desktop browser, preview
 *    screenshot from another device, or a unit test are refused
 *    as Galaxy proof (they may be useful, they are not this).
 *  - Evidence against a different build id than the one under
 *    test is STALE_BUILD, not proof for this build.
 *  - Evidence older than the freshness window is STALE, named;
 *    it does not silently stay "proven" forever.
 *  - The overall verdict is PROVEN only when every step is
 *    PROVEN_MEASURED; otherwise the unmeasured/stale steps are
 *    listed. Partial proof is reported as partial, with counts.
 *
 * Pure functions only. No device access, no fetch. Execution
 * stays DISABLED.
 */

export const GALAXY_PROOF_STEPS = [
  'RENDER_360PX',
  'RESTART_PERSISTENCE',
  'PREVIEW_UNLOCK_APPROVE',
  'OFFLINE_PRECACHE_INSPECT',
  'WAKE_LOCK_BEHAVIOUR',
] as const;

export type GalaxyProofStep = (typeof GALAXY_PROOF_STEPS)[number];

export type EvidenceSource =
  | 'GALAXY_A14_5G' | 'EMULATOR' | 'DESKTOP_BROWSER'
  | 'OTHER_DEVICE' | 'UNIT_TEST' | 'UNKNOWN';

export interface StepEvidence {
  step: GalaxyProofStep;
  source: EvidenceSource;
  buildId?: string | null;
  /** Epoch ms when the device check ran. */
  measuredAtMs?: number | null;
  passed?: boolean | null;
}

export type StepState =
  | 'UNMEASURED' | 'PROVEN_MEASURED' | 'FAILED_MEASURED'
  | 'REFUSED_WRONG_SOURCE' | 'STALE_BUILD' | 'STALE_EVIDENCE' | 'INVALID';

export interface StepVerdict { step: GalaxyProofStep; state: StepState; label: string }

export function classifyStep(
  step: GalaxyProofStep,
  evidence: StepEvidence | null | undefined,
  buildUnderTest: string,
  nowMs: number,
  freshnessWindowMs: number,
): StepVerdict {
  if (!evidence) {
    return { step, state: 'UNMEASURED', label: `${step} UNMEASURED — device check has not run on the Galaxy` };
  }
  if (evidence.step !== step) {
    return { step, state: 'INVALID', label: `${step} INVALID — evidence is for ${evidence.step}` };
  }
  if (evidence.source !== 'GALAXY_A14_5G') {
    return { step, state: 'REFUSED_WRONG_SOURCE', label: `${step} REFUSED — ${evidence.source} evidence is not Galaxy A14 5G proof; step stays UNMEASURED` };
  }
  if (!evidence.buildId || evidence.measuredAtMs === null || evidence.measuredAtMs === undefined
    || !Number.isFinite(evidence.measuredAtMs) || evidence.passed === null || evidence.passed === undefined) {
    return { step, state: 'INVALID', label: `${step} INVALID — evidence missing build id, timestamp, or pass/fail; UNMEASURED` };
  }
  if (evidence.buildId !== buildUnderTest) {
    return { step, state: 'STALE_BUILD', label: `${step} STALE_BUILD — proven on ${evidence.buildId}, not on ${buildUnderTest}` };
  }
  if (evidence.measuredAtMs > nowMs) {
    return { step, state: 'INVALID', label: `${step} INVALID — evidence timestamp is in the future` };
  }
  if (nowMs - evidence.measuredAtMs > freshnessWindowMs) {
    return { step, state: 'STALE_EVIDENCE', label: `${step} STALE — evidence older than freshness window; re-run on device` };
  }
  return evidence.passed
    ? { step, state: 'PROVEN_MEASURED', label: `${step} PROVEN on Galaxy A14 5G, build ${buildUnderTest}` }
    : { step, state: 'FAILED_MEASURED', label: `${step} FAILED_MEASURED on Galaxy A14 5G, build ${buildUnderTest} — a real failure, not UNMEASURED` };
}

export interface GalaxyProofVerdict {
  state: 'PROVEN' | 'PARTIAL' | 'FAILED' | 'UNMEASURED';
  proven: number;
  total: number;
  steps: StepVerdict[];
  label: string;
}

export function classifyGalaxyProof(
  evidence: StepEvidence[],
  buildUnderTest: string,
  nowMs: number,
  freshnessWindowMs: number,
): GalaxyProofVerdict {
  const steps = GALAXY_PROOF_STEPS.map((step) =>
    classifyStep(step, evidence.find((e) => e.step === step), buildUnderTest, nowMs, freshnessWindowMs));
  const proven = steps.filter((s) => s.state === 'PROVEN_MEASURED').length;
  const failed = steps.filter((s) => s.state === 'FAILED_MEASURED').length;
  const total = GALAXY_PROOF_STEPS.length;
  if (proven === total) {
    return { state: 'PROVEN', proven, total, steps, label: `GALAXY PROOF ${proven}/${total} PROVEN_MEASURED on build ${buildUnderTest}` };
  }
  if (failed > 0) {
    return { state: 'FAILED', proven, total, steps, label: `GALAXY PROOF ${proven}/${total} proven, ${failed} FAILED_MEASURED — fix before claiming device proof` };
  }
  if (proven === 0) {
    return { state: 'UNMEASURED', proven, total, steps, label: `GALAXY PROOF 0/${total} — all steps UNMEASURED until run on Daniel's Galaxy A14 5G` };
  }
  const open = steps.filter((s) => s.state !== 'PROVEN_MEASURED').map((s) => s.step).join(', ');
  return { state: 'PARTIAL', proven, total, steps, label: `GALAXY PROOF PARTIAL ${proven}/${total} — still open: ${open}` };
}

/** What Daniel does on the phone, per step (prep text only). */
export const GALAXY_PROOF_INSTRUCTIONS: Record<GalaxyProofStep, string> = {
  RENDER_360PX: 'Open the Deploy Preview on the Galaxy, check the home/world screens render without overlap or cut-off at phone width.',
  RESTART_PERSISTENCE: 'Set a value (e.g. appearance/lock state), force-close the app/browser, reopen, confirm the value survived; note session-only fallbacks honestly.',
  PREVIEW_UNLOCK_APPROVE: 'Unlock in preview and tap APPROVE (SHADOW) once; confirm WOULD_ALLOW is recorded (shadow only, no live fetch).',
  OFFLINE_PRECACHE_INSPECT: 'Load the app, enable airplane mode, reopen: shell opens from precache or honestly reports NOT_CACHED/UNMEASURED.',
  WAKE_LOCK_BEHAVIOUR: 'Screen Lock OFF: display stays awake while open; ON: normal sleep returns. Denied/released wake lock is never ACTIVE.',
};
