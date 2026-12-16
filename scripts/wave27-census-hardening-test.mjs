// Wave27 — census / integration hardening.
// Mechanical scan: count-pin discipline, generated-file census
// (every GENERATED header names an existing generator),
// shared watch-file presence, truth-label scan incl. forbidden
// collapsed/execution claims. Reads files only; execution
// DISABLED, fetches nothing, regenerates nothing.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
const ROOT = new URL('../', import.meta.url).pathname;
const read = p => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' :: ' + detail}`);
  ok ? pass++ : fail++;
};
const doc = read('docs/WAVE27-CENSUS-INTEGRATION-HARDENING-2026-12-16.md');
const walk = (dir, exts) => {
  const out = [];
  for (const e of readdirSync(path.join(ROOT, dir))) {
    const rel = `${dir}/${e}`;
    if (statSync(path.join(ROOT, rel)).isDirectory()) out.push(...walk(rel, exts));
    else if (exts.some(x => e.endsWith(x))) out.push(rel);
  }
  return out;
};

// 1. Count-pin discipline: derivation script freezes no sweep/parity literal.
const deriv = read('scripts/count-truth-derivation.mjs');
check('count derivation freezes no sweep literal (derives N)',
  !/sweep \*\*\d/.test(deriv) && !/sweep (?!190\b)\d{3}/.test(deriv) &&
  deriv.includes('runner-discovered suites'));
check('doc: derive-never-freeze + denominators never merge',
  doc.includes('never by a frozen') &&
  doc.includes('84+7=91 is coincidence') &&
  doc.includes('route-smoke 89 checks ≠ sweep N'));
const suites = readdirSync(path.join(ROOT, 'scripts'))
  .filter(f => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs');
check('sweep definition intact, N>=289 at/after base a237276',
  suites.length >= 289, `suites=${suites.length}`);

// 2. Generated-file census: header -> existing generator.
const genFiles = [...walk('src', ['.ts', '.tsx']),
  ...walk('packages/knowledge-data/src', ['.ts'])]
  .filter(f => read(f).startsWith('/* GENERATED'));
check('generated census >=14 GENERATED-header files at/after base',
  genFiles.length >= 14, `found=${genFiles.length}`);
let orphan = [];
for (const f of genFiles) {
  const head = read(f).slice(0, 400);
  const m = head.match(/scripts\/(generate-[a-z0-9-]+\.mjs)/);
  if (!m || !existsSync(path.join(ROOT, 'scripts', m[1]))) orphan.push(f);
  if (!doc.includes(path.basename(f))) orphan.push(`${f}:not-in-census-doc`);
}
check('every GENERATED file names existing generator + is in census doc',
  orphan.length === 0, orphan.join(','));
check('doc: never hand-edit GENERATED, regen is deliberate named step',
  doc.includes('never hand-edit a GENERATED file') &&
  doc.includes('never run blindly across all generators'));

// 3. Shared watch files exist; integrator-only rule stated.
const watch = ['docs/COUNTS-REFRESH-2026-12-15.md',
  'docs/START-HERE-2026-12-14.md', '.github/copilot-instructions.md',
  'package.json', 'packages/knowledge-data/package.json',
  'scripts/run-all-tests.mjs', 'scripts/count-truth-derivation.mjs',
  'src/app-types.tsx', 'mobile/src/data/sections.ts',
  'packages/knowledge-data/src/api-tier-metadata.ts'];
check('all shared watch files present and named in audit',
  watch.every(f => existsSync(path.join(ROOT, f)) && doc.includes(f)),
  watch.filter(f => !doc.includes(f)).join(','));
check('doc: watch files integrator-only, isolated worktree+TMPDIR',
  doc.includes('integrator-only') &&
  doc.includes('isolated worktree + own TMPDIR'));

// 4. Truth-label scan.
const srcText = walk('src', ['.ts', '.tsx']).map(read).join('\n');
const labels = ['NOT_CONNECTED', 'NOT_CONFIGURED', 'UNVERIFIED',
  'UNKNOWN', 'UNMEASURED', 'NO_DATA', 'UNAVAILABLE', 'DISABLED',
  'RECORDED_ONLY', 'STRUCTURED'];
check('all truth labels present in src, none collapsed in doc',
  labels.every(l => srcText.includes(l) && doc.includes(l)),
  labels.filter(l => !srcText.includes(l)).join(','));
const codeText = srcText +
  walk('packages', ['.ts']).map(read).join('\n') +
  walk('mobile/src', ['.ts', '.tsx']).map(read).join('\n');
check('no execution-true claim anywhere in code',
  !/CAN_EXECUTE\s*=\s*true|canExecute:\s*true|INTEL_CAN_EXECUTE\s*=\s*true/.test(codeText));
check('execute constants false as const (flags only, DISABLED)',
  read('src/wallet-pipeline.ts').includes('export const CAN_EXECUTE = false as const') &&
  read('packages/knowledge-data/src/intel-fabric.ts')
    .includes('export const INTEL_CAN_EXECUTE = false as const') &&
  doc.includes('Execution **DISABLED**'));
const banner = read('docs/START-HERE-2026-12-14.md').split('\n')
  .find(l => l.includes('Counts current as of')) ?? '';
const countsBanner = read('docs/COUNTS-REFRESH-2026-12-15.md')
  .split('Canonical count set')[0];
check('living banners carry no collapsed DEX58 live claim',
  !banner.includes('56/58') && !banner.includes('58/58 live') &&
  countsBanner.includes('53+2+3+0 = 58'));
check('doc: seam never live untested, presenters never live, skip!=pass',
  doc.includes('KEY STORED ≠ connected') &&
  doc.includes('presenters, never live activity') &&
  doc.includes('SKIPPED-UNMEASURED never counts as passed'));

console.log(`wave27 census/integration hardening: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
