# DEX + CEX screen functions — deep census (2026-12-26)

Owner ask: go over every DEX/CEX screen, grab every function needed to
run each screen, deep, with fallback providers when one goes bad or a
rate limit is almost hit.

Machine copy: `src/dex-cex-screen-functions.ts`, shown in Settings →
Function Hooks → "DEX + CEX screens". Observation/prepare only;
execution DISABLED; DEX flips 0; payout/balance/positions NO_DATA.

## Fixed in this lane
- CoinGecko governor no longer blocks the 15 keyless fallback legs when
  its quota/window is full, and fallback answers no longer count
  against the CoinGecko ledger (only CoinGecko-sourced answers do).
- Browser-direct legs: HTTP 429 now cools the host down (Retry-After
  honoured, default 60s, cap 900s) and is skipped — next provider
  answers, never hammered. Near-limit headroom: `src/api-rotation.ts`.
- Coinbase candles retain OHLCV (was closes-only), so volume/OHLC
  indicators can light up from the same fetch.

## Honest gaps (named, not faked)
- No CEX order book/depth/spread or trades tape leg yet (math seam
  ready; next: governed keyless Coinbase/Kraken public book+trades).
- Alerts/journal panels render but evaluator feed loop not scheduled.
- Sockets are a manual panel; they do not feed trading screens; 1s–30s
  chart NOT_CONNECTED. Finnhub WS relay undeployed (REST fallback).
- Funding is Hyperliquid-only; no CEX funding/OI/liquidations.
- CMC/CoinGecko listings, Alpha quote, Guardian news: gateway-wired,
  market-UI consumer owed. Guardian KEY_STORED, GNews/NYT no key.
- Gateway guard is observe-only (would-deny recorded, upstream still
  called) — enforcement is Daniel's ruling, not this lane.
