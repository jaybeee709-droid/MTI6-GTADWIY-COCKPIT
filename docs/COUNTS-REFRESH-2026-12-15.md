# Counts Refresh — 2026-12-15 (Lane 33 docs2)

Canonical count set after the Dec 15 overnight lanes integrate.
Base for this docs lane: development `e557854`. Sibling lanes are
parallel single commits on that base (align-p0 `90e979d`,
api-tier13 `b2f0356`, mobile-parity `b7be43c`); this document records
the consistent post-integration set and the caveats until they land.
Living docs were updated to these values; dated historical docs got
a superseded banner only, bodies left as record.

## DEX58 — render-derived 52+2+3+1 = 58

**52 live-leg + 2 structured + 3 gated/no-feed shell + 1 no-live-leg
(options) = 58.** Never collapsed, never rounded up.

- **52 live-leg** — render-reachable workspaces with at least one real
  live leg. Includes thin/context-only legs (labelled in
  `WEAKEST_LIVE_NOTES`); not a claim of full subject coverage.
- **2 structured** — globe, encyclopedia (RECORDED_ONLY, no governed
  source observing their subject). STRUCTURED is not LIVE.
- **3 gated/no-feed shell** — ai-compute, modular (OWNER-GATED),
  cex-intelligence (NO CANONICAL FEED): mounted but never rendered.
- **1 no-live-leg** — options: renders, both legs NOT_CONNECTED.

Prior "56/58 live" was mount arithmetic (52+3+1 mounted) and
overclaimed live by 4. Correct line form: "52/58 LIVE-LEG +
2 STRUCTURED + 3 GATED/NO-FEED + 1 NO LIVE LEG". Rendering the
3 shells or wiring an options leg needs an owner ruling.
Source: align-p0 `workspacePanelCoverage()` /
`dex58CountsLine()`, pinned by `alignment-p0-test`.

## API panel — 78 keyless after Tier 13, + 7 keyed seams separate

- **78 = 13 tiers x 6** governed keyless providers (72 at Tier 12).
  Tier 13 six, live-probed 2026-12-15 (HTTP 200 + CORS `*`,
  FREE_WITH_LIMITS): EMSC SeismicPortal events, MBTA service
  alerts, Digitraffic marine AIS summary, Stacks Hiro status,
  XRP Ledger server_info, Ensembl gene lookup.
- **7 keyed seams are outside the 78** (never "85"): LI.FI, Relay,
  OpenAQ, NASA FIRMS, CoinMarketCap, Helius, LocationIQ — all
  NOT_CONFIGURED until the owner places keys in Netlify env.
  A seam is a prepared pipeline, not a connected provider.
- Not the 90-provider registry / 82-wired count; panel, registry,
  and wired are three different denominators.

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

## Integration caveats (honest, until sibling lanes land together)

- mobile-parity still carries the pre-refresh mobile DEX58 literal
  (56) and shared API metadata pinned at 72 keyless; align-p0 /
  api-tier13 values must merge in before mobile surfaces claim
  52 / 78.
- Doc-pin tests in the base still pin some pre-refresh strings
  (e.g. `56/58` in DEX58-IMMERSIVE / MISSION-CONTROL /
  MEANING-STARS / ANTI-FAKE-WIN / EARNINGS-EXPANSION, `51/58` in
  WORLD-GLOBE-X); align-p0 updates those pins with its code change.
  This lane deliberately did not rewrite those pinned living docs
  a second time — integrator takes align-p0's versions there.
