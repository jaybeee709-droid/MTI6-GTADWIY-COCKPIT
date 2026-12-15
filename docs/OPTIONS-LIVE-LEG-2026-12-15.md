# Options live leg — Deribit DVOL + chain (Lane 32, 2026-12-15)

Base `e557854`. Local commit only; coordinator cherry-picks.

## Why

The DEX58 options seat counted in the quoted 56/58 LIVE + 2
STRUCTURED mount arithmetic while rendering zero live legs
(both CW-6 options legs NOT_CONNECTED). Render-derived truth
was **52 rendered-live + 2 structured + 3 unreachable mounts
(ai-compute, modular, cex-intelligence) + 1 options-no-leg**.
This leg wires a real subject-observing strip, moving render
truth to **53+2+3+0**. Quoted counts do not change: options
was already counted, API panel stays 72+7 (this fetcher lives
outside the tier count, ungate pattern).

## Probe evidence (2026-12-15, keyless, Origin header)

| Endpoint | Result |
|---|---|
| `public/get_volatility_index_data?currency=BTC&resolution=3600` (24h) | HTTP 200, 1,125 B, CORS reflected Origin, no rate-limit headers (limit UNKNOWN) |
| `public/get_book_summary_by_currency?currency=BTC&kind=option` | HTTP 200, 563,770 B, CORS reflected Origin, no rate-limit headers (limit UNKNOWN) |

Cost class FREE_WITH_LIMITS. Sample row fields:
`instrument_name, mark_iv, open_interest, volume, bid_price,
ask_price, mark_price, underlying_price` — prices denominated
in base currency. **No greeks in book summary** — none derived.

## Built

- `src/live-data-options.ts` — governed fetcher
  (`derivatives:deribit-options:{BTC|ETH}`, TTL 120s, chain
  Deribit public API → NO_DATA), pure parsers
  (`parseDeribitDvol`, `parseDeribitOptionBook`,
  `parseOptionInstrument`), client filter
  (`filterOptionRows`: nearest expiry, call/put, strike-sort,
  cap). Missing field = null = UNKNOWN, never 0. Answered-empty
  is a value. Book fetch timeout 30s (564 KB payload).
- Barrel exports in `src/live-data.ts`.
- `OptionsStrip` child in `src/screens/Cw6DepthPanel.tsx`,
  mounted only on `id==='options'` (no extra fetch on the
  other six CW-6 screens): DVOL + 24h change, listed/expiry
  counts, nearest-expiry rows (expiry/strike provenance per
  row, IV/OI/mark), BTC/ETH + ALL/CALLS/PUTS client-filter
  chips (44px), ProvenanceChip, REFRESH, NO_DATA states.
- CW-6 `options-chain` leg → LIVE_CAPABLE naming Deribit;
  `options-positions` stays NOT_CONNECTED.
- `WEAKEST_LIVE_NOTES.options` updated: observes DVOL+chain;
  notObserved = greeks + positions.
- Registry map Deribit row: UNVERIFIED → probed/wired evidence.

## Honesty

Observation only. No account, key, signing, position, or
execution. IV/OI/mark are Deribit-reported at fetch time,
never a recommendation or return. Mobile: no options workspace
surface exists on mobile (generic DEX58 panel); no fake parity
claimed — web strip is the rendered evidence.

## Verification

See lane report (options-leg 18/18, cw6 12/12, dex58/honesty
suites, tsc/build/smoke verbatim; 360px owed at preview gate).
