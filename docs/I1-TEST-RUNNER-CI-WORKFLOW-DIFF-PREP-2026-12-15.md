# I1 — Test-runner CI workflow diff prep (doc only, 2026-12-15)

Status: PREPARED, NOT APPLIED. No workflow file was changed in this
lane, and nothing was pushed. Applying the diff below touches
`.github/workflows/`, so it needs Daniel's explicit go-ahead as its
own step (workflow changes are never a silent side effect).

## Why

- `scripts/run-all-tests.mjs` (lane 09) discovers every
  `scripts/*-test.mjs` / `*-tests.mjs` harness, runs each in its own
  Node process, and fails on exit != 0, a timeout, a printed FAIL
  line, an `N FAILED` summary, or an `x/y passed` summary with
  x < y. `npm test` already points at it; `npm run check` runs it
  with `--require-dist` after a build.
- CI does not use it yet. `.github/workflows/workforce-ci.yml` runs
  tsc + build + 7 workforce suites + route-smoke, and
  `.github/workflows/work-ledger.yml` runs build + the F4 harness on
  Ledger paths. Every other suite is therefore UNMEASURED in CI —
  not passed, not failed, unmeasured. That gap is the whole point
  of this prep.

## Proposed diff (exact, for review — do not apply without approval)

Only `workforce-ci.yml` changes. `work-ledger.yml` stays as the
path-scoped Ledger gate (it also carries the Ledger secret scan).

```diff
--- a/.github/workflows/workforce-ci.yml
+++ b/.github/workflows/workforce-ci.yml
@@
       - name: Build (vite build)
         run: npm run build
-      - name: Workforce test harnesses
-        run: |
-          node scripts/workforce-tribes-test.mjs
-          node scripts/workforce-registry-test.mjs
-          node scripts/workforce-capability-test.mjs
-          node scripts/workforce-mission-test.mjs
-          node scripts/workforce-builder-test.mjs
-          node scripts/workforce-knowledge-test.mjs
-          node scripts/workforce-browser-test.mjs
-      - name: Route smoke test
-        run: node scripts/route-smoke-test.mjs
+      - name: Full test sweep (unified runner)
+        # Discovers every scripts/*-test(s).mjs suite (the 7
+        # workforce suites and route-smoke included) and runs
+        # each in its own process. --require-dist: the build
+        # step above produced dist/, so route-smoke must run —
+        # a missing dist is a FAILURE here, never a silent
+        # SKIPPED-UNMEASURED. A printed FAIL fails the suite
+        # even on exit 0.
+        run: node scripts/run-all-tests.mjs --require-dist --json test-sweep-results.json
+      - name: Upload sweep results
+        if: always()
+        uses: actions/upload-artifact@v4
+        with:
+          name: test-sweep-results
+          path: test-sweep-results.json
+          if-no-files-found: ignore
```

## Preconditions before applying

1. Run the full sweep locally first (`npm run build` then
   `node scripts/run-all-tests.mjs --require-dist`) and record the
   result at a named commit. Suites that are red locally will be
   red in CI; fix or explicitly park them first — do not land a
   knowingly red gate and call it coverage.
2. Measure sweep wall-clock. It is UNMEASURED today (no full local
   run on record in this lane). If it exceeds a sane CI budget,
   shard by `--only <substr>` into parallel jobs instead of
   raising timeouts blindly; the runner's per-suite default
   timeout is 180s.
3. Confirm no suite needs network, secrets, or a live provider.
   Any suite that does must report NOT_CONNECTED / NO_DATA
   honestly in CI, never fail-or-pass on a missing key. This lane
   did not audit all suites for network use — that audit is part
   of applying, not assumed here.
4. No root `package-lock.json` is tracked, so CI keeps
   `npm install --no-audit --no-fund` (existing comment in the
   workflow). Unchanged by this diff.

## What this diff does NOT do

- No auto-merge, no deploy, no main, no production, no secrets.
  Triggers stay `development` push / PR to `development`.
- No suite is deleted, renamed, or weakened; the runner discovers
  suites from the filesystem, so a new suite is covered the day it
  lands.
- `work-ledger.yml` is untouched; its path-scoped gate and secret
  scan keep running alongside.

## Verification after applying (future lane, with approval)

- Push to `development` only with Daniel's tap; watch the
  `workforce-ci` run to completion; a red sweep blocks review
  (existing doctrine: red checks = not reviewable).
- Compare the uploaded `test-sweep-results.json` suite count
  against `node scripts/run-all-tests.mjs --list` at the same
  commit — they must match exactly.
- Rollback is reverting the one workflow commit; no code depends
  on the CI shape.

## Parked

Daniel's approval to apply + push the workflow change; the local
full-sweep measurement (precondition 1–2); the per-suite
network/secrets audit (precondition 3).

## Wave9 update (2026-12-15, base e2056f6) — still PREPARED, NOT APPLIED

The runner now supports deterministic sharding, so the proposed
CI step can run as parallel jobs instead of one long sweep
(shards are disjoint; union = full discovered list, fixture-
tested in `scripts/wave9-test-ci-a11y-perf-test.mjs`):

```yaml
  gates:
    strategy:
      fail-fast: false
      matrix:
        shard: ['1/3', '2/3', '3/3']
    steps:
      # ... checkout / setup-node / install / tsc / build as today ...
      - name: Full test sweep shard ${{ matrix.shard }}
        run: node scripts/run-all-tests.mjs --require-dist --shard ${{ matrix.shard }} --json test-sweep-${{ strategy.job-index }}.json
      - name: A11y suite
        run: npm run test:a11y
      - name: Bundle budget (measured bytes only)
        run: node scripts/bundle-budget.mjs --json
```

Notes for whoever applies this (with Daniel's explicit go-ahead):

- A silent suite, a `0/0 passed` suite, and `FAILED:`/`ERROR:`
  lines on exit 0 now FAIL the runner — a green shard means
  every suite printed pass evidence, not merely exited 0.
- Unknown runner flags are a usage error, so a typo in the
  workflow fails loudly instead of silently dropping a gate.
- `bundle-budget` also fails on byte-identical duplicate JS/CSS
  chunks; its brotli/world-chunk metrics are REPORT-ONLY until a
  measured baseline sets ceilings. Runtime perf stays UNMEASURED.
- Preconditions 1–3 above still stand: local full-sweep result
  at a named commit, wall-clock measurement (the runner now
  prints total + slowest suites), and the per-suite network
  audit (60 suites mention fetch/URLs, mostly mocks — live-
  network dependence is UNVERIFIED, not assumed absent).
