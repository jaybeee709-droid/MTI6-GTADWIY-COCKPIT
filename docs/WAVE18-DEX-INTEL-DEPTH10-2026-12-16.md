# Wave 18 DEX Intel Depth 10 — 2026-12-16

Observation-only depth packet in `src/dex-intel-depth10.ts`,
wrapping the depth-8 packet whole: DEX58 partition re-derived
53+2+3+0=58 or drift flagged, parked seats FLAGGED ONLY with
`flipsApplied: 0` and rulings owed — flips are Daniel's alone,
this packet never flips. Execution DISABLED, `canExecute`
false on every enumerated proof surface, signing/broadcast
DISABLED, no numeric returns, no lane/pool recommendation.

New depth-10 arithmetic, measured only from caller-supplied
inputs (absent input reads NO_LADDER_SUPPLIED /
NO_INPUT_SUPPLIED, never zero):

- Quote cell coverage: measured + NO_DATA lane-cells partition
  the total; lanes never measured are named, not dropped.
- Per-lane sign flips: adjacent ABOVE<->BELOW median sign
  changes; AT_MEDIAN/NO_DATA break adjacency and are not flips.
- Dispersion trend: IQR bps at first/last measurable size with
  exact delta; fewer than two measurable sizes reads
  UNMEASURABLE with nulls, never a 0 delta.
- Liquidity concentration flags over the depth-8 census:
  sources whose top record exceeds half the measured sum are
  flagged to re-check (not a quality verdict); supplied-but-
  unmeasured and not-supplied sources are named separately.

Depth-9 is a parallel wave not in base a237276. The packet
records `depth9State: NOT_IN_BASE_A237276_RECHECK_AT_INTEGRATION`;
at integration the depth-9 packet must be carried whole the
same way depth-8 is here — never silently skipped or
double-counted. No shared `live-data-dexdepth.ts` edit in this
lane, to keep that integration surface small.

Verification: `scripts/dex-intel-depth10-test.mjs` (execution
wall, DEX58/flips, coverage/flip/trend arithmetic, liquidity
flags, absent-input honesty, tamper controls).
