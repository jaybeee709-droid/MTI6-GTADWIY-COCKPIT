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
and `/stream` refuse (503) — never an open public relay.

## Routes
- `GET /health` — public, `{ok, truth}` (Render health check)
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

## Deploy (Render free — Daniel tap required, see lane report)
`render.yaml` is a Blueprint: free web service, branch `development`,
secrets `sync:false` (prompted in dashboard, never in repo). Free tier
spins down after ~15 min without inbound traffic and wakes in ~1 min;
gateway polling covers gaps with `DELAYED` labels, and snapshot polling
while the cockpit panel is open keeps it awake.
