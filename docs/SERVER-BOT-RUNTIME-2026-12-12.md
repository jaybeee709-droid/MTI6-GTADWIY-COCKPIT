# Server Bot Runtime — 2026-12-12

Daniel: "Server bots now." Oracle/Google VPS are held on card
verification, so the server runtime starts on existing
infrastructure: **Netlify Functions + Netlify Blobs**. No VPS,
no production merge, no backup (owner pause stands).

## What runs

One tick = STAR supervising 3 rotating Tribe principals
(canonical 12, assignments only):

1. **DEX_PRACTICE_QUOTE** — Jupiter keyless quote observation,
   1 SOL → USDC. Quote-only by construction: no taker is sent,
   no transaction exists. Practice signal vs last tick:
   `WOULD_WATCH` (|move| ≥ 0.5%) / `WOULD_SKIP`. No order, no
   fill, no P&L claimed.
2. **DEX_PAIR_RESEARCH** — DexScreener keyless Solana pair
   liquidity/volume observation.
3. **MARKET_RESEARCH** — CoinGecko BTC/ETH/SOL (keyed,
   server-side; `NOT_CONFIGURED` honestly when absent).

Execution is **DISABLED** everywhere. The runtime holds no
wallet keys, signs nothing, sends nothing. Unmeasured reads
`NO_DATA` / `UNKNOWN`, never zero.

## Where state lives

Netlify Blobs site store `mti6-bot-runtime`: `state`,
`latest`, `history` (capped 48 runs). Practice/research
observations only — no secrets, no personal data.

## Triggers — honest state

- `netlify/functions/mti6-bot-runtime.mjs` is a Netlify
  Scheduled Function, cron `*/15 * * * *` (UTC).
- **Netlify scheduled functions fire only on the published
  production deploy.** Production is still the initial shell
  (main untouched, PR #1 "do not merge yet"), so the schedule
  does not auto-fire from Deploy Preview #1.
- Preview ticks run through the governed gateway action
  `bots.tick` (trigger `muse-cron` from the Muse scheduled
  worker, or `app`/`manual`), rate-limited server-side to one
  tick per 5 minutes (`TOO_SOON` otherwise).
- Read actions: `bots.serverStatus`, `bots.serverRuns`.
  Status states: `NOT_YET_RUN`, `RUNNING_ON_SCHEDULE`
  (≤30 min old), `STALE`, `STORE_UNAVAILABLE`.
- Bot Operations shows the SERVER BOT RUNTIME panel with the
  latest tick's per-principal evidence and a manual tick
  button.

## Cutover

When Daniel rules production, or a VPS lands (Oracle/Google
card steps), the same tick core becomes the always-on
schedule — Netlify schedule fires as-is, or the core ports to
the VPS worker. No code change needed for the Netlify path.
