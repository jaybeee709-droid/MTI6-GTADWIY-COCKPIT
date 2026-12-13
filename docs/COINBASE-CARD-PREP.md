# Coinbase Card — preparation only (2026-12-13)

Status: **EXISTING_ACCOUNT_CHECK** — preparation has not started
beyond this checklist. Nothing here is an application, an account,
or a claim that a card exists.

## Hard rules

- **No card data in MTI6, ever.** Card number, CVV, PIN and expiry
  are never entered into, stored by, or displayed in MTI6. There is
  no card-number field in the contract (`src/hard-assets-core.ts`)
  or the panel. Credentials and identity documents are likewise
  never collected by MTI6.
- **Daniel opens and controls any account himself**, on Coinbase's
  own site/app. Bots prepare checklists; they never sign up, sign
  in, or transact.
- **Funded only from verified profits.** Card funding passes the
  same profits-only gate as physical-metal distribution
  (`evaluateDistribution` in `src/hard-assets-core.ts`): principal,
  unrealized/paper/practice results and unverified figures never
  fund spending. UNKNOWN profit funds nothing.
- **Existing account first.** Before any signup, check whether
  Daniel already has a Coinbase account (including under a second
  email). An existing account always takes precedence.
- **New York eligibility is verified at signup time** on Coinbase's
  own current terms. Daniel is in New York; eligibility is recorded
  as "NY-eligible to verify", never assumed from memory, and
  rewards/fees/limits are read from the current terms when he
  applies — never quoted from memory in MTI6.

## Checklist (mirrored in-app)

The in-app checklist (`COINBASE_CARD_CHECKLIST` in
`src/hard-assets-core.ts`, rendered in the Hard Assets panel in
Earnings World) is the living copy; states start at
`EXISTING_ACCOUNT_CHECK` / `NOT_STARTED`:

1. Check for an existing Coinbase account first — Daniel.
2. Confirm New York eligibility at signup time — Daniel.
3. Identity verification (KYC) — Daniel only, at Coinbase.
4. Decide funding source: verified profits only — MTI6 prepares
   the gate arithmetic; Daniel approves any funding.
5. Read current rewards/fees terms at the source — Daniel, recorded
   with provenance.
6. No card data in MTI6 — ever — standing rule.

## What MTI6 may do later (only with Daniel's word)

- Track preparation state and, once Daniel reports it, that a card
  exists (state only — never numbers).
- Prepare a funding amount from verified profits for Daniel to
  approve and execute himself.

What MTI6 never does: apply, sign in, hold credentials or card
data, load funds, or spend.
