/* Wave 13 preservation/backup automation prep (2026-12-15).
 *
 * Prep only. This module PLANS a backup and audits a manifest;
 * it never uploads, pushes, merges, emails, or deletes. Any
 * plan step or request naming upload/push/merge/send/delete is
 * refused (REFUSED_OUTWARD_ACTION) — those legs need Daniel's
 * specific yes per destination, and automation must not smuggle
 * them in as "backup steps".
 *
 * Rules:
 *  - A manifest entry is evidence only with name + sha256 +
 *    byte size. Missing hash/size = UNVERIFIED entry, never
 *    counted as backed up. A malformed hash is INVALID.
 *  - The six-file backup set is complete only when all six
 *    expected files are present AND verified; partial sets are
 *    named partial with the missing files listed.
 *  - A backup is current only for the head it names. Head
 *    mismatch = STALE_BACKUP (the fcd946d/f31e08d lesson: a
 *    verified set for an old head does not cover a new head).
 *    Unknown head on either side = UNMEASURED, not current.
 *  - Tier honesty: GitHub (code), Drive (archive), OneDrive,
 *    Dropbox, Gmail legs each carry their own state; a leg
 *    with no connector/verification is BLOCKED/UNVERIFIED,
 *    never silently counted as a copy. "Nothing important in
 *    only one place" is measured per tier, not asserted.
 *
 * Pure functions only: no fs, no network, no upload/push path
 * exists in this module. Execution stays DISABLED.
 */

export interface ManifestEntry {
  name: string;
  sha256?: string | null;
  bytes?: number | null;
}

export type EntryState = 'VERIFIED' | 'UNVERIFIED' | 'INVALID';

export function classifyManifestEntry(e: ManifestEntry): { name: string; state: EntryState; label: string } {
  if (!e.name || typeof e.name !== 'string') {
    return { name: String(e.name ?? ''), state: 'INVALID', label: 'INVALID manifest entry — no name' };
  }
  if (e.sha256 !== null && e.sha256 !== undefined && !/^[0-9a-f]{64}$/i.test(e.sha256)) {
    return { name: e.name, state: 'INVALID', label: `${e.name} INVALID — sha256 malformed; not evidence` };
  }
  if (!e.sha256 || e.bytes === null || e.bytes === undefined || !Number.isFinite(e.bytes) || e.bytes <= 0) {
    return { name: e.name, state: 'UNVERIFIED', label: `${e.name} UNVERIFIED — missing hash and/or size; not counted as backed up` };
  }
  return { name: e.name, state: 'VERIFIED', label: `${e.name} VERIFIED (${e.bytes} bytes, sha256 recorded)` };
}

export interface BackupSetVerdict {
  state: 'COMPLETE_VERIFIED' | 'PARTIAL' | 'EMPTY_UNMEASURED';
  verified: string[];
  missing: string[];
  unverified: string[];
  label: string;
}

export function classifyBackupSet(expectedFiles: string[], manifest: ManifestEntry[]): BackupSetVerdict {
  const byName = new Map(manifest.map((e) => [e.name, classifyManifestEntry(e)]));
  const verified = expectedFiles.filter((f) => byName.get(f)?.state === 'VERIFIED');
  const missing = expectedFiles.filter((f) => !byName.has(f));
  const unverified = expectedFiles.filter((f) => byName.has(f) && byName.get(f)?.state !== 'VERIFIED');
  if (!manifest.length) {
    return { state: 'EMPTY_UNMEASURED', verified, missing, unverified, label: 'EMPTY manifest — backup state UNMEASURED, not "backed up"' };
  }
  if (verified.length === expectedFiles.length && expectedFiles.length > 0) {
    return { state: 'COMPLETE_VERIFIED', verified, missing, unverified, label: `COMPLETE_VERIFIED ${verified.length}/${expectedFiles.length} files with hash+size` };
  }
  return {
    state: 'PARTIAL', verified, missing, unverified,
    label: `PARTIAL ${verified.length}/${expectedFiles.length} verified; missing: ${missing.join(', ') || 'none'}; unverified: ${unverified.join(', ') || 'none'}`,
  };
}

export function classifyBackupCurrency(
  backupHead: string | null | undefined,
  currentHead: string | null | undefined,
): { state: 'CURRENT' | 'STALE_BACKUP' | 'UNMEASURED'; label: string } {
  if (!backupHead || !currentHead) {
    return { state: 'UNMEASURED', label: 'Backup currency UNMEASURED — head unknown on one side; not current by default' };
  }
  return backupHead === currentHead
    ? { state: 'CURRENT', label: `CURRENT — backup set names head ${currentHead}` }
    : { state: 'STALE_BACKUP', label: `STALE_BACKUP — set covers ${backupHead}, current head is ${currentHead}; a fresh save is owed` };
}

export type TierState = 'VERIFIED' | 'UNVERIFIED' | 'BLOCKED' | 'UNMEASURED';

export interface TierReport { tier: string; state: TierState; label: string }

export function classifyTiers(tiers: { tier: string; state?: TierState | null }[]): {
  tiers: TierReport[];
  verifiedTiers: number;
  label: string;
} {
  const reports = tiers.map((t) => {
    const state: TierState = t.state ?? 'UNMEASURED';
    return {
      tier: t.tier, state,
      label: state === 'VERIFIED'
        ? `${t.tier} VERIFIED copy`
        : `${t.tier} ${state} — not counted as a copy`,
    };
  });
  const verifiedTiers = reports.filter((t) => t.state === 'VERIFIED').length;
  return {
    tiers: reports, verifiedTiers,
    label: verifiedTiers >= 2
      ? `${verifiedTiers} verified tiers — "nothing in only one place" measured for these tiers`
      : `${verifiedTiers} verified tier(s) — single-point-of-failure risk stands until another tier verifies`,
  };
}

const OUTWARD_RE = /\b(upload|push|merge|send|email|delete|deploy|publish)\b/i;

export interface BackupPlan {
  state: 'PREP_ONLY' | 'REFUSED_OUTWARD_ACTION';
  steps: string[];
  refusedSteps: string[];
  label: string;
}

/** Build a prep-only plan. Outward steps are refused, not planned. */
export function planBackupPrep(requestedSteps: string[]): BackupPlan {
  const refusedSteps = requestedSteps.filter((s) => OUTWARD_RE.test(s));
  const steps = requestedSteps.filter((s) => !OUTWARD_RE.test(s));
  if (refusedSteps.length) {
    return {
      state: 'REFUSED_OUTWARD_ACTION', steps, refusedSteps,
      label: `REFUSED outward step(s): ${refusedSteps.join('; ')} — upload/push/merge/send/delete need Daniel's specific yes per destination; prep steps only here`,
    };
  }
  return {
    state: 'PREP_ONLY', steps, refusedSteps,
    label: 'PREP_ONLY plan — manifest/hash/verify steps; no upload, push, or send is performed or implied',
  };
}
