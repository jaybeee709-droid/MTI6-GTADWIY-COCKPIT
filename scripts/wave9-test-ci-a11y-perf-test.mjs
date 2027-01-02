/* Wave9 TEST-CI-A11Y-PERF (2026-12-15), base e2056f6.
 *
 * Test/CI depth: the unified runner used to (a) ignore unknown
 * flags, so a typo'd --require-distt silently dropped the dist
 * gate; (b) pass a silent suite (exit 0, no output) and a
 * "0/0 passed" suite — measured nothing, counted as passed;
 * (c) miss FAILED:/ERROR: lines. makeChecks report() had the
 * same 0/0 hole. Runner gains --shard k/n for parallel CI and
 * --scripts-dir so its verdict logic is fixture-tested here.
 * Workflow files are NOT changed (prep doc only, Daniel's gate).
 *
 * A11y depth: focus:outline-none (specificity 0-2-0) beat the
 * global :focus-visible ring (0-1-0) on 7 search/password
 * inputs — keyboard focus showed only a 1px border change.
 * Classes removed (one ring-guarded button keeps its ring),
 * plus a #root-scoped focus guard no utility can outrank.
 * Censuses ratchet: labelled controls, labelled dialogs,
 * keyboard-handled role=button, no positive tabindex, 8px
 * micro-text ceiling (debt pinned, may only shrink).
 *
 * Perf depth: bundle-budget gains brotli entry size, world
 * chunk count/largest, and byte-identical duplicate JS/CSS
 * detection (FAIL). Integration kept the strictest ceilings:
 * brotli stays REPORT-ONLY (no measured baseline yet), while
 * Wave6's measured world ceilings are enforced (largest 160,
 * count 76) and precache is 680, not Wave9's looser 685.
 * Runtime perf
 * (LCP/INP) and rendered focus remain UNMEASURED (no browser
 * run in this lane); execution stays DISABLED, untouched. */
import { spawnSync } from 'node:child_process';
import {
  mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync,
  statSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeChecks } from './workforce-test-helpers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0; let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log(`  PASS: ${name}`); }
  else { fail++; console.log(`  FAIL: ${name}${detail ? ` — ${detail}` : ''}`); }
};
const run = (script, args) => spawnSync(
  process.execPath, [path.join(ROOT, 'scripts', script), ...args],
  { cwd: ROOT, encoding: 'utf8', timeout: 120000 });

/* ---- runner verdict logic, fixture suites ---- */
const fix = mkdtempSync(path.join(tmpdir(), 'w9-runner-'));
try {
  const suites = {
    'aa-pass-test.mjs': "console.log('aa: 2/2 passed');",
    'bb-silent-test.mjs': '/* prints nothing, exits 0 */',
    'cc-zero-test.mjs': "console.log('cc: 0/0 passed');",
    'dd-failline-test.mjs': "console.log('FAILED: something'); console.log('dd: 1/1 passed');",
    'ee-errorline-test.mjs': "console.log('ERROR: boom'); console.log('ee: 1/1 passed');",
    'ff-partial-test.mjs': "console.log('ff: 1/2 passed');",
  };
  for (const [name, body] of Object.entries(suites)) {
    writeFileSync(path.join(fix, name), body);
  }
  const verdict = (substr) => run('run-all-tests.mjs',
    ['--scripts-dir', fix, '--only', substr]);
  check('runner: honest pass suite passes', verdict('aa-pass').status === 0);
  const silent = verdict('bb-silent');
  check('runner: silent suite FAILS (UNMEASURED, not passed)',
    silent.status === 1 && silent.stdout.includes('silent suite'));
  const zero = verdict('cc-zero');
  check('runner: 0/0 passed suite FAILS (no checks ran)',
    zero.status === 1 && zero.stdout.includes('0/0'));
  check('runner: FAILED: line on exit 0 FAILS', verdict('dd-failline').status === 1);
  check('runner: ERROR: line on exit 0 FAILS', verdict('ee-errorline').status === 1);
  check('runner: partial-summary on exit 0 FAILS', verdict('ff-partial').status === 1);
  check('runner: unknown flag is usage error (typo cannot drop a gate)',
    run('run-all-tests.mjs', ['--require-distt']).status === 2);
  check('runner: flag missing its value is usage error',
    run('run-all-tests.mjs', ['--only']).status === 2);
  check('runner: bad shard specs are usage errors',
    run('run-all-tests.mjs', ['--shard', '4/3', '--list']).status === 2 &&
    run('run-all-tests.mjs', ['--shard', 'x', '--list']).status === 2);
  check('runner: missing scripts dir is UNMEASURED usage error',
    run('run-all-tests.mjs', ['--scripts-dir', path.join(fix, 'nope')]).status === 2);

  /* Shards partition the real suite list: disjoint, union = full. */
  const list = (args) => run('run-all-tests.mjs', ['--list', ...args])
    .stdout.split('\n').filter((l) => /-tests?\.mjs$/.test(l.trim()));
  const full = list([]);
  const shards = [1, 2, 3].map((k) => list(['--shard', `${k}/3`]));
  const union = shards.flat();
  check(`runner: 3 shards partition ${full.length} suites (disjoint, union = full)`,
    full.length > 200 &&
    union.length === full.length &&
    new Set(union).size === full.length &&
    [...union].sort().join() === [...full].sort().join(),
    shards.map((s) => s.length).join('+'));
  check('runner: this wave9 suite is discovered by the sweep',
    full.includes('wave9-test-ci-a11y-perf-test.mjs'));
} finally {
  rmSync(fix, { recursive: true, force: true });
}

/* ---- makeChecks zero-check hole ---- */
const empty = makeChecks('wave9-zero-probe');
const emptyVerdict = empty.report();
process.exitCode = 0; // probe intentionally failed; reset for this suite
check('makeChecks: report() with zero checks returns false (0/0 is UNMEASURED)',
  emptyVerdict === false);
const one = makeChecks('wave9-one-probe');
one.check('probe passes', true);
check('makeChecks: report() with a passing check still returns true',
  one.report() === true);
process.exitCode = 0;

/* ---- a11y: focus ring cannot be utility-killed ---- */
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx$/.test(name)) out.push(p);
  }
  return out;
};
const tsxFiles = walk(path.join(ROOT, 'src'));
const tsx = tsxFiles.map((f) => [path.relative(ROOT, f), readFileSync(f, 'utf8')]);
const unguardedFocusNone = [];
let microText = 0;
for (const [rel, src] of tsx) {
  src.split('\n').forEach((line, i) => {
    if (line.includes('focus:outline-none') && !line.includes('focus:ring') && !line.includes('focus-visible:ring')) {
      unguardedFocusNone.push(`${rel}:${i + 1}`);
    }
  });
  microText += (src.match(/text-\[8px\]/g) ?? []).length;
}
check('a11y: no focus:outline-none without a focus:ring/focus-visible:ring replacement',
  unguardedFocusNone.length === 0, unguardedFocusNone.join(' | '));
const css = read('src/index.css');
check('a11y: #root focus guard outranks outline utilities; contrast/forced-colors variants kept',
  css.includes('#root :focus-visible {\n  outline: 2px solid var(--mti6-focus, #00B7FF);') &&
  css.includes('#root :focus-visible { outline-width: 3px; }') &&
  css.includes('#root :focus-visible { outline: 2px solid Highlight; }'));
check(`a11y: 8px micro-text debt pinned at ceiling (${microText} <= 19, may only shrink)`,
  microText <= 19);

/* Census ratchets Wave5 did not pin. */
function* openingTags(src, name) {
  const re = new RegExp(`<${name}\\b`, 'g');
  let m;
  while ((m = re.exec(src))) {
    let depth = 0; let j = m.index;
    while (j < src.length) {
      const c = src[j];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) break;
      j++;
    }
    yield { pos: m.index, tag: src.slice(m.index, j + 1) };
  }
}
let controls = 0; const unlabeled = [];
let dialogs = 0; const unlabeledDialogs = [];
let roleButtons = 0; const keylessRoleButtons = [];
let positiveTabindex = 0;
for (const [rel, src] of tsx) {
  positiveTabindex += (src.match(/tabIndex=\{[1-9]|tabIndex="[1-9]/g) ?? []).length;
  for (const name of ['input', 'select', 'textarea']) {
    for (const { pos, tag } of openingTags(src, name)) {
      if (/type="hidden"/.test(tag)) continue;
      controls++;
      if (/aria-label|aria-labelledby/.test(tag)) continue;
      const before = src.slice(Math.max(0, pos - 600), pos);
      const wrapped = before.lastIndexOf('<label') > before.lastIndexOf('</label>');
      const id = /\bid="([^"]+)"/.exec(tag);
      const htmlFor = id && src.includes(`htmlFor="${id[1]}"`);
      if (!wrapped && !htmlFor) unlabeled.push(`${rel} ${name}`);
    }
  }
  for (const name of ['div', 'section', 'aside']) {
    for (const { tag } of openingTags(src, name)) {
      if (/role="dialog"|aria-modal/.test(tag)) {
        dialogs++;
        if (!/aria-label|aria-labelledby/.test(tag)) unlabeledDialogs.push(rel);
      }
      if (/role="button"/.test(tag)) {
        roleButtons++;
        if (!/onKeyDown|onKeyUp|onKeyPress/.test(tag)) keylessRoleButtons.push(rel);
      }
    }
  }
}
check(`a11y: every form control labelled (${controls} censused: aria/wrapped-label/htmlFor)`,
  controls > 250 && unlabeled.length === 0, unlabeled.slice(0, 8).join(' | '));
check(`a11y: every dialog labelled (${dialogs} censused)`,
  dialogs > 10 && unlabeledDialogs.length === 0, unlabeledDialogs.slice(0, 8).join(' | '));
check(`a11y: every role=button has a keyboard handler (${roleButtons} censused)`,
  keylessRoleButtons.length === 0, keylessRoleButtons.slice(0, 8).join(' | '));
check('a11y: no positive tabindex (natural tab order preserved)',
  positiveTabindex === 0);
const html = read('index.html');
check('a11y: viewport allows zoom (no user-scalable/maximum-scale), lang set',
  !/user-scalable=no|maximum-scale/.test(html) && html.includes('lang="en-US"'));

/* ---- perf: bundle-budget fixture ---- */
const dist = mkdtempSync(path.join(tmpdir(), 'w9-dist-'));
try {
  mkdirSync(path.join(dist, 'assets'), { recursive: true });
  writeFileSync(path.join(dist, 'index.html'), '<html></html>');
  /* Deterministic low-compressibility filler so gzip/brotli
   * sizes round above 0.0 KB. */
  const filler = (seed) => {
    let n = [...seed].reduce((a, c) => a + c.charCodeAt(0), 7);
    let out = `/*${seed}*/`;
    for (let i = 0; i < 8192; i++) {
      n = (n * 1103515245 + 12345) % 2147483648;
      out += String.fromCharCode(33 + (n % 90));
    }
    return out;
  };
  writeFileSync(path.join(dist, 'assets/index-abc123.js'), filler('entry'));
  writeFileSync(path.join(dist, 'assets/world-alpha-def456.js'), filler('world'));
  writeFileSync(path.join(dist, 'assets/index-def456.css'), filler('css').slice(0, 2048));
  writeFileSync(path.join(dist, 'walletconnect-provider.js'), filler('wc'));
  const okRun = run('bundle-budget.mjs', ['--dist-dir', dist, '--json']);
  const parsed = JSON.parse(okRun.stdout);
  check('perf: budget fixture within ceilings, brotli + world metrics measured',
    okRun.status === 0 &&
    parsed.measured.entryBrotliKb > 0 &&
    parsed.measured.worldChunkCount === 1 &&
    parsed.measured.largestWorldChunkGzipKb > 0 &&
    parsed.measured.duplicateAssetGroups === 0,
    JSON.stringify(parsed.measured));
  const row = (k) => parsed.rows.find((r) => r.key === k);
  check('perf: brotli REPORT-ONLY; world ceilings enforced (largest 160, count 76)',
    row('entryBrotliKb')?.status.startsWith('REPORT-ONLY') &&
    row('entryBrotliKb')?.budgetKb === null &&
    row('largestWorldChunkGzipKb')?.budgetKb === 160 &&
    row('largestWorldChunkGzipKb')?.status === 'WITHIN' &&
    row('worldChunkCount')?.budgetKb === 96 &&
    row('worldChunkCount')?.status === 'WITHIN',
    JSON.stringify(parsed.rows));
  writeFileSync(path.join(dist, 'assets/world-copy-ghi789.js'), filler('world'));
  const dupRun = run('bundle-budget.mjs', ['--dist-dir', dist, '--json']);
  check('perf: byte-identical duplicate chunk FAILS the budget',
    dupRun.status === 1 &&
    JSON.parse(dupRun.stdout).measured.duplicateAssetGroups === 1);
  check('perf: unknown budget flag is usage error',
    run('bundle-budget.mjs', ['--jsonn']).status === 2);
} finally {
  rmSync(dist, { recursive: true, force: true });
}
const budgetSrc = read('scripts/bundle-budget.mjs');
check('perf: integrated strictest ceilings pinned (entry 665, precache 680, largest world 160, world count 76; brotli report-only 0)',
  budgetSrc.includes("budget('MTI6_BUDGET_ENTRY_GZIP_KB', 665)") &&
  budgetSrc.includes("budget('MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB', 680)") &&
  budgetSrc.includes("budget('MTI6_BUDGET_LARGEST_WORLD_CHUNK_GZIP_KB', 160)") &&
  budgetSrc.includes("budget('MTI6_BUDGET_WORLD_CHUNK_COUNT', 96)") &&
  budgetSrc.includes("budget('MTI6_BUDGET_ENTRY_BROTLI_KB', 0)"));

/* ---- CI prep stays doc-only; execution untouched ---- */
const prep = read('docs/I1-TEST-RUNNER-CI-WORKFLOW-DIFF-PREP-2026-12-15.md');
check('CI: prep doc carries sharded sweep + a11y + budget steps, still NOT APPLIED',
  prep.includes('PREPARED, NOT APPLIED') &&
  prep.includes('--shard') && prep.includes('test:a11y') &&
  prep.includes('bundle-budget'));
const workflow = read('.github/workflows/workforce-ci.yml');
check('CI: workflow file itself unchanged by this lane (no full-sweep step yet)',
  !workflow.includes('run-all-tests'));
const pkg = JSON.parse(read('package.json'));
check('CI: test:a11y chain includes this wave9 suite',
  pkg.scripts['test:a11y'].includes('wave9-test-ci-a11y-perf-test.mjs'));

console.log(`\nWave9 test/CI/a11y/perf: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
