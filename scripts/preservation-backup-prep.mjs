#!/usr/bin/env node
/* Preservation / backup automation PREP (Wave 9, lane group D,
 * 2026-12-15). Prep only — this script uploads nothing, pushes
 * nothing, reads no credentials, and touches no network. It does
 * two read-only things:
 *
 *   --plan --ref <sha>          Print the six-file backup-set plan
 *                               (names, build commands for the
 *                               parent/owner to run, secret-scan
 *                               step, upload gate, verify step)
 *                               as JSON. Nothing is built.
 *   --check <dir> --ref <sha>   Verify a locally built set:
 *                               presence, byte sizes, SHA-256 of
 *                               each expected file, and a filename
 *                               scan that flags secret-named files
 *                               (.env, *.pem, *.key, id_rsa*,
 *                               credentials*, *secret*). Read-only.
 *
 * Upload stays a parent/owner gate (Drive "Current" via
 * /opt/hatch/bin/hatch_gws_cli drive +upload — bare `drive` is
 * not on PATH; OneDrive has no connector and stays UNVERIFIED
 * until a folder listing matches the manifest). Any --upload /
 * --push / --drive flag is refused, exit 2.
 *
 * The six-file set matches the verified lane-07 set shape
 * (docs/BACKUP-RECORD-4E16124-2026-12-15.md): full-history
 * bundle, source tar.gz, source zip, papers tar.gz, START-HERE
 * handoff, BACKUP-MANIFEST. Nothing important exists in only one
 * place — and nothing here claims a leg is closed without a
 * listing that matches names + sizes + hashes.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SECRET_FILENAME_PATTERN =
  /(^|\/)(\.env[^/]*|.*\.(pem|key)|id_rsa[^/]*|credentials[^/]*|.*secret[^/]*)$/i;

export function backupSetFiles(shortSha) {
  return [
    `MTI6-GTADWIY-COCKPIT-${shortSha}-full-history.bundle`,
    `MTI6-GTADWIY-COCKPIT-${shortSha}-source.tar.gz`,
    `MTI6-GTADWIY-COCKPIT-${shortSha}-source.zip`,
    `MTI6-GTADWIY-COCKPIT-${shortSha}-papers.tar.gz`,
    `START-HERE-MTI6-HANDOFF-${shortSha}.md`,
    `BACKUP-MANIFEST-${shortSha}.md`,
  ];
}

export function isValidRef(ref) {
  return typeof ref === 'string' && /^[0-9a-f]{7,40}$/i.test(ref);
}

export function buildPreservationPlan(ref) {
  if (!isValidRef(ref)) {
    throw new Error(`ref must be a 7-40 char hex commit id, got: ${String(ref)}`);
  }
  const shortSha = ref.slice(0, 7).toLowerCase();
  const files = backupSetFiles(shortSha);
  return {
    kind: 'MTI6_PRESERVATION_BACKUP_PLAN',
    ref: ref.toLowerCase(),
    shortSha,
    execution: 'DISABLED',
    uploadsPerformed: false,
    credentialsRead: false,
    files,
    buildStepsForParentOrOwner: [
      `git bundle create ${files[0]} --all  (then: git bundle verify ${files[0]})`,
      `git archive ${shortSha} | gzip > ${files[1]}`,
      `git archive --format=zip -o ${files[2]} ${shortSha}`,
      `tar -czf ${files[3]} docs/ (plus root/mobile/workers/netlify papers)`,
      `write ${files[4]} (where-we-are + next moves, names only, no secret values)`,
      `node scripts/preservation-backup-prep.mjs --check <set-dir> --ref ${shortSha}  (sizes + SHA-256 into ${files[5]})`,
    ],
    secretScanStep:
      'Pattern-scan the tracked tree + handoff before upload; ' +
      'secret-named files are refused by --check. Names only — ' +
      'no key values in the set, the manifest, chat, or logs.',
    uploadGate:
      'PARENT/OWNER ONLY, not this script: upload all six files to ' +
      'Drive "Current" via /opt/hatch/bin/hatch_gws_cli drive ' +
      '+upload <file> --parent <ID> --name <NAME> (bare `drive` is ' +
      'not on PATH). OneDrive has no connector: UNVERIFIED until ' +
      'a folder listing matches the manifest.',
    verifyStep:
      'List the destination folder and match every name + byte ' +
      'size (+ SHA-256 where available) against the manifest ' +
      'before claiming the leg closed; record file IDs + ' +
      'verification time in the save record; keep the local set ' +
      'until verification is recorded.',
    neverDo: [
      'no upload, push, merge, or production change from prep tooling',
      'no credentials read, collected, or embedded in any file',
      'no claim of Drive/OneDrive verification without a matching listing',
      'main / PR #1 stay untouched; execution stays DISABLED',
    ],
  };
}

export function checkBackupSet(dir, ref) {
  if (!isValidRef(ref)) {
    throw new Error(`ref must be a 7-40 char hex commit id, got: ${String(ref)}`);
  }
  const shortSha = ref.slice(0, 7).toLowerCase();
  const expected = backupSetFiles(shortSha);
  const present = existsSync(dir) ? readdirSync(dir) : [];
  const secretNamed = present.filter((f) => SECRET_FILENAME_PATTERN.test(f));
  const entries = expected.map((name) => {
    const full = path.join(dir, name);
    if (!existsSync(full)) {
      return { name, present: false, bytes: null, sha256: null };
    }
    const bytes = readFileSync(full);
    return {
      name,
      present: true,
      bytes: statSync(full).size,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    };
  });
  const missing = entries.filter((e) => !e.present).map((e) => e.name);
  return {
    kind: 'MTI6_PRESERVATION_BACKUP_CHECK',
    ref: ref.toLowerCase(),
    shortSha,
    dir,
    complete: missing.length === 0 && secretNamed.length === 0,
    missing,
    secretNamedFilesRefused: secretNamed,
    entries,
    uploadsPerformed: false,
    credentialsRead: false,
    execution: 'DISABLED',
    note: missing.length
      ? 'Set incomplete — UNMEASURED legs stay unclaimed until built and verified.'
      : 'Local set complete. Destination legs (Drive/OneDrive) are still UNVERIFIED until a listing matches this manifest.',
  };
}

function main(argv) {
  const refused = argv.filter((a) =>
    ['--upload', '--push', '--drive', '--onedrive', '--deploy'].includes(a));
  if (refused.length) {
    console.error(
      `preservation-backup-prep: ${refused.join(', ')} refused — ` +
      'prep only; upload/push is a parent/owner gate, execution DISABLED.');
    return 2;
  }
  const opt = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const ref = opt('--ref');
  try {
    if (argv.includes('--plan')) {
      console.log(JSON.stringify(buildPreservationPlan(ref), null, 2));
      return 0;
    }
    const checkDir = opt('--check');
    if (checkDir) {
      const result = checkBackupSet(checkDir, ref);
      console.log(JSON.stringify(result, null, 2));
      return result.complete ? 0 : 1;
    }
  } catch (err) {
    console.error(`preservation-backup-prep: ${err.message}`);
    return 2;
  }
  console.error(
    'usage: preservation-backup-prep.mjs --plan --ref <sha> | ' +
    '--check <dir> --ref <sha>  (read-only; uploads refused)');
  return 2;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
