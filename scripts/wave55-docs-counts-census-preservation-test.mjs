/* Wave55: counts derived at a named head; prep is never a completed backup. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave55-docs-counts-census-preservation.ts', 'w55-depth');
const { check, report } = makeChecks('Wave55 docs/counts/census/preservation');
const counts = { head: '3f35e5f', srcFiles: 417, testSuites: 378, docs: 255 };
const c = M.wave55Census({
  counts, claimedHead: '3f35e5f',
  legs: [
    { leg: 'github-development', state: 'VERIFIED_PRESENT' },
    { leg: 'drive-archive-9ebb96e', state: 'PREP_ONLY_NOT_ARCHIVED' },
    { leg: 'onedrive', state: 'BLOCKED_NAMED' },
    { leg: 'dropbox', state: 'UNMEASURED' },
  ],
});
check('counts derived at claimed head, carried verbatim',
  c.countsState === 'DERIVED_AT_CLAIMED_HEAD' && c.counts.srcFiles === 417
  && c.counts.testSuites === 378 && c.counts.docs === 255 && c.defects.length === 0);
check('prep/blocked/unmeasured legs named; backup not complete',
  c.backupComplete === false && c.legNames.PREP_ONLY_NOT_ARCHIVED.join() === 'drive-archive-9ebb96e'
  && c.legNames.BLOCKED_NAMED.join() === 'onedrive'
  && c.label.includes('prep packet is never a completed backup'));
const stale = M.wave55Census({ counts, claimedHead: '9ebb96e' });
check('counts claimed at a different head are STALE_HEAD + defected',
  stale.countsState === 'STALE_HEAD' && stale.defects.length === 1
  && stale.defects[0].includes('re-derive'));
check('non-integer count defected, never rounded',
  M.wave55Census({ counts: { ...counts, docs: 255.5 } }).defects.length === 1);
check('all legs verified is the only backup-complete',
  M.wave55Census({ legs: [{ leg: 'a', state: 'VERIFIED_PRESENT' }] }).backupComplete === true
  && M.wave55Census({ legs: [] }).backupComplete === false);
check('empty input NO_INPUT_SUPPLIED, counts UNMEASURED',
  (() => { const e = M.wave55Census(); return e.state === 'NO_INPUT_SUPPLIED'
    && e.countsState === 'UNMEASURED' && e.counts === null; })());
check('violations clean honest; tampered census caught',
  M.wave55Violations(c).length === 0
  && M.wave55Violations({ ...c, backupComplete: true })
    .includes('backup-complete-claimed-with-unverified-legs'));
check('execution DISABLED, source uploads/archives nothing',
  c.execution === 'DISABLED'
  && !/fetch\(|WebSocket|new Worker|spawn|execSync|writeFile/.test(
    readFileSync('src/wave55-docs-counts-census-preservation.ts', 'utf8')));
report();
