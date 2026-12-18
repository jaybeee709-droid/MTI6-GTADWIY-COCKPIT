# Connection Control Center (2026-12-18)

Universal Connectivity Engine slice (coordinated directive
Phases 3-5). STAGED ONLY — Daniel tap before push/deploy.
Verified head 8c12e65, cache v295 (directive's 8d02c65/v109
treated as typo). No IndexedDB schema change, no paid
activation, no frontend credentials.

Settings → **Connections** tab. Big labels, 56px+ targets,
read-to-me button, health shown as text (never color-only).

## Standard

- Real verified data only. **LIVE requires a measured timestamp
  and a named serving source** — the validator in
  `src/connection-control-center.ts` refuses fabricated LIVE.
- Truth statuses exactly: `LIVE | DELAYED | STALE |
  DISCONNECTED | NOT_CONNECTED | NO_DATA | ERROR`
  (coordinated directive). UNMEASURED/BLOCKED detail lives in
  reason text. LIVE auto-downgrades to STALE after 7 days;
  Frankfurter ECB daily reference is honestly DELAYED.
- Categories: REST, GraphQL, RPC, WebSocket, Webhook, SSE,
  gRPC, MCP, market feed, geographic feed, gateway. Latency
  is UNMEASURED (null) until a probe measures it; freshness,
  rate limits and provider cost shown per row; failover legs
  named, never URLs. Searchable, scrollable, toggles,
  electric-blue controls, red only for ERROR alarms.
- Seven areas: World Globe/Crypto World, STAR + 12 Tribes,
  Earnings/Yield, Trading/Market Intel, Wallets/Assets,
  Security/Risk, Operations.
- Seed labels are wave-2/3 measured truth only, cross-checked
  against `src/gateway-live-tests.ts` in
  `scripts/connection-control-center-test.mjs` so the board
  cannot drift from the registry.
- Automatic recovery is pure logic (reconnect, exponential
  backoff capped at 30s, fallback leg by name, honest
  DEGRADED give-up), unit-tested with fake outcomes. No real
  private endpoint is contacted; the panel makes no network
  call.
- Execution is **DISABLED** everywhere. Quote legs stay
  quote-only.

## Honest rows to know

- **Gateway auth + rate cap: ERROR alarm.** `authEnforced:false`
  measured 2026-12-18; the owner lock does not block the
  gateway; quota-burn risk. Not claimed protected until auth
  and a rate cap are on and re-measured. Top needs-your-tap.
- **NYC DOT cameras: DISCONNECTED, BLOCKED_AGREEMENT.** Gateway
  reachability is not rights; link-out only.
- **LI.FI: NO_DATA, UNMEASURED** (key present, quote 502 twice).
- **ArrowRPC: NOT_CONNECTED candidate** (HTTP JSON-RPC +
  WebSocket, Robinhood Chain focus). No sign-up/key/payment
  taken; send/sign methods banned.
- **ArrowSpace: NO_DATA, UNMEASURED search/analysis** via MCP/SSE —
  not a live data provider.
- Alpha Vantage / DexPaprika / OpenAQ / OpenStreetMap /
  Coinbase: NOT_CONNECTED, each with its one tap named.

## Next

Re-probe LIVE rows before they go STALE; promote NO_DATA
rows only on a dated, shape-matched, source-named ok; wire a
gateway `connections.status` read only behind gateway auth.
