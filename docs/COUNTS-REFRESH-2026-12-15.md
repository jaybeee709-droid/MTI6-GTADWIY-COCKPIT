# Counts Refresh — 2026-12-15 (Lane 33 docs2)

Canonical count set after the Dec 15 overnight lanes integrate.
Updated 2026-12-15 at base development `43bd19d` (options live leg
+ API Tier 14 landed): DEX58 render truth is now 53+2+3+0 and the
API panel is 84+7. Earlier values in this file's history
(52+2+3+1, panel 78, quoted 56/58) are superseded. Living docs
carry these values; dated historical docs get a superseded banner
only, bodies left as record.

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

## Mobile — 14 sections (4 tab + 10 stack)

11 original + GTADWIY, Knowledge, Urban Wallet (Dec 15); owner
spec-eight parity 8/8 dedicated.

- **4 tab:** World Globe, Crypto World, Bot Operations,
  Opportunities.
- **10 stack:** Earnings, Positions & Assets, Encyclopedia,
  Operations, Accounts & Finance, Security, GTADWIY, Knowledge,
  Urban Wallet, Settings.
- Navigator Sections/Deck containers are screens, not sections,
  and are not counted. Section states are honest shell states
  (NOT_CONNECTED / UNVERIFIED / UNAVAILABLE / UNKNOWN), not
  live-data claims.

## Unchanged

Web screens **25**, route smoke **89**, interaction modes **31**,
bots present **58/58**, Angels **7**, encyclopedia **2,784
UNVERIFIED**, IndexedDB **v3**, `CAN_EXECUTE = false`.

## Integration caveats

- The sibling lanes named in the first version of this file
  (align-p0, api-tier13, mobile-parity) plus the options leg and
  Tier 14 have integrated at `43bd19d`; the pre-refresh mobile
  literal and 72/78 panel pins are gone from living surfaces.
- Dated historical docs keep their at-base count strings as record
  under a superseded banner naming the current set above; stale
  strings inside a bannered body are history, not current claims.
