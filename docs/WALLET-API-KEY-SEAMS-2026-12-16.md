# Wallet API-key seams — names only (2026-12-16)

Daniel plain go-ahead 21:52 EST to finish the wallet keys lane.
Rule: wallet **API keys yes, seed/private keys NEVER** — MTI6 never
requests, stores, or accepts a seed phrase or private key in any form.

Source of truth in code: `src/wallet-api-key-seams.ts`, reconciling
`account-scoped-seams.ts`, `api-key-seam-inventory.ts`,
`master-wallet-stack.ts`, and `wallet-master-plan.ts` instead of
duplicating them.

## 16 seams, honest states

- **MetaMask ×2** (rich169, jaysonb0777 — separate accounts): extension
  wallet, no API key exists; watch-only via public address Daniel
  supplies. NOT_CONNECTED, no address recorded, balances NO_DATA.
- **Coinbase ×3**: rich169 account evidence; jonesside21 and
  jaysonb0777 marketing-only (NOT account evidence, never merged).
  Read-only view-scope key candidates under account-suffixed env names
  (`MTI6_COINBASE_API_KEY_<SCOPE>`), NOT_CONNECTED.
- **Uphold** (jaysonb0777): read-only key candidate
  `MTI6_UPHOLD_API_KEY_JAYSONB0777`, NOT_CONNECTED.
- **Reown / WalletConnect**: public project ID name
  `VITE_MTI6_REOWN_PROJECT_ID` verified in Netlify 2026-12-16 —
  CONFIGURED_UNTESTED. A public ID is not a secret, and KEY STORED is
  not CONNECTED; live wallet-connection test still owed in preview.
- **Phantom, Rabby, Xverse, Keplr, Slush, Trust, Safe**: planned,
  not created, watch-only class, no key names.
- **Ledger, Trezor**: hardware, purchase-gated on Daniel's specific
  yes; device holds keys, MTI6 holds nothing.

## Activation, per seam

Daniel ruling → verify entitlement/licence → view-scope key
dashboard-to-Netlify under the exact recorded name (never chat) →
dated read-only live test → preview verify. Until then every seam
stays NOT_CONNECTED / UNMEASURED / UNVERIFIED, execution DISABLED,
`walletKeyExecutionAllowed()` false. Signing always stays in Daniel's
own wallet app or hardware device.

Verification: `scripts/wallet-api-key-seams-test.mjs`. This adds a
suite, so sweep pins need regeneration at integration before any
sweep-count claim.
