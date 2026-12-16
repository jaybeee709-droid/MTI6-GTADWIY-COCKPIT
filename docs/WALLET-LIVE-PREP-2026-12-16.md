# Wallet live-prep — watch-only, stored-not-called (2026-12-16)

Lane `wallet-live2`, base `3206abf`. Prep only: nothing was called,
connected, signed, or spent. EXECUTE stays disabled
(`CAN_EXECUTE = false`, `canExecute: false` on every prep result).

## State today (honest)

- **No wallet address is recorded in MTI6 and none was invented.**
  With no supplied public address, every wallet amount is
  **NO_DATA** (null — never $0.00, never 0).
- Server gateway read legs already exist and are read-only:
  - `onchain.nativeBalance` — Ethereum (chainId 1) and Base
    (8453) only: Alchemy (`ALCHEMY_API_KEY`) → Etherscan
    (`ETHERSCAN_API_KEY`) → keyless public RPC, `eth_getBalance` /
    account balance. No signing or broadcast method exists.
  - `solana.balance` — Helius (`MTI6_HELIUS_API_KEY`) → keyless
    Solana public RPC, `getBalance` (lamports/slots).
- Those key seams are **stored-not-called** in this lane: names
  only, server-only, stored state UNKNOWN (no dashboard was
  checked), ceiling claim KEY_STORED — a stored key is not
  CONNECTED. No leg was called; no key value was read or recorded.
- The other five registry EVM chains (Arbitrum, Optimism,
  Polygon, Avalanche, BNB Chain) have a client public-RPC seam
  (`src/wallet-pipeline.ts`) but **no gateway Alchemy/Etherscan
  leg** — the server rejects those networks today. They prep as
  NOT_CONNECTED, amount NO_DATA.
- `src/wallet-live-prep.ts` maps registry chains → gateway
  action/payload and prepares (never sends) a watch-only read
  request for an owner-supplied **public** address. Secret-shaped
  input (private key / seed phrase) is refused and never echoed.

## Go-live sequence (each step needs its own evidence, in order)

1. Daniel supplies a **public** address only (never a private key
   or recovery phrase — MTI6 refuses those) and picks chains.
2. Key presence checked server-side (`gateway.status` presence
   only, never a value). Keys move dashboard → Netlify secret
   fields only, never chat/GitHub.
3. One preview read in Deploy Preview; balance must arrive with
   source, chainId, and read time (complete read chain, Wave 84).
4. Provenance verified against the prepared request.
5. Only then may a figure carry a live label. Until then: NO_DATA.

Execution, signing, and money movement are not part of this
sequence at any step.
