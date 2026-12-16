# Live-data go-live checklist — honesty prep (2026-12-16)

Lane `data-live`, base `3009c27`. Prep only: **no live calls were
made, no keys were read, placed, or moved** by this lane. Code:
`src/live-data-honesty.ts` (pure classifier + gate, no network/env),
tests: `scripts/live-data-honesty-test.mjs`.

## Label law (never conflated)

| Label | Meaning |
|---|---|
| `LIVE` | Fetched just now, inside TTL, provenance complete (source · time · chain · note) |
| `CACHED` | Inside TTL, served from governor cache — current, but not "live" |
| `STALE` | Last-known value past TTL or refetch failed — never relabelled current |
| `NO_DATA` | Fetch attempted, nothing obtained. **Never rendered as 0 / $0.00** |
| `NOT_CONNECTED` | No governed source wired (e.g. crypto APY/earning rates) |
| `NOT_CONFIGURED` | Gateway answered: key not placed under the exact env name (≠ `NO_DATA`) |
| `UNMEASURED` | Check did not run (≠ 0, ≠ `NO_DATA`; "0 stale" only when the census ran) |
| `UNKNOWN` | Freshness undeterminable: no fetch time, no TTL window, or clock skew |

A measured `0` is a real value and renders `0`; an absent value
renders its state label. `classifyFreshness()` enforces precedence:
connection/measurement gaps outrank values, expiry outranks a stale
`LIVE` stamp. `provenanceProblems()` rejects a `LIVE` figure without
source/time/chain/note and a `NO_DATA` carrying value/source/time.

## Surfaces audited (`LIVE_SURFACES`)

- **Price:** CoinGecko keyed proxy (`MTI6_COINGECKO_API_KEY`, 5 min TTL),
  fallback chain (DefiLlama Coins → Coinbase → …), CoinMarketCap gateway
  (`MTI6_CMC_API_KEY` — the exact name the proxy reads at this base;
  verify in Netlify before placing, a near-miss name reads
  `NOT_CONFIGURED`), 120 s TTL.
- **DEX:** swap quote chain (Paraswap/KyberSwap/CoW/Velora/OpenOcean,
  quote-only, 30 s), pair intel (DexScreener/GeckoTerminal, 120 s),
  earning rates/APY **`NOT_CONNECTED`** (no APY figure derived).
- **API:** LocationIQ (`MTI6_LOCATIONIQ_KEY`), NASA FIRMS
  (`MTI6_NASA_FIRMS_MAP_KEY`), LI.FI/Relay quote-only
  (`MTI6_LIFI_API_KEY` / `MTI6_RELAY_API_KEY`).
- Execution is `DISABLED` on every surface. DeepSeek excluded.

## Sequence: keys → proxy test → preview verify → live label

`evaluateGoLive()` counts only *consecutive* evidenced steps;
out-of-order evidence promotes nothing. KEY STORED ≠ CONNECTED.

1. **Key placed (Daniel).** Copy dashboard → Netlify under the exact
   env name (Builds + Functions), redeploy. Never in chat/GitHub/source.
   Evidence: exact name present in Netlify (name only).
   Stop: name/scope mismatch → stays `NOT_CONFIGURED`.
2. **Proxy test (Muse + Daniel).** One read-only `/api/mti6` call;
   record status, source, `fetchedAt` verbatim (`AUTH_REQUIRED` /
   `NOT_CONFIGURED` / `AUTH_REJECTED` included). No keyless fallback.
   Stop: any auth/quota failure → stays `NO_DATA`/`NOT_CONFIGURED`.
3. **Preview verify (Daniel, Galaxy).** Deploy Preview only: figure +
   provenance chip render, `STALE`/`NO_DATA` still honest, 360 px holds.
   Stop: figure without provenance, `$0.00` for absent data, or `LIVE`
   past TTL → fix labelling first. Label until done: `UNMEASURED`.
4. **Live label (Daniel's explicit call, naming the surface).** Only
   then may the label move to `LIVE`/`CACHED` per `classifyFreshness`.
   Downgrade immediately on any later failure. Production/main/PR #1
   are untouched by this checklist and remain Daniel's separate gates.
