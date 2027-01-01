> REPLAY 2027-01-01 onto c27e294: dated Dec 30 history only; measurements/pins superseded, recount before citing.

# Bundle root cause — circular chunks / `reading 'jsx'` (Bot29/30, Dec 30, 2026)

Analysis + safe trim plan only. **No config edit in this lane.**
Files: this doc + `scripts/bundle-rootcause-test.mjs` (read-only guard).
Prior attempt: `docs/BUNDLE-TRIM-2026-12-29.md` (Lane G) — every variant
(minChunkSize 320000→120000, +27 lazy roots, roots minus
StartMenu/LogoSplash) broke route-smoke mount with
`Cannot read properties of undefined (reading 'jsx')`; reverting
`vite.config.ts` restored smoke. Ceilings were not raised and still
must not be: entry 665, totalJs 1680, css 16, largestWorld 160,
precache 680, worldChunks 76 (gzip KB).

## Measured evidence (local `dist/` in this worktree, Dec 30/31 build)

`node scripts/bundle-budget.mjs`: entry 546.7/665 WITHIN,
totalJs 2474.5/1680 **OVER +794.5**, css 17.9/16 OVER,
largestWorld 272.5/160 OVER, precache 564.7/680 "WITHIN",
worldChunks 53/76. `node scripts/bundle-rootcause-test.mjs` adds what
the budget script cannot see:

- **2 circular static chunk pairs already ship in the current build:**
  `world-group-16 <-> world-group-8` and
  `world-group-11 <-> world-group-13` (mutual static `import`s).
  The current build passes smoke by init-order luck, not by safety.
- **React + `react/jsx-runtime` live in `world-group-20`** (the hash
  group of FlashLoanPanel + WorldEngineMapPanel), not in the entry
  and not in a vendor chunk. 46 chunks static-import from group-20;
  the entry imports `{r, j, …}` (`j` = jsx) from it.
- **The "lazy" groups are boot code.** The entry static-imports 12
  chunks (group-1/2/8/11/13/16/19/20/21/23, walkthroughs,
  core-registry). Boot static closure = 13 chunks, **1307 KB gzip JS**
  — the same set `dist/index.html` modulepreloads and the PWA
  precaches. bundle-budget's precache metric (564.7) excludes every
  `world-*` chunk unconditionally, so it under-reports real boot /
  precache weight by ~740 KB gzip. Entry 546.7 "WITHIN" is true of
  the entry file only; the shell the phone downloads is ~1307.
- `world-walkthroughs` (521 KB raw) is entry-imported even though the
  18 `*WalkthroughPanel` modules are only statically imported by the
  lazy EarningsWorld. Entry imports shared symbols from it — shared
  dependencies were assigned into the walkthrough chunk.
- `world-group-11` is the 272.5 KB largestWorld: hash-mates
  LandmarkWindows + LiveFeedsPanel + TribeArenaPanel + GtadwiyWorld
  (Gener8WalkthroughPanel hashes there too but the walkthrough rule
  wins first — its LAZY_GROUP_ROOTS entry is dead, as is
  TopCashbackWalkthroughPanel's) plus whatever shared code Rollup /
  minChunk merging parked there. The entry static-imports a long
  symbol list from group-11.

Hash names above are this build's; the structure is the finding.

## Root cause

Four compounding defects in `manualChunks` (`lazyGroupChunk`) +
`experimentalMinChunkSize: 320000`. None is a source bug in a panel.

1. **The guard covers the root, not the chunk.**
   `isEntryReachable` only proves the lazy *root module* is not
   statically reachable from the entry. It says nothing about the
   root's dependencies. Shared dependencies (React, jsx-runtime,
   lucide icons, registries, data modules) have no dedicated chunk,
   so Rollup's manual-chunk dependency handling and/or
   `experimentalMinChunkSize` merging assigns each shared module to
   one arbitrary group/walkthrough chunk. Every other user of that
   module — including the entry — must then static-import that
   "lazy" group. That is how React ended up in group-20 and how
   10 of 24 hash groups became boot chunks. (Which of the two
   mechanisms parked each shared module is UNPROVEN per-module; the
   outcome is measured above either way.)
2. **Two forced rules have no guard at all.** `core-registry`
   (principal/angel registry) and `walkthroughs` (any
   `*WalkthroughPanel` in src) are assigned unconditionally, before
   the guarded rule. core-registry happens to be a true leaf today
   (0 static imports — the one healthy forced chunk). walkthroughs
   is not: it absorbed shared code and became boot weight.
3. **Hash grouping creates cross-edges between unrelated roots.**
   Group-mates are chosen by `hash(basename) % 24`, so a group's
   dependency closure routinely points into other groups, and
   another group's closure points back — the two measured SCCs.
   Adding roots (Lane G +27) or lowering minChunkSize reshuffles
   which group hosts which shared module and which SCCs form. That
   is why *every* Lane G variant broke and why reverting "fixed" it:
   the current assignment is one lucky draw, not a safe structure.
4. **`isEntryReachable` memoization is order-dependent (latent).**
   The shared memo caches results computed under a `seen` set that
   pruned a cycle edge. Reproduced in the test script with the same
   algorithm: querying root R first memoizes N=false even though N
   is entry-reachable; a later query for N as a lazy root returns
   the false memo and groups an entry-reachable module into a lazy
   chunk. Whether this fired in the Dec 29 builds is UNPROVEN; it
   makes the guard unreliable exactly in the cyclic graphs this
   codebase has. (Also note WorldEngineMapPanel is both statically
   imported by EarningsWorld and dynamically by app-worlds — mixed
   roots are where this class of bug bites.)

### Why the error reads `undefined (reading 'jsx')`

`react/jsx-runtime` is CommonJS. In the bundle it becomes a namespace
object (`{jsx, jsxs, Fragment}`) assigned when its host chunk
initializes; importers read `.jsx` off that namespace (minified
`j`). In a circular chunk pair, one side's top-level code can run
before the provider side has assigned the namespace, so the read is
`undefined.jsx`. JSX inside component bodies would survive (it runs
at render, after init); top-level JSX / element constants / registry
spreads at module scope are what detonate during init. Route-smoke
amplifies this: it re-bundles entry+chunks into one esbuild IIFE
(jsdom cannot run module scripts), and esbuild's flattening of a
chunk cycle has its own init order — so the Dec 29 failure is
proven for smoke, and *plausible but UNPROVEN* for native-ESM
browser mount. Either way an SCC whose provider hosts jsx-runtime
is a white-screen waiting for the next reshuffle; treat zero SCCs
as the requirement, and verify mount in a real browser/preview too,
not smoke alone.

### Why no chunking change closes totalJs

totalJs is content weight (catalog/registry data in-bundle, star
avatar base64, hls.js), +794.5 over today. Chunking only moves bytes
between files and trades gzip dictionaries. Lane G's owner options
(lazy-fetched catalog JSON, avatar .webp assets, hls external/CDN,
CSS consolidation) remain the only paths to 1680 and still need
owner rulings. Do not re-attempt trim-by-regrouping expecting a
totalJs win.

## Safe trim plan (future lanes, one variable at a time)

Each step: build → `bundle-budget.mjs --json` →
`bundle-rootcause-test.mjs` (watch SCC count / jsx provider / boot
gzip) → route-smoke → 360px + real preview mount → keep or revert
that single step. Ceilings never raised; a step that adds an SCC or
breaks mount is reverted, not patched over.

0. **Baseline freeze.** Record current numbers (above) + SCC list.
   `--strict` mode of the guard currently FAILS on purpose (2 SCCs,
   jsx provider = group-20, boot 1307 > 680); it is the finish line
   for steps 1–3, not a gate to silence.
1. **Dedicated leaf vendor chunk first.** manualChunks rule, checked
   before all others: `node_modules/react`, `react-dom`,
   `react/jsx-runtime`, `scheduler` → `vendor-react` (consider
   zustand with it; measure). It is a true leaf (imports nothing
   from src), so it cannot join an SCC, and jsx can never again be
   hosted by a hash group. Expected: totalJs ~flat, boot ~flat
   (already boot), group-20 shrinks to its actual roots. This step
   alone removes the `reading 'jsx'` failure mode.
2. **Shared-code leaf chunks next, same pattern:** lucide-react
   icons → `vendor-icons` if measurement shows icons parked in
   groups/walkthroughs (entry imports symbols from walkthroughs
   today). Keep core-registry as-is (proven leaf). Do NOT create
   shared chunks out of src data modules until step 3 shows where
   they land naturally — src modules can import each other cyclically.
3. **Remove hash grouping; let Rollup split on dynamic-import
   boundaries**, then lower `experimentalMinChunkSize` stepwise
   320000 → 120000 → 60000 → 0, measuring each. Natural lazy chunks
   + shared chunks follow the real graph; SCCs then only exist if
   the *source* graph cycles, which the guard will name. Watch
   worldChunks ≤ 76 and largestWorld (group-11's 272.5 should
   dissolve into its real roots + shared chunks). If chunk count
   blows the ceiling, the honest lever is grouping by *measured
   dependency closure* (roots whose closures don't cross), never
   by basename hash. Keep the walkthroughs rule only if it stays
   out of the boot closure after steps 1–2; otherwise drop it and
   let EarningsWorld's lazy boundary own those panels (converting
   EarningsWorld's static walkthrough imports to `lazy()` is a
   separate src lane, load-timing only).
4. **Fix the guard or delete it.** If any manual grouping survives
   step 3, replace `isEntryReachable` with a one-time forward
   reachability set computed from the entry over static importers
   (no per-query memo under a `seen` set), and apply it to *every*
   forced rule, not just hash roots.
5. **Fix the measurement.** bundle-budget precache must count the
   boot closure (entry + modulepreloads in dist/index.html), which
   is what the service worker precaches. Until then, quote boot
   gzip from the rootcause guard alongside precache. (Separate lane;
   ceiling change, if any, is an owner ruling — the honest number
   is ~1307, not 565.)
6. **Only then, content trim for totalJs/css** per Lane G owner
   options (catalog JSON lazy fetch, avatar assets, hls, CSS
   audit), each behind its ruling. Chunking steps 1–3 buy safety
   and largestWorld/boot honesty; they do not buy totalJs.

### Explicitly do not

- Do not add more roots to `LAZY_GROUP_ROOTS`, change the hash, or
  change group count — that is re-rolling the SCC dice.
- Do not lower minChunkSize before step 1 (Lane G proved the
  combination detonates; jsx must be leaf-hosted first).
- Do not raise ceilings, and do not quote entry/precache WITHIN
  without the boot-closure number.
- Do not treat smoke PASS as browser proof (esbuild IIFE ≠ native
  ESM init order), nor smoke FAIL alone as proven white-screen.

## Verification owed (integrator)

- This lane: `node scripts/bundle-rootcause-test.mjs` PASS
  (report-only dist findings); `--strict` FAIL with the 3 named
  findings — expected until steps 1–3 land.
- No build was run in this lane and no config/src file was touched;
  dist numbers are from the worktree's existing local build.
- Future trim lane must show, per step: budget JSON delta, SCC
  count, jsx provider chunk, boot gzip, smoke result, 360px /
  preview mount. `--strict` PASS is required before any regrouping
  is called safe.
