# Research Dec 29–30 warnings / AVOID catalog — Lane D (2026-12-30)

Source: research queue Run 2026-12-30 (Dec 29–30 window), closure/change
warnings + AVOID additions. Base `a74b030`, branch `laneD`.

Files (disjoint, new): `src/research30-warnings.ts`,
`scripts/research30-warnings-test.mjs`, this doc. No shared edits,
nothing wired.

## Honesty contract

- **Catalog only, `NOT_CONNECTED`.** No fetch, signup, key, wallet,
  claim, recovery route, or trade. Every entry is faded + inert,
  `canExecute: false`, wired count 0.
- **Every entry leads "Not us — only if you hold it"** (software/feed
  items add "or run/use it"; AVOID items add "or were sent it"), so a
  warning never reads as MTI6 or the owner holding the asset/account.
  The validator (`research30WarningsProblems()`) and the node test both
  assert the lead on every entry, in code and in this doc.
- DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED.
  Every entry carries `DISCOVERED_NOT_VERIFIED`. UNKNOWN is never
  zero (CEX.IO cause UNKNOWN; Pulse figure is a floor; no fake
  prices/balances). Attributed claims stay attributed (Coinbase
  customer funds, Google no-user-data). Secondary reporting stays
  labelled (SDNY stay — verify the order).
- Source URLs are copied from the Dec 30 queue or the literal
  `UNKNOWN`. AVOID domains are named as plain text only, never linked.
- Counts are derived in code (`research30CountsByCategory()`), parts
  sum to total.

## Counts (derived, parts sum to total)

| Category | Count |
|---|---|
| WARNING | 14 |
| AVOID | 14 |
| **Total** | **14 + 18 = 32**, wired 0 |

## Warnings Dec 29–30

- Not us — only if you hold it: **Bittensor TAO major security incident Dec 30** (~230k TAO exploit per reporting; network **resumed after ~11h halt** per Dec 30 2026 reporting, not canonical verified; exchange restrictions verify individually). No automatic transactions; recovery offers authenticate independently — recovery AVOID. Source URL UNKNOWN for resumed claim.
- Not us — only if you hold it: **CEX.IO deposits/withdrawals paused** Dec 29 08:23 UTC, still open Dec 30 07:00 UTC, cause UNKNOWN, no confirmed theft, EEA already withdrawal-only. Deposit nothing. Source: https://www.cryptocodes.eu/news/cex-io-withdrawals-paused-is-my-money-safe-30-december-2026
- Not us — only if you hold it: **US single-stock perps stayed Dec 29** (SDNY preliminary injunction staying CFTC approvals for Kalshi/Coinbase Derivatives/Bitnomial; compliance ~Jan 5 2027; appeal planned; secondary reporting — verify order). Bitnomial/NinjaTrader entry faded/inert pending appeal. Source: https://www.analyticsinsight.net/cryptocurrency-analytics-insight/us-judge-blocks-kalshi-and-coinbase-stock-perpetuals-cftc-2026
- Not us — only if you hold it: **Initia L1 sunset** announced Dec 29 after ~$6.8M/3 exploits; INIT 1:1 Ethereum claims hoped late Jan 2027; **no claim link yet — any claim link now is fake**; shortfall cover not paid. Source: https://www.theblock.co/news/ecosystems/2026-12-29-initia-sunsets-blockchain-losing-6-8-million-string-exploits-migrates-token-ethereum-457994
- Not us — only if you hold it: **Save (ex-Solend) shutdown** Dec 29 — repay by **Jan 12 2027**, withdraw via official site by **Mar 1 2027**, then on-chain only. Source: https://bitcoinvalues.net/save-shutdown-deadlines-jan-12-mar-1/
- Not us — only if you hold it: **Brasil Bitcoin confirmed drain** Dec 29, platform suspended, ~$6.6–6.7M/15 chains tracker est. incl. deposits after drain began. No deposits to saved addresses. Source URL UNKNOWN in queue.
- Not us — only if you hold it: **Pulse Wallet MPC drained** Dec 25–29, 1,818 wallets, ~$88k floor, preliminary; only if Pulse social/MPC user. Source URL UNKNOWN in queue.
- Not us — only if you hold it: **Coinbase $87.5M loss** est. Dec 25, own money, customer funds unaffected **per Coinbase** (attributed). Source URL UNKNOWN in queue.
- Not us — only if you hold it: **21shares TETH/TSOL/TDOG closing** — last trade **Jan 28 2027**, cash redemption **Feb 4 2027**, no exit between (source headline: nine US crypto ETFs closing). Source: https://coinbrief24.com/news/21shares-is-closing-nine-us-crypto-etfs-teth-tsol-and-tdog-stop-trading-jan-28/
- Not us — only if you hold it or run/use it: **AIS coverage shrink Jan 1 2027** — AISHub leaves Open Waters API, aisstream.io ends Dec 31 2026; don't carry pre-2027 coverage counts. Source: https://github.com/openwatersio/aiscast/issues/520
- Not us — only if you hold it or run/use it: **CISA KEV v2026.12.29**, 1,874 entries, +4 Dec 29 (CVE-2026-161211, CVE-2020-15175, CVE-2026-52728, CVE-2026-149358) due **Jan 1 2027**; only if those products run. Source URL UNKNOWN in queue.
- Not us — only if you hold it or run/use it: **glibc CVE-2026-136270**, local-root, Linux only. Source URL UNKNOWN in queue.
- Not us — only if you hold it or run/use it: **Gemini code copied** Dec 24–25, disclosed Dec 29, no user data per Google; fake reset phishing expected — never emailed reset links. Source URL UNKNOWN in queue.
- Not us — only if you hold it or run/use it: **Artemis crypto API discontinued** Dec 28 (Token Terminal takeover); do not plan a lane on it. Source URL UNKNOWN in queue.

## AVOID list

- Not us — only if you hold it or were sent it: **thetastytraders.com** — fake AI-trading guaranteed-return site. Do not deposit/connect.
- Not us — only if you hold it or were sent it: **tradesignalfex.pro** — fake AI-trading guaranteed-return site. Do not deposit/connect.
- Not us — only if you hold it or were sent it: **crypt2safepro.com** — fake AI-trading guaranteed-return site. Do not deposit/connect.
- Not us — only if you hold it or were sent it: **boost-eurax-200.net** — fake AI-trading guaranteed-return site. Do not deposit/connect.
- Not us — only if you hold it or were sent it: **binamiex.com** — AVOID lookalike domain, not a route to any real exchange.
- Not us — only if you hold it or were sent it: **naz-okx.com.cn** — AVOID lookalike domain, not a route to any real exchange.
- Not us — only if you hold it or were sent it: **Digger fake-download sites** (100+) — malware; download nothing.
- Not us — only if you hold it or were sent it: **IdleShare AI** — AVOID; do not join/install/deposit.
- Not us — only if you hold it or were sent it: **CoinNFT Club / coinnft.ai** — AVOID; do not mint/buy/connect.
- Not us — only if you hold it or were sent it: **AetherCompute** — token-only, AVOID; no verified service/earnings.
- Not us — only if you hold it or were sent it: **Gain Bitcoin** — cloud-mining shape, AVOID; do not deposit.
- Not us — only if you hold it or were sent it: **SpeedCams.us** — enforcement locations, AVOID; not an MTI6 camera source.
- Not us — only if you hold it or were sent it: **fake SEC/FINRA impersonators** — regulators don't collect money/keys/codes by message.
- Not us — only if you hold it or were sent it: **recovery/claim impersonators for all warnings above** (Bittensor, CEX.IO, Initia, Save, Brasil Bitcoin, Pulse, Gate Japan, BAYC) plus fake Gemini reset notices — never a fee, seed phrase, or wallet connection.
- Not us — only if you hold it or were sent it: **PredictionMarketsPicks Kalshi MCP** — betting tickets, not a price source.
- Not us — only if you hold it or were sent it: **nandifxmarket.online** — AVOID, never sign in/deposit/connect.
- Not us — only if you hold it or were sent it: **Bondfish paid** — AVOID, no paid signup.
- Not us — only if you hold it or were sent it: **THMR/TEXX false new-ETF claim** — not a verified new listing.

## Integration needs (not done in this lane — no shared edits)

1. Import `RESEARCH30_WARNINGS` / `research30WarningsSummary()` /
   `research30WarningsProblems()` into the warnings surface + global
   search; render `lead` first, faded/inert, tap explains only.
2. AVOID entries: text/blocklist only — never render domains as links,
   never route signup/mint/download/walkthrough to them.
3. Deadline records (Save Jan 12/Mar 1, 21shares Jan 28/Feb 4, AIS +
   CISA Jan 1, perps compliance ~Jan 5) need primary-source
   verification before any reminder is armed; statuses that move
   (TAO reopen, CEX.IO pause, SDNY appeal) need a dated re-check
   before being shown as current.
4. Dedupe against `src/research2928-security.ts` warnings at
   integration; this lane deliberately touched no shared file.
5. AIS lanes must re-measure coverage after Jan 1 2027; Artemis must
   stay out of provider plans.
