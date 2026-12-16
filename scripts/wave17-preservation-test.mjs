// Wave 17 preservation + backup prep. Pins: prep steps allowed,
// archive/upload/push/merge/send/delete PARKED needing exact
// go-ahead (never counted done), six-file manifest plan (missing/
// unverified named), content a237276 != live 2ec8ac9 =
// STALE_FOR_LIVE_HEAD, blocked/unverified tiers never count as
// copies, parked go-ahead names head+destination+push tap.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave17-preservation');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave17-preservation-backup-prep.ts', 'wave17-preservation');
check('heads named: live 2ec8ac9, content a237276', m.WAVE17_LIVE_DEV_HEAD === '2ec8ac9' && m.WAVE17_CONTENT_BASE === 'a237276');
for (const k of ['PLAN_MANIFEST', 'LIST_FILES', 'HASH_FILES']) check(`${k} prep allowed`, m.classifyBackupStep(k).state === 'PREP_ALLOWED');
for (const k of ['CREATE_ARCHIVE', 'UPLOAD', 'PUSH', 'MERGE', 'SEND', 'DELETE']) check(`${k} PARKED needs go-ahead`, m.classifyBackupStep(k).state === 'PARKED_NEEDS_GO_AHEAD');
const hash = 'b'.repeat(64);
const full = m.SIX_FILE_SET.map((name) => ({ name, sha256: hash, bytes: 100 }));
check('six-file set is six', m.SIX_FILE_SET.length === 6);
check('full manifest same head = PLAN_COMPLETE', m.classifyManifestPlan({ entries: full, claimedHead: 'a237276', contentHead: 'a237276' }).state === 'PLAN_COMPLETE_FOR_CONTENT_HEAD');
check('content a237276 claimed as live 2ec8ac9 = STALE_FOR_LIVE_HEAD', m.classifyManifestPlan({ entries: full, claimedHead: '2ec8ac9', contentHead: 'a237276' }).state === 'STALE_FOR_LIVE_HEAD');
check('missing file named partial', (() => { const v = m.classifyManifestPlan({ entries: full.slice(0, 5), claimedHead: 'a237276', contentHead: 'a237276' }); return v.state === 'PLAN_PARTIAL' && v.missing.length === 1; })());
check('entry without hash+size unverified named', (() => { const e = full.map((x, i) => i === 0 ? { name: x.name } : x); const v = m.classifyManifestPlan({ entries: e, claimedHead: 'a237276', contentHead: 'a237276' }); return v.state === 'PLAN_PARTIAL' && v.unverified.length === 1; })());
check('unnamed heads INVALID', m.classifyManifestPlan({ entries: full, claimedHead: '', contentHead: '' }).state === 'INVALID');
check('only verified tiers count as copies', (() => { const v = m.countVerifiedCopies([{ tier: 'github', state: 'VERIFIED_COPY' }, { tier: 'drive', state: 'OWED' }, { tier: 'onedrive', state: 'UNVERIFIED' }, { tier: 'dropbox', state: 'BLOCKED' }]); return v.verified === 1 && v.notCopies.length === 3; })());
const parked = m.parkedBackupGoAhead();
check('parked go-ahead names heads, destination, push tap', parked.parked === true && parked.needs.join(' ').includes('2ec8ac9') && parked.needs.join(' ').includes('a237276') && /destination/i.test(parked.needs.join(' ')) && /push tap/i.test(parked.needs.join(' ')));
check('parked label: not done', /Not done/.test(parked.label));
const doc = read('docs/WAVE17-PRESERVATION-BACKUP-PREP-2026-12-16.md');
check('doc: PARKED + 2ec8ac9 + a237276 + not done', doc.includes('PARKED') && doc.includes('2ec8ac9') && doc.includes('a237276') && /not done/i.test(doc));
check('no fetch during suite', fetchCalls === 0);
finish(report());
