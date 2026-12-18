# LI.FI Earn vaults — read-only gateway check (2026-12-18)

Action `lifi.earnVaults` (`netlify/functions/mti6-proxy-lifi-earn.mjs`),
mounted from the lane05 DeFi/yield draft Earn leg only. Morpho/DefiLlama
legs remain staged, not mounted.

- Upstream: `GET https://earn.li.fi/v1/vaults?sortBy=tvl&limit=N`
  (N 1–20, default 5; optional `chainId`, `asset`, `minTvlUsd`).
  Server-side `x-lifi-api-key` from `MTI6_LIFI_API_KEY` (name/presence
  only). No wallet address is needed or accepted.
- Refused inputs: wallet/recipient/taker/fee/integrator/deposit/swap/
  signature and any unknown parameter. Composer/deposit/approval paths
  are parked and never called. Execution DISABLED,
  `canExecuteTransaction=false`, wallets watch-only.
- Truth labels: `LIVE` only when ≥1 vault row validates (finite TVL +
  finite total APY as reported); empty/unvalidated → `NO_DATA`; no key →
  `NOT_CONFIGURED` (NOT_CONNECTED); 401/403 → `AUTH_REJECTED`; 429 →
  `RATE_LIMITED` hard stop, no retry. Presence alone never flips LIVE.
- APY/APR is a source-reported variable observation (~15m provider
  refresh), never a promise/guarantee/prediction of earnings. Risk
  labels ship per vault; sort is by TVL, never APY-chasing.
- Guard: tier `keyed`, provider `lifi` (shares the existing LI.FI
  observe-mode budget). LI.FI quote (`lifi.quote`) remains separately
  unproven; an Earn LIVE does not prove the quote path.
- Tests: `node scripts/lifi-earn-seam-test.mjs` (fake fetch, no live
  call in CI).
