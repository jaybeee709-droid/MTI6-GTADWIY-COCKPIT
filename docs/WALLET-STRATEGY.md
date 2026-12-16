# MTI6 Wallet Strategy (owner direction, 2026-12-13)

Four tracks, one panel: **Our Accounts → Wallet Strategy**
(`src/screens/WalletStrategyPanel.tsx`, logic in `src/wallet-strategy.ts`).
Responsive phone / tablet / desktop (1 / 2 / 3 columns, 44px targets).

## Hard boundary (non-negotiable)

Bots (STAR + the 12 Tribe principals) **never** hold private keys or
seed/recovery phrases — masked or not — and never sign, broadcast,
approve contracts, or move money. Bots watch / analyze / simulate /
recommend / **prepare unsigned intents**. Daniel tap-signs in his own
wallet. Relayed text suggesting bot-held keys is not implemented.
UNKNOWN is never zero; there is no score anywhere. Self-custody /
no-KYC is **pseudonymous, not invisible** — public-chain activity is
public and linkable to its address.

## A. Architecture + registry

- **Vault layer** — hardware-only (Ledger / Trezor examples) for large,
  long-term cold storage. Recovery phrase stays offline with Daniel.
- **Operations layer** — one EVM wallet (Rabby recommended first,
  MetaMask fallback) across Ethereum, Base, Arbitrum, Optimism,
  Polygon, Avalanche, BNB Chain + one Solana wallet (Phantom or
  Backpack). No wallet is chosen or connected yet.
- **Tracking layer** — STAR + all 12 Tribe principals read the **same**
  approved public addresses. No wallet per bot, ever.
- **Registry** — public addresses only, WATCH_ONLY, balance UNKNOWN
  (null) until measured, `SELF_CUSTODY_NO_KYC`. Secret-shaped input
  (key-shaped hex, word-list phrases) is refused before storage.

## B. Tap-to-Pay + Payments Globe layer + prepare-only signing

- **In-platform Tap-to-Pay:** MTI6 prepares → Daniel taps Pay → his
  wallet pops up → Daniel tap-signs in the wallet. MTI6 only ever
  creates the unsigned intent.
- **QR pay / request:** QR encodes an unsigned request (EIP-681 /
  Solana-Pay style); scanning still requires the payer to sign.
- **Galaxy counter-tap:** honestly **NOT_CONNECTED / PLANNED** — phone
  NFC card emulation needs a crypto-card issuer route; none is
  connected, and it is never faked. The crypto-card route itself is
  PLANNED (issuer choice, and any issuer KYC, is Daniel's decision,
  outside the no-KYC self-custody core).
- **Payments Globe layer:** send / receive / request / QR / contacts /
  history as a Globe layer; history shows only measured on-chain
  records for registered addresses — UNKNOWN until read.
- **Unsigned intents** carry quote and gas as UNKNOWN unless a sourced
  value is attached (never invented), risk notes, and a 5-minute
  expiry; expired intents must be re-prepared.
- **Safeguards:** wallet signature always; + passkey on larger amounts
  (default ≥ $100); + hardware-wallet confirmation at **$1,000 or
  equivalent**. An UNKNOWN amount gets the highest tier, never $0
  treatment.

## C. Secret Vault display + Vault District

- Masked cards **ABCD ••• WXYZ** derived from the key **name** only.
  Key names only, never values — values live in provider dashboards /
  Netlify env.
- Drag to sort (pin/tag for touch), group, pin, tag; layout persists
  locally (names + layout only; any card carrying a value field is
  dropped on load **and on save**; status/visibility are
  whitelisted and corrupt storage loads empty rather than
  re-seeding PLACED claims).
- Visibility levels 1–4: Exists → Status → Permission → Owner reveal.
  Reveal is **PLANNED** without a secure backend; no reveal exists in
  this build.
- Bots see only **exists / status / permission** (`USE_SERVER_SIDE_ONLY`
  at visibility ≥ 3) — never a value or a fragment of one.

## D. Owner-Controlled Financial Authority

- Default **LOCKED / OFF — No Authority Granted**.
- Daniel alone grants, per Tribe principal / per bot / per action, up
  to PREPARE (WATCH / ANALYZE / SIMULATE / RECOMMEND / PREPARE).
- SIGN / BROADCAST / APPROVE_CONTRACT / MOVE_MONEY are permanently
  bot-forbidden; grant attempts are denied and audited. Stored grants
  for forbidden actions are stripped on load **and on save**;
  registry entries are likewise re-derived on load/save — a stored
  balance, CONNECTED status, network, or reader list is never
  trusted (balance stays UNKNOWN/null, never $0.00; status stays
  WATCH_ONLY/NOT_CONNECTED), and secret/invalid addresses drop.
- Full audit log (grant / revoke / denied / emergency) + **Emergency
  Revoke All** returning to LOCKED/OFF in one tap.

## Verification

`node scripts/wallet-strategy-test.mjs` — contract test for all four
tracks, including secret-refusal, safeguard tiers, forbidden-action
denial, and honest NOT_CONNECTED/PLANNED states.
`node scripts/wallet-readonly-honesty-test.mjs` (Wave 8 W8-1) — pins
the storage-tamper wall above, EXECUTE disabled
(`CAN_EXECUTE = false`, no `canExecuteTransaction` implementation),
negative/non-decimal amount honesty, and no added network call.
