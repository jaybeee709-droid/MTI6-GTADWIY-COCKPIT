// CI root-cause guard (Daniel rule 2026-12-23: always fix CI,
// no more CI errors). Hosted workforce-ci went red at 6dbc023 /
// 3ce899b while the exact same tree passed locally, because
// package-lock.json was gitignored and CI ran floating
// `npm install`, fresh-resolving latest deps every run.
//
// Effective-state guard (2026-12-24): the GitHub App cannot push
// .github/workflows/* (403), so the hosted workflows may still say
// `npm install`. That is safe ONLY while the protections below hold:
// tracked in-sync lockfile + exact pins in package.json + .npmrc
// save-exact. `npm install` then resolves the pinned tree, not
// latest. Workflow `npm ci` remains the preferred end state and is
// reported as WARN, never silently claimed done.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0, warn = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); };
const warning = (name) => { warn++; console.log(`WARN  ${name}`); };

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

const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
const exact = (v) => /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(v);
check('every direct dependency exact-pinned (no ^ ~ ranges)',
  Object.values(allDeps).every(exact));
check('every pin matches the locked version',
  Object.entries(allDeps).every(([n, v]) => lock.packages?.[`node_modules/${n}`]?.version === v));

const gitignore = readFileSync(path.join(root, '.gitignore'), 'utf8');
check('.gitignore does not ignore package-lock.json',
  !gitignore.split('\n').some((l) => l.trim() === 'package-lock.json'));

const npmrc = existsSync(path.join(root, '.npmrc'))
  ? readFileSync(path.join(root, '.npmrc'), 'utf8') : '';
check('.npmrc keeps lockfile + save-exact',
  /^package-lock=true$/m.test(npmrc) && /^save-exact=true$/m.test(npmrc));

const protectionsHold = fail === 0;
for (const wf of ['workforce-ci.yml', 'work-ledger.yml']) {
  const yml = readFileSync(path.join(root, '.github/workflows', wf), 'utf8')
    .split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
  if (/npm ci\b/.test(yml) && !/npm install\b/.test(yml)) {
    check(`${wf} installs with npm ci`, true);
  } else if (protectionsHold) {
    warning(`${wf} still floating npm install (workflow push blocked); pinned lockfile+exact deps make it deterministic - switch to npm ci when workflow permission exists`);
    check(`${wf} floating install neutralized by pins`, true);
  } else {
    check(`${wf} floating install neutralized by pins`, false);
  }
}

console.log(`\nci-guard: ${pass}/${pass + fail} passed, ${warn} warn`);
process.exit(fail ? 1 : 0);
