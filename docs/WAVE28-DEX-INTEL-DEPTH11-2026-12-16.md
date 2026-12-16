# Wave 28 DEX Intel Depth 11 — 2026-12-16

Observation-only depth packet in `src/dex-intel-depth11.ts`,
wrapping the depth-10 and depth-9 packets whole: DEX58
partition re-derived 53+2+3+0=58 or drift flagged, parked
seats FLAGGED ONLY with `flipsApplied: 0` and rulings owed —
flips are Daniel's alone, this packet never flips. Execution
DISABLED, `canExecute` false on every enumerated proof
surface, signing/broadcast DISABLED, no numeric returns, no
lane/pool recommendation.

Depth-10 recorded depth-9 as not in its base; in base
5373c23 depth-9 is present, so depth-11 records
`PRESENT_IN_BASE_5373C23_CARRIED_WHOLE` and cross-checks
depth-9 and depth-10 agree on shared depth-8 evidence
(DEX58 derivation, parked flips, violations) instead of
silently skipping or double-counting depth-9. Carrying both
is reference, not a count.

New depth-11 arithmetic, measured only from caller-supplied
inputs (absent input reads NO_LADDER_SUPPLIED /
NO_INPUT_SUPPLIED, never zero):

- Quote lane partition: fully / partially / never measured
  lanes partition the lane total; never-measured lanes are
  named and must agree with depth-10.
- Dispersion monotonicity flag across measurable sizes: a
  shape description only; fewer than two measurable sizes
  reads UNMEASURABLE with null, never invented.
- Liquidity bucket disjointness: concentrated,
  supplied-unmeasured and not-supplied source buckets must
  not overlap; overlap is a violation, not a merge.

Verification: `scripts/dex-intel-depth11-test.mjs`
(execution wall, depth-9/10 agreement, DEX58/flips,
partition/monotonicity/disjointness arithmetic, absent-input
honesty, tamper controls).
