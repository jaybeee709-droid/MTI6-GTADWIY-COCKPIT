# Counts Refresh — 2026-12-15 (Lane 33 docs2)

> **2027-01-02 cycle5 laneB sweep recount (base 306a6c9, cycle5 integrate;
> derived `node scripts/count-truth-derivation.mjs`):** web screens **28**;
> mobile 25 sections (4 tab + 21 stack), parity 25/28,
> gaps stocks, markets, cameras; sweep **1054 runner-discovered suites** (--list measured at
> 306a6c9; full pass/fail re-sweep owed at integration — last full measured
> 950 passed / 87 failed / 1037 discovered at b21f7fa; discovered is not
> passed); API panel **84 keyless + 7 keyed seams**; registry 91 entries /
> 82 wired. Older banners below are history where they differ.

"> **2026-12-19 docs-truth banner (base `3377120`, development;
> main `f785c45` frozen, PR #1 HOLD): counts re-derived from
> code, `node scripts/count-truth-derivation.mjs`.** Current:
> web screens **25**; API panel **84 keyless + 7 keyed seams**
> (separate; Tier 15-28 candidates NOT_CONNECTED outside the
> panel); assigned-principal registry **91 entries / 82 wired**
> (different universe from the panel); DEX58
> **53+2+3+0 = 58** (53 live-leg + 2 structured + 3
> gated/no-feed shell + 0 no-live-leg; flips flagged only,
> flipsApplied 0); mobile **25 sections (4 tab + 21 stack),
> parity 25/25**, gaps none, device proof UNMEASURED; earning
> walkthroughs **19 built** (#1-#19 complete); bots **58/58
> presenters (presentation only, never live)**; Angels **7
> APPROVED (approval is not activity)**; sweep **519
> runner-discovered suites at `3377120`** (discovered is not
> passed; 483 at wallet-api-key-seams `260713d` integration is
> history); gateway **76** `case` actions in
> `netlify/functions/mti6-proxy.mjs`; Connection Control
> Center seed **57 rows** (20 LIVE + 1 DELAYED + 1 STALE + 2
> DISCONNECTED + 21 NOT_CONNECTED + 11 NO_DATA + 1 ERROR =
> 57; recorded statuses, not re-measured by the docs lane).
> The Wave 14 banner, canonical paragraph, and body below are
> superseded history, kept as record; where they differ from
> this banner, this banner wins. Full audit:
> `docs/DOCS-TRUTH-REFRESH-2026-12-19.md`.

Canonical count set after the Dec 15 overnight lanes integrate.
Updated Wave 14 integration (2026-12-16; base `a237276`):
web screens **25**, API panel **84 keyless + 7 keyed seams**
(separate), DEX58 render truth **53+2+3+0 = 58**, mobile parity
**25/25** (25 sections), sweep **462 runner-discovered suites at data-families lane
free-signup lane (base `ebde72f`)** (451 at settings-first lane, 450 at blueprint lane, 449 at settings-roadmap, 448 at master-registry, 447 at universal-network lane, 446 at account-scoped lane, 445 at api-live2 lane, 442 at gap-audit lane, 440 at `3009c27`, 412 at Waves 56-69, 398 at Waves 40-55, 379 at Waves 28-39, 347 at Waves 14-27, 289 at Waves 10-13, 264 at Waves 6-9, 246 at Wave 6, 239 at
`e2056f6`; definition below).
Counts are derived, not pinned:
`node scripts/count-truth-derivation.mjs` derives every value
above from code and FLAGs this file if a sibling lane moves one
— update this file to the derived values, never hunt a code pin. Earlier values in this file's
history (52+2+3+1, panel 78, quoted 56/58, the old 14-section mobile count)
are superseded. Living docs carry these values; dated historical
docs get a superseded banner only, bodies left as record.

## DEX58 — render-derived 53+2+3+0 = 58

**53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg
= 58.** Never collapsed, never rounded up.

- **53 live-leg** — render-reachable workspaces with at least one real
  live leg, now including options (governed Deribit DVOL + nearest-
  expiry chain; see `docs/OPTIONS-LIVE-LEG-2026-12-15.md`). Includes
  thin/context-only legs (labelled in `WEAKEST_LIVE_NOTES`); not a
  claim of full subject coverage.
- **2 structured** — globe, encyclopedia (RECORDED_ONLY, no governed
  source observing their subject). STRUCTURED is not LIVE.
- **3 gated/no-feed shell** — ai-compute, modular (OWNER-GATED),
  cex-intelligence (NO CANONICAL FEED): mounted but never rendered.
- **0 no-live-leg** — the options seat flipped live-leg, so this
  tier is empty.

Superseded: 52+2+3+1 was the pre-options-leg render truth; quoted
"56/58 live" was mount arithmetic (52+3+1 mounted) and overclaimed
live by 4. Correct line form: "53/58 LIVE-LEG + 2 STRUCTURED +
3 GATED/NO-FEED + 0 NO LIVE LEG". Rendering the 3 shells still
needs an owner ruling. Source: `workspacePanelCoverage()` /
`dex58CountsLine()`, pinned by `alignment-p0-test` /
`honesty-counts-test`.

## API panel — 84 keyless after Tier 14, + 7 keyed seams separate

Wave 6 state: Tiers 15, 16, 17 and 18 each added 6
free/no-key **candidates** with `NOT_CONNECTED` seams
(`docs/API-TIER15-WIRING-MAP-2026-12-15.md`,
`docs/API-TIER16-HUNT-MAP-2026-12-15.md`,
`docs/API-TIER17-HUNT-MAP-2026-12-15.md`,
`docs/API-TIER18-HUNT-MAP-2026-12-15.md`). Candidates are outside
every count — the panel is still **84 + 7**, health `UNMEASURED`,
and no wiring total (89/90) is a current count.

- **84 = 14 tiers x 6** governed keyless providers (78 at Tier 13,
  72 at Tier 12). Tier 14 six wired 2026-12-15 (Bright Sky, Swiss
  transport, TON Center, RCSB PDB, ipwho explicit-IP, ECB EXR);
  see `docs/api-tier14-20261215.md`.
- **7 keyed seams are outside the 84** (never "91"): LI.FI, Relay,
  OpenAQ, NASA FIRMS, CoinMarketCap, Helius, LocationIQ — all
  NOT_CONFIGURED until the owner places keys in Netlify env.
  A seam is a prepared pipeline, not a connected provider.
- Not the assigned-principal registry count: **91 entries / 82
  wired** (measured 2026-12-15; older living docs said
  "registry (90)" — stale, corrected in this lane). Derivation:
  `API_REGISTRY` in
  `packages/knowledge-data/src/api-registry-core.ts` concatenates
  the three catalogs in `api-registry-catalog-1/2/3.ts` —
  19 + 49 + 23 = **91 entries**, of which `wired: true` is
  19 + 43 + 20 = **82 wired** (9 unwired). Pinned by
  `scripts/api-panel-truth-test.mjs`. Panel, registry, and wired
  are three different denominators; that 84 + 7 also equals 91
  arithmetically is a coincidence of two universes, never a
  citable panel total.

## Mobile — 25 sections, parity 25/25 (Wave 6)

25 canonical sections (4 content tabs + 21 stack); dedicated
parity **25/25** web worlds, embedded-only **0**, gap **0**.
Wave 5 added Money Radar, Opportunity Dashboard, and Crypto
Market as dedicated read-only facades (20/25 → 23/25); Wave 6
added Web-Bot Work and Data Analytics dedicated read-only
facades, closing the last two gaps (23/25 → 25/25). Navigator
Sections/Deck containers are screens, not sections, and are
not counted. Section states are honest shell states
(NOT_CONNECTED / UNVERIFIED / UNAVAILABLE / UNKNOWN /
UNMEASURED), not live-data claims; Galaxy on-device proof
remains Daniel's, UNMEASURED here. Derived census:
`docs/MOBILE-PARITY-MATRIX-2026-12-15.md` (regenerate
`node scripts/mobile-parity-matrix.mjs`; at Wave 6 integration:
26 screen files, 52 component files, 113 knowledge-data
modules/exports).

## Sweep — 246 runner-discovered suites at Wave 6 integration

"Sweep N" means exactly: N = suites discovered by
`scripts/run-all-tests.mjs` at a named commit — files in
`scripts/` matching `/-tests?\.mjs$/` excluding the runner
itself. At Wave 6 integration that is **246 discovered**
(239 at Wave 5 base `e2056f6`; Wave 6 lanes added 7 suites).
A sweep result is reported as passed / failed /
skipped-unmeasured over that N; SKIPPED-UNMEASURED never counts
as passed, and check counts inside a suite (e.g. route-smoke's
89) are a different denominator. The historical "sweep 190"
claim stays RETIRED (undefined, UNMEASURED). Adding a suite
moves N; cite the commit with the number.

## Unchanged

Web screens **25**, route smoke **89**, interaction modes **31**,
bots present **58/58**, Angels **7**, encyclopedia **2,784
UNVERIFIED**, IndexedDB **v3**, `CAN_EXECUTE = false`.

## 2026-12-19 addendum (base `3377120`)

Re-derived, not copied: API 14 tiers / 84 keyless + 7 keyed
seams; registry 91 entries / 82 wired; screens **25** (menu
world ids 11); mobile 25 sections (4 tab + 21 stack), parity
25/25, gaps none; sweep **519 discovered** suites of 546
files in `scripts/` (definition below; a result is passed /
failed / skipped-unmeasured over 519, never discovered =
passed). Encyclopedia 2,784 UNVERIFIED, IndexedDB v3,
`CAN_EXECUTE = false`, flash kill HALTED, $10 total test cap,
$0 spent. Head truth: development `3377120` (docs commit on
`d38432c` world feeds), main `f785c45`, PR #1 head =
development tip (verified by `git ls-remote`), HOLD,
production untouched. The older banner base `a237276` is not
an object in this repository (lane-local integrator base,
cherry-picked onward) — cite `3377120`, not `a237276`, as a
repo head. Queue truth lives in
`docs/NEXT-CHAT-START-HERE-2026-12-19.md` (pending taps, one
at a time); dated queue docs are snapshots, not current
state, where they differ.

## Integration caveats

- Wave 6 integration (mobile 25/25, API Tier 18 candidates,
  sweep 246) supersedes the Wave 5 count set below as current;
  the Wave 5 line is retained as history.
- Wave 5 integrated at `e2056f6` (mobile 23/25, API Tier 17
  candidates, DEX intel depth 6, earning #8, workforce/Angels,
  security F2/F4, a11y/perf/appearance/STAR, preview/browser/
  docs): the counts above are that state, re-derived by
  `scripts/count-truth-derivation.mjs` and by the Wave 6 counts
  section of `scripts/preview-browser-depth-test.mjs` (which
  derives DEX58 from `dex58Counts()`, not a literal).
- Dated historical docs keep their at-base count strings as record
  under a superseded banner naming the current set above; stale
  strings inside a bannered body are history, not current claims.

> Addendum Dec 19 evening (Browser Command Center): sweep **523** runner-discovered suites; screens **25**; mobile parity 25/25; API panel 84 keyless + 7 keyed seams. See docs/BROWSER-COMMAND-CENTER-2026-12-19.md.

> Addendum Dec 19 evening (Bot Voices): sweep **524** runner-discovered suites; screens **25**. See docs/BOT-VOICES-2026-12-19.md.

> Addendum Dec 19 evening (integrated lanes): sweep **531** runner-discovered suites; screens **25**; mobile parity 25/25; API panel 84 keyless + 7 keyed seams.
> Addendum Dec 19 evening (Inventories): sweep **524** runner-discovered suites; screens **25**; mobile parity 25/25; API panel 84 keyless + 7 keyed seams; earning 101/16; CCC seed 48 derived (docs 57 drift flagged). See docs/INVENTORIES-2026-12-19.md.

> Addendum Dec 19 evening (inventories+world zoom): sweep **538** runner-discovered suites; screens **25**.

> Addendum Dec 19 evening (live feeds keyless): sweep **539** runner-discovered suites; screens **25**; API panel 84 keyless + 7 keyed seams. See docs/LIVE-FEEDS-KEYLESS-2026-12-19.md.

> Addendum Dec 19 evening (integrate20: lanes5-8 + paper60 + practice): sweep **549** runner-discovered suites; screens **25**; mobile parity 25/25; API panel 84 keyless + 7 keyed seams.

> Addendum Dec 20 (STAR failover sim, no new suite): sweep **549** runner-discovered suites; screens **25**. See docs/STAR-FAILOVER-2026-12-20.md.

> Addendum Dec 20 (realistic combat engine, +1 suite): sweep **550** runner-discovered suites; screens **25**. See docs/REALISTIC-COMBAT-ENGINE-2026-12-20.md.

> Addendum Dec 20 (living world town, +1 suite): sweep **551** runner-discovered suites; screens **25**. See docs/LIVING-WORLD-TOWN-2026-12-20.md.

> Addendum Dec 20 (regional voice + universal inspection, +1 suite): sweep **552** runner-discovered suites; screens **25**. See docs/REGIONAL-VOICE-INSPECTION-2026-12-20.md.

> Addendum Dec 20 (live connections + workspace CRUD, +1 suite): sweep **553** runner-discovered suites; screens **25**. See docs/LIVE-CONNECTIONS-2026-12-20.md.

> Addendum Dec 20 (failover/connection/wireless/universal encyclopedias): sweep **560** runner-discovered suites; screens **25**. See docs/ULTRA-HD-EARTH-2026-12-20.md.
> Addendum Dec 20 (infra candidates CesiumJS+satellite-intelligence/InterServer): sweep **562**; screens **25**. See docs/INFRA-CANDIDATES-2026-12-20.md.

> Addendum Dec 21 (GPS compass + town media): sweep **566** runner-discovered suites; screens **25**. See docs/GPS-COMPASS-2026-12-21.md + docs/TOWN-MEDIA-2026-12-21.md.
