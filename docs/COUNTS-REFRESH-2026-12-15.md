# Counts Refresh — 2026-12-15 (Lane 33 docs2)

Canonical count set after the Dec 15 overnight lanes integrate.
Updated Wave 5 (2026-12-15) at Wave 4 integration base `9693a2b`:
web screens **25**, API panel **84 keyless + 7 keyed seams**
(separate), DEX58 render truth **53+2+3+0 = 58**, mobile parity
**20/25** (20 sections), sweep **232 runner-discovered suites at
`9693a2b`** (definition below). Earlier values in this file's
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

Wave 4 state at `9693a2b`: Tier 15 and Tier 16 each added 6
free/no-key **candidates** with `NOT_CONNECTED` seams
(`docs/API-TIER15-WIRING-MAP-2026-12-15.md`,
`docs/API-TIER16-HUNT-MAP-2026-12-15.md`). Candidates are outside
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

## Mobile — 20 sections, parity 20/25 (Wave 4)

20 canonical sections (4 content tabs + 16 stack); dedicated
parity **20/25** web worlds, embedded-only **1** (Money Radar),
gap **4** (Crypto Market, Web — Bot Work, Data Analytics,
Opportunity Dashboard). Wave 4 added Crypto Workspaces,
Resource Tracker, and Bot Profile as dedicated read-only
registry facades (17/25 → 20/25). Navigator Sections/Deck
containers are screens, not sections, and are not counted.
Section states are honest shell states (NOT_CONNECTED /
UNVERIFIED / UNAVAILABLE / UNKNOWN / UNMEASURED), not live-data
claims; Galaxy on-device proof remains Daniel's, UNMEASURED
here. Derived census: `docs/MOBILE-PARITY-MATRIX-2026-12-15.md`
(regenerate `node scripts/mobile-parity-matrix.mjs`; at
`9693a2b`: 21 screen files, 50 component files, 107
knowledge-data modules/exports).

## Sweep — 232 runner-discovered suites at `9693a2b`

"Sweep N" means exactly: N = suites discovered by
`scripts/run-all-tests.mjs` at a named commit — files in
`scripts/` matching `/-tests?\.mjs$/` excluding the runner
itself. At Wave 4 base `9693a2b` that is **232 discovered**.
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

## Integration caveats

- Wave 4 integrated at `9693a2b` (mobile 20/25, API Tier 16
  candidates, DEX intel depth 5, earning #7, workforce truth,
  security F2/F4, a11y/perf/appearance, STAR/knowledge/world,
  preview/browser): the counts above are that state, re-derived
  by `scripts/count-truth-derivation.mjs` and pinned in
  `scripts/preview-browser-depth-test.mjs` (Wave 5 section).
- Dated historical docs keep their at-base count strings as record
  under a superseded banner naming the current set above; stale
  strings inside a bannered body are history, not current claims.
