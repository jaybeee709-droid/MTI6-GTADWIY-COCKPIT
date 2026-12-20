# RPC + API Catalog — keyless public data wired (Dec 19, 2026)

Owner: "RPCs and wire APIs too as we add things add them too" + "Easy public data get it wire."

## What landed
- `src/rpc-api-catalog.ts` — catalog registry, own denominator (never merged into 84+7 panel, 91 registry, 84 candidates, or 55-endpoint RPC federation; endpoint overlap with federation named, never double-counted).
- **11 RPC chains / 17 keyless endpoints** with primary+fallback: Ethereum, Base, Arbitrum, Optimism, Polygon, BNB, Avalanche, Linea, Scroll, Gnosis, Solana. Read-only `eth_blockNumber`/`getSlot` only; no signing/broadcast; `CAN_EXECUTE=false`.
- **Live Feeds 13 → 22 keyless APIs**: + Coinbase, Kraken, Binance US, CoinPaprika (BTC cross-check), GeckoTerminal Base trending, Blockstream tip, Open-Meteo air quality, WhereTheISS, Treasury Fiscal Data (dated monthly, never labelled live).
- **Feature → source map (6 features)**: dex, paper-race, wallet-watch, world-zoom, money, news-knowledge. Rule: as features are added, add their easy public APIs/RPCs here in the same change; no public source = NOT_CONNECTED, never fake.
- Live Feeds panel gains "⛓️ Chain RPCs — keyless, read-only" section (inline styles, CSS ceiling full; screens stay 25).

## Probe evidence (2026-12-19/20, no key sent)
200 + CORS: ethereum-rpc.publicnode.com, eth.drpc.org, mainnet.base.org, base/arb/optimism/polygon-bor/avalanche/bsc/solana PublicNode, arb1.arbitrum.io, mainnet.optimism.io, api.avax.network, rpc.linea.build, rpc.scroll.io, rpc.gnosischain.com; Coinbase/Kraken/Binance US/CoinPaprika/GeckoTerminal/Blockstream/Open-Meteo air/WhereTheISS/Treasury Fiscal Data APIs.
Excluded honestly: polygon-rpc.com 401 (key now), eth/base.llamarpc.com 525, api.mainnet-beta.solana.com 403, binance.com 451 restricted. cloudflare-eth.com 200 then 429 — fallback only, rate-limit shown as ERROR/NO_DATA, never guessed.

## Honesty
LIVE only with measured fetch timestamp; failure = ERROR/NO_DATA with reason; UNKNOWN never zero; no accounts/credentials/keys/sign-ups touched. Keyed sources stay in the one-by-one owner-tap queue.

## Verification
rpc-api-catalog 17/17, live-feeds-keyless 12/12, count-truth all-match (sweep 546), tsc/build/smoke/bundle in lane report.
