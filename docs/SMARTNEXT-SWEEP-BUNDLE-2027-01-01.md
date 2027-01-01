# Smart-next Lane D — sweep / bundle / gaps audit (2027-01-01, base de58e6f)

Audit + model only. No shared edits, no config edit, no build/sweep run
(integrator), no commit. Files: `src/gap-fill-20270101.ts` (dated pins +
validator, imports nothing), `scripts/gap-fill-20270101-test.mjs`
(recounts pins against live catalogs, 37/37 PASS), this doc.
DISCOVERED only; connected/live 0; execution DISABLED.

## 1. Sweep counts — 1430 claimed is TRUE, 830 is stale

Provider sweeps 1–12 recounted row-by-row (actual exported rows, not
headers): 128+123+77+139+123+107+133 = **830** (sweep7 era), then
+121+119+120+120+120 = **1430**. All 1,430 names unique across the 12
files (0 duplicates). The 1430 claim in `provider-sweep12-20270101.ts`
and the replay headers holds.

Stale 830 pins still in tree (historical snapshots, internally
consistent, never quote as current): `src/connector-matrix-recount2-20261231.ts`
(`sweepProviders!==830`), `src/connector-profiles-batch10.ts`
(`sweepTotal:830`), `src/inventory-batch7-20261231.ts`, plus their tests.
`inventory-fill-*` replay headers already supersede them; a future
recount lane should date-stamp or retire the three pins so no panel
quotes 830 as the sweep total.

Test-suite sweep: `run-all-tests.mjs --list` measured **930 discovered**
at de58e6f and **934 while this lane ran** (parallel lanes landing
suites). `src/gap-audit-completion.ts` still pins
`sweepSuitesDiscovered !== 794` — stale by 136+. Per the runner header
rule, exact-count pins bump in the same commit that adds/removes a
suite; integrator re-pins at integration (recount then, do not copy
930/934 from here).

## 2. Bundle — circular SCC root cause, safe trim ranked safe-first

Re-verified at de58e6f against `vite.config.ts` + `scripts/bundle-budget.mjs`
+ `docs/BUNDLE-ROOTCAUSE-2026-12-30.md` (Dec 30 measurements are dated
history; no dist in this worktree, boot/SCC numbers UNMEASURED here —
integrator build re-measures). Structure unchanged since Dec 30:

- `lazyGroupChunk` guard (`isEntryReachable`) covers the lazy **root**
  only; shared deps (react, jsx-runtime, icons, data) have no dedicated
  chunk, so Rollup + `experimentalMinChunkSize: 320000` park them in
  arbitrary hash groups (`group-${hash % 24}`) / `walkthroughs`.
  Entry then static-imports "lazy" groups = boot weight; cross-edges
  between unrelated group-mates = circular chunk SCCs; a cycle whose
  provider hosts CJS jsx-runtime detonates at init as
  `undefined (reading 'jsx')` (Dec 29 mount break, every regrouping
  variant; current assignment is a lucky draw).
- `core-registry` + `walkthroughs` forced rules have **no**
  entry-reachability guard. Gener8/TopCashbackWalkthroughPanel roots
  are dead (walkthrough rule matches first).
- `isEntryReachable` memo is order-dependent under cycles (fixture in
  `bundle-rootcause-test.mjs`): a cycle-first query memoizes `false`
  for an entry-reachable module.
- Ceilings (gzip KB, never raised): entry 665, totalJs 1680, css 16,
  largestChunk 665, walletconnect 665, precache 680, largestWorld 160,
  worldChunks 76. `bundle-budget` precache excludes every `world-*`
  chunk, under-reporting real boot/precache (Dec 30: 564.7 quoted vs
  ~1307 boot closure). Chunking moves bytes; it does **not** close
  totalJs (content weight).

Trim steps, safe-first (full text + gates in `BUNDLE_TRIM_STEPS`).
One variable per build: build → `bundle-budget --json` →
`bundle-rootcause-test` (SCCs / jsx provider / boot gzip) → route-smoke
→ 360px + preview mount; a step adding an SCC or breaking mount is
reverted, not patched over:

1. **vendor-react leaf** (LOW): first manualChunks rule,
   react/react-dom/jsx-runtime/scheduler → `vendor-react`. True leaf,
   cannot join an SCC; kills the `reading 'jsx'` mode alone.
2. **vendor-icons leaf** (LOW): lucide-react, if measurement shows
   icons parked in groups/walkthroughs. Keep core-registry.
3. **Fix-or-delete the guard** (LOW-MED): one forward reachability set
   from entry, applied to every forced rule; drop/document dead roots.
4. **Drop hash grouping** (MED): Rollup splits on dynamic-import
   boundaries; walkthroughs rule only if it leaves the boot closure.
5. **Lower minChunkSize stepwise** (MED): 320000→120000→60000→0, one
   value per build, only after step 1.
6. **Honest boot metric** (LOW): precache = boot closure (entry +
   modulepreloads); ceiling change itself is an owner ruling.
7. **Content trim** (OWNER): lazy catalog JSON, avatar .webp assets,
   hls external, CSS consolidation — each behind its ruling.

Forbidden: more LAZY_GROUP_ROOTS / new hash / new group count;
lowering minChunkSize before step 1; raising ceilings; quoting
entry/precache WITHIN without boot gzip; smoke PASS as mount proof.

## 3. Camera gap 53 — lawful candidates from existing catalogs: none new

Series: 179 spine → dedupe 129 → gap2 74 → gap3 57 → gap4 **53**
(4 LINK_OUT city/tourist/weather rows; `trafficGapClosed: 0`;
connected/live 0). Every in-repo mention of the 53 is a documented
GAP / enforcement / aggregator row — there is **no lawful traffic row
already in the catalogs waiting to be wired**. Buckets (sum 53, union
test-matched to gap4's list exactly; `CAMERA_GAP_53_BUCKETS`):

- **Aggregator stills, operator-verify (4):** Lesotho, Madagascar,
  Mozambique, Uganda. Catalogue LINK_OUT only with a named public
  operator + official URL; aggregator stills never LIVE.
- **App-only / internal / no public (8):** Bangladesh, Cuba, Haiti,
  Kuwait, Mongolia, North Korea, Qatar, Yemen. Stays GAP; enforcement
  feeds refused, recheck only for a public operator portal.
- **Documented no-public-found (5):** Algeria, Bhutan, Brunei,
  Suriname, Turkmenistan. Dated recheck of the named authority.
- **No operator row in catalogs (36):** Afghanistan … eSwatini (full
  list in model). Hunt national road/weather/port authority public
  cams first (official link-out), then named city/tourist operator.
  UNKNOWN never zero; no scraping, no identity/face/plate tracking.

## 4. Property gap 70 — 54 already filled in-repo, counts not folded

Base `property-platforms`: **326 = wired 0 + catalog 249 + faded 7 +
gap 70** (Africa 40, LatAm 12, APAC 8, Oceania 7, Middle East 2,
Europe 1). Regional fill modules already in-repo (africa/latam/apac/
europe/me/oceania, all validators clean) cover **54 of the 70** gap
countries, but base counts were never folded — integrator folds,
never sums both series (326 + fills would double-count).

- **Remaining original gaps (16):** Burundi, Cape Verde, Comoros,
  Equatorial Guinea, Eritrea, Eswatini, Guinea-Bissau, Lesotho,
  Seychelles, South Sudan, Haiti, Suriname, Afghanistan, North Korea,
  Timor-Leste, Kiribati.
- **Unmapped-entity gaps the base never counted (21):** Europe
  microstates 3 (Liechtenstein, San Marino, Vatican City), Oceania
  entities 11, LatAm 7 — add as GAP slots at fold time, do not hide.
- **Discrepancy flagged:** `property-me-fill` counts `gapBefore: 3`
  vs base Middle East gap **2**. Recount at fold; do not average.
- Lawful fill candidates (official links only, no scraping, no
  listings/prices held, DISCOVERED): already-catalogued Global portals
  (Properstar, ListGlobally, Mansion Global, Christie's/Sotheby's
  Intl) referenced as LINK_OUT for remaining countries; named
  single-agency official sites noted in fill rows (e.g. Pam Golding
  Eswatini); government housing/land notices + local classifieds for
  customary-tenure entities; NZ/French-overseas portal sections for
  Niue / Wallis and Futuna. Terms re-read on the official site before
  any wiring; wired stays honestly 0.

## Verification

- `node scripts/gap-fill-20270101-test.mjs` — **37/37 PASS** (sweep
  rows per file + uniqueness, stale-pin presence, ceilings unraised,
  vite shape, camera bucket union = gap4 list, property partition +
  fills + remaining/unmapped recount, ME discrepancy).
- NOT run (integrator, heavy): full build, full sweep, route-smoke,
  bundle-budget/rootcause on a fresh dist, 360px/preview mount.
- Owed at integration: re-pin suite count (794 → measured), fold
  property fill counts (resolve ME 2-vs-3), retire/date-stamp 830
  pins, bundle trim step 1 as its own build+verify cycle.
