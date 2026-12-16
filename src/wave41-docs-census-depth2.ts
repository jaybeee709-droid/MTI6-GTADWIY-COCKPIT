/* Wave 41 — docs/counts/handoff/census/generated-file hardening
 * depth 2, plus backup-prep classification. Pure functions,
 * flags only. Execution DISABLED; no fetch, no fs, no archive
 * is built, nothing is uploaded, no secret is read or named.
 * A prep packet is never a backup; a derived count is never a
 * frozen literal; a GENERATED header is never hand-edited. */

export const WAVE41_EXECUTION = 'DISABLED' as const;

/* ---- count claims: derived vs frozen, denominators apart ---- */
export interface CountClaim {
  claimed?: number; derived?: number; pendingLaneSuites?: number;
  denominator?: string; mergedDenominators?: boolean; baseNamed?: boolean;
}
export function classifyCountClaim(e: CountClaim) {
  if (e.mergedDenominators)
    return { state: 'INVALID', label: 'denominators merged — panel, registry, sweep, smoke checks and DEX58 are separate universes (84+7=91 is coincidence)' };
  if (!Number.isInteger(e.claimed) || !Number.isInteger(e.derived))
    return { state: 'UNMEASURED', label: 'count without a derived value is UNMEASURED, not current' };
  const delta = (e.derived as number) - (e.claimed as number);
  if (delta === 0)
    return { state: 'DERIVED_MATCH', label: 'living claim equals the value derived from code' };
  const pending = e.pendingLaneSuites ?? 0;
  if (delta > 0 && delta <= pending)
    return { state: 'PENDING_INTEGRATION', label: `claim is ${delta} behind derived, within pending lane suites — integrator re-derives the banner once at integration` };
  if (!e.baseNamed)
    return { state: 'STALE_UNNAMED', label: 'stale count with no base commit named — retired, never cite as current' };
  return { state: 'STALE_AT_NAMED_BASE', label: 'historical count at a named base — record only, superseded by the derived value' };
}

/* ---- generated files: provenance chain must be complete ---- */
export interface GeneratedEvidence {
  headerPresent?: boolean; generatorNamed?: string | null;
  generatorExists?: boolean; handEdited?: boolean;
  sourceAndOutputCommittedTogether?: boolean; inCensusDoc?: boolean;
}
export function classifyGeneratedProvenance(e: GeneratedEvidence) {
  if (!e.headerPresent)
    return { state: 'NOT_GENERATED', label: 'no GENERATED header — ordinary source, census does not apply' };
  if (e.handEdited)
    return { state: 'INVALID_HAND_EDIT', label: 'never hand-edit a GENERATED file — change source/generator and regenerate' };
  if (!e.generatorNamed || !e.generatorExists)
    return { state: 'ORPHAN', label: 'GENERATED header names a missing/no generator — provenance broken, census fails' };
  if (!e.inCensusDoc)
    return { state: 'UNCENSUSED', label: 'generated file absent from census doc — add it with its generator in the same commit' };
  if (e.sourceAndOutputCommittedTogether !== true)
    return { state: 'UNVERIFIED_PROVENANCE', label: 'regeneration not shown committed with source+generator — provenance UNVERIFIED' };
  return { state: 'PROVENANCE_COMPLETE', label: 'header, existing generator, census entry, and joint commit all present' };
}

/* ---- handoff currency: prep packet vs current head ---- */
export interface HandoffEvidence {
  packetHead?: string | null; liveHead?: string | null;
  contentHead?: string | null; claimsCurrent?: boolean;
  owedStepsListed?: boolean;
}
export function classifyHandoffCurrency(e: HandoffEvidence) {
  if (!e.packetHead || !e.liveHead)
    return { state: 'UNMEASURED', label: 'packet or live head unknown — currency UNMEASURED, re-verify live before acting' };
  if (e.packetHead !== e.liveHead) {
    if (e.claimsCurrent)
      return { state: 'INVALID', label: 'packet claims current but its head differs from live — stale claim, correct in the open' };
    return { state: 'SUPERSEDED_RECORD', label: 'packet is dated record at its named head; live head wins' };
  }
  if (e.contentHead && e.contentHead !== e.packetHead && !e.owedStepsListed)
    return { state: 'INCOMPLETE', label: 'live head wraps a different content head and owed steps are unlisted — name both heads and what is owed' };
  return { state: 'CURRENT_AT_NAMED_HEAD', label: 'packet head equals live head; content head and owed steps named' };
}

/* ---- backup prep: manifest/plan only, archives owed ---- */
export interface BackupPrepEvidence {
  manifestPrepPresent?: boolean; handoffPrepPresent?: boolean;
  planPresent?: boolean; archivesBuilt?: boolean;
  archiveHashesVerified?: boolean; outwardLegsDone?: string[];
  riskGateOpen?: boolean; secretShapedEntry?: boolean;
}
export function classifyBackupPrep(e: BackupPrepEvidence) {
  if (e.secretShapedEntry)
    return { state: 'REFUSED', label: 'secret-shaped entry in prep set — refused, name withheld' };
  if (e.archivesBuilt && !e.riskGateOpen)
    return { state: 'INVALID', label: 'archives built while the risk gate is closed — prep only was authorized' };
  if ((e.outwardLegsDone ?? []).length > 0 && !e.archiveHashesVerified)
    return { state: 'INVALID', label: 'outward leg claimed done without verified archive hashes' };
  const prep = [e.manifestPrepPresent, e.handoffPrepPresent, e.planPresent].filter(Boolean).length;
  if (prep < 3)
    return { state: 'PREP_INCOMPLETE', label: `prep packet ${prep}/3 (manifest/handoff/plan) — complete the packet before any archive step` };
  if (!e.archivesBuilt)
    return { state: 'PREP_ONLY_ARCHIVES_OWED', label: 'manifest/handoff/plan prep complete; archives OWED_NOT_BUILT, every outward leg still needs its specific yes' };
  if (!e.archiveHashesVerified)
    return { state: 'ARCHIVES_UNVERIFIED', label: 'archives exist but hashes unverified — integrity UNMEASURED, legs blocked' };
  return { state: 'ARCHIVES_VERIFIED_LOCAL', label: 'archives verified locally; unlisted outward legs remain owed' };
}

/* ---- census completeness: floors with named base, not freezes ---- */
export interface CensusEvidence {
  measured?: number; floor?: number; baseNamed?: boolean;
  everyEntryListed?: boolean;
}
export function classifyCensus(e: CensusEvidence) {
  if (!Number.isInteger(e.measured))
    return { state: 'UNMEASURED', label: 'census did not run — UNMEASURED, never zero and never complete' };
  if (e.measured === 0)
    return { state: 'MEASURED_ZERO', label: 'census ran and found zero — a measured zero, distinct from UNMEASURED' };
  if (e.floor !== undefined && (e.measured as number) < e.floor)
    return { state: 'BELOW_FLOOR', label: `measured ${e.measured} below floor ${e.floor} at the named base — entries lost or census broken` };
  if (!e.baseNamed)
    return { state: 'UNNAMED_BASE', label: 'census floor without a named base commit is a frozen literal in disguise' };
  if (!e.everyEntryListed)
    return { state: 'PARTIAL_LISTING', label: 'count measured but entries not all listed — census incomplete' };
  return { state: 'CENSUS_COMPLETE', label: 'measured at/above the named-base floor with every entry listed' };
}
