# Bundle step 4 — owner ceiling options (2027-01-02, HELD)

Audit only. **No `vite.config.ts` edit is integrated by this doc, no
ceiling is raised here, and step 4 stays HELD until the owner taps
one of the three options below.** Execution DISABLED throughout.

## Where the numbers come from (verified in-tree)

- Step 4 measured build: cycle4 `lanec` commit **`791da1c`**
  ("hash grouping+guard deleted together, SCC 2->0 largestWorld
  159.5/160 boot 781.7 smoke 92/92"), base `c6a8123`, local lane
  worktree, no browser/profile, one build per variable. Full table
  is in that commit's `scripts/bundle-step45-audit-20270102-test.mjs`
  header and `vite.config.ts` comments.
- Baseline (current shape): `docs/BUNDLE-STEP45-SWEEP-2027-01-02.md`
  section 2, measured on the `b21f7fa` dist.
- Step 4 is **not** in integrate HEAD `306a6c9` (checked:
  `791da1c` is not an ancestor; integrate `vite.config.ts` still has
  `LAZY_GROUP_ROOTS` + `lazyGroupChunk` + `experimentalMinChunkSize:
  320000`). Ceilings live in `scripts/bundle-budget.mjs`
  (entry 665, totalJs 1680, largestWorld 160, worldChunks **76**).
- Caveat: baseline dist (`b21f7fa`) and step-4 build (base
  `c6a8123`) are not the `306a6c9` tree. Content landed since, so
  whichever option is picked, the integrator re-measures on the
  integration tree before anything is called done. Numbers below
  are the measured lane numbers, not a promise for `306a6c9`.

## Measured: current vs step 4 (gzip KB unless count)

| metric | current (hash grouping) | ceiling | step 4 (grouping+guard deleted) | state after step 4 |
|---|---:|---:|---:|---|
| boot static closure | 1248.7 (15 chunks) | — (no honest ceiling yet, step 6 owed) | **781.7 (5 chunks)** | **−467.0 (−37%)** |
| circular chunk SCCs | 2 (group<->group) | 0 target | **0** | fixed |
| largestWorld | 273.2 (`world-group-11`) | 160 | **159.5** | OVER → WITHIN, only 0.5 headroom |
| worldChunks | 66 | **76** | **86** | WITHIN (headroom 10) → **OVER by 10 (NEW)** |
| entry | 446.7 | 665 | 642.9 | WITHIN, headroom shrinks 218.3 → 22.1 |
| precache (quoted) | 464.8 | 680 | 660.9 | WITHIN, headroom 215.2 → 19.1; still under-reports boot |
| totalJs | 2632.2 | 1680 | 2658.9 | OVER pre-existing, +26.7 worse |
| totalCss | 17.9 | 16 | 17.9 | OVER pre-existing, unchanged |
| group chunks | 18 | — | 0 | hash groups gone |
| route-smoke | — | — | 92/92 | mount evidence only, not browser/360px proof |

Why entry/precache rise while boot falls: deleting the 18 hash
groups stops lazy code hiding in 10 boot-loaded group chunks;
Rollup merges shared code into the entry instead (entry +196.2),
but the phone no longer downloads 10 group chunks (728.2 KB of
hash-group code, 10 of them in boot) just to start. Boot is the
honest start-up weight; entry/precache alone under-report it.

Step 5 ladder was also measured on top of step 4 and does **not**
rescue the chunk count — lowering `experimentalMinChunkSize` only
makes it worse: 320000 → 86 chunks, 120000 → 88, 60000 → 94,
removed → 218 (boot 781.7 → 781.8 / 753.8 / 704.3; totalJs rises
each rung). So `320000` stands in every option below; step 5 stays
stopped unless the owner rules otherwise.

Known integration work if step 4 lands (any option): update
`scripts/bundle-rootcause-test.mjs` + `scripts/gap-fill-20270101-test.mjs`
(they pin pre-step shape and fail by design), re-measure on the
integration tree, route-smoke, then 360px + preview mount in a
named slot/fresh profile before anything is called live (preview
still behind its deploy wall unauthenticated). Walkthroughs chunk
is still in the boot closure — a separate measured decision, not
folded into step 4.

## Option 1 — Raise the worldChunks ceiling, take step 4

Owner ruling: worldChunks ceiling **76 → 96** (86 measured + 10
headroom, the same headroom the current 66/76 has), in
`scripts/bundle-budget.mjs`, in the same integration commit that
lands step 4 from `791da1c`. No other ceiling moves.

- You get: boot 1248.7 → 781.7, SCCs 2 → 0, largestWorld
  273.2 OVER → 159.5 WITHIN, hash grouping gone for good.
- You accept: 86 chunks instead of 66 (more, smaller lazy files;
  each panel loads only its own code instead of its hash-group
  mates), entry headroom down to 22.1 and precache to 19.1,
  largestWorld headroom only 0.5, totalJs +26.7 on an already-OVER
  budget. Those thin headrooms mean the next content batch may
  trip entry/largestWorld and need its own ruling or trim.
- A smaller raise (e.g. 76 → 90, headroom 4) also fits the measured
  86 but will likely need re-raising soon; 96 is the measured-plus-
  same-headroom number. Either number is the owner's tap, not a
  silent raise.
- Risk: low build risk (already measured, smoke 92/92); the risk
  is budget discipline — this is the first ceiling raise, so it is
  recorded as an owner ruling with the measured table above.

## Option 2 — Keep ceiling 76, trim/consolidate chunks first

Hold step 4 until a measured build gets worldChunks from 86 down
to **76 or under** (cut at least 10 chunks; 66 or under restores
today's headroom) with ceilings untouched, then land step 4.

Honest shape of the work (none of this is measured yet — each is
one build per variable, gates per BUNDLE-STEP45-SWEEP section 5):

- Splitting chunks alone moves the count the **wrong** way; this
  option is really consolidate/trim: fewer dynamic-import
  boundaries (merge small lazy panels behind shared entry points),
  or content trim (step 7, owner-ruled) removing lazy roots.
- Raising `experimentalMinChunkSize` above 320000 is the unmeasured
  opposite of the step-5 ladder: it should merge more small chunks
  (count down) but parks more code in importers/entry — entry
  headroom is only 22.1 after step 4, so this may breach entry
  665 or push boot back up. Unknown until built.
- Re-introducing any grouping to cut count risks bringing back the
  group<->group SCCs and boot-loaded group chunks step 4 removes;
  a semantic (non-hash) grouping would need its own audit + mount
  proof, and is not recommended without that.
- Cost: at least one more build/measure cycle, possibly several;
  boot stays 1248.7 and SCCs stay 2 until it lands. No guarantee
  76 is reachable without giving back part of the boot win — if
  the measured attempts cannot reach 76, this option returns to
  the owner as Option 1 vs Option 3 with those numbers attached.

## Option 3 — Hold step 4, keep current bundle

Do nothing: hash grouping + guard stay, ceilings untouched,
`791da1c` stays unintegrated in cycle4 `lanec`.

- You keep: worldChunks 66/76, entry 446.7/665, precache
  464.8/680 — comfortable headroom on the quoted numbers.
- You keep paying: boot 1248.7 across 15 chunks (10 hash groups
  loaded at start), 2 circular SCCs, largestWorld 273.2/160 OVER,
  and the mount-break risk shape the guard exists to prevent.
  Quoted precache 464.8 must never be read as start-up weight.
- Step 4 can be revisited any time; the measured commit does not
  expire, but its numbers will need re-measuring on the then-
  current tree (same caveat as above).

## Recommendation (owner still taps)

Option 1 at **76 → 96**: the boot cut (−467 KB, −37%) and SCC fix
are the real phone win, the chunk-count rise is the known price
of panels loading only their own code, and 96 preserves today's
10-chunk headroom instead of a raise that needs re-raising. The
thin entry/largestWorld headrooms are named above so the next
ruling is not a surprise. Option 2 is the pick only if keeping
every ceiling untouched matters more than the boot win arriving
now; Option 3 keeps the quoted numbers comfortable and the real
boot weight high.

## Owed / not done here

- No vite edit, no ceiling change, no integration, no push in this
  lane — options audit only, from integrate `306a6c9`.
- Re-measure on the integration tree + rootcause/gap-fill test
  updates + route-smoke + 360px/preview mount: integrator, after
  the owner's tap.
- Step 6 honest boot/precache metric and step 7 content trim
  (totalJs 2632→2658.9 vs 1680) remain owed under every option;
  chunking alone cannot close totalJs.
