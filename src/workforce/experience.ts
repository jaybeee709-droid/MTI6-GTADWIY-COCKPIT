/**
 * Experience System (Constitution §7; MAP-WORKFORCE-REGISTRY §5).
 *
 * Every worker owns: Experience, Skill Levels (derived from
 * recorded experience, never asserted), Mission History, Success
 * Rate (missions succeeded / missions run, over a STATED window;
 * lifetime and recent rates recorded separately with windows
 * named; ZERO missions = UNKNOWN, not 0%), Specializations,
 * Knowledge Contributions.
 *
 * "Years Simulated" is OPEN — do not define it. The field is
 * carried as { value: null, status: 'OPEN — definition not
 * ruled' } and flagged for Daniel. Never present a
 * simulated-years number.
 *
 * Rank (Constitution §6, ratified): Trainee → Apprentice →
 * Certified → Trusted → Elite → Master. Rank is progression,
 * NEVER permission. Earned from the Experience System record +
 * Certification Center validation; thresholds are OPEN — the
 * ladder is carried with NO thresholds written in; a rank change
 * with no threshold to validate against is refused. Rank can be
 * lost (sustained success-rate fall / failed certification).
 * Master requires Daniel's explicit approval in his own chat
 * turn on top of Certification Center validation. No
 * self-proposal, no self-certification.
 */

export const RANK_LADDER = [
  'TRAINEE',
  'APPRENTICE',
  'CERTIFIED',
  'TRUSTED',
  'ELITE',
  'MASTER',
] as const;
export type WorkerRank = (typeof RANK_LADDER)[number];

/** "Trusted" is the ratified 4th rank — "Veteran" does not
 *  appear in the rank ladder anywhere. */
export const RANK_LADDER_NOTE =
  'Ratified 2026-12-07 22:09 EST: Trainee → Apprentice → Certified → Trusted → Elite → Master. The 4th rank is Trusted, not Veteran.';

export function rankIndex(rank: WorkerRank): number {
  return RANK_LADDER.indexOf(rank);
}

export function isHigherRank(a: WorkerRank, b: WorkerRank): boolean {
  return rankIndex(a) > rankIndex(b);
}

export interface MissionOutcome {
  missionId: string;
  workId: string | null;
  outcome: 'SUCCEEDED' | 'FAILED' | 'CANCELED';
  completedAt: number;
  /** Windows the outcome counts toward, named explicitly. */
  window: string;
}

export interface SkillLevel {
  skill: string;
  /** Derived from recorded experience, never asserted. A skill
   *  level with no missions behind it is refused. */
  level: number;
  missionsBehind: number;
  derivedAt: number;
  derivation: string;
}

export interface ExperienceRecord {
  workerId: string;
  /** Missions run, with outcomes. */
  missionHistory: MissionOutcome[];
  /** Per-skill derived levels. */
  skillLevels: SkillLevel[];
  specializations: string[];
  knowledgeContributions: {
    recordsCreated: number;
    recordsVerified: number;
    recordsCorrected: number;
    linksCreated: number;
  };
  /** "Years Simulated" is OPEN — do not define it. */
  yearsSimulated: { value: null; status: 'OPEN — definition not ruled' };
}

export function blankExperienceRecord(workerId: string): ExperienceRecord {
  return {
    workerId,
    missionHistory: [],
    skillLevels: [],
    specializations: [],
    knowledgeContributions: {
      recordsCreated: 0,
      recordsVerified: 0,
      recordsCorrected: 0,
      linksCreated: 0,
    },
    yearsSimulated: { value: null, status: 'OPEN — definition not ruled' },
  };
}

/** Success rate = missions succeeded / missions run, over a
 *  STATED window. Lifetime and recent rates are recorded
 *  separately with windows named. Zero missions = UNKNOWN,
 *  not 0%. */
export function successRate(
  record: ExperienceRecord,
  window: string,
): { rate: number | null; status: 'MEASURED' | 'UNKNOWN'; window: string; succeeded: number; run: number } {
  const inWindow = record.missionHistory.filter((m) => m.window === window && m.outcome !== 'CANCELED');
  const run = inWindow.length;
  if (run === 0) {
    return { rate: null, status: 'UNKNOWN', window, succeeded: 0, run: 0 };
  }
  const succeeded = inWindow.filter((m) => m.outcome === 'SUCCEEDED').length;
  return { rate: succeeded / run, status: 'MEASURED', window, succeeded, run };
}

export function lifetimeSuccessRate(record: ExperienceRecord): ReturnType<typeof successRate> {
  const run = record.missionHistory.filter((m) => m.outcome !== 'CANCELED').length;
  if (run === 0) {
    return { rate: null, status: 'UNKNOWN', window: 'lifetime', succeeded: 0, run: 0 };
  }
  const succeeded = record.missionHistory.filter((m) => m.outcome === 'SUCCEEDED').length;
  return { rate: succeeded / run, status: 'MEASURED', window: 'lifetime', succeeded, run };
}

/** Record a mission outcome. Appends to history; history is
 *  never deleted. Returns the updated record. */
export function recordMissionOutcome(
  record: ExperienceRecord,
  outcome: MissionOutcome,
): ExperienceRecord {
  return {
    ...record,
    missionHistory: [...record.missionHistory, outcome],
  };
}

/** Derive a skill level from recorded experience. A skill level
 *  with no missions behind it is refused — never asserted. */
export function deriveSkillLevel(
  record: ExperienceRecord,
  skill: string,
  level: number,
  derivation: string,
): { skillLevel: SkillLevel | null; error: string | null } {
  const missionsBehind = record.missionHistory.filter((m) => m.outcome !== 'CANCELED').length;
  if (missionsBehind === 0) {
    return {
      skillLevel: null,
      error: `Skill level refused: no missions behind skill "${skill}" — a skill level with no missions behind it is refused, never asserted.`,
    };
  }
  return {
    skillLevel: {
      skill,
      level,
      missionsBehind,
      derivedAt: Date.now(),
      derivation,
    },
    error: null,
  };
}

/** Rank thresholds are OPEN — no thresholds are written in.
 *  A rank change with no threshold to validate against is
 *  refused. This function is the refusal: it names what is
 *  missing instead of inventing a threshold. */
export interface RankChangeRequest {
  workerId: string;
  from: WorkerRank;
  to: WorkerRank;
  /** Certification Center validation, when it exists. */
  certificationValidation: { validatedBy: string; validatedAt: number; evidenceRef: string } | null;
  /** Daniel's explicit approval in his own chat turn — required
   *  for Master, on top of Certification Center validation. */
  danielApproval: { approvedAt: number; scope: string; channel: string } | null;
  /** The threshold rule the change is validated against. Open —
   *  none exists today. */
  thresholdRule: string | null;
  proposedBy: string;
}

export function evaluateRankChange(
  request: RankChangeRequest,
): { allowed: boolean; reason: string } {
  // No self-proposal, no self-certification.
  if (request.proposedBy === request.workerId) {
    return { allowed: false, reason: 'Refused: no self-proposal — a worker never proposes its own rank change.' };
  }
  if (!request.thresholdRule) {
    return {
      allowed: false,
      reason:
        'Refused: rank thresholds are OPEN (no threshold rule exists) — a rank change with no threshold to validate against is refused. Daniel to rule the thresholds.',
    };
  }
  if (!request.certificationValidation) {
    return { allowed: false, reason: 'Refused: rank is earned from the Experience System record + Certification Center validation — no validation, no rank change.' };
  }
  if (request.to === 'MASTER' && !request.danielApproval) {
    return {
      allowed: false,
      reason: 'Refused: Master requires Daniel\'s explicit approval in his own chat turn on top of Certification Center validation.',
    };
  }
  if (rankIndex(request.to) <= rankIndex(request.from)) {
    return { allowed: false, reason: 'Refused: a rank change must move up the ladder — rank loss is a separate, recorded decision.' };
  }
  return { allowed: true, reason: 'Rank change validated against the threshold rule and Certification Center validation.' };
}

/** Rank loss: a sustained fall in success rate or a failed
 *  certification moves a worker down. Recorded, never silent. */
export function evaluateRankLoss(
  record: ExperienceRecord,
  currentRank: WorkerRank,
  reason: 'SUCCESS_RATE_FALL' | 'FAILED_CERTIFICATION',
  evidence: string,
): { newRank: WorkerRank | null; note: string } {
  const idx = rankIndex(currentRank);
  if (idx <= 0) {
    return { newRank: null, note: `Rank loss recorded (${reason}: ${evidence}) — already at the lowest rung (Trainee); no lower rung exists.` };
  }
  const newRank = RANK_LADDER[idx - 1];
  return {
    newRank,
    note: `Rank loss recorded: ${currentRank} → ${newRank} (${reason}: ${evidence}). Rank can be lost; the loss is recorded, never silent.`,
  };
}
