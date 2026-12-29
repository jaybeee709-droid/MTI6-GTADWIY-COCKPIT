# Research Dec 28–29 lane A — markets keyless legs (2026-12-29)

Base b7c6b15. Registry `src/research2928-markets.ts`, handler
`netlify/functions/mti6-proxy-research2928-markets.mjs`
(`handleResearch2928MarketsLeg(action, payload, fetchImpl)`,
returns `null` for unknown actions), tests
`scripts/research2928-markets-test.mjs` (mock fetch, no network).
All legs CONFIGURED_UNTESTED until a dated Deploy Preview probe;
execution DISABLED, CAN_EXECUTE=false, absent=null never 0,
429/402 hard stop with no retry/fallback hop, one upstream call
per action, fixed HTTPS hosts, allowlisted params only.
Endpoint shapes verified from provider docs 2026-12-29.

## Legs

1. **trifecta.sentiment** — Trifecta Signals Fear Gauge,
   `GET https://trifectasignals.com/fear-gauge.json` (no params).
   Keyless, free with credit link (carried in every response).
   DELAYED daily-close 0–100 gauge, never LIVE; `asOf` close date
   always carried; components + last-7 recent normalized, full
   series dropped. Research queue reports 60/min, 2,000/day —
   guard far below. Proprietary single-source; cross-check CBOE/Fed.
2. **bis.rates** — BIS Data Portal SDMX v1,
   `GET https://stats.bis.org/api/v1/data/{WS_XRU|WS_EER}/{key}?lastNObservations=&format=csv`.
   Keyless official statistics, cite BIS. REFERENCE/DELAYED with
   release lag, never LIVE/tradable. WS_XRU key
   `FREQ.REF_AREA.CURRENCY.COLLECTION` (units per 1 USD incl.
   EUR/GBP); WS_EER key `FREQ.EER_TYPE.EER_BASKET.REF_AREA`
   (index levels). Params allowlisted (dataset/freq/refArea/
   currency/collection/eerType/basket/limit 1–12); CSV parsed by
   header name (TIME_PERIOD/OBS_VALUE/TITLE), absent value=null.
   Probe must confirm live CSV header names.
3. **commodityorigins.index** — `GET https://commodityorigins.com/data/index.json`
   (optional slug/category/limit 1–30, filtered after one fetch).
   Keyless static JSON, 120 commodities, monthly at most, 24h CDN
   cache — cache, never poll. MONTHLY_REFERENCE; `generatedAt`
   vintage + per-price `latestDate`/`sourceId` carried. Derived
   tables CC BY 4.0; upstream rows keep per-source licence (in
   the commodity file's sources map, not the index) so
   `sourceLicence` is null here, never invented. Aggregator, not
   a primary feed or independent confirmation.
4. **fxtrusts.headlines** — `GET https://fxtrusts.com/api/v1/market-news`
   (category/sentiment/ticker/limit 1–20). Keyless, 30/min
   500/day, 5-minute cache. Headline/link ONLY: title, url,
   publisher, publishedAt, tickers, category, AI sentiment tag.
   Summary, image and insight reasoning dropped; sentiment ≠
   price, not a signal; never LIVE.

## Catalog-only (no gateway action, by terms)

**Waypoint Quant Market Status**
(https://waypointquant.com/data/market-status-api): keyless
schedule-derived open/closed/unknown for US stocks, US bonds
(SIFMA/TRACE clock) and 8 futures groups. Terms: free to read,
brief quotes with attribution; reselling/republishing/commercially
exploiting the dataset is not allowed — internal SCHEDULE check
only, no republishing in MTI6, label SCHEDULE never LIVE
(not exchange-connected; halts invisible; unknown ≠ closed;
custom User-Agent required). Recorded in
`RESEARCH2928_MARKETS_CATALOG_ONLY`; deliberately no action.

## Integrator-only shared-file lines (not edited by this lane)

1. `netlify/functions/mti6-proxy.mjs` import (after get3b import):
   `import { handleResearch2928MarketsLeg } from "./mti6-proxy-research2928-markets.mjs";`
2. `netlify/functions/mti6-proxy.mjs` dispatch case (after get3b case):
   ```js
   case "trifecta.sentiment": case "bis.rates":
   case "commodityorigins.index": case "fxtrusts.headlines": {
     const payload = body.payload === undefined ? {} : body.payload;
     return handleResearch2928MarketsLeg(action, payload);
   }
   ```
   (Handler returns null for unknown actions; dispatch only
   routes these four, so null never reaches the client.)
3. `netlify/functions/mti6-proxy.mjs` gateway.status actions list:
   append `"trifecta.sentiment", "bis.rates", "commodityorigins.index", "fxtrusts.headlines"`
   and a note sentence (CONFIGURED_UNTESTED, DELAYED/REFERENCE/
   MONTHLY/CACHED never LIVE, Waypoint catalog-only SCHEDULE).
4. `netlify/functions/mti6-proxy-guard.mjs`: ACTION_TIERS entries
   `"trifecta.sentiment": "keyless", "bis.rates": "keyless", "commodityorigins.index": "keyless", "fxtrusts.headlines": "keyless"`
   plus provider-bucket entries (trifecta/bis/commodityOrigins/fxTrusts)
   matching the existing keyless pattern at lines ~70/~305.
5. `src/gateway-action-census.ts`: four F() families
   (trifecta/bis/commodityorigins/fxtrusts), handler
   `mti6-proxy-research2928-markets.mjs`, keyEnvNames [],
   READ_ONLY, extraSteps naming CONFIGURED_UNTESTED + dated
   probe owed + freshness label; bump census counts
   (+4 actions, +4 families) and header counts.
6. Panel mount + count pins + docs index: integrator's call;
   registry exports `RESEARCH2928_MARKETS_LEGS`,
   `RESEARCH2928_MARKETS_CATALOG_ONLY`,
   `research2928MarketsProblems()` for a lazy panel/validator.
   Waypoint row must render SCHEDULE/catalog-only, faded/inert,
   with no fetch button.

## Owed checks

- Dated Deploy Preview probes: trifecta (asOf past close),
  bis WS_XRU D.JP.JPY.A + WS_EER M.N.B.US (CSV headers),
  commodityorigins slug=coffee, fxtrusts category=forex limit=3.
- tsc/build/smoke/sweep + bundle budget: integrator only.
- No signup/key/wallet/execution anywhere in this lane.
