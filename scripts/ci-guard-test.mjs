// CI root-cause guard (Daniel rule 2026-12-23: always fix CI,
// no more CI errors). Hosted workforce-ci went red at 6dbc023 /
// 3ce899b while the exact same tree passed locally, because
// package-lock.json was gitignored and CI ran floating
// `npm install`, fresh-resolving latest deps every run.
// This guard fails loudly if that regression ever returns:
// lockfile present + in sync, never gitignored, workflows on npm ci.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); };

check('package-lock.json exists at repo root', existsSync(path.join(root, 'package-lock.json')));
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const lock = JSON.parse(readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
check('lockfile name matches package.json', lock.name === pkg.name);
const lockRoot = lock.packages?.[''] ?? {};
const depsMatch = (a = {}, b = {}) =>
  Object.keys(a).length === Object.keys(b).length &&
  Object.entries(a).every(([k, v]) => b[k] === v);
check('lockfile dependencies in sync with package.json', depsMatch(pkg.dependencies, lockRoot.dependencies));
check('lockfile devDependencies in sync with package.json', depsMatch(pkg.devDependencies, lockRoot.devDependencies));

const gitignore = readFileSync(path.join(root, '.gitignore'), 'utf8');
check('.gitignore does not ignore package-lock.json',
  !gitignore.split('\n').some((l) => l.trim() === 'package-lock.json'));

for (const wf of ['workforce-ci.yml', 'work-ledger.yml']) {
  const yml = readFileSync(path.join(root, '.github/workflows', wf), 'utf8')
    .split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
  check(`${wf} installs with npm ci`, /npm ci\b/.test(yml));
  check(`${wf} never floating npm install`, !/npm install\b/.test(yml));
}

console.log(`\nci-guard: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
