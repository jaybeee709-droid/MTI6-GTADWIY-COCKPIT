# Wave12 — MoneyRadar / Opportunities / Lending observation quarantine

Base f31e08d. Scanner (`src/opportunity-scanner.ts`): stored
signals/candidates carrying apy/return/earnings/score/confidence/
canExecute figures, future-dated observations (>5min skew), or
duplicate ids are excluded and counted in `quarantinedCount`,
never shown or repaired. Past-cap pipeline states still clamp
to PREPARED; EXECUTED is never a stage. Board checker now also
flags duplicate ids and future/invalid observedAt.

Lending (`src/lending-yield-honesty.ts`): OBSERVED requires a
non-blank source/window and a valid past fetchedAt (future is
not evidence); NOT_CONNECTED/NO_DATA carrying fetchedAt/window
is flagged; duplicate ids and out-of-vocabulary states flagged.
Crypto earning rates remain NOT_CONNECTED with no APY/earnings
figure derived. Observation only, canExecute false.
Test: `scripts/wave12-moneyradar-observation-test.mjs`.
