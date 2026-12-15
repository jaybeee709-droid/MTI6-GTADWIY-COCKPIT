// I1 (2026-12-15): CI workflow diff is PREPARED in docs only.
// Guards: the prep doc carries the exact proposed diff + gates,
// and no workflow file has silently adopted the runner yet.
import { readFileSync, readdirSync } from 'node:fs';
import { makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('I1 CI workflow prep');
const doc = readFileSync('docs/I1-TEST-RUNNER-CI-WORKFLOW-DIFF-PREP-2026-12-15.md', 'utf8');
check('doc states PREPARED, NOT APPLIED', doc.includes('PREPARED, NOT APPLIED'));
check('doc carries exact runner command with --require-dist',
  doc.includes('node scripts/run-all-tests.mjs --require-dist'));
check('doc keeps work-ledger.yml untouched + no main/production/secrets',
  doc.includes('work-ledger.yml') && doc.includes('no main, no production, no secrets'));
check('doc names preconditions + parked approval',
  doc.includes('Preconditions before applying') && doc.includes("Daniel's approval"));
const workflows = readdirSync('.github/workflows').filter((f) => f.endsWith('.yml'));
check('workflow files exist', workflows.length >= 2, workflows.join(','));
for (const f of workflows) {
  const y = readFileSync(`.github/workflows/${f}`, 'utf8');
  check(`${f}: runner NOT yet wired (prep only)`, !y.includes('run-all-tests'));
  check(`${f}: no main/production trigger added by this lane`,
    !/branches:\s*\[main\]/.test(y));
}
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
check('npm test already points at unified runner',
  pkg.scripts.test === 'node scripts/run-all-tests.mjs');
finish(report());
