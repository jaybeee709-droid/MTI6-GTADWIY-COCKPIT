# Accounts & Finance Declutter — 2026-12-16

Pure declutter plan + selector functions in
`src/accounts-finance-declutter.ts`. No screen edit, no shared files,
nothing connected, no balances, no money movement. Execution DISABLED.

## Layout plan

- **Scrollable section selector** (`accounts-finance.section-selector`,
  one tap selects, presentation only, default Overview):
  Accounts / Balances / Overview / Expenses / Revenue / Transactions /
  Goals / Reports.
- **Expandable cards** (12, collapsed by default, at least one per
  section): detail lives behind the expand, not spread on screen.
  `toggleAccountsFinanceCard()` is pure; unknown ids are ignored.
- **Compact black credit-card icon record**
  (`accounts-finance.card-icon.black-credit-card`): icon only — not a
  card on file, shows no number and no balance, amount `NO_DATA`.

## Accounts, duplicates, honest amounts

- Account records are derived from `src/account-scoped-seams.ts`
  (24 records + 1 honestly-empty scope, `jonesside21dr`), so seam ids
  and email scopes cannot drift. Service names only; there is no
  balance field to invent from.
- Duplicates stay **separate per email** (6 services: MetaMask,
  Coinbase, NVIDIA, GitHub, Gemini, Google Wallet) — different email
  = different account, never merged.
- Every amount is `NO_DATA` until measured, never a zero amount.
  `accountsFinanceAmountLabel(null)` → `NO_DATA`; only a measured
  number formats, and a measured zero is labelled `(measured)`.
- Account filter uses the screen-controls deck's own options
  (All / jaybeee709 / Danieljrich169 / Other emails) via
  `filterAccountsFinanceAccounts()`.

## Cash App vs crypto wallet

- Cash App is a **spending lane**, separate from the crypto wallet,
  `NOT_CONNECTED` into the cockpit, amount `NO_DATA`.
- Crypto wallet is **watch-only**, `NO_DATA`, **no address recorded**
  (`address: null`, never invented), `canExecute: false`.

## Financial actions

Move money, link bank, pay bill, transfer, withdraw, send crypto:
all **confirm-required, never one-tap** (review → confirm →
owner-gate), and `requestAccountsFinanceAction()` refuses even a
confirmed request because execution is **DISABLED** until Daniel
rules otherwise.

## Alignment with the screen-controls deck

Screen id `accounts-finance`; all six deck controls are mapped in
`ACCOUNTS_FINANCE_DECK_ALIGNMENT` and checked by
`accountsFinanceDeclutterProblems()`:
`account-filter`, `duplicate-accounts-separate`,
`balance-labels-honest`, `bill-reminders`, `move-money` (LOCKED_GATE),
`link-bank` (NOT_CONNECTED).

## Verify

`node scripts/accounts-finance-declutter-test.mjs`
