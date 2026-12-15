// I2 (2026-12-15): 'sweep 190' retired; sweep defined from code.
// The definition must agree with the runner's own discovery.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('I2 sweep definition');

const discovered = readdirSync('scripts')
  .filter((f) => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs').sort();
const listOut = execFileSync(process.execPath,
  ['scripts/run-all-tests.mjs', '--list'], { encoding: 'utf8' });
const listed = listOut.split('\n').filter((l) => /-tests?\.mjs$/.test(l.trim()));
check('definition count == runner --list count',
  discovered.length === listed.length, `${discovered.length} vs ${listed.length}`);
check('definition set == runner --list set',
  JSON.stringify(discovered) === JSON.stringify(listed.sort()));
check('runner itself is not a suite', !discovered.includes('run-all-tests.mjs'));

const derivation = readFileSync('scripts/count-truth-derivation.mjs', 'utf8');
check('derivation retires 190 and states the definition',
  derivation.includes("'sweep 190' is RETIRED") &&
  derivation.includes('excluding') && derivation.includes('SKIPPED-UNMEASURED never counts as passed'));
const doc = readFileSync('docs/LANE08-11-COUNT-SECURITY-2026-12-15.md', 'utf8');
check('count doc retires 190, defines sweep with commit citation',
  doc.includes('"Sweep 190": RETIRED') && doc.includes('always cite it with its commit'));
check('no doc line cites 190 as a measured sweep',
  !/sweep 190(?![^.\n]*(RETIRED|UNMEASURED|undefined))/i.test(doc.replace(/"Sweep 190": RETIRED[^\n]*/, '')));

const out = execFileSync(process.execPath,
  ['scripts/count-truth-derivation.mjs'], { encoding: 'utf8' });
check('count-truth derivation exits 0 and prints defined sweep',
  out.includes(`runner-discovered suites now: ${discovered.length}`) &&
  out.includes('all derived counts match claims'));
finish(report());
