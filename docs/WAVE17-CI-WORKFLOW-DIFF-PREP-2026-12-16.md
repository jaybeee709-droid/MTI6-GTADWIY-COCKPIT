# Wave 17 — test/CI/a11y/perf depth + workflow diff prep (2026-12-16)

> **NOT APPLIED.** The workflow diff below is prep only.
> `.github/workflows/` is untouched by this lane. Applying it
> needs Daniel's specific yes + push tap; main / PR #1 /
> production stay untouched. Execution DISABLED.

Base `a237276` (Waves 10–13 integration; live dev `2ec8ac9`,
verify live). Module: `src/wave17-ci-evidence-depth.ts`
(pure, not imported by the app — bundle unchanged).
Test: `scripts/wave17-ci-a11y-perf-test.mjs`.

## Honesty rules added (over Wave 13 shard/claim depth)

- Retry pass = `FLAKY_PASS`, never clean; failed attempts stay counted.
- Quarantined/skipped suite = `UNMEASURED`, not fixed, not passed;
  quarantine needs owner + expiry or it is `INVALID`; expired
  quarantine must run again.
- Sweep verdicts: `ALL_CLEAN_PASS` only when every suite is clean;
  flakes named (`PASS_WITH_FLAKES`), unmeasured named
  (`INCOMPLETE_UNMEASURED`).
- a11y waiver covers only its named rule + surface until expiry;
  no wildcards; a waiver is not a fix. Static evidence still
  cannot prove rendered contrast/focus claims.
- Perf gating needs >= 5 samples; fewer = `UNMEASURED`. Bundle
  bytes are measured bytes, not runtime performance.

## Proposed workflow diff (prep only, NOT APPLIED)

Target: `.github/workflows/workforce-ci.yml` — add sharded
`node scripts/run-all-tests.mjs --shard k/n --require-dist`
(after build), `node scripts/bundle-budget.mjs` gate, and
flake/quarantine reporting per the verdicts above. Strictest
bundle ceilings unchanged (680/160/76). No step in this lane
applies, pushes, or merges anything.
