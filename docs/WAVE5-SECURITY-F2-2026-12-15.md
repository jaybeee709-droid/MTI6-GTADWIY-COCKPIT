# Wave5 SECURITY-F2 — F2-OPEN-1 evidence depth + F2/F4 shadow hardening

Base `9693a2b` (integration-wave4), branch `wave5/security`.
Enforcement **OFF**, shadow only. F2-OPEN-1 remains **OPEN** —
this lane deepens the evidence and hardens the shadow machinery;
it does not close the importer question unilaterally.

Checker: `node scripts/wave5-security-f2-test.mjs` — **38/38**.
Regressions: wave4-security-f2f4 27/27, f2-permission-engine
168/168, f4-work-ledger 148/148, wave2-g 14/14, wave3
workforce-security 25/25, intel-fabric-audit 29/29.

## Evidence depth (`src/knowledge-bypass-surface.ts`)

The Wave4 pin covered only static imports of the
encyclopedia-data module in `src/`. Wave5 pins, exact-set:

1. **Symbols per direct importer** (14 importers). Widening what
   an importer reads now fails the checker until the pin is
   updated in the same commit.
2. **Sibling-shim importers** (`KNOWLEDGE_ADJACENT_IMPORTERS`, 9
   entries): `encyclopedia-core/-explorer/-evidence/
   -evidence-depth/-provenance` re-export the same source data,
   so importing one was invisible to the Wave4 pin. Measured:
   5 source shims + 3 owner surfaces (GlobeUniverseCards counts,
   EncyclopediaEvidencePanel, OtherWorlds-encyclopedia explorer —
   the widest ungated read in the app, allowlisted by name only).
   No workforce-pattern path uses the shim route today.
3. **Evasion channels pinned at measured zero**: dynamic
   `import()`/`require()` of encyclopedia modules, and direct
   `src/` imports of `packages/knowledge-data` encyclopedia
   modules bypassing the shims.
4. **Remainder reachability + read shape**
   (`REMAINDER_REACHABILITY`): `mission-executors.ts` is reached
   from `MissionTelemetryPanel.tsx` + `worker-runtime.ts`, and
   only its `taxonomy-gaps` / `encyclopedia-audit` executors read
   encyclopedia symbols; `worker-runtime-core.ts` is reached
   from `worker-runtime.ts` + `worker-runtime-executors-1/2.ts`,
   reading via `coverage-report` / `link-integrity`. Both read
   the identical 4 symbols (CANONICAL_60, ENCYCLOPEDIA_COUNTS,
   ENCYCLOPEDIA_FAMILIES, ENCYCLOPEDIA_INDEX) as whole-index
   census/audit walks — pure, read-only, no write/fetch/execute.
   Runtime is HOLD, so no live worker runs these today.

Key fact for the ruling: the gated encyclopedia domain offers
only `byId / children / title / counts` query kinds — **there is
no gated whole-index census/audit query today**, so "route both
through knowledgeReadSync" is not a drop-in; it needs a new
gated census query kind first.

## GatePass proofs/hardening (`src/knowledge-gate-boundary.ts`)

- **Burn on presentation**: a live pass presented with the wrong
  domain, wrong verb, a future/expired clock, or a NaN clock is
  consumed before refusal — it cannot be probed across domains
  or held until the clock suits. Correct presentation still
  passes exactly once.
- Proxy-wrapped and `Object.create(pass)` presentations refused
  without burning the real pass; `withGatePass` refusal never
  runs the adapter, and an adapter throw still consumes.
- Issue refuses blank/oversized (>128) verdict ids, blank or
  control-character domains/verbs, and negative clocks.
- Honest limit unchanged: `issueGatePass` is exported and a
  fabricated ALLOW-shaped verdict can mint a receipt; it is a
  receipt, not a credential. No production `src/` file imports
  it (pinned by the Wave4 checker).

## F4 shadow hardening (`src/work-ledger.ts`)

- `evaluateLedgerWrite`: a malformed check (unknown action,
  blank/missing actor id, non-boolean authorization claim,
  wrong-typed scope/work) is now **WOULD-DENY shadow**, never
  ALLOW. Previously an `owner`/`tribe-principal` claim with a
  bogus action fell through to ALLOW. Valid-path verdicts are
  unchanged; enforcement OFF vocabulary preserved (never DENY).
- `shadowProceedDecision`: verdict fields are snapshotted
  exactly once (flipping-getter verdicts cannot pass as one
  verdict and record as another), and the full verdict shape is
  required — a bare `{verdict, shadow}` pair fails closed.
- `LEDGER_WRITE_ACTIONS` exported as the single action list.

## PARKED — Daniel ruling exact (F2-OPEN-1 remainder)

`src/mission-executors.ts` + `src/worker-runtime-core.ts` still
import encyclopedia source data directly, skipping the 7-step
Knowledge gate. F2-OPEN-1 is **OPEN**. Pick one:

- **(A) Route through the gate**: authorize a new gated
  encyclopedia census/audit query kind in the Knowledge Layer,
  then rewire both importers' four reading executors to it and
  remove them from the pin in the same commit. This closes the
  workforce remainder; owner surfaces stay allowlisted by name.
- **(B) Rule both owner-only surfaces**: reclassify both in the
  pin as owner-surface (they are read-only evidence executors
  Daniel's panels display; Runtime HOLD means no worker runs
  them today). F2-OPEN-1 then reports OWNER_SURFACES_ONLY.
- **(C) Leave OPEN pinned**: no change; checker keeps failing
  closed on any new importer, symbol widening, or shim route.

Not done here, by design: no importer rewired, no classification
changed, enforcement/Runtime untouched, Manasseh/Dan naming
untouched.
