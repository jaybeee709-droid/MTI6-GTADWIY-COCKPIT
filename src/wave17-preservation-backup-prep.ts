/* Wave 17 preservation + backup prep (2026-12-16).
 *
 * PREP / MANIFEST PLAN ONLY. This lane creates no archive,
 * uploads nothing, pushes nothing, merges nothing, sends
 * nothing, deletes nothing. If a risk check stops archive
 * creation, the work is PARKED and the exact go-ahead needed is
 * reported — parked is not done, and is never counted as done.
 *
 * Targets named by the Wave 17 task:
 *  - live development head: 2ec8ac9 (verify live before relying)
 *  - content base integrated here: a237276 (Waves 10-13)
 * A backup of a237276 content is NOT a backup of 2ec8ac9: head
 * mismatch is named STALE_FOR_LIVE_HEAD, never smoothed over.
 *
 * Tier honesty (standing record): GitHub = code source of truth;
 * Google Drive = project archive (Current held the verified
 * six-file 0d98dde set; a fresh save at newer heads is owed);
 * OneDrive has no connector here and an emailed upload claim is
 * UNVERIFIED; Dropbox upload was blocked pending email
 * verification. Blocked/unverified tiers never count as copies.
 *
 * No fetch, no fs, no execution. Execution stays DISABLED.
 */

export const WAVE17_LIVE_DEV_HEAD = '2ec8ac9';
export const WAVE17_CONTENT_BASE = 'a237276';

export const SIX_FILE_SET = [
  'where-we-are.md',
  'next-moves.md',
  'counts-and-heads.md',
  'open-gates.md',
  'backup-manifest.md',
  'handoff.md',
] as const;

export type BackupStepKind =
  | 'PLAN_MANIFEST' | 'LIST_FILES' | 'HASH_FILES'
  | 'CREATE_ARCHIVE' | 'UPLOAD' | 'PUSH' | 'MERGE' | 'SEND' | 'DELETE';

const PREP_ONLY: BackupStepKind[] = ['PLAN_MANIFEST', 'LIST_FILES', 'HASH_FILES'];

export function classifyBackupStep(kind: BackupStepKind): {
  state: 'PREP_ALLOWED' | 'PARKED_NEEDS_GO_AHEAD';
  label: string;
} {
  if (PREP_ONLY.includes(kind)) {
    return { state: 'PREP_ALLOWED', label: `PREP — ${kind} is planning/measurement only, no state leaves this machine` };
  }
  return { state: 'PARKED_NEEDS_GO_AHEAD',
    label: `PARKED — ${kind} is not prep; needs Daniel's exact go-ahead naming the step, destination, and head. Not done, not counted as done.` };
}

export interface ManifestEntry {
  name: string;
  sha256?: string;
  bytes?: number;
  head?: string;
}

export function classifyManifestPlan(input: {
  entries: ManifestEntry[];
  /** Head the backup claims to cover. */
  claimedHead: string;
  /** Head the content actually is. */
  contentHead: string;
}): {
  state: 'PLAN_COMPLETE_FOR_CONTENT_HEAD' | 'PLAN_PARTIAL' | 'STALE_FOR_LIVE_HEAD' | 'INVALID';
  missing: string[];
  unverified: string[];
  label: string;
} {
  if (!input.claimedHead || !input.contentHead) {
    return { state: 'INVALID', missing: [], unverified: [],
      label: 'INVALID — manifest plan must name claimed head + content head' };
  }
  const byName = new Map(input.entries.map((e) => [e.name, e]));
  const missing = SIX_FILE_SET.filter((n) => !byName.has(n));
  const unverified = SIX_FILE_SET.filter((n) => {
    const e = byName.get(n);
    return e !== undefined
      && (!/^[0-9a-f]{64}$/i.test(e.sha256 ?? '') || !(typeof e.bytes === 'number' && e.bytes > 0));
  });
  if (input.claimedHead !== input.contentHead) {
    return { state: 'STALE_FOR_LIVE_HEAD', missing: [...missing], unverified: [...unverified],
      label: `STALE_FOR_LIVE_HEAD — content is ${input.contentHead}, claimed/live head is ${input.claimedHead}; a backup of the content does not cover the live head` };
  }
  if (missing.length || unverified.length) {
    return { state: 'PLAN_PARTIAL', missing: [...missing], unverified: [...unverified],
      label: `PLAN_PARTIAL — missing [${missing.join(', ') || 'none'}], unverified (no hash+size) [${unverified.join(', ') || 'none'}]; partial is named, not rounded up` };
  }
  return { state: 'PLAN_COMPLETE_FOR_CONTENT_HEAD', missing: [], unverified: [],
    label: `PLAN_COMPLETE — six-file manifest planned with hash+size for content head ${input.contentHead}; plan only, no archive created or uploaded` };
}

export type TierState =
  | 'VERIFIED_COPY' | 'OWED' | 'BLOCKED' | 'UNVERIFIED' | 'NO_CONNECTOR' | 'UNMEASURED';

export function countVerifiedCopies(tiers: Array<{ tier: string; state: TierState }>): {
  verified: number;
  notCopies: string[];
  label: string;
} {
  const verified = tiers.filter((t) => t.state === 'VERIFIED_COPY').length;
  const notCopies = tiers.filter((t) => t.state !== 'VERIFIED_COPY')
    .map((t) => `${t.tier}:${t.state}`);
  return { verified, notCopies,
    label: `${verified} verified cop${verified === 1 ? 'y' : 'ies'}; blocked/unverified/owed tiers never count as copies [${notCopies.join(', ') || 'none'}]` };
}

/** The exact go-ahead still needed. Parked work reports this
 *  verbatim instead of counting itself done. */
export function parkedBackupGoAhead(): { parked: true; needs: string[]; label: string } {
  return {
    parked: true,
    needs: [
      `Daniel's exact go-ahead to create the backup archive set for live dev ${WAVE17_LIVE_DEV_HEAD} (content base here ${WAVE17_CONTENT_BASE} — confirm which head the set must cover)`,
      'destination named per tier (Drive Current folder / other), with the Drive upload command path confirmed',
      'push tap separately if any commit must reach development — backup prep authorizes no push, main, PR #1, or production change',
    ],
    label: 'PARKED — prep/manifest plan only; archive creation + upload await the exact go-ahead above. Not done.',
  };
}
