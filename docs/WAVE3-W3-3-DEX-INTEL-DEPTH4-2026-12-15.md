# Wave3 W3-3 — DEX observation depth + Intelligence Fabric depth-4 (2026-12-15)

Base `93890af` (integration-wave2 HEAD), detached worktree
`wave3-dex-intel`. Daniel: "Just build what we need u dont have to
ask me", go-ahead despite the execution-risk warning. Scope held:
observation/audit only, **execution DISABLED everywhere, no
classification flips** (parked rulings stay parked), no
push/main/PR #1/production/secrets/money.

## Built (additive, pure, no screens touched)

### DEX observation depth — `packages/knowledge-data/src/live-data-dexdepth.ts`

- `dexQuoteLadderAudit(obs)` — cross-size audit of a quote-ladder
  observation: per-lane coverage (FULL/PARTIAL/NONE with measured
  and NO_DATA sizes named), measured/total cells as record counts
  (no coverage percentage, no score), range-measurable vs
  range-unmeasurable sizes (range needs ≥2 measured lanes),
  consecutive-size monotonicity pairs. A pair with a NO_DATA side
  is counted **UNMEASURED — never consistent, never an
  inversion**. An inversion (larger size quoting more out-per-USD
  than the smaller) is named with bps as an **observation anomaly
  to re-check, not profit**: quotes are simultaneous observations,
  not executable prices, and no lane is recommended.
- `dexQuoteLadderAuditViolations(obs, audit?)` — recomputes the
  audit from the observation and names every drifted field, plus
  the ladder's own violations. An audit that cannot be recomputed
  is not evidence.
- `dexObservationSurfaceCensus()` / `...Violations()` — census of
  the recorded observation surface derived from the module
  constants at call time: 8 kinds, 5 quote lanes, sizes
  10/25/100, pair+pool chains Base+Ethereum, 6 gas endpoints,
  CW6 screens, `NONE_RECORDED_KEYLESS`. The census explicitly does
  **not** claim any leg answered; answering stays measured per
  fetch (LIVE/CACHED/NO_DATA) in the governed layer.
- Web re-export is automatic via `src/live-data-dexdepth.ts`
  (`export *`); no fetch wiring changed, nothing new is fetched.

### Intelligence Fabric depth-4 — `packages/knowledge-data/src/intel-fabric-audit.ts`

`intelEvidenceAudit()` gains measured depth-4 sections (158
records: 100 EARNING + 58 DEX; UNKNOWN counted as UNKNOWN, no
score, no percentage):

- **Co-UNKNOWN joint census** — all 10 component pairs. Gaps
  cluster: profitability+reliability, profitability+effort and
  reliability+effort are jointly UNKNOWN on 83/158 records;
  hardware pairs 9; every risk pair 0 (risk is measured
  everywhere). Bounded by the marginal UNKNOWN counts, violation
  if exceeded.
- **Evidence-text census** — distinct vs shared recorded evidence
  texts per component. Honest finding: evidence is largely
  template-shared (profitability 9 distinct texts / 158 records,
  153 shared; reliability 10/158; effort 48/158; risk 101/158;
  hardware 98/158). Shared text is counted as template reuse,
  **never independent corroboration**.
- **Per-component BLOCKED census** — profitability/reliability/
  risk 5 each (= the do-not-join census), effort/hardware 0.
- **Owner-step text census** — 3 distinct texts summing to 158
  (owner-reviews 153, "Do not join." 5).
- **Truth totals** — DISCOVERED 93, UNVERIFIED 55, STRUCTURED 3,
  CLOSED_DO_NOT_JOIN 5, UNCONFIRMED 2; sum-checked against the
  lane censuses.
- **Rank determinism, measured** — repeat run and reversed input
  both yield the identical ranked id order (ties break by title);
  either failing is a named violation.

## Execution DISABLED proofs (checker-pinned)

- Ladder audit + surface census carry `execution: 'DISABLED'`,
  `canExecute: false`, `observationOnly: true`, signing/broadcast
  DISABLED; tampered copies are caught by the violations fns.
- Parked flips untouched: `flipsApplied: 0`, partition still
  53 live-leg + 2 structured + 3 gated/no-feed = 58, every parked
  row `PARKED_NO_FLIP` with Daniel's ruling still owed verbatim.
  **No flip was applied or implied by this lane.**
- Wallet wall (`CAN_EXECUTE false`, `EXECUTE_STATE DISABLED`),
  `INTEL_CAN_EXECUTE false`, `DEXDEPTH_EXECUTION.canExecute false`
  re-pinned; source scan finds no sign/send call surface and no
  `canExecute: true` in either depth-4 module.
- Intel live seam still NOT_CONNECTED 158/158, proposals
  PROPOSED_NOT_ASSIGNED 158/158, workers 0.

## Tests

- `node scripts/dex-intel-depth4-test.mjs` — **21/21** (new;
  auto-discovered by `run-all-tests.mjs`).
- Related suites re-run in the lane report: intel-fabric-audit,
  intel-fabric, dex-execution-disabled, dex-depth,
  dex58-parked-flips, dex58-flip-evidence, dex-gated-legs.

## Parked / not done

The three DEX58 classification flips (ai-compute, modular,
cex-intelligence) still owe Daniel's explicit ruling — rendered
evidence is not the flip. Intel live-seam wiring still
NOT_CONNECTED; Manasseh/Dan naming untouched; F2-OPEN-1 still
`OPEN_NOT_CLOSED_BY_THIS_AUDIT`. Nothing here fetches, spawns,
assigns, signs, joins, or executes.
