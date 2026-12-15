# DEX Mining Live — 2026-12-14

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Owner: "turn on the mining part of the dex".

## State before
Mining workspace was already counted live (53/58 + 5 structured):
Bitcoin tip height (Blockstream Esplora) + mempool.space
hashrate/difficulty/next-adjustment. Miner revenue was
NOT_CONNECTED. Counts do not change in this lane — the screen
was live; this turns on the rest of its honest surface.

## Turned on (keyless, governed, 5-min TTL, allSettled legs)
- BTC pool distribution, trailing week (mempool.space pools)
- BTC network reward + fee totals, last 144 blocks (reward-stats)
- BTC recent blocks with source-reported pool attribution
- BTC fee market (recommended sat/vB)
- Litecoin hashrate/difficulty + pool distribution (litecoinspace)
- Dogecoin 24h hashrate, difficulty, best height (Blockchair)
- Kaspa difficulty + virtual DAA (chain-native) (api.kaspa.org)
- Monero hash rate, difficulty, height (xmrchain)

Panel: gamified quest style, colour law (gold value, cyan live,
violet STAR, green live-only, amber caution), 360px-safe wraps,
provenance chip, prepare-only quest ladder
(Observe LIVE → Compare PREPARED → Draft plan PREPARED →
Owner review NOT_CONNECTED → Owner acts himself NOT_CONNECTED).

## Probe evidence (2026-12-14 ~22:05 UTC, Origin header sent)
| Source | HTTP | CORS | Limits | Verdict |
|---|---|---|---|---|
| mempool.space pools/reward-stats/blocks/fees | 200 | * | UNKNOWN | MOUNTED |
| litecoinspace hashrate/pools | 200 | * | UNKNOWN | MOUNTED |
| Blockchair dogecoin stats | 200 | * | UNKNOWN | MOUNTED |
| api.kaspa.org blockdag | 200 | * | UNKNOWN | MOUNTED |
| xmrchain networkinfo | 200 | * | UNKNOWN | MOUNTED |
| WhatToMine coins.json | 200 | ABSENT | UNKNOWN | NOT_MOUNTED — browser-blocked; profitability assumes hardware/power inputs we do not have |
| blockchain.info stats | 200 | * | UNKNOWN | NOT_MOUNTED — inconsistent at probe (miners_revenue 0, negative total_fees_btc, stale height) |

Full records: `MINING_PROBE_RECORDS` in
`packages/knowledge-data/src/mining-live.ts`. No rate-limit
headers were returned, so limits stay UNKNOWN.

## Honesty lines held
- Network rewards are NOT owner income; no wallet connected.
- Profitability NOT computed: electricity, hardware, pool-fee,
  uptime costs UNKNOWN, never silently zero. No score.
- No mining app downloaded, no account created, no miner runs.
- CAN_EXECUTE=false; bots observe/prepare, owner approves and
  acts himself outside MTI6. IndexedDB v3 untouched.
- Counts unchanged: 53/58 live + 5 structured, modes 31,
  bots 58/58.
