# DEX and CEX World — 35 operational areas (Dec 30, 2026)

Lane D audit + navigation map. Source: `src/dex-cex-operational-areas.ts`;
test: `scripts/dex-cex-areas-test.mjs`. Catalog/navigation only — NOT
wired into any screen by this lane (wiring is owed to the integrator),
nothing fetched, signed up, connected, or executed.

## Rules preserved

- Canonical hierarchy unchanged:
  `Family -> Major Activity -> Type -> Strategy/Variant -> Action -> Sub-action`
  (28 families / 60 majors in
  `packages/knowledge-data/src/encyclopedia-core.ts`, all UNVERIFIED
  import records). No family/major/type/strategy/action/sub-action was
  created, renamed, or promoted by this audit.
- 35 operational areas audited as navigation under DEX and CEX World:
  **25 + 4 + 6 = 35** — 25 `ALREADY_IN` (canonical major(s) exist),
  4 `FAMILY_ONLY_GAP` (family exists, no canonical major),
  6 `WORKSPACE_ONLY_GAP` (workspace/screen exists, no exact canonical
  family/major). The 10 gaps are DISCOVERED findings; promotion needs
  an owner ruling, never an invented taxonomy entry.
- Availability law: no exchange/venue hooked up = no asset works.
  Every area is faded + inert for operation, `NOT_CONNECTED`,
  `canExecute` false; a tap only explains what turns it on. Read-only
  observation legs already recorded in
  `src/dex-cex-screen-functions.ts` are noted per area (`observe`)
  and never brighten an operational area. UNKNOWN is never zero;
  unconnected portfolio/positions are NO_DATA, never $0.
- DISCOVERED != VERIFIED != SUPPORTED != TRANSACTIONALLY_AUTHORIZED.

## Already-in evidence (audit summary)

- Taxonomy: `packages/knowledge-data/src/encyclopedia-core.ts` —
  28 families, 60 majors; 20 families carry majors, 8 are family-only
  (stablecoins, MEV/block, modular/ZK, DeSci/IP, ReFi,
  GameFi/SocialFi/media, capital formation, privacy/identity).
- Workspaces: `packages/knowledge-data/src/crypto-workspaces-data.ts`
  — 58 workspaces already cover most areas by name (networks, trading,
  swap, arbitrage, liquidity, yield-farming, staking, restaking,
  lending, borrowing, vaults, yield-trading, structured-credit,
  perpetuals/futures/options, mining, validators, rpc-infrastructure,
  depin, ai-compute, identity, btcfi, rwa, nftfi, gamefi, socialfi,
  prediction, oracle, insurance, governance, portfolio, risk,
  security, cex-intelligence, dex-aggregation, markets-assets).
- Routing/categories already exist: `src/crypto-routing.ts`,
  `src/crypto-categories.ts` (8 rail categories over the 58).
- Observation legs: `src/dex-cex-screen-functions.ts` (pair price,
  liquidity/volume, quote-observe, token safety, TVL/APY, gas/RPC,
  ticker/candles, funding/OI; order book/trades tape NOT_CONNECTED;
  execution GATED).

## Caveats that travel with the map

- `prediction` and `oracles` share the single canonical major
  `major-prediction-oracle-markets`; neither has its own major.
- `nft` canonical coverage is NFT-Fi only; plain NFT
  collecting/marketplaces have no canonical major.
- `tokens` has no workspace of its own (Markets & Assets + Wallet &
  Asset Operations majors); stablecoins family has no major.
- `networks`, `exchanges`, `security`, `risk`, `portfolio` are
  cross-cutting registries/views/controls, not activities — adjacent
  families are cited as adjacent, never claimed as exact.
- `deai` sits on the owner-gated AI / Compute seat; decentralized-AI
  categories are PLANNED in `src/master-network-registry.ts`.
- `infra`, `gamefi`, `socialfi`, `identity` families exist with zero
  canonical majors.

## The 35 areas

| Area | Label | Coverage | Canonical family ids | Canonical major ids | Workspace ids |
|---|---|---|---|---|---|
| `networks` | Networks / Chains | WORKSPACE_ONLY_GAP | `family-mining-nodes-validators`, `family-modular-zk` | — | `networks`, `rpc-infrastructure`, `modular` |
| `tokens` | Tokens / Assets | ALREADY_IN | `family-wallet-asset-operations`, `family-stablecoins` | `major-hold-store-assets`, `major-transfer-assets`, `major-wrap-unwrap-assets`, `major-asset-permission-management` | `markets-assets` |
| `exchanges` | Exchanges (DEX + CEX venues) | WORKSPACE_ONLY_GAP | `family-trading-markets` | — | `cex-intelligence`, `dex-aggregation`, `globe` |
| `trading` | Trading | ALREADY_IN | `family-trading-markets` | `major-spot-trading`, `major-algorithmic-strategy-trading`, `major-decentralized-market-making` | `trading` |
| `swapping` | Swapping | ALREADY_IN | `family-swaps-routing` | `major-token-swapping` | `swap` |
| `arbitrage` | Arbitrage | ALREADY_IN | `family-arbitrage` | `major-cross-dex-arbitrage`, `major-triangular-cyclic-arbitrage`, `major-cross-chain-arbitrage`, `major-stablecoin-peg-arbitrage`, `major-flash-capital-arbitrage` | `arbitrage` |
| `lp` | Liquidity Provision (LP) | ALREADY_IN | `family-liquidity` | `major-standard-liquidity-provision`, `major-concentrated-liquidity-provision`, `major-single-sided-liquidity`, `major-automated-liquidity-management`, `major-programmable-hook-liquidity`, `major-just-in-time-liquidity` | `liquidity` |
| `yield` | Yield / Farming | ALREADY_IN | `family-farming-yield` | `major-yield-farming-liquidity-mining`, `major-yield-aggregation-auto-compounding`, `major-stablecoin-yield-strategies` | `yield-farming`, `yield-aggregation` |
| `staking` | Staking | ALREADY_IN | `family-staking-restaking` | `major-native-staking`, `major-liquid-staking`, `major-protocol-token-staking` | `staking`, `liquid-staking` |
| `restaking` | Restaking | ALREADY_IN | `family-staking-restaking` | `major-restaking`, `major-liquid-restaking` | `restaking` |
| `lending` | Lending | ALREADY_IN | `family-lending-borrowing` | `major-asset-lending`, `major-credit-delegation-undercollateralized-credit`, `major-atomic-flash-credit`, `major-leveraged-recursive-lending`, `major-liquidations` | `lending`, `flash-loans`, `liquidations` |
| `borrowing` | Borrowing | ALREADY_IN | `family-lending-borrowing` | `major-collateralized-borrowing`, `major-isolated-market-borrowing`, `major-liquidations` | `borrowing`, `liquidations` |
| `derivatives` | Derivatives | ALREADY_IN | `family-derivatives-synthetics` | `major-perpetual-trading`, `major-futures-trading`, `major-options-trading-writing`, `major-synthetic-assets-cdp` | `perpetuals`, `futures`, `options`, `synthetics-cdp`, `margin-leverage` |
| `structured` | Structured Products / Credit | ALREADY_IN | `family-vaults-structured`, `family-rwa-structured-credit` | `major-structured-product-vaults`, `major-structured-credit-tranche-finance` | `structured-credit`, `vaults` |
| `yield-trading` | Yield Trading | ALREADY_IN | `family-vaults-structured` | `major-yield-tokenization`, `major-yield-fixed-rate-trading` | `yield-trading` |
| `vaults` | Vaults | ALREADY_IN | `family-vaults-structured` | `major-automated-strategy-vaults`, `major-structured-product-vaults` | `vaults` |
| `routing` | Routing / Bridges / Aggregation | ALREADY_IN | `family-swaps-routing`, `family-cross-chain` | `major-swap-aggregation-route-optimization`, `major-intent-based-execution`, `major-bridging`, `major-cross-chain-routing-settlement`, `major-cross-chain-liquidity-provision` | `cross-chain-routing`, `bridge`, `dex-aggregation` |
| `mining` | Mining | ALREADY_IN | `family-mining-nodes-validators` | `major-mining-proof-of-work` | `mining` |
| `validators` | Validators / Nodes | ALREADY_IN | `family-mining-nodes-validators` | `major-validator-operation`, `major-node-operation` | `validators`, `nodes` |
| `infra` | Infrastructure (MEV / Modular / ZK / RPC) | FAMILY_ONLY_GAP | `family-mev-block`, `family-modular-zk`, `family-mining-nodes-validators` | — | `rpc-infrastructure`, `modular` |
| `rwa` | RWA | ALREADY_IN | `family-rwa-structured-credit` | `major-real-world-asset-finance`, `major-structured-credit-tranche-finance` | `rwa` |
| `nft` | NFT / NFT-Fi | ALREADY_IN | `family-nftfi` | `major-nft-fi` | `nftfi` |
| `insurance` | Insurance | ALREADY_IN | `family-insurance-risk` | `major-insurance-risk-underwriting` | `insurance` |
| `governance` | Governance / DAO | ALREADY_IN | `family-governance-dao` | `major-governance-participation`, `major-gauge-incentive-markets` | `governance`, `gauges` |
| `depin` | DePIN | ALREADY_IN | `family-depin-compute` | `major-depin-compute-participation` | `depin` |
| `deai` | DeAI | WORKSPACE_ONLY_GAP | `family-depin-compute` | — | `ai-compute` |
| `prediction` | Prediction Markets | ALREADY_IN | `family-prediction-oracles` | `major-prediction-oracle-markets` | `prediction` |
| `oracles` | Oracles | ALREADY_IN | `family-prediction-oracles` | `major-prediction-oracle-markets` | `oracle` |
| `gamefi` | GameFi | FAMILY_ONLY_GAP | `family-gamefi-socialfi-media` | — | `gamefi` |
| `socialfi` | SocialFi | FAMILY_ONLY_GAP | `family-gamefi-socialfi-media` | — | `socialfi` |
| `btcfi` | BTCFi | ALREADY_IN | `family-btcfi` | `major-btcfi` | `btcfi` |
| `identity` | Identity / Privacy | FAMILY_ONLY_GAP | `family-privacy-identity` | — | `identity` |
| `security` | Security | WORKSPACE_ONLY_GAP | `family-insurance-risk`, `family-wallet-asset-operations` | — | `security` |
| `risk` | Risk | WORKSPACE_ONLY_GAP | `family-insurance-risk` | — | `risk` |
| `portfolio` | Portfolio / Positions | WORKSPACE_ONLY_GAP | `family-wallet-asset-operations` | — | `portfolio`, `positions` |

Per-area evidence, gap text, observe state, and what turns each area
on live in `src/dex-cex-operational-areas.ts` (single source; this
table is generated from it).

## Owed / not done by this lane

- Wiring this navigation into a DEX and CEX World screen (shared UI
  files were out of lane scope); until wired it is catalog only.
- Owner rulings on promoting any of the 10 DISCOVERED gaps into the
  canonical taxonomy, and per-venue/per-wallet hookups that would
  brighten an area. Execution stays DISABLED.
