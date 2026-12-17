# MTI6 Master Wallet Stack — 2026-12-16

Daniel's 12-layer multi-chain wallet design, reconciled with the live React
platform (not vanilla JS). Record layer only: MTI6 is a wallet operating
system, not a wallet. No seed phrase, private key, or signing authority is
ever stored or requested. Wallet EXECUTE is disabled by design;
`canExecuteTransaction()` always returns false. No public address is
recorded yet, so balances are NO_DATA, never $0.00. No wallet guarantees
earnings; earnings proven: none.

## 12 layers (logical categories, not wallets to buy or create)

1. Master Wallet Hub — central management (RECORD_ONLY)
2. EVM Wallets — Ethereum, Base, Arbitrum, Polygon, BNB (NOT_CONNECTED)
3. Solana Wallets — SOL, SPL, DeFi observation (NOT_CONNECTED)
4. Bitcoin Wallets — BTC observation, PSBT records (NOT_CONNECTED)
5. Multi-Chain Connectors — Reown id name in Netlify, untested (NOT_CONNECTED)
6. Hardware Wallets — Trezor later (PURCHASE_GATED)
7. Smart Contract Wallets — Safe design record (NOT_CONNECTED)
8. Trading Wallets — proposals end at PREPARED (RECORD_ONLY)
9. DeFi Wallets — rates NOT_CONNECTED, no APY derived (RECORD_ONLY)
10. Earnings Wallets — verified only, none proven (RECORD_ONLY)
11. Treasury Wallets — Cash App stays separate (RECORD_ONLY)
12. Security & Recovery — recovery secrets never collected (RECORD_ONLY)

## Technology records

EIP-1193, EIP-6963, Reown AppKit/WalletConnect (CONFIGURED_UNTESTED), Viem
(reads only), Safe (NOT_CONNECTED), Solana Wallet Standard, PSBT/BIP-174,
unified read-only portfolio engine. Naming a standard does not connect it.

## Recommended wallets, in order

1. **MetaMask** first — EVM hub. Two separate accounts on record
   (Danieljrich169@gmail.com, jaysonb0777@gmail.com); same app under
   different emails = separate accounts, both kept.
2. **Phantom** second — Solana home. Not created yet; only when Daniel says.
3. **Coinbase** third — account evidence only under Danieljrich169@gmail.com;
   marketing-only scopes are never counted as accounts.
4. **Trezor** later — hardware cold storage, purchase-gated, nothing ordered.

## STAR + Tribes permissions

Observe → Analyze → Prepare → Execute. Execute is DISABLED_BY_DESIGN.
STAR and Tribes never receive seed phrases or unrestricted private keys.

## Urban Wallet views

Total Wealth, Wallet Accounts, Trading Capital, DeFi Capital, Earnings &
Profits, Treasury & Reserves, Security & Permissions, STAR/Tribe Financial
Operations — all NO_DATA or RECORD_ONLY until Daniel registers a public
address.

## Build order

Registry (done, record) → read-only intelligence (waiting on Daniel's public
address) → portfolio aggregator → connection manager → permission engine
(done, record) → simulator (proposal only, cost UNMEASURED) → owner-approved
transactions (GATED) → STAR orchestration (GATED beyond Prepare).

## Fees, risks, cost engine, STAR controls

Published swap fees (checked 2026-11-09 against wallet help pages):
MetaMask 0.875%, Phantom 0.85% on most swaps, Coinbase Wallet up to 1%.
Gas, bridge, aggregator, spread, slippage and price impact are extra and
UNMEASURED here. Trezor US holiday prices checked 2026-12-15, sale stated
to end 2027-01-05: Safe 3 $39 (list $59), Safe 5 $79 (list $129), Safe 7
$179 (list $249) — purchase-gated later, buy direct only if Daniel decides.

Hypothetical examples are labelled HYPOTHETICAL_EXAMPLE (e.g. $1,000 at
0.875% = $8.75 one way, before gas) — not quotes, not earnings. The cost
engine charges the wallet fee twice for a round trip, rejects proposals
whose hypothetical edge does not clear fees plus other costs, and rejects
anything with UNMEASURED costs (UNKNOWN is not zero). Clearing costs on
paper still ends at a proposal; execution stays DISABLED.

STAR controls: observe balances, watch fees, run cost checks, risk alerts,
prepare proposals, emergency-pause proposals. No STAR control signs,
approves, or moves funds.
