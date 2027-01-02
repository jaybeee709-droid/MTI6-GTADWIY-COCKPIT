# Lane D cycle3 — full re-sweep + bundle step 4/5 audit (2027-01-02, base b21f7fa)

Report + test only. **No `vite.config.ts` edit, no ceiling raised, no
src edit.** New files: this doc +
`scripts/bundle-step45-audit-20270102-test.mjs` (24/24 PASS with
dist, 19/19 config-only without dist, both in lane).
Execution DISABLED throughout.

## 1. Full re-sweep — projection 892/48/941 is stale; measured below

Projection came from `docs/SWEEP-LANED2-2027-01-01.md` (828+64 fixed,
941 discovered, route-smoke skipped-unmeasured). Since then cycles
landed many suites: `--list` at b21f7fa discovers **1037**, not 941,
so 892/48 cannot be confirmed or refuted as stated — the denominator
moved +96. This lane ran the full sweep anyway, one sequential heavy
job (no build running at start; `/tmp` 488M free but TMPDIR put under
workspace; memory tight, so no parallel shards):

- Command: `TMPDIR=<workspace>/laned-tmp node scripts/run-all-tests.mjs
  --require-dist --json <workspace>/laned-tmp/sweep.json`
- `dist/` copied (13 MB, gitignored) from cycle3 `integrate` at the
  same base b21f7fa, so route-smoke is measured, not
  skipped-unmeasured. Caveat: dist provenance is integrate's build at
  b21f7fa (index.html 2027-01-02 06:13 UTC), not a fresh lane build;
  a fresh-build sweep remains integrator-owed.
- Slot/profile: local lane worktree, no browser, no profile —
  headless Node suites only; this is not a 360px/preview mount check.

**Measured: 950 passed / 87 failed / 0 skipped-unmeasured / 1037
discovered, 502s wall-clock, exit 1.** Route-smoke PASS (18s,
slowest suite) against the copied dist. Failure decomposition
(48+27+4+2+6 = 87, exact):

- **48 = the entire Jan 1 remaining-48 list, all still failing, none
  fixed by intervening cycles** (a11y ratchets, honesty/counts,
  UI/shell pins, logic/evidence — list in SWEEP-LANED2 doc).
- **27 provider-sweep suites** (sweeps 1–28 era incl. 26/27/28
  Jan 2): `zero names already in src` — names integrated/profiled
  elsewhere since sweep time; same class as Jan 1 group 2, needs
  exact integrated-dupe lists pinned per suite, rows unchanged.
- **4 earning-sweep suites**: same integrated-dupe class
  (e.g. earning-apps: Getaround, Jiji, Gumtree, Kleinanzeigen).
- **2 importer-map stale**: an-consumers-audit, renderer-paint —
  universal-connector-registry importer table lags live grep
  (profiles batches 16–33, sweeps 13–30 not in table).
- **6 suite-count pins**: gap-audit-completion, gap-fill-20270101,
  i2-sweep-definition, test-hardening-adopt, wave41-docs-census,
  preview-browser-depth — all pin/banner 941 vs derived 1037 at
  base. (This lane added its test mid-sweep, so their messages read
  derived=1038; verdicts are unchanged — 941 ≠ 1037 already.)
  Integrator re-pins 941 -> measured-at-integration in the same
  commit that lands new suites, per runner rule.

So the honest successor to "892/48/941 projected" is
**950/87/1037 measured at b21f7fa**, with the +39 failures fully
grouped above and no silent/skipped suites.

Note: this lane's new test adds one suite, so discovered becomes
**1038** after this commit. Exact-count pins elsewhere were NOT
edited (doc/test-only lane) — integrator re-pins in the integration
commit per the runner header rule, citing the measured count then.

## 2. Bundle baseline measured on the copied b21f7fa dist

`bundle-budget.mjs --json` + `bundle-rootcause-test.mjs` (PASS,
report-only) + the new audit test, all on the same dist:

| metric (gzip KB) | measured | ceiling | state |
|---|---:|---:|---|
| entry | 446.7 | 665 | WITHIN |
| totalJs | 2632.2 | 1680 | OVER (pre-existing) |
| totalCss | 17.9 | 16 | OVER (pre-existing) |
| largestChunk | 446.7 | 665 | WITHIN |
| walletconnect | 565.6 | 665 | WITHIN |
| precache (quoted) | 464.8 | 680 | WITHIN, under-reports boot |
| largestWorld | 273.2 (`world-group-11`) | 160 | OVER (pre-existing) |
| worldChunks | 66 | 76 | WITHIN (headroom 10) |

- Boot static closure: **15 chunks, 1248.7 KB gzip** — entry
  static-imports 14 chunks: vendor-react, vendor-icons,
  core-registry, walkthroughs, and **10 hash groups**
  (1, 2, 8, 11, 13, 16, 19, 20, 21, 23). Quoted precache 464.8
  excludes every `world-*` chunk, so it must never be quoted as
  boot/install weight (step 6, honest metric, still owed).
- Circular chunk SCCs: **2**, both group<->group
  (16<->8, 11<->13). jsx provider = `world-vendor-react`
  (step 1 holding), lucide provider = `world-vendor-icons`
  (step 2 holding). Steps 1–2 preconditions for 4/5 are met.
- Hash groups: **18 chunks, 728.2 KB gzip** of totalJs.
  `world-group-11` alone is largestWorld (273.2/160 OVER) and is in
  the boot closure. Walkthroughs (85.3 KB gzip, 18 panels) is also
  in the boot closure despite being lazy panels — its forced rule
  has no entry-reachability guard.
- Root census: 35 `LAZY_GROUP_ROOTS`, 2 dead
  (Gener8/TopCashbackWalkthroughPanel — walkthrough rule matches
  first), 33 effective, hashing into exactly 18 of 24 groups
  (0,1,2,3,4,8,9,10,11,12,13,16,17,19,20,21,22,23 — matches the 18
  dist group chunks exactly). 176 dynamic `import()` sites in src.

## 3. Step 4 — delete hash grouping + guard together (audit/plan)

One commit, one variable, exactly these deletions in
`vite.config.ts`: the `LAZY_GROUP_ROOTS` set, `entryReachableMemo` +
`isEntryReachable`, and the hash branch in `lazyGroupChunk`
(`group-${h % 24}`). Keep, in order: vendor-react, vendor-icons,
core-registry, walkthroughs. Rollup then splits lazy roots on
dynamic-import boundaries; shared deps become Rollup-managed shared
chunks. The new audit test enforces atomicity (all-present or
all-absent) and 0 group chunks post-step.

Why together: deleting grouping alone leaves a dead, order-dependent
memo guard (bug reproduced in `bundle-rootcause-test.mjs`) inviting
reuse; deleting the guard alone makes every root group-hosted
including entry-reachable ones — the Dec 29 mount-break shape.

Expected, to be measured (not claimed): SCCs 2 -> 0 (both are
group<->group; new shared chunks could in principle re-form one —
that is the gate, not an assumption); largestWorld falls (group-11
dissolves); boot closure loses the 10 group chunks but may gain
shared chunks; totalJs roughly flat to up (more per-chunk gzip
dictionary/boilerplate — Dec 19 grouping saved ~124 KB totalJs, so
some give-back is likely); **worldChunks is the binding ceiling**:
66 now, headroom 10, removing 18 groups but adding up to 33 root
chunks + shared chunks, partially merged back by
`experimentalMinChunkSize: 320000` still in force during step 4.
Net count is genuinely unpredictable pre-build — if it exceeds 76,
stop: that is an owner ceiling ruling, never a silent raise, and
not a reason to keep hash grouping by default.

Same-commit test updates step 4 must carry (they pin pre-step shape
and will fail otherwise — by design):
`scripts/bundle-rootcause-test.mjs` (hash-present + guard-scope
checks) and `scripts/gap-fill-20270101-test.mjs` (hash %24 +
320000 pin). The new audit test needs no edit.

Walkthroughs decision point (separate variable, do NOT fold into
step 4): after step 4, measure whether walkthroughs leaves the boot
closure. If it stays (85.3 KB gzip of lazy panels at boot), dropping
or guarding its rule is its own measured step; core-registry (1.9 KB
gzip, leaf registry, intentionally entry-imported) stays.

## 4. Step 5 — lower minChunkSize stepwise (audit/plan)

Only after step 4 passes its gates. Ladder, one value per build,
never skipping: **320000 -> 120000 -> 60000 -> 0** (0 = remove the
option). Rationale: at 320000 Rollup merges sub-320 KB chunks into
importers, which is what parks shared/lazy code in boot-adjacent
chunks; each rung trades chunk count + gzip boilerplate against
boot weight and lazy purity. The audit test pins the ladder and
forbids lowering while hash grouping lives.

Per-rung expectations to measure: worldChunks rises (76 ceiling is
again binding — a rung that breaches it stops the ladder pending an
owner ruling); boot gzip should fall or hold; totalJs may rise
slightly per rung; largestWorld should not rise. A rung that adds an
SCC, breaks mount, or worsens boot gzip is reverted, not patched
over, and the ladder stops there.

## 5. Measure gates for every step-4/5 build (integrator)

One heavy job at a time; fresh `dist/` per variable; record slot,
store state, profile type for any browser check. In order:

1. `npm run build` exit 0 (tsc + vite).
2. `node scripts/bundle-budget.mjs --json` — ceilings unraised;
   pre-existing OVERs (totalJs, css, largestWorld) judged as
   delta-vs-baseline above, never quoted WITHIN; any *new* OVER
   (entry, precache, worldChunks) = revert/stop.
3. `node scripts/bundle-rootcause-test.mjs` (+ `--strict` report):
   SCC count must not rise (step 4 target 0), jsx provider stays
   vendor-react, lucide stays vendor-icons, boot gzip recorded.
4. `node scripts/bundle-step45-audit-20270102-test.mjs` PASS
   (atomicity, ladder, ceilings, 0 group chunks post-step-4).
5. Route-smoke on the new dist (mount evidence, not browser proof),
   then 360px + preview mount in a named slot/fresh profile before
   anything is called live — preview still behind its deploy wall
   unauthenticated; never claim live from a local build.
6. Full sweep re-run at integration (discovered re-pinned then).

Forbidden throughout: raising any ceiling, new hash/group count,
more `LAZY_GROUP_ROOTS`, lowering minChunkSize before step 4,
quoting precache/entry WITHIN as boot weight, smoke PASS as mount
proof.

## 6. Owed / not done here

- Step 4 and each step-5 rung: integrator builds + gates above.
  Not attempted in this lane (prefer report+test; a config edit
  without a measured build+mount in-lane would risk the mount).
- Fresh-build full sweep + 360px/preview mount (dist here was
  integrate's b21f7fa build; no browser in this lane).
- Suite-count re-pin after this lane's +1 test (1037 -> 1038).
- Step 6 honest boot/precache metric; step 7 content trim
  (owner-ruled) — chunking alone cannot close totalJs 2632/1680.
