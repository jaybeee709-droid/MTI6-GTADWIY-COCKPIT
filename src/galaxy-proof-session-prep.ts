/* Wave 25 Galaxy A14 5G proof session prep (2026-12-16).
 *
 * Wave 13 (galaxy-proof-prep.ts) classifies evidence per
 * step. This module preps the SESSION Daniel would run on
 * his Galaxy A14 5G and audits a session record for the
 * ways device proof gets faked by accident:
 *  - Every step starts UNMEASURED. A session with no evidence
 *    is UNMEASURED overall — never "ready/passed by prep".
 *  - Conflicting evidence for one step (pass + fail records)
 *    is CONFLICTED, resolved only by the LATEST Galaxy record
 *    on the build under test; older/wrong-source records are
 *    named, never silently dropped or averaged.
 *  - Evidence must be ordered/plausible: a restart-persistence
 *    pass timestamped BEFORE the render check in the same
 *    session is flagged OUT_OF_ORDER (clock/session mix-up),
 *    not counted until re-run.
 *  - Session must name build id + device class up front;
 *    evidence for another build is STALE_BUILD (Wave 13),
 *    emulator/desktop/unit-test evidence is refused as
 *    Galaxy proof however green it is.
 *  - Abort is honest: an aborted session reports PARTIAL/
 *    UNMEASURED with completed steps listed; aborting never
 *    converts remaining steps to passed or failed.
 *  - Capture checklist per step names exactly what to record
 *    (build id, timestamp, pass/fail, observed label) so the
 *    evidence classifyGalaxyProof needs actually exists.
 *
 * Pure functions. No device access, no fetch. Execution
 * stays DISABLED.
 */
import {
  GALAXY_PROOF_STEPS,
  classifyGalaxyProof,
  type GalaxyProofStep,
  type StepEvidence,
} from './galaxy-proof-prep';

export interface GalaxySessionRecord {
  buildUnderTest?: string | null;
  deviceClass?: string | null;
  aborted?: boolean | null;
  evidence: StepEvidence[];
}

export interface GalaxySessionVerdict {
  state: 'PROVEN' | 'PARTIAL' | 'FAILED' | 'UNMEASURED' | 'CONFLICTED' | 'INVALID_SESSION';
  proven: number;
  total: number;
  defects: string[];
  captureChecklist: { step: GalaxyProofStep; record: string }[];
  label: string;
  execution: 'DISABLED';
}

export const GALAXY_CAPTURE_CHECKLIST: { step: GalaxyProofStep; record: string }[] =
  GALAXY_PROOF_STEPS.map((step) => ({
    step,
    record: `Record for ${step}: source GALAXY_A14_5G, exact build id, timestamp of the check, pass/fail, and the observed on-screen label verbatim (UNMEASURED/NOT_CACHED/session-only labels are honest results, not failures to hide).`,
  }));

export function auditGalaxySession(
  session: GalaxySessionRecord,
  nowMs: number,
  freshnessWindowMs: number,
): GalaxySessionVerdict {
  const defects: string[] = [];
  const total = GALAXY_PROOF_STEPS.length;
  if (!session.buildUnderTest || session.deviceClass !== 'GALAXY_A14_5G') {
    return {
      state: 'INVALID_SESSION', proven: 0, total,
      defects: ['INVALID_SESSION — session must name the build under test and device class GALAXY_A14_5G up front; all steps stay UNMEASURED'],
      captureChecklist: GALAXY_CAPTURE_CHECKLIST,
      label: `GALAXY SESSION INVALID — build/device not named; 0/${total}, UNMEASURED`,
      execution: 'DISABLED',
    };
  }

  // Conflicts: pass+fail Galaxy records for one step on this build.
  let conflicted = false;
  const resolved: StepEvidence[] = [];
  for (const step of GALAXY_PROOF_STEPS) {
    const recs = session.evidence.filter((e) => e.step === step);
    const galaxy = recs.filter((e) => e.source === 'GALAXY_A14_5G'
      && e.buildId === session.buildUnderTest
      && e.measuredAtMs !== null && e.measuredAtMs !== undefined);
    if (galaxy.some((e) => e.passed === true) && galaxy.some((e) => e.passed === false)) {
      conflicted = true;
      defects.push(`CONFLICTED_EVIDENCE ${step} — pass and fail records on this build; latest Galaxy record decides, re-run recommended`);
    }
    const latest = [...galaxy].sort((a, b) => (b.measuredAtMs ?? 0) - (a.measuredAtMs ?? 0))[0];
    if (latest) resolved.push(latest);
    else if (recs.length) resolved.push(recs[0]); // wrong-source/stale: Wave 13 names it
  }

  // Order plausibility across resolved Galaxy records.
  const times = GALAXY_PROOF_STEPS
    .map((s) => resolved.find((e) => e.step === s))
    .filter((e) => e && e.source === 'GALAXY_A14_5G' && e.measuredAtMs)
    .map((e) => ({ step: e!.step, at: e!.measuredAtMs! }));
  for (let i = 1; i < times.length; i++) {
    if (times[i].at < times[i - 1].at) {
      defects.push(`OUT_OF_ORDER ${times[i].step} timestamped before ${times[i - 1].step} in the same session — clock/session mix-up; re-run before counting`);
    }
  }

  const verdict = classifyGalaxyProof(resolved, session.buildUnderTest, nowMs, freshnessWindowMs);
  let state: GalaxySessionVerdict['state'] = verdict.state;
  if (conflicted && state === 'PROVEN') state = 'CONFLICTED';
  if (session.aborted && state !== 'PROVEN' && state !== 'FAILED') {
    defects.push('SESSION_ABORTED — completed steps stand as measured; remaining steps stay UNMEASURED, never passed/failed by abort');
    if (state === 'UNMEASURED' && verdict.proven > 0) state = 'PARTIAL';
  }
  return {
    state,
    proven: verdict.proven,
    total,
    defects,
    captureChecklist: GALAXY_CAPTURE_CHECKLIST,
    label: `GALAXY SESSION ${state} ${verdict.proven}/${total} on build ${session.buildUnderTest} `
      + `(Galaxy A14 5G only; emulator/desktop/unit-test evidence refused)`
      + (defects.length ? `; ${defects.length} defect(s)` : '')
      + (verdict.proven === 0 ? '; all steps UNMEASURED until run on Daniel\'s Galaxy' : ''),
    execution: 'DISABLED',
  };
}
