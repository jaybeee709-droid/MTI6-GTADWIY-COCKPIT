# MTI6 Complete Wallet Master Plan — 2026-12-16

All three options from Daniel's paste (21:20 EST), built as records in
`src/wallet-master-plan.ts`. Architecture/provider plan only — not installed,
not connected, not tested live. Execution DISABLED, earnings proven none,
no address recorded, balances NO_DATA, no seed/private key ever.

## Option 1 — Complete wallet stack
10 wallet apps: MetaMask, Rabby, Phantom, Coinbase Wallet (current SDK
naming), Xverse, Keplr, Sui Wallet (Slush), Ledger, Trezor, Safe.
Hardware purchase-gated; duplicates separate per email; importing recovery
phrases into extra apps increases exposure.
16 account categories, treasury/cold/profit-reserve separate from high-risk.

## Option 2 — Provider mapping
Connection 9 (Reown AppKit, WalletConnect, EIP-6963, Viem reads, MetaMask
Connect, Solana Wallet Standard, PSBT, Safe, Coinbase SDK), intelligence 8
(Alchemy, fallback RPC, Chainlink, MTI6 engines), transaction/cost 9
(0x, LI.FI, Tenderly, chain RPCs, Cost/Risk engines, owner authorization).
Profitability: gross minus trading/gas/bridge/slippage/borrowing/platform/
other = estimated net, then risk evaluation, then owner approval. Unknown
cost rejects (UNKNOWN is not zero); positive projection guarantees nothing.

## Option 3 — Roadmap
7 phases, 48 capabilities (foundation, multichain intelligence, earnings
infrastructure, STAR/Tribes, security, financial operations, Urban Wallet
command center), 14 permanent screens. Worker permissions: observe/analyze/
prepare allowed within owner approval; signing no unrestricted authority;
treasury moves and spending limits Daniel-controlled.

Checklist is derived in code (`walletMasterChecklist()`): 10 apps, 16
categories, 9+8+9 components, 48 capabilities, 14 screens — design
inventory only.
