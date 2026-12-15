# Earnings Ledger Reconciliation — 2026-12-15 (Overnight Lane 31)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

One recorded-payout truth across the two earnings ledgers,
reconciled **by reference** — amounts are never copied into a
second ledger.

## The two ledgers

- **Mining/gift earnings ledger** (`mining-apps.ts`,
  `mti6_mining_earnings_v1`): the ONLY place a recorded payout
  amount lives. Owner-entered evidence, cap 500, secret-shaped
  notes refused, closed-app recording refused.
- **Venture/opportunity evidence ledger**
  (`earnings-world.ts`, `mti6_earnings_opportunities_v1`, plus
  `earnings-ventures.ts`): opportunity records carry **no
  amount field by design**; all 6 ventures carry
  `revenue: 'UNKNOWN'` with provenance, and the profits gate
  evaluates the hardcoded `UNKNOWN_PROFITS` singleton. There
  is no venture money total anywhere — worker audit confirmed
  no venture storage key or totals computation exists at base
  `e557854`, and `ventureViolations()` enforces that absence.

## Reconciliation (`earnings-ledger-recon.ts`)

Single home `packages/knowledge-data/src/earnings-ledger-recon.ts`
(package export `./earnings-ledger-recon`, web shim
`src/earnings-ledger-recon.ts`, mobile imports package source).
`reconcileEarningsLedgers(miningRecords, opportunities)` writes
nothing and stores nothing; it references mining records by id
(amount read in the home ledger, never duplicated here) and
derives:

- `payoutTruth`: `UNKNOWN` when nothing recorded — never $0,
  never a zero balance; `RECORDED_UNVERIFIED` otherwise.
- `totalsByUnit`: derived at read time from referenced records,
  unit-normalized, each total labelled UNVERIFIED.
- Flags for owner review, never silently merged/deleted:
  `DUPLICATE_SUSPECT` (same app/kind/amount/unit/day),
  `ORPHAN_APP_REF`, `CLOSED_APP_RECORD`, `UNIT_VARIANT`.
- `ventureRevenue`: UNKNOWN for every venture, with its
  recorded provenance, until a real payout is recorded.
- `verifiedPayouts: 0` — owner-recorded payouts stay
  UNVERIFIED until a separate owner verification process
  exists, so **green (verified/profits only) never renders**
  from this layer today.

## Surfaces

- Web `EarningsLedgerReconPanel` in Earnings World after
  MiningStrategyPanel: both ledger cards with store keys and
  roles, UNKNOWN total line or per-unit UNVERIFIED totals,
  flag count, venture-revenue UNKNOWN line, laws. Colour law
  gold/amber/cyan/navy, no green/red, 44px, 360px wrapping.
- Mobile parity card in EarningsScreen, same registry, no new
  section/tab/count; mobile holds no payout records, so it
  reads UNKNOWN honestly, never a mirrored balance.

IndexedDB stays v3; no new store; CAN_EXECUTE=false untouched.
Counts unchanged: DEX58 56/58+2, API panel 72+7, screens 25,
modes 31, bots 58/58, Angels 7, encyclopedia 2,784.
