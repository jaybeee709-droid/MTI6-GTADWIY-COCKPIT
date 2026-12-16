# Wave 23 — test/CI/a11y/perf provenance depth + workflow diff prep (2026-12-16)

> **NOT APPLIED.** The workflow diff below is prep only.
> `.github/workflows/` is untouched by this lane. Applying it
> needs Daniel's specific yes + push tap; main / PR #1 /
> production stay untouched. Execution DISABLED.

Base `a237276` (Waves 10–13 integration; verify live before
relying on any head). Module: `src/wave23-ci-provenance-depth.ts`
(pure, not imported by the app — bundle unchanged).
Test: `scripts/wave23-ci-a11y-perf-test.mjs`.

## Honesty rules added (over Wave 13 shard/claim depth)

- Evidence is bound to the exact commit it measured. A PASS on
  another SHA is `WRONG_COMMIT`, on an uncommitted tree is
  `DIRTY_TREE`, and past the freshness window is
  `STALE_EVIDENCE` — none of them may claim the current head
  passed. Incomplete provenance (commit / clean flag / runner /
  timestamp / verdict) is `UNMEASURED`; an unprobed clean state
  is never assumed clean. Future timestamps are `INVALID`.
- a11y coverage keeps its denominator: surfaces × evidence kinds
  (automated static, keyboard, screen reader, 200% zoom, reduced
  motion). Untested cells are `UNMEASURED` and named; automated
  evidence fills only its own cell and never stands in for
  manual kinds. "0 violations" on part of the matrix is
  `PARTIAL_UNMEASURED`, not "accessible".
- A perf delta is a regression/improvement only under matched
  conditions (device class, profile, network throttle, build
  type) and past the noise band. Mismatched or unrecorded
  conditions are `INCOMPARABLE`, a missing baseline is
  `UNMEASURED`, and a delta inside the band is
  `NO_MEASURED_CHANGE` — neither faster nor regressed. Bundle
  bytes remain measured bytes, not runtime performance.

## Proposed workflow diff (prep only, NOT APPLIED)

Target: `.github/workflows/workforce-ci.yml` —

- Least-privilege `permissions: contents: read` (a test-only
  gate needs no write token).
- Job `timeout-minutes` so a hung suite fails named instead of
  running to the platform limit.
- Evidence provenance emitted with the sweep JSON (commit SHA,
  clean-tree flag, runner, timestamp) so a green result is bound
  to the exact head it measured; stale / dirty-tree /
  wrong-commit evidence never counts as a head pass.
- Keep the Wave 13 prep items: sharded
  `node scripts/run-all-tests.mjs --require-dist --shard k/n`
  after build, `node scripts/bundle-budget.mjs` at the strictest
  ceilings (precache 680, largest world chunk 160, world chunk
  count 76 gzip KB/count; no env override in CI), and the static
  a11y step labelled static-only (rendered contrast/focus and
  LCP/INP/CLS stay `UNMEASURED` without a browser job).

Development branch only; no deploy step, no auto-merge, no
secrets, no main / PR #1 / production. No step in this lane
applies, pushes, or merges anything.
