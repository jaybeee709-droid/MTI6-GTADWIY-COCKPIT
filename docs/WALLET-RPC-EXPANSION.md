# Wallet RPC Expansion — watch-only reads across the live RPC federation

Lane `wallet-95`, base `3bcdd02`, 2026-12-16. New files only:
`src/wallet-rpc-expansion.ts`, `scripts/wallet-rpc-expansion-test.mjs`,
this doc. No screens, routes, registry, or gateway files touched.

## What it does

`wallet-live-prep` maps the 8 registry chains onto gateway actions
(Ethereum/Base/Solana wired, 5 `NOT_CONNECTED`). This module expands
watch-only reads to **every EVM/Solana chain the live RPC federation
(`src/rpc-federation.ts`) carries**, derived from `RPC_FEDERATION` at
load — never hand-copied, so federation changes flow through and a
chain the federation does not carry is never invented.

- **35 chains** derived: 34 EVM + Solana.
- **24 read-ready** (`READ_READY_WATCH_ONLY`): probe-verified
  federation endpoints — 23 EVM (Ethereum, Base, Arbitrum One,
  Optimism, Polygon PoS, BNB Chain, Avalanche C-Chain, zkSync Era,
  Linea, Mantle, Gnosis, Sonic, Berachain, Unichain, Sei EVM, Celo,
  Taiko, Soneium, Fraxtal, opBNB, Metis, Story, HyperEVM) + Solana.
- **11 unverified** (`UNVERIFIED_NOT_CALLED`): Abstract, Aurora,
  Blast, Cronos, Ink, Kava EVM, Mode, Moonbeam, Scroll, World Chain,
  Zora. Catalogued, **never fetched** until a measured re-probe
  promotes them in the federation itself. Reads return
  `NOT_CONNECTED` / `NO_DATA` with zero network calls.
- **Excluded `NOT_CONNECTED`**: keyed Alchemy/Helius legs (gateway
  only, names never values), the planned self-hosted VPS node, and
  non-wallet observation families (Bitcoin Esplora, Tron, Stellar,
  Algorand, Aptos, EOS, Hedera, Cardano, TON, NEAR, Polkadot, Sui) —
  no balance method is modeled for them here.

## Reads (allowlist only)

`readWalletNativeBalance`, `readWalletTokenBalance`, and
`readWalletNativeAcrossFederation` (every matching-kind chain
reported; unverified ones `NOT_CONNECTED`, never silently dropped).

- EVM native: `eth_chainId` identity anchor first — the endpoint
  must answer the federation chainId before any balance is trusted —
  then `eth_getBalance` + `eth_blockNumber`.
- ERC-20: `eth_call` `balanceOf` (same anchor). Human amount only
  when the caller supplies measured decimals; otherwise raw units
  with `amount: null`.
- Solana native: `getBalance` (lamports → SOL, slot height).
- SPL: `getTokenAccountsByOwner` by mint, accounts summed; decimals
  disagreement or an unparseable account → `NO_DATA`, never a
  guessed total.
- The internal RPC helper refuses any method outside
  `WALLET_READ_METHODS`. There is no signing, broadcast, approval,
  or money-movement path in the module.

## Truth rules

- **No public address is recorded in MTI6 and none is invented.**
  No address → `NO_DATA`, `amount: null` (never `$0.00`, never `0`),
  zero network calls. Daniel supplies a public address when he
  wants watch-only reads.
- A **measured zero** is `"0"` with state `MEASURED` — a different
  fact from `NO_DATA`/null. RPC failure, chainId mismatch, and
  unparseable answers are `NO_DATA`, never `0`.
- Native symbol/decimals are asserted **only** where an existing
  seam records them (`wallet-pipeline` `EVM_CHAIN_SEAMS` by chainId;
  Solana SOL/9). Other EVM chains report `rawUnits` measured with
  `amount`/`symbol`/`decimals` null — raw is never dressed up as a
  human amount.
- Secret-shaped input (private-key shape, seed-phrase word list) is
  `REFUSED` before any network call and never echoed back — for the
  owner address and the token contract/mint alike.
- **EXECUTE disabled by design**: `walletRpcCanExecute()` always
  returns `false`; `canExecute: false` and `execution: 'DISABLED'`
  on every result, census included.

## Verification

`node scripts/wallet-rpc-expansion-test.mjs` — mocked fetch, no
network. Covers census derivation (35/24/11), no-address `NO_DATA`
with zero calls, secret refusal without echo, unverified/unknown/
kind-mismatch `NOT_CONNECTED` with zero calls, chainId anchor order
and mismatch refusal, measured-zero vs `NO_DATA`, raw-only expansion
chains, ERC-20/SPL token reads, across-federation sweep (34 EVM
rows: 23 `MEASURED`, 11 `NOT_CONNECTED`, allowlisted methods only),
and `walletRpcExpansionViolations()` self-check. All addresses in
the test are synthetic vectors, never a recorded owner address.
