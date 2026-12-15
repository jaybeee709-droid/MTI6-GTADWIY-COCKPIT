# Lane 23 — Tool grant UI prep + DEX58 gated shells prep (2026-12-15)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Base `e557854`. Local commit only, never pushed. Fan-out: 3 workers
(grants audit, DEX58 seat audit, keyless probe) folded in.

## Grant confirmation prep

- Availability **0 until owner confirms** — proposals are not grants.
- `src/tool-router-grants.ts`: `confirmStarGrants('owner')` (scope
  propose → owner confirm → in-force, then `grantTool` per tool),
  `revokeStarGrants`, `starGrantState`, `confirmableStarTools`.
  STAR-only prep; principal/worker needs named picker (ruling owed);
  Angel proposal-only (RQ5). `wallet-watch-read` excluded while
  NOT_CONNECTED (12 confirmable of 13 proposed).
- UI: confirmation section in `ToolsBoardPanel` (44px, colour law,
  refresh tick, no grant on mount — owner tap only).
- **Session-only truth:** grants/scopes in-memory; reload → availability
  0; grant events persist (`mti6_tool_grants_v1`). Persistence ruling
  owed before any durable grant store (IndexedDB stays v3).

## DEX58 partition (render-derived, flip only on evidence)

**52 live-leg + 2 structured + 3 gated/no-feed + 1 no-live-leg = 58**
(replaces overclaimed 56 live + 2 structured; 3 mounts were
recorded-but-unmounted on gated/no-feed seats, options had no live leg).

- Derivation single home: `dex58SeatClass()` / `dex58Partition()` in
  `src/workspace-structured-panels.ts` (registry gated/status,
  structured ids, CW-6 leg states + DEX-depth strip absence).
- `dex58ScreenState` widened: LIVE_PANEL / STRUCTURED / GATED /
  NO_FEED / NO_LIVE_LEG / UNKNOWN; counts line four tiers; shell
  truth strip + amber badge per seat; seat shells in
  `src/dex58-seat-shells.ts` (headline, recorded seam, gap, flip
  evidence). Lens/cex mounts NOT rendered on gated seats — flip is
  an owner gate decision.
- Main rendered copy + mobile `DEX58_COUNTS` updated. Historical
  package-note strings (56/58 in dated records) left as record;
  secondary test pins quoting them are integrator reconciliation
  (align-p0 lane recounts in parallel).

## Options live-leg probe (2026-12-15, keyless, Origin header)

Genuine wireable: Deribit DVOL (200, CORS reflected, ~9 KB),
Deribit book summary BTC options (200, ~563 KB, 1,034 contracts,
mark_iv/OI/bid/ask; client filter required), Deribit ticker
(200, ~882 B, greeks), OKX opt-summary (200, ~986 KB, greeks+IV).
Blocked: Bybit 403 geo, Binance options 451, Aevo 403 origin.
Rate limits UNKNOWN (no headers). **No flip on probe alone** —
wiring a governed fetcher with payload budget is the flip evidence.
AI-compute: no browser leg (Akash CORS-absent). Modular: lens +
RPC liveness only; L2Beat API shut down 2026-12-15, do not wire.
CEX: OKX/Gemini tickers drop-in observation additions awaiting ruling.

## Verification

See lane report verbatim (tsc/build/smoke + touched tests).
