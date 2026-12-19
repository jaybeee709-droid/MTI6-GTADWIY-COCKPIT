# MTI6 WS relay (Finnhub, read-only)

One server-side Finnhub WebSocket (free plan: 50 symbols, 1 connection/key,
key in socket URL — so it can never live in the browser) fanned out to MTI6
consumers with honest truth labels. Execution DISABLED; no order/sign/send
surface exists.

## Run locally
```
npm install
MTI6_FINNHUB_API_KEY=... MTI6_WS_RELAY_TOKEN=... MTI6_WS_SYMBOLS=AAPL,MSFT npm start
npm test        # offline, fake upstream; ws test uses installed ws
```
Without `MTI6_FINNHUB_API_KEY` the service still boots and reports
`NOT_CONFIGURED`. Without `MTI6_WS_RELAY_TOKEN`, `/status`, `/snapshot`,
and `/stream` refuse (503) — never an open public relay. The token
surface is also per-IP rate limited in-process (240 req/min,
60 auth failures/min, then 429; `/health` exempt) because the
gateway guard is observe-only and denies nothing.

## Routes
- `GET /health` — public, `{ok, truth}` (Railway/Render health check;
  200 even when `NOT_CONFIGURED` — healthcheck green is NOT LIVE, read
  `truth`)
- `GET /status` — Bearer relay token; connection truth, circuit, counters
- `GET /snapshot?symbols=AAPL,MSFT` — Bearer token; gateway envelope
  (see `src/gateway-contract.mjs`)
- `WS /stream` — Bearer token, server consumers; send
  `{"type":"subscribe","symbols":[...]}` (allowlist only), receive
  coalesced `{"type":"trades",...}` + `{"type":"status",...}`

## Truth rules
Per symbol: fresh trade + socket open = `LIVE`; quiet = `NO_DATA`;
ageing = `DELAYED` then `STALE`; future timestamp = `ERROR`.
Connection: `NOT_CONFIGURED` / `NOT_CONNECTED` / `LIVE` / silent-socket
`STALE` / `DISCONNECTED`. Reconnect: backoff 1s→30s cap, full jitter;
circuit opens on 429 or 5 failures (60s doubling to 900s), half-open
single probe, full resubscribe on reconnect. Watchdog recycles a socket
silent for 90s (Finnhub pings periodically).

## Deploy (Railway trial — Daniel GitHub tap parked, NOT_CONNECTED)
Status: NOT deployed. Railway account exists (trial, no card); connecting
GitHub to Railway is parked on Daniel's secure approval tap. Do not add a
card if one is demanded; no paid infra without Daniel's ruling.
`railway.json` in this folder pins start command + `/health` healthcheck
once the service exists, but two dashboard settings are NOT in the repo
and must be set by hand or the wrong app deploys:
1. Root Directory: `services/ws-relay` (repo root is the Vite cockpit).
2. Branch: `development` (main is frozen; relay lives on development).
Env vars (names only, secure entry, never chat/repo):
`MTI6_FINNHUB_API_KEY`, `MTI6_WS_RELAY_TOKEN` (long random), optional
`MTI6_WS_SYMBOLS` (default `AAPL,MSFT,SPY,QQQ,BINANCE:BTCUSDT`, cap 50).
Do NOT set `PORT` (Railway injects it; server binds `0.0.0.0`).
After deploy: generate a public domain, then set Netlify server-side
`MTI6_WS_RELAY_URL=https://<railway-domain>` + same `MTI6_WS_RELAY_TOKEN`.
Truth stays NOT_CONNECTED until a dated `finnhub.wsSnapshot` is measured
LIVE; `finnhub.quote` REST polling (DELAYED) is the fallback meanwhile.
Render alternative: `render.yaml` Blueprint (free, branch `development`,
secrets `sync:false`) — currently BLOCKED, Render demanded payment
verification; do not add a card to bypass.
