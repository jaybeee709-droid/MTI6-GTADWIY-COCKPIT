# MTI6 Universal Money Movement Engine — 2026-12-16

Daniel paste 21:51 EST. Sits inside Urban Wallet, connects STAR/Tribes,
Crypto World, World Globe, Earnings, Cost Engine, Treasury, Security,
Accounts & Finance, Universal Search. **Design/record only**: no app
installed, no financial account opened/accessed, no funds moved, execution
DISABLED, balances NO_DATA. Provider claims are dated paste records — verify
provider docs + New York eligibility before activation (PAY-12 gate).
Code: `src/universal-money-movement-engine.ts`.

## Acquisition inventory (23)
- **11 cash/banking/payment**: PayPal, Chime, Cash App, Venmo, Google
  Wallet, Samsung Wallet, Wise, Revolut, Xoom, Western Union, MoneyGram.
  Catalog only — no duplicate accounts where Daniel already has one; same
  app under different emails = separate scopes.
- **12 crypto wallets/exchanges**: MetaMask, Rabby, Phantom, Coinbase,
  Base app, Xverse, Keplr, Slush, Trust Wallet, Safe, Ledger, Trezor
  (hardware PURCHASE_GATED). Roster, not 12 funded wallets; recovery-phrase
  import exposure warned, never requested/stored.
- **Kraken EXCLUDED_NY**: provider states it does not serve New York
  residents; excluded from acquisition, quote builder rejects it.

## Spending cards
Coinbase Card (Route A tap to pay, NY subject to approval), Chime Card
(Route B via Google Wallet), Cash App Card (Route C via Google Wallet).
Compare all fees before recommending; fees UNMEASURED, approval gated.

## Currencies
Fiat USD/EUR/GBP/CAD/MXN/JPY/CNY/INR/BRL/AUD/CHF + discovery; crypto
BTC/ETH/SOL/USDC/PYUSD + verified others. Discovery never assumes a valid
route. **Wise crypto restriction**: generally prohibits crypto
buy/sell/trade and restricts crypto-related incoming transfers — fiat-only
for MTI6, never a crypto off-ramp (quote builder blocks Wise+crypto source).
Revolut = international alternative (140+ countries advertised, eligibility
/fees to verify).

## Developer services (12)
Reown AppKit (CONFIGURED_UNTESTED), Plaid, Stripe (merchant acceptance, not
personal Cash App withdrawals), PayPal Developer (Payouts = Business +
approval), Coinbase Offramp (NY state info for US quotes), MoonPay,
Alchemy (CONFIGURED_UNTESTED), Tenderly, 0x, LI.FI (verification pending),
Safe, approved international payout partners (Visa Direct/MoonPay
Enterprise are commercial). Credentials/eligibility/commercial approval
required per service.

## STAR Universal Currency Switcher
Source → destination → compare real fees → availability/NY check → Daniel
approves → provider executes → track/reconcile. 12 buttons: Cash Out,
Convert Crypto, Exchange Currency, Select Payment Card, Open Tap to Pay,
Bank Transfer, Collect Earnings, Send/Receive Internationally, Compare
Transfer Routes, Ask STAR, Emergency Financial Pause — all confirm-required,
execution DISABLED, contextual panels. Google Wallet controls NFC/default
card; MTI6 only hands off.

## Controls (15)
Eligibility, NY restrictions, ownership, real-time FX comparison, network
fees, conversion fees, settlement tracking, failure reconciliation, history,
realized-profit vs transfer accounting, tax exports, security alerts,
spending limits, explicit approval, protected treasury. STAR compares/
prepares only — no banking credentials, seed, or unrestricted signing.
Moving money does not create profit.

## Quote honesty
`quoteMoneyRoute` refuses unmeasured fees (UNKNOWN ≠ 0), unknown NY
eligibility, Kraken (NY-excluded), and Wise+crypto; measured estimates stay
NOT_AUTHORIZED pending Daniel review + PAY-12 activation.
