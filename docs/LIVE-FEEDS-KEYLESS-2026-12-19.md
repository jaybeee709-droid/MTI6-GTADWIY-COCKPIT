# Live Feeds — keyless public sources (Dec 19, 2026)

Owner: "make sure our live feeds get in, start fetching every source
we need." Built keyless-only: **no accounts created, no credentials
used or stored, no API keys fetched or pasted.** Anything needing an
account/key stays in the one-by-one owner-tap queue.

## Wired

📡 **Live Feeds** button in the permanent pinned strip → lazy panel,
fetch-on-open + Refresh all, 56px one-tap, screens stay 25.
13 sources, each probe-verified 2026-12-19 (HTTP 200 +
`Access-Control-Allow-Origin` for a browser Origin, no key sent):

DEX/Crypto: DexScreener WETH/Base, DefiLlama chain TVL,
mempool.space BTC fees, Hedera Mirror Node.
World: Open-Meteo Bronx weather, USGS quakes M2.5+/day, NWS active
alerts, NOAA CO-OPS Battery tide, CityBikes networks.
Money: Frankfurter/ECB FX. Knowledge: GBIF occurrences.
News: Spaceflight News, Hacker News top stories.

Honesty: LIVE only with measured fetch timestamp + attribution;
empty field = NO_DATA; HTTP/network failure = ERROR with reason.
Never fabricated, never $0. `CAN_EXECUTE=false`, observation only.

Files: `src/live-feeds-keyless.ts`, `src/LiveFeedsPanel.tsx`,
strip wiring in `src/app-core.tsx`,
`scripts/live-feeds-keyless-test.mjs` (sweep 539 discovered).

Existing keyless estate unchanged: 84-provider API panel (tiers
1–14) + 7 keyed seams separate; tiers 15–28 candidates remain
NOT_CONNECTED outside the panel until wired one tier at a time.
