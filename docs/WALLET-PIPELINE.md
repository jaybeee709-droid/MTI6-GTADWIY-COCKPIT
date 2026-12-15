# MTI6 Wallet Pipeline — watch-only read seams (Lane 3, 2026-12-14)

Builds on Wallet Strategy A–D (`docs/WALLET-STRATEGY.md`): the registry
there is the address book; this is the read pipeline behind it
(`src/wallet-pipeline.ts`, panel `src/screens/WalletPipelinePanel.tsx`
in **Our Accounts**, under Wallet Strategy).

## State today: NOT_CONNECTED, by design

No wallet is fetched, connected, or signed with. The address book ships
empty; every balance read reports **NOT_CONNECTED** and makes **zero
network calls** until the owner registers a public address in Wallet
Strategy A. That one owner step unlocks live watch-only reads.

## What is built

- **Authority ladder:** MONITOR → ANALYZE → RECOMMEND → PREPARE →
  OWNER APPROVAL. **EXECUTE: DISABLED. CAN_EXECUTE = false.**
- **EVM read seams** for the 7 strategy networks (Ethereum, Base,
  Arbitrum, Optimism, Polygon, Avalanche, BNB Chain): public keyless
  JSON-RPC, primary + fallback endpoint each, read-only methods only
  (`eth_getBalance`, `eth_call` balanceOf, `eth_gasPrice`,
  `eth_blockNumber`).
- **Solana seam, modeled separately:** lamports + slot via
  `getBalance`; SPL token accounts via `getTokenAccountsByOwner`
  model. Never EVM-shaped.
- **Freshness states:** FRESH (≤60s) / AGING (≤10min) / STALE /
  UNKNOWN. A future or missing timestamp is UNKNOWN, never FRESH.
- **Truth discipline:** a failed read is NO_DATA with a null amount —
  UNKNOWN is never shown as 0. A *measured* zero balance renders "0"
  with state MEASURED; the two facts never merge. ERC-20 raw units are
  shown without a human amount until decimals are sourced. Gas cost
  stays UNKNOWN until measured, never $0. Risk is named dimensions
  with states, no score; allowance exposure is UNKNOWN until read,
  not assumed safe.
- **STAR accounting seam:** counts never collapse (measured / unknown /
  not-connected counted separately); per-symbol totals cover MEASURED
  reads only with coverage stated; USD total is always UNKNOWN here —
  pricing is a separate sourced read, never invented.
- **Standards-first detection:** EIP-1193 provider interface +
  EIP-6963 discovery types declared for detection only (discovery in
  `src/injected-wallets.ts`). Signing/account methods are named in
  `FORBIDDEN_PROVIDER_METHODS` and pinned by test as never called.
  Detection is not connection; connection never implies signing
  authority. No wagmi/viem/wallet kits.
- **Secret wall:** secret-shaped input (key-shaped hex, word-list
  phrases) is refused locally before any network call, reusing the
  Wallet Strategy check. Nothing new is persisted (IndexedDB stays
  v3; reads are in-session).

## UI

Wallet Pipeline panel: ladder + wall stated up top; empty state lists
all 8 seams as UNKNOWN waiting for the owner address; with addresses
registered, one tap reads balances watch-only with state + freshness
pills, source endpoint, and height. Base gas cost seam reads without
any wallet. STAR accounting and risk dimensions alongside. Responsive
phone / tablet / desktop (1 / 2 / 3 columns, 44px targets).

## Verification

`node scripts/wallet-pipeline-test.mjs` — stubbed-RPC contract test
(no network, no wallet): wall, ladder, NOT_CONNECTED zero-traffic,
secret refusal, measured/zero/failed reads, Solana lamports, ERC-20
decimals discipline, gas UNKNOWN, STAR accounting, panel wiring.

## Depth seams (Lane W2-3, 2026-12-14 wave 2)

Still watch-only; still ships empty. Four additions behind the same
registry:

- **ERC-20 allowance reads:** `allowance(owner, spender)` eth_call for
  owner-recorded spenders (`RECORDED_SPENDERS`, ships empty — MTI6
  invents no spenders). The risk panel's exposure dimension stays
  UNKNOWN until at least one allowance is actually measured, then
  reports measured counts (nonzero / unlimited) with unmeasured reads
  counted separately. Unlimited (2^256-1) is named, never rendered as
  a human amount. Revoke exists only as a PREPARE descriptor
  (`prepareRevokeIntent`, executable=false): the owner signs
  approve(spender, 0) in his own wallet; bots never execute.
- **Token metadata:** symbol/name/decimals via eth_call, partial truth
  kept partial (decimals can be measured while symbol stays UNKNOWN),
  ABI-string and legacy bytes32 decoding with guards. In-session
  cache with provenance (endpoint + timestamp); nothing persists.
  Human token amounts unlock only from measured decimals, and metadata
  is never applied across contracts or networks.
- **NFT ownership:** ERC-721 `balanceOf` count for owner-recorded
  collections (`RECORDED_COLLECTIONS`, ships empty), enumerable
  token-id read when the extension answers, `tokenURI` recorded
  **UNVERIFIED** — metadata behind an untrusted URI is never fetched
  without governance, so no name/image/attributes are claimed.
- **Multi-address STAR accounting:** per-address measured totals with
  coverage stated ("1/2 reads measured; unknown counted, never summed
  as zero") plus the aggregate. USD stays UNKNOWN at every level.

Owner unlock steps, in order: (1) register a public address in Wallet
Strategy A; (2) record approved spender contracts to measure
allowance exposure; (3) record collection contracts to measure NFT
ownership. Token metadata needs no address, only a recorded token.

Verification: `node scripts/wallet-depth-test.mjs` — stubbed-RPC
contract test for all four seams plus panel honesty copy.

## Depth 2 — history / valuation / aggregation / drafts (Lane I, 2026-12-14)

`src/wallet-depth2.ts` + `src/screens/WalletDepth2Panel.tsx` (gold
treasury accent, tap-card pop-up detail sheets, 360px-safe). Ships
NOT_CONNECTED until a public address is registered; CAN_EXECUTE=false.

- **Transaction history:** Blockscout v2 explorer list where probed
  keyless (Ethereum + Optimism: HTTP 200, CORS *, limit 180, probed
  2026-12-14); Base/Polygon instances answered 403, Avalanche/BNB 404,
  Arbitrum unreachable — those chains report **nonce-only** history
  (`eth_getTransactionCount`) and say so; no list is claimed and the
  closed doors are recorded in `WALLET_DEPTH2_PROBES`, never routed
  around. Solana history via `getSignaturesForAddress` in Solana
  shapes (signatures/slots).
- **Prices + valuation:** DefiLlama coins keyless (200, CORS *,
  limits UNKNOWN); freshness judged from the source timestamp. Value
  = measured balance × measured price only; missing leg = UNKNOWN
  (null), never $0.00; portfolio total sums valued reads with
  coverage stated, null when nothing valued.
- **Multi-chain aggregation:** exact raw-unit integer sums per symbol
  across chains; unmeasured chains named, never zeroed.
- **Prepare-only drafts:** send drafts (public-address + amount
  validation, cost UNKNOWN unless measured gas + measured price, then
  a labeled ESTIMATE) and swap drafts **only against a recorded quote
  with provenance** — no quote, no draft; price impact UNKNOWN unless
  the quote states it. Drafts expire in 15 minutes, live in-session,
  and can never be signed or broadcast by MTI6; the owner executes in
  their own wallet if they choose.

Verification: `node scripts/wallet-depth2-test.mjs`.
