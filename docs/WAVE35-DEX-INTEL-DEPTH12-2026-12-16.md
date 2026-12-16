# Wave35 DEX intel depth-12 (2026-12-16)

Base `5373c23`. **Parallel-wave assumption:** Wave28 is
assumed to take DEX depth-11, so Wave35 takes the subsequent
depth, **12**, wrapping the depth-10 packet whole (deepest
in base) and recording depth-11 as
`NOT_IN_BASE_5373C23_ASSUMED_WAVE28_PARALLEL_RECHECK_AT_INTEGRATION`;
at integration depth-11 must be carried whole, never
skipped or double-counted.

Depth-12 adds lane-persistence partition (every/no/partial
sizes), cell-coverage ratio, dispersion direction
(WIDENING/NARROWING/FLAT/UNMEASURABLE from the depth-10
trend delta, never invented), and an exact liquidity source
partition — all measured only from supplied inputs; absent
input is `NO_LADDER_SUPPLIED` / `NO_INPUT_SUPPLIED`, never
zero. DEX58 53+2+3+0=58 preserved via depth-10/8, parked
seats flagged only with `flipsApplied: 0` and rulings owed.
Observation only: execution DISABLED, canExecute false
(enumerated proofs), signing/broadcast DISABLED, no numeric
returns, no recommendation.
