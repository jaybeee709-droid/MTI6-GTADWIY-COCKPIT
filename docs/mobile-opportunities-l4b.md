# Mobile Opportunities L4-B — full pipeline tail (2026-12-11)

Owner GO: Daniel approved the L4-B full tail (review package
`MOBILE-OPPORTUNITIES-L4B-REVIEW-2026-12-11.md`, option A),
including proceeding despite the worktree execution-risk check.

## Built

- `mobile/src/data/opportunities.ts` — canonical 10 stages
  DISCOVERED … PREPARED (no stage beyond PREPARED exists).
  Manual advance caps at FRESHNESS_CHECKED. Tail transitions are
  owner-tap only: `simulateOpportunity`, `rankOpportunities`,
  `recommendOpportunity`, `prepareOpportunity`. Storage v2 keys
  with read-migration from v1 (v1 records load unchanged; writes
  go to v2 only; no destructive rewrite).
- `mobile/src/data/opportunitySimulator.ts` — simulation records
  mirroring the web contract: `SIMULATION_ONLY`, SIMULATED /
  NOT EXECUTED, owner amount/currency labelled ASSUMPTIONS,
  prices/costs/expected outcome UNKNOWN with reasons, capped
  history (100) through the Lane B records seam.
- `mobile/src/screens/OpportunitiesScreen.tsx` — SIMULATE at
  FRESHNESS_CHECKED with assumption inputs, ranked attention-order
  list with the ranking rule printed, RECOMMEND / PREPARE taps,
  PREPARED terminal card. UNVERIFIED beside every stage.
- `scripts/mobile-opportunities-l4b-test.mjs` — harness.

## Truth locks (unchanged)

Records stay UNVERIFIED at every stage. No return/APY/expected
figure or field, no single score/weight/rating/probability —
ranking is deterministic lexicographic ordering by evidence
dimensions (freshness, evidence count, source count, board
state, stale-at-record, UNKNOWN-field count), ties keep record
order, and it orders attention without certifying quality.
RECOMMENDED is Daniel's own tap, not system advice. PREPARED is
a terminal preparation summary: no execute/sign/send affordance,
no wallet address, no handoff link. Dispatch 0, execution
DISABLED, Runtime HOLD. Anything beyond PREPARED is Daniel's
separate decision outside this slice.

## Not claimed

Live-candidate usefulness and on-device persistence remain
unproven until the Galaxy dev-build restart proof; CoinGecko leg
is verified live on the gateway, but end-to-end live minting on
device is not claimed here. Fixture/session proof only.
