# Next wave APIs/RPC + Bot Lab colour fix + paper tick #2 — 2026-12-19/20

Local lane on base `2dd955c` (pushed development `756d6b2`). Nothing
pushed by this lane. No accounts, credentials, keys, or sign-ups.
`CAN_EXECUTE=false` throughout; screens stay 25.

## APIs / RPC data (keyless, probe-verified 2026-12-20)

Live Feeds **22 → 32 keyless APIs** (+10, each HTTP 200 +
`Access-Control-Allow-Origin` for the preview Origin, no key sent):
Alternative.me Fear & Greed, Jupiter SOL spot, GoPlus token safety
(WETH/Base), Honeypot.is (WETH/Base), NASA EONET open events, NOAA
SWPC space-weather scales, Snapshot Aave space, Raydium pools,
Blockscout Ethereum stats, CelesTrak stations. Worker-probed
wire-with-guards queue (not wired): Orca heavy payload, dYdX geo
flag, GMX scaled prices, Digitraffic metadata-only, Nominatim
policy-bound, Hyperliquid/Snapshot GraphQL POST.

RPC catalog **11 → 15 chains, 17 → 21 endpoints** (+4 read-only
`eth_blockNumber`): zkSync Era (324), Mantle (5000), Celo (42220),
Sonic (146). Feature→source map updated in the same change (dex,
world-zoom, news-knowledge). Own denominator — never merged into
the 84 keyless + 7 keyed API panel.

Excluded honestly: Blast/Mode/Fraxtal RPC timed out/no keyless
endpoint; Moonbeam 402 key-required allowance used; Blockscout
Base 403 Cloudflare challenge.

## Bot Lab colour fix

Scout finding closed: `labVars()` in `src/bot-lab.ts` now maps
armor, cape, wingsColor, crownColor, crownJewel, outfitColor, and
outfitAccent to the `--mti6-bot-*` vars `BotEmbodiment` reads, so
ornate/catalog colours saved in Bot Lab actually show on the figure
(they previously fell back to identity colours). `glassesColor`
already worked via prop. Royal-crown hardcoded fills now read the
crown/crown-jewel vars, and Design Settings gained global slots
for armor/cape/wings/crown/crown-jewel/outfit/outfit-accent. Regression assertion added to
`scripts/bot-bodies-test.mjs`.

## Paper tick #2 ($60 → $2,000, STAR referee)

`scripts/paper-tick-local.mjs` replays the recorded seed tick
exactly (5 Arena A fills reproduced, board equal), then runs ONE
tick on a fresh keyless CoinGecko snapshot (all 7 symbols LIVE,
≤15 min old, ≥10 min after seed) and records
`docs/PAPER-SEASON-60-TO-2000-TICK2.json` with full state.
Server Blobs ledger untouched. Tick 2 at 2026-12-20T04:28:04Z:
GAD leads scored teams at $59.77 PAPER (−$0.23); ISSACHAR, JOSEPH,
JUDAH, NAPHTALI $59.66 (−$0.34); 7 DIP teams untraded, $60 cash,
rank — (NO_DATA, never a fake score). No winner yet — winner is
first team to $2,000 PAPER. Paper only, no real money/orders.

## Verification

Lane tests: rpc-api-catalog 17/17, live-feeds-keyless 12/12,
bot-bodies 34/34. Full tsc/build/smoke/bundle/count-truth results
recorded in the lane report to parent.
