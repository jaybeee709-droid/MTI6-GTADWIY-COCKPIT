# Bundle trim step 2 — vendor-icons leaf (2027-01-01, Lane E, base aa50353)

Ranked step 2 from `docs/BUNDLE-ROOTCAUSE-2026-12-30.md` /
`docs/SMARTNEXT-SWEEP-BUNDLE-2027-01-01.md` (step 1 vendor-react
shipped in aa50353). One variable only: `lucide-react` →
`vendor-icons` manualChunks rule, checked after vendor-react and
before core-registry/walkthroughs/hash groups. No ceiling raised,
no hash/minChunkSize/root change, no src edit. Execution DISABLED.

## Measured at base (aa50353 dist, integrate tree)

- bundle-budget: entry 510.9/665 WITHIN, precache 529/680 WITHIN,
  totalJs 2598.6/1680 OVER, css 17.9/16 OVER, largestWorld
  273.1/160 OVER, worldChunks 63/76. (Pre-existing overs; chunking
  does not close totalJs/css — content trim is owner-ruled step 7.)
- bundle-rootcause: 2 circular SCCs (group-16<->group-8,
  group-11<->group-13), jsx provider = world-vendor-react (step 1
  holding), boot closure 14 chunks / 1313 KB gzip.
- Step-2 precondition CONFIRMED: lucide runtime
  (Icon/createLucideIcon, the `"lucide"` className merge) is parked
  in `world-walkthroughs` (533.5 KB raw); the entry static-imports
  78 symbols from that "lazy" chunk. 98 unique lucide icons are
  imported across src (85 import sites). lucide-react's own imports
  are only `react` (Icon.js/createLucideIcon.js) + its shared
  utils — so vendor-icons' sole static edge is -> vendor-react, a
  true leaf that cannot join an SCC. zustand checked: no src
  import (only a doc string in gap-fill), not bundled, no rule.

## Scoped verification in this lane (no full build)

- Fixture build (2 icons, same manualChunks rules +
  experimentalMinChunkSize 320000, unminified): `world-vendor-icons`
  3.1 KB, imports only vendor-react; tree-shaking preserved (no
  unused icons pulled through the barrel); manual chunk NOT merged
  away by minChunkSize. This kills the two step-2 failure modes
  (barrel pull-all, small-chunk merge) without a full build.
- `scripts/bundle-rootcause-test.mjs` extended: config check that
  the vendor-icons rule precedes core-registry/walkthroughs; dist
  report now names the lucide runtime provider chunk; `--strict`
  requires it to be `world-vendor-icons-*`. Run in lane: PASS
  (dist UNMEASURED — no dist in lane clone). Run against base
  aa50353 dist: lucide provider correctly reported as
  world-walkthroughs (pre-step-2 state).
- Mount smoke: NOT run on step-2 code — there is no step-2 dist
  until the integrator build. Smoke against the base dist would
  prove nothing about this change, so it is owed, not claimed.

## UNMEASURED — integrator owed on the combined stack

1. Full build, then `bundle-budget.mjs --json`: expect entry ~flat
   or down (icons leave entry/groups/walkthroughs for one leaf),
   totalJs ~flat (bytes move, gzip dictionaries trade),
   worldChunks 63 -> 64 expected (ceiling 76), largestWorld
   unchanged unless group-11 was hosting icons. Any ceiling
   regression = revert this step, do not raise ceilings.
2. `bundle-rootcause-test.mjs`: SCC count must stay <= 2 (this
   step must not add one; removing icons from walkthroughs/groups
   may also drop walkthroughs out of the boot closure — boot gzip
   is the number to watch, 1313 at base). Lucide provider must
   read world-vendor-icons-*. `--strict` still FAILS overall
   until steps 3-5 (SCCs, boot > 680) — expected, not a step-2
   failure.
3. Route-smoke mount + 360px/preview mount on the new dist
   (smoke PASS alone is not browser proof).
4. If walkthroughs leaves the boot closure, note it for step 4
   (drop hash grouping / walkthroughs rule decision).

Next ranked steps unchanged: 3 fix-or-delete isEntryReachable
guard, 4 drop hash grouping, 5 lower minChunkSize stepwise,
6 honest boot/precache metric, 7 owner-ruled content trim.
