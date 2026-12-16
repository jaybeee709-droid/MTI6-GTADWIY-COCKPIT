/* Wave69: watch files, generated drift, final lane census. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave69-final-census-generated-watchfile-hardening.ts', 'w69-final');
const { check, report } = makeChecks('Wave69 final census/generated/watch-file hardening');
const c = M.wave69Census({ claimedLanded: 3, lanes: [
  { lane: 'W66', state: 'LANDED', filesChanged: 3, suitesAdded: 1 },
  { lane: 'W67', state: 'LANDED', filesChanged: 3, suitesAdded: 1, watchFilesTouched: ['package.json'], watchFilesDeclared: ['package.json'] },
  { lane: 'W68', state: 'LANDED', filesChanged: 3, suitesAdded: 1 },
  { lane: 'W69', state: 'PARKED_NAMED', filesChanged: 99, suitesAdded: 99 }],
  generated: [{ file: 'src/generated-registry.ts', hashMatchesGenerator: true, intended: true }] });
check('landed totals exclude parked lane; declared watch file clean',
  c.lanes.LANDED === 3 && c.lanes.PARKED_NAMED === 1 && c.landedFiles === 9
  && c.landedSuites === 3 && c.defects.length === 0 && c.generatedDrift.length === 0);
const bad = M.wave69Census({ claimedLanded: 4, lanes: [
  { lane: 'W66', state: 'LANDED', filesChanged: 3, suitesAdded: 1, watchFilesTouched: ['docs/COUNTS-REFRESH-2026-12-15.md'] },
  { lane: 'W67', state: 'BLOCKED_NAMED', filesChanged: 3, suitesAdded: 1 }],
  generated: [{ file: 'a.ts', hashMatchesGenerator: false },
    { file: 'b.ts', hashMatchesGenerator: true, intended: false },
    { file: 'c.ts' }] });
check('undeclared watch, inflated landed, drift/unrelated/unmeasured generated defected',
  bad.defects.length === 5 && bad.generatedDrift.length === 1 && bad.landedFiles === 3);
check('empty NO_INPUT; violations clean honest, tampered caught',
  M.wave69Census().state === 'NO_INPUT_SUPPLIED' && M.wave69Violations(c).length === 0
  && M.wave69Violations({ ...c, lanes: { ...c.lanes, LANDED: 0 } }).includes('non-landed-counted-in-totals'));
check('watch registry named; execution DISABLED, source writes nothing',
  M.WAVE69_WATCH_FILES.length === 4 && c.execution === 'DISABLED'
  && !/fetch\(|writeFileSync/.test(readFileSync('src/wave69-final-census-generated-watchfile-hardening.ts', 'utf8')));
report();
