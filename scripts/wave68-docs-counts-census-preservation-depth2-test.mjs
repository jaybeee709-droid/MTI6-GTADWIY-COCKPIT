/* Wave68: denominator honesty, stale head, preservation legs. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave68-docs-counts-census-preservation-depth2.ts', 'w68-depth2');
const { check, report } = makeChecks('Wave68 docs/counts/census/preservation depth2');
const counts = { head: 'e95dee7', panelKeyless: 84, keyedSeams: 7, registryEntries: 91, registryWired: 82, sweepSuites: 398, screens: 25 };
const c = M.wave68Census({ counts, claimedHead: 'e95dee7', legs: [
  { leg: 'github-development', state: 'VERIFIED_PRESENT', verificationSupplied: true },
  { leg: 'drive-archive', state: 'PREP_ONLY_NOT_ARCHIVED' },
  { leg: 'onedrive', state: 'BLOCKED_NAMED' }] });
check('counts derived at claimed head, legs partition, coincidence not summed',
  c.countsState === 'DERIVED_AT_CLAIMED_HEAD' && c.legTotal === 3 && c.defects.length === 0);
const bad = M.wave68Census({ counts, claimedHead: '84eb824', crossUniverseSumClaimed: true, legs: [
  { leg: 'drive-archive', state: 'PREP_ONLY_NOT_ARCHIVED', backupCompleteClaimed: true },
  { leg: 'dropbox', state: 'VERIFIED_PRESENT' }] });
check('stale head, cross-universe sum, prep-as-backup, unverified leg defected',
  bad.countsState === 'STALE_HEAD' && bad.defects.length === 4);
check('counts without head UNMEASURED; empty NO_INPUT',
  M.wave68Census({ counts }).countsState === 'UNMEASURED' && M.wave68Census().state === 'NO_INPUT_SUPPLIED');
check('violations clean honest, tampered partition caught',
  M.wave68Violations(c).length === 0
  && M.wave68Violations({ ...c, legTotal: 99 }).includes('leg-partition-broken'));
check('execution DISABLED, source archives/uploads nothing',
  c.execution === 'DISABLED' && !/fetch\(|createWriteStream/.test(readFileSync('src/wave68-docs-counts-census-preservation-depth2.ts', 'utf8')));
report();
