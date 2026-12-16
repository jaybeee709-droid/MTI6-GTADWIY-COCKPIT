/* Wave 24 preservation handoff prep (2026-12-16).
 *
 * Prep only, stricter than Wave 13's planBackupPrep: this
 * builds the handoff PACKET Daniel would approve leg by leg,
 * and refuses to let outward action hide inside prep words.
 *  - Outward verbs AND their synonyms are refused wherever
 *    they appear in a requested step: upload, push, merge,
 *    send, email, delete, deploy, publish, sync-to, ship,
 *    share, transfer, copy-to-drive/onedrive/dropbox/github,
 *    post, release. "Sync the set" is an upload wearing a
 *    prep costume; it is refused, named, and split out.
 *  - Each destination leg (GitHub, Drive, OneDrive, Dropbox,
 *    Gmail) is its own approval: a leg is READY_TO_ASK only
 *    when the manifest set is COMPLETE_VERIFIED for the named
 *    head; otherwise BLOCKED with the reason. No leg is ever
 *    DONE/APPROVED here — approval is Daniel's tap, per leg,
 *    and a blanket "back it all up" never covers a leg.
 *  - Manifest hygiene: duplicate names, duplicate hashes
 *    across different names (same bytes filed twice = one
 *    copy pretending to be two), and secret-shaped filenames
 *    (.env, *secret*, *.pem, *.key, credentials*) are defects;
 *    secret-shaped entries are refused from the packet and
 *    their names are not echoed beyond a count.
 *  - Head currency reuses Wave 13: mismatch = STALE_BACKUP,
 *    unknown head = UNMEASURED, never current by default.
 *
 * Pure functions: no fs, no network, no upload/push path
 * exists in this module. Execution stays DISABLED.
 */
import {
  classifyBackupCurrency,
  classifyBackupSet,
  type ManifestEntry,
} from './preservation-automation-prep';

const OUTWARD_RE = /\b(upload|push|merge|send|email|delete|deploy|publish|ship|share|transfer|post|release|sync)\b|copy\s+to\s+(drive|onedrive|dropbox|github|gmail)/i;
const SECRET_NAME_RE = /(^|\/)\.env(\.|$)|secret|credential|\.pem$|\.key$|id_rsa/i;

export const PRESERVATION_LEGS = ['GitHub', 'Drive', 'OneDrive', 'Dropbox', 'Gmail'] as const;
export type PreservationLeg = (typeof PRESERVATION_LEGS)[number];

export interface HandoffPacket {
  state: 'PREP_ONLY' | 'REFUSED_OUTWARD_ACTION';
  prepSteps: string[];
  refusedSteps: string[];
  setState: string;
  currency: string;
  legs: { leg: PreservationLeg; state: 'READY_TO_ASK' | 'BLOCKED'; label: string }[];
  defects: string[];
  label: string;
  execution: 'DISABLED';
}

export function buildHandoffPacket(input: {
  expectedFiles: string[];
  manifest: ManifestEntry[];
  backupHead?: string | null;
  currentHead?: string | null;
  requestedSteps: string[];
}): HandoffPacket {
  const defects: string[] = [];
  const refusedSteps = input.requestedSteps.filter((s) => OUTWARD_RE.test(s));
  const prepSteps = input.requestedSteps.filter((s) => !OUTWARD_RE.test(s));
  if (refusedSteps.length) {
    defects.push(`REFUSED outward step(s): ${refusedSteps.join('; ')} — upload/push and synonyms need Daniel's specific yes per destination leg`);
  }

  const names = input.manifest.map((e) => e.name);
  if (new Set(names).size !== names.length) defects.push('DUPLICATE_MANIFEST_NAME — same file listed twice is one copy, not two');
  const hashes = input.manifest.map((e) => e.sha256).filter(Boolean) as string[];
  if (new Set(hashes).size !== hashes.length) defects.push('DUPLICATE_HASH — identical bytes under different names do not count as separate files');
  const secretCount = names.filter((n) => SECRET_NAME_RE.test(n)).length;
  if (secretCount) {
    defects.push(`SECRET_SHAPED_ENTRY_REFUSED x${secretCount} — secret-bearing files never enter a backup packet (names withheld)`);
  }

  const cleanManifest = input.manifest.filter((e) => !SECRET_NAME_RE.test(e.name));
  const set = classifyBackupSet(input.expectedFiles, cleanManifest);
  const currency = classifyBackupCurrency(input.backupHead, input.currentHead);
  const ready = set.state === 'COMPLETE_VERIFIED' && currency.state === 'CURRENT'
    && defects.length === 0;
  const legs = PRESERVATION_LEGS.map((leg) => ({
    leg,
    state: (ready ? 'READY_TO_ASK' : 'BLOCKED') as 'READY_TO_ASK' | 'BLOCKED',
    label: ready
      ? `${leg}: READY_TO_ASK — packet verified for head ${input.currentHead}; this leg still needs Daniel's specific yes, nothing is uploaded/pushed by prep`
      : `${leg}: BLOCKED — set ${set.state}, currency ${currency.state}${defects.length ? `, ${defects.length} defect(s)` : ''}; not ready to ask, never counted as a copy`,
  }));

  return {
    state: refusedSteps.length ? 'REFUSED_OUTWARD_ACTION' : 'PREP_ONLY',
    prepSteps,
    refusedSteps,
    setState: set.state,
    currency: currency.state,
    legs,
    defects,
    label: `HANDOFF PACKET ${refusedSteps.length ? 'REFUSED_OUTWARD_ACTION' : 'PREP_ONLY'}: `
      + `set ${set.state}, currency ${currency.state}, `
      + `${legs.filter((l) => l.state === 'READY_TO_ASK').length}/${legs.length} legs READY_TO_ASK `
      + `(approval is Daniel's per-leg tap; prep uploads/pushes nothing)`,
    execution: 'DISABLED',
  };
}
