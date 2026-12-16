// Wave 13 preservation/backup automation prep. Pins: upload/push/
// merge/send/delete steps REFUSED (prep only), manifest entry needs
// hash+size to count, six-file set partial named, head mismatch =
// STALE_BACKUP, unknown head UNMEASURED, blocked/unverified tiers
// never counted as copies.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave13-preservation');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/preservation-automation-prep.ts', 'preservation-automation-prep');

const hash = 'a'.repeat(64);
const six = ['a.md', 'b.md', 'c.md', 'd.md', 'e.md', 'f.md'];
const full = six.map((name) => ({ name, sha256: hash, bytes: 100 }));

check('entry with hash+size VERIFIED; missing either UNVERIFIED; bad hash INVALID',
  m.classifyManifestEntry(full[0]).state === 'VERIFIED'
  && m.classifyManifestEntry({ name: 'x.md', bytes: 10 }).state === 'UNVERIFIED'
  && m.classifyManifestEntry({ name: 'x.md', sha256: hash }).state === 'UNVERIFIED'
  && m.classifyManifestEntry({ name: 'x.md', sha256: 'notahash', bytes: 10 }).state === 'INVALID'
  && m.classifyManifestEntry({ name: 'x.md', sha256: hash, bytes: 0 }).state === 'UNVERIFIED');
check('six-file complete verified set',
  m.classifyBackupSet(six, full).state === 'COMPLETE_VERIFIED');
check('partial set named with missing + unverified listed',
  (() => { const v = m.classifyBackupSet(six, [...full.slice(0, 4), { name: 'e.md', bytes: 5 }]);
    return v.state === 'PARTIAL' && v.missing.includes('f.md') && v.unverified.includes('e.md'); })());
check('empty manifest -> EMPTY_UNMEASURED, not backed up',
  m.classifyBackupSet(six, []).state === 'EMPTY_UNMEASURED');
check('head match CURRENT; mismatch STALE_BACKUP; unknown UNMEASURED',
  m.classifyBackupCurrency('f31e08d', 'f31e08d').state === 'CURRENT'
  && m.classifyBackupCurrency('0d98dde', 'f31e08d').state === 'STALE_BACKUP'
  && m.classifyBackupCurrency(null, 'f31e08d').state === 'UNMEASURED'
  && m.classifyBackupCurrency('f31e08d', undefined).state === 'UNMEASURED');
check('tiers: only VERIFIED counts as a copy; blocked/unverified named',
  (() => { const v = m.classifyTiers([
      { tier: 'GitHub', state: 'VERIFIED' }, { tier: 'Drive', state: 'VERIFIED' },
      { tier: 'OneDrive', state: 'UNVERIFIED' }, { tier: 'Dropbox', state: 'BLOCKED' },
      { tier: 'Gmail' },
    ]);
    return v.verifiedTiers === 2 && v.tiers[3].state === 'BLOCKED' && v.tiers[4].state === 'UNMEASURED'; })());
check('single verified tier -> single-point-of-failure label',
  /single-point/.test(m.classifyTiers([{ tier: 'GitHub', state: 'VERIFIED' }]).label));
check('outward steps refused: upload/push/merge/send/delete/deploy',
  ['upload set to Drive', 'push to development', 'merge PR', 'send summary email', 'delete old set', 'deploy preview']
    .every((s) => m.planBackupPrep([s]).state === 'REFUSED_OUTWARD_ACTION'));
check('prep steps planned, outward split out and named',
  (() => { const v = m.planBackupPrep(['build manifest with sha256', 'verify six-file set', 'upload to Drive']);
    return v.state === 'REFUSED_OUTWARD_ACTION' && v.steps.length === 2 && v.refusedSteps.length === 1; })());
check('pure prep plan -> PREP_ONLY, no upload implied',
  m.planBackupPrep(['build manifest', 'classify currency vs head']).state === 'PREP_ONLY');
check('module has no fs/network/upload path in source',
  !/from 'node:fs'|fetch\(|execSync|spawnSync/.test(read('src/preservation-automation-prep.ts')));
check('doc: prep only, refusing upload/push named',
  (() => { const d = read('docs/WAVE13-PRESERVATION-AUTOMATION-PREP-2026-12-15.md');
    return /PREP ONLY/.test(d) && /refus/i.test(d); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());
