# Wave9 A — test/CI depth, a11y depth, perf/bundle (2026-12-15)

Base `e2056f6` (Wave5 integration; live dev `fcd946d` snapshot,
main `f785c45` HOLD). Branch `wave9/test-ci-a11y-perf`, local
commit only — no push, no main/PR #1/production, no workflow
file change, no money/secrets/accounts. Execution DISABLED,
untouched.

## Test/CI depth

- `scripts/run-all-tests.mjs`: unknown flags are now a usage
  error (a typo'd `--require-distt` used to silently drop the
  dist gate); a silent suite (exit 0, no pass evidence) and a
  `0/0 passed` suite FAIL as UNMEASURED instead of counting as
  passed; `FAILED:`/`ERROR:`/`✘` lines on exit 0 fail;
  `--shard k/n` deterministically partitions the sorted suite
  list for parallel CI (disjoint, union = full list);
  `--scripts-dir` makes verdict logic fixture-testable; summary
  and JSON carry total wall-clock + slowest 5 suites.
- `scripts/workforce-test-helpers.mjs`: `makeChecks.report()`
  with zero checks returns false / exit 1 (`0/0` is UNMEASURED,
  not a pass).
- CI workflow change stays PREPARED, NOT APPLIED in
  `docs/I1-TEST-RUNNER-CI-WORKFLOW-DIFF-PREP-2026-12-15.md`,
  updated with the sharded sweep + `test:a11y` + bundle-budget
  steps. Applying it needs Daniel's explicit go-ahead.
  Preconditions unchanged: local full sweep at a named commit,
  wall-clock measurement, per-suite network audit (60 suites
  mention fetch/URLs, mostly mocks; live-network dependence
  UNVERIFIED).

## A11y depth

- `focus:outline-none` (specificity 0-2-0) beat the global
  `:focus-visible` ring (0-1-0) on 7 search/password inputs in
  app-popouts, app-search-field, BotOperations-hub,
  CryptoWorld-core, OtherWorlds-encyclopedia — keyboard focus
  showed only a 1px border colour change. Classes removed (the
  one ring-guarded button in GtadwiyWorld keeps its ring).
- `src/index.css`: `#root :focus-visible` guard (1-1-0) so no
  outline utility can silently kill the focus ring again;
  prefers-contrast and forced-colors variants updated to
  outrank it.
- Census ratchets in the wave9 suite: 306 form controls all
  labelled (aria / wrapped label / htmlFor), 26 dialogs all
  labelled, role=button keyboard handlers, no positive
  tabindex, zoom allowed, 8px micro-text debt pinned at 19
  (ceiling, may only shrink). Rendered focus appearance stays
  UNMEASURED (no browser run in this lane).

## Perf/bundle

- `scripts/bundle-budget.mjs`: brotli entry size, world-chunk
  count + largest world chunk (REPORT-ONLY until a measured
  baseline sets ceilings — no invented numbers), byte-identical
  duplicate JS/CSS assets >1 KB FAIL the budget, unknown flags
  are usage errors, `--dist-dir` for fixture testing. Existing
  ceilings untouched (entry 665, precache 685 gzip KB).
- No bundle-size reduction claimed: full build was UNMEASURED
  in this lane (vite build did not finish under shared-CPU
  load from parallel waves; dist/ absent, budget exit 2 is the
  honest state). Runtime perf (LCP/INP) UNMEASURED as before.

## Verification (targeted, this worktree)

- `wave9-test-ci-a11y-perf-test.mjs`: 30/30 (runner fixtures,
  shard partition of 240 suites, a11y censuses, budget fixture
  incl. duplicate detection, CI doc-only pins).
- `a11y-audit-test.mjs` PASS via runner; `visual-a11y-test.mjs`
  40/40; `wave5-a11y-perf-appearance-star-test.mjs` 46/46;
  `lazy-perf-test.mjs` 20/20; `i2-sweep-definition-test.mjs`
  7/7; `api-counts-derivation-test.mjs` 17/17.
- Full sweep + build: UNMEASURED here; integration lane runs
  them. Suite count 239 → 240 with the new wave9 suite.

## Conflict-risk files

`package.json` (test:a11y chain), `src/index.css`,
`scripts/run-all-tests.mjs`, `scripts/bundle-budget.mjs`,
`scripts/workforce-test-helpers.mjs`, the I1 CI prep doc, and
5 tsx files with one class-string edit each (app-popouts,
app-search-field, worlds/BotOperations-hub,
worlds/CryptoWorld-core, worlds/OtherWorlds-encyclopedia).
