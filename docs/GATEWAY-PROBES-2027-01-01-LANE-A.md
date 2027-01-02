# Gateway probes 2027-01-01 — Lane A (20 keyless legs)

Base `aa50353` (= live dev `73daa27`), gateway 227 actions / 158
families. Ledger: `src/gateway-probes-20270101.ts`; tests:
`scripts/gateway-probes-20270101-test.mjs` (fixture-only).

## Method

- 15K legs: one call each through the exact wired handler
  (`netlify/functions/mti6-proxy-keyless20270101.mjs`) to the fixed
  upstream host, 2027-01-01T21:57–21:58Z, 1.2s pacing, no retry,
  429 = hard stop (none hit in the recorded run). 12 upstream
  calls: 9×200, 1×400, 2× timeout; CDC/RSS-feed/RSS-parse zero
  upstream by design.
- 5 Jan1 legs NOT re-probed: UOGW/PerilScore/Sofia/ORCAPOT already
  CONNECTION_TESTED direct 2027-01-01; CoinMarketCap already FAIL
  429 that day — hard stop, not re-probed.
- Deploy Preview gateway probe NOT attempted: preview is behind
  the 401 deploy wall. Every leg still owes a dated gateway probe
  through an authorized preview session. Direct evidence only,
  never LIVE, execution DISABLED.
- Disclosure: a first probe run was interrupted by a service
  restart with results lost; an unknown subset of the 15K legs may
  have received one extra bounded call before the recorded run.

## Counts (parts sum)

11 CONNECTION_TESTED_DIRECT (7 new + 4 carried) + 2
UPSTREAM_OK_HANDLER_SHAPE_GAP + 4 FAIL (WHO 400, GDELT timeout,
Copernicus timeout, CMC carried 429) + 2 BLOCKED_PRECONDITION
(CDC, RSS feed — empty server allowlists) + 1 LOCAL_ONLY
(RSS parse) = 20. Gateway-probe-owed 20/20, LIVE claims 0.

## Shared-file changes needed at integration (not edited here)

1. `who.indicator`: handler `$filter=SpatialDimension eq 'USA'`
   → upstream 400; keyless-hookups template says `SpatialDim`.
   Verify + fix handler, single later recheck.
2. `unesco.indicator`: upstream `records[12]`, handler `rowsOf`
   misses `records[]` → 1 empty row.
3. `wikivoyage.search`: handler misses `query.search[]` → row is
   `{batchcomplete}` only.
4. `panoramax.search` / `geckoterminal.trending`: nested
   properties/attributes dropped by `scalarRow` (ids/type only).
5. `gdelt.articles` / `copernicus.stac`: no response inside the
   10s gateway upstream timeout; single later dated recheck,
   consider per-leg timeout review.
6. `cdc.dataset` / `rss.feed`: name server allowlist entries +
   licences before any probe.
7. Census/matrix/handler-META pins: apply the 11+2+4+2+1=20
   verdicts above; gateway state stays CONFIGURED_UNTESTED until
   the preview gateway probe lands.
