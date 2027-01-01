import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const mod = await loadBundled('src/connector-everything-matrix.ts', 'connector-everything-matrix');
const counts = mod.connectorEverythingMatrixCounts();
console.log(JSON.stringify(counts));
const problems = mod.connectorEverythingMatrixProblems();
ok(problems.length === 0, `validator clean (${problems.join('; ') || 'no problems'})`);
ok(counts.hookups === 113 && counts.hookupCategories === 14, '113 hookups / 14 categories');
ok(counts.profilesTotal === 376 && counts.profilesSeed === 14 && counts.profilesBatch === 362,
  'profiles 376 = seed 14 + batch 362');
ok(counts.sweepProviders === 128 && counts.sections === 12, 'sweep 128 / 12 sections');
ok(counts.providerAssignments === 490, `assignments 362+128=490 (${counts.providerAssignments})`);
ok(counts.gatewayActions === 227 && counts.gatewayFamilies === 158, 'gateway 227/158');
ok(counts.probeFamiliesCovered === 158 && counts.probeFamiliesRemaining === 0, 'probes 158/158');
ok(mod.MATRIX_HOOKUP_ROWS.length === 113
  && new Set(mod.MATRIX_HOOKUP_ROWS.map(r => r.key)).size === 113, 'per-hookup rows 113 unique');
ok(counts.hookupsWithProviders + counts.hookupsZeroProviders === 113, 'with+zero hookups reconcile');
ok(mod.MATRIX_HOOKUP_ROWS.filter(r => r.providerCount === 0)
  .every(r => r.huntOwed && r.huntOwed.includes('HUNT OWED')),
  `zero-provider hookups named+hunt owed (${counts.zeroProviderHookups.join(',')})`);
ok(mod.MATRIX_SECTION_ROWS.every(r => r.fallbackChain.at(-1) === 'NO_DATA'),
  'section fallback ends NO_DATA');
ok(mod.MATRIX_SECTION_ROWS.filter(r => r.thin).every(r => r.huntOwed),
  `thin sections named+hunt (${counts.thinSections.join(',') || 'none'})`);
ok(mod.MATRIX_PROFILE_CATEGORY_ROWS.reduce((n, r) => n + r.profiles, 0) === 376,
  'profile categories sum 376');
ok(mod.MATRIX_HOOKUP_ROWS.every(r => r.limitLeft === 'UNKNOWN')
  && mod.MATRIX_SECTION_ROWS.every(r => r.limitLeft === 'UNKNOWN'),
  'limitLeft UNKNOWN everywhere, never zero');
ok([...mod.MATRIX_HOOKUP_ROWS, ...mod.MATRIX_SECTION_ROWS,
  ...mod.MATRIX_HOOKUP_CATEGORY_ROWS, ...mod.MATRIX_PROFILE_CATEGORY_ROWS]
  .every(r => r.canExecute === false), 'canExecute false everywhere');
ok(mod.connectorEverythingMatrixCanExecute() === false
  && counts.execution === 'DISABLED', 'execution DISABLED');
ok(counts.pendingNotCounted === 5, 'batch2 pending listed, not double counted');
console.log(`connector-everything-matrix: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
