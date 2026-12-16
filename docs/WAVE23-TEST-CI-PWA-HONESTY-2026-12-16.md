# Wave 23 — Test runner / CI diff prep / a11y-perf / bundle / PWA-offline honesty

Base a237276 (Waves 10–13 integration). New pure module
`src/test-ci-pwa-gates.ts`; no screens, workflows, storage,
network, or execution touched. Execution DISABLED.

## CI workflow diff — PREP ONLY, NOT APPLIED

`proposeCiWorkflowDiff23()` returns this proposal as data
(`applied: false`, `requiresOwnerYes: true`). `.github/workflows/`
is NOT edited in this lane; applying it needs Daniel's specific
yes, like push/main/PR #1/production.

Proposed new full-sweep workflow (development branch only):

```yaml
name: Full test sweep (PREP — not applied)
on:
  push: { branches: [development] }
  pull_request: { branches: [development] }
jobs:
  sweep:
    runs-on: ubuntu-latest
    strategy:
      matrix: { shard: ["1/4", "2/4", "3/4", "4/4"] }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "24" }
      - run: npm install --no-audit --no-fund
      - run: npx tsc --noEmit
      - run: npm run build
      - run: node scripts/run-all-tests.mjs --require-dist --shard ${{ matrix.shard }}
      - run: node scripts/bundle-budget.mjs
      - run: npm run test:a11y
```

Exclusions: no deploy step, no main, no PR #1 merge, no
production, no secrets, no account creation, no money, no
auto-merge. Shards must be disjoint with union = full discovered
suite list; a missing shard is UNMEASURED suites, not a pass.

## Verdict logic

- **Test-run evidence:** `classifyTestRunEvidence()` — complete
  only when passed+failed+skipped accounts for every discovered
  suite; skipped = UNMEASURED (not passed), unaccounted suites
  named, zero-discovered/over-count/missing counts INVALID.
- **a11y/perf:** `classifyA11yPerfClaim23()` — static checks prove
  static properties only; rendered contrast/focus and LCP/INP/CLS
  stay UNMEASURED without a browser run; bundle bytes are not
  runtime perf.
- **Bundle:** `classifyBundleEvidence()` — strictest ceilings
  (entry 665, precache JS/CSS 680, largest world chunk 160,
  world chunk count 76) pinned against `scripts/bundle-budget.mjs`;
  a raised ceiling is INVALID (never raise to pass), a missing
  measurement is UNMEASURED (not within budget, not zero),
  over-ceiling is OVER_BUDGET with the metric named.
- **PWA/offline:** `classifyPwaOfflineClaim()` — manifest/install
  prompt/registration are not offline-readiness or "installed";
  only controlling worker + measured precache claims the shell
  opens offline; a waiting update means the old shell is running;
  cache freshness without attestation is UNKNOWN (future
  attestation INVALID, past window STALE); offline "will sync
  later" is refused NOT_QUEUED — no offline write queue exists.

Test: `scripts/wave23-test-ci-pwa-test.mjs`.
No push/main/PR #1/production/money/secrets/accounts.
