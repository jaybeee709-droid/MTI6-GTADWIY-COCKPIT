# Earnings Ventures Depth — Lane 18 (2026-12-15)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Stack: development `e557854`. Local commit only, never pushed by this lane.

## Built
- Single-home registry `packages/knowledge-data/src/earnings-ventures-depth.ts`
  (+ package export `./earnings-ventures-depth`, web shim
  `src/earnings-ventures-depth.ts`, mobile imports package source).
  Playbook ladder DERIVED from `mining-knowledge.ts` TOP_STRATEGY
  (rank 1 Honeygain first, rank 6 Kryptex EXPERIMENT LAST) — no
  second ranking. Ventures chain derived from `earnings-ventures.ts`.
- **Honeygain-first playbook surface** (web `EarningsVenturesDepthPanel`
  in Earnings World after MiningStrategyPanel (expands Top Strategy rank 1)): hero quest card,
  QuestRing from recorded counts, recorded-payouts strip reads
  NO_DATA until a verified payout is owner-recorded — never $0,
  never a vendor projection.
- **Payout-mode picker prep**: PICK BEFORE YOU EARN. PayPal $20
  minimum vs JumpTask from ~$0.50 (vendor terms checked 2026-12-14,
  re-check in app). No pre-selection; recording the mode unlocks
  the join step; switching records PAYOUT_MODE_CHANGED with the
  stranded-earnings warning (stranded = UNKNOWN, never $0).
  STAR prep note (violet) is advice, not a promise.
- **Quest chain recorded-only**: 6 Honeygain steps (read → pick
  mode → join yourself → Wi-Fi-only → first snapshot → first
  payout). A step completes only when its owner-recorded evidence
  exists in the append-only ledger `mti6_venture_evidence_v1`;
  progress recomputed every read, no stored counters, no XP, no
  percent scores. Stages NOT_STARTED → PREPPING → JOINED →
  RUNNING → PAID_VERIFIED. One-by-one ladder: next rung unlocks
  only on owner-confirmed join or recorded skip with reason.
- **Evidence recording UI depth**: type-driven form (snapshot /
  payout / joined / stopped), amount blank = UNKNOWN null
  end-to-end, amount 0 rejected with honest copy, destination
  KIND only (no account numbers), attestation required
  ("I did this myself"), secret-shaped notes refused, future
  dates refused. Snapshot is evidence, not income; UNKNOWN-amount
  payout does not verify; green reserved for verified payout
  (known amount + owner-controlled destination) — no green hex
  ships in the panel today.
- **Ventures quest chain**: dependency order + phases per venture,
  phases owner-recorded only, revenue UNKNOWN never $0, profits/
  owner gates untouched.
- **Mobile parity** `mobile/src/components/EarningsVenturesDepthPanel.tsx`
  in EarningsScreen, same registry, no new section/tab/count,
  touch.min 44px; evidence recording is web-recorded, mobile
  shows UNKNOWN until recorded — stated in-card.

## Hard lines held
Owner joins himself, one by one. Bots never sign up, install, or
submit evidence. No fake balances, no guaranteed returns, no
seed/private-key/password collection. IndexedDB stays v3
(localStorage ledger, cap 1000). Counts unchanged: DEX58
56/58+2, API panel 72+7, screens 25, smoke 89, modes 31,
bots 58/58, Angels 7, encyclopedia 2,784.

## Integrator notes
- Evidence ledger is this surface's quest ledger; MiningAppsPanel
  keeps its own `mti6_mining_earnings_v1` app-earnings seam.
  Reconcile/reference at integration if desired — do not merge
  silently (different record shapes: null-UNKNOWN vs positive).
- 360px rendered check owed at preview gate (local build =
  Owner lock only).
