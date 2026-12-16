# Wave 13 — CI workflow diff PREP (2026-12-15)

> **NOT APPLIED.** This is a diff proposal only. Nothing under
> `.github/workflows/` was changed by Wave 13. Applying it needs
> Daniel's specific yes, like push / main / PR #1 / production.
> Execution stays DISABLED; no deploy, no secrets, no auto-merge.

## Why

The unified runner (`scripts/run-all-tests.mjs`) already supports
`--shard k/n`, `--require-dist`, and honest verdicts
(SKIPPED-UNMEASURED is never a pass). CI does not yet use the
sharding or the bundle ceiling gate, so a full sweep in CI is
either slow or partial — and a partial sweep reported as green
would be UNMEASURED suites wearing a pass label.
`src/ci-gate-depth.ts` pins the verdict logic: shards must be
disjoint, union must equal the discovered list, skipped-unmeasured
blocks COMPLETE_PASS.

## Proposed diff (prep only)

Target: `.github/workflows/workforce-ci.yml` (development branch
only, existing triggers unchanged). Add after the build step:

```yaml
  sweep-shards:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '24'
      - run: npm install --no-audit --no-fund
      - run: npm run build
      - run: node scripts/run-all-tests.mjs --require-dist --shard ${{ matrix.shard }}/4
      - run: node scripts/bundle-budget.mjs
      - run: npm run test:a11y
```

Notes for whoever applies it (after Daniel's yes):

- `bundle-budget.mjs` runs with **no** `MTI6_BUDGET_*` env
  override in CI, so the strictest ceilings in force apply
  exactly: precache JS/CSS 680, largest world chunk 160, world
  chunk count 76 (gzip KB / count), entry/largest/walletconnect
  665, total JS 1680, total CSS 16. Never raise a ceiling in CI
  to go green.
- `test:a11y` is static source checks. Rendered contrast, focus
  order, LCP/INP/CLS stay **UNMEASURED** until a browser job
  exists; the workflow must not claim them.
- A missing/failed shard fails the gate: coverage is the union
  of all four shards, and SKIPPED-UNMEASURED is not passed.
- No deploy step, no main, no PR #1, no production, no secrets.
