// Wave 24 preservation handoff prep. Pins: outward verbs AND
// synonyms (sync/share/ship/copy-to-drive) refused, legs
// READY_TO_ASK only on complete-verified+current packet and
// never DONE, duplicate name/hash defects, secret-shaped
// entries refused with names withheld, stale/unknown head
// blocks every leg.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave24-preservation-handoff');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/preservation-handoff-prep.ts', 'preservation-handoff-prep');

const six = ['a.md', 'b.md', 'c.md', 'd.md', 'e.md', 'f.md'];
const full = six.map((name, i) => ({ name, sha256: String(i).repeat(64), bytes: 100 }));
const packet = (extra = {}) => m.buildHandoffPacket({
  expectedFiles: six, manifest: full, backupHead: 'abc1234', currentHead: 'abc1234',
  requestedSteps: ['build manifest with sha256', 'verify six-file set'], ...extra,
});

check('complete verified + current -> PREP_ONLY, all 5 legs READY_TO_ASK, none done/approved',
  (() => { const v = packet();
    return v.state === 'PREP_ONLY' && v.legs.length === 5
      && v.legs.every((l) => l.state === 'READY_TO_ASK')
      && v.legs.every((l) => /specific yes/.test(l.label))
      && !/DONE|APPROVED|uploaded to|pushed to/.test(JSON.stringify(v.legs)); })());
check('outward verbs refused: upload/push/merge/send/delete/deploy/publish',
  ['upload set to Drive', 'push to development', 'merge PR #1', 'send summary',
   'delete old set', 'deploy preview', 'publish packet']
    .every((s) => packet({ requestedSteps: [s] }).state === 'REFUSED_OUTWARD_ACTION'));
check('synonyms refused too: sync/share/ship/transfer/copy-to-drive/post/release',
  ['sync the set', 'share the folder', 'ship it', 'transfer files',
   'copy to drive', 'post the summary', 'release the backup']
    .every((s) => packet({ requestedSteps: [s] }).state === 'REFUSED_OUTWARD_ACTION'));
check('refused steps split out, prep steps kept, legs BLOCKED while defect stands',
  (() => { const v = packet({ requestedSteps: ['build manifest', 'upload to Drive'] });
    return v.prepSteps.length === 1 && v.refusedSteps.length === 1
      && v.legs.every((l) => l.state === 'BLOCKED'); })());
check('stale head / unknown head blocks every leg (never current by default)',
  packet({ backupHead: 'old1234' }).legs.every((l) => l.state === 'BLOCKED')
  && packet({ backupHead: 'old1234' }).currency === 'STALE_BACKUP'
  && packet({ backupHead: null }).currency === 'UNMEASURED'
  && packet({ backupHead: null }).legs.every((l) => l.state === 'BLOCKED'));
check('partial set blocks legs with set state named',
  (() => { const v = packet({ manifest: full.slice(0, 4) });
    return v.setState === 'PARTIAL' && v.legs.every((l) => l.state === 'BLOCKED'); })());
check('duplicate name and duplicate hash are defects',
  packet({ manifest: [...full, { name: 'a.md', sha256: '9'.repeat(64), bytes: 5 }] })
    .defects.some((d) => /DUPLICATE_MANIFEST_NAME/.test(d))
  && packet({ manifest: full.map((e, i) => i === 5 ? { ...e, sha256: full[0].sha256 } : e) })
    .defects.some((d) => /DUPLICATE_HASH/.test(d)));
check('secret-shaped entries refused, names withheld, set not complete',
  (() => { const v = packet({ manifest: [...full.slice(0, 5),
      { name: 'prod-secret.pem', sha256: '8'.repeat(64), bytes: 10 }] });
    return v.defects.some((d) => /SECRET_SHAPED_ENTRY_REFUSED/.test(d))
      && !JSON.stringify(v).includes('prod-secret')
      && v.legs.every((l) => l.state === 'BLOCKED'); })());
check('module has no fs/network/upload path; execution DISABLED',
  !/from 'node:fs'|fetch\(|execSync|spawnSync/.test(read('src/preservation-handoff-prep.ts'))
  && packet().execution === 'DISABLED');
check('doc: PREP ONLY, refusing upload/push + per-leg yes named',
  (() => { const d = read('docs/WAVE24-PRESERVATION-HANDOFF-PREP-2026-12-16.md');
    return /PREP ONLY/.test(d) && /refus/i.test(d) && /per-leg|per leg/.test(d); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());
