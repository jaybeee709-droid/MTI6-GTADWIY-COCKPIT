# K1 — Encyclopedia dead-end evidence (2026-12-15)

Read-only derivation over the frozen canonical index
(`encyclopediaDeadEnds()` in
`packages/knowledge-data/src/encyclopedia-explorer.ts`, guarded by
`scripts/k1-encyclopedia-dead-ends-test.mjs`, 14/14).

Definition: a dead end is a non-leaf record with zero recorded
children — the drill stops before the terminal level. SUB_ACTION is
terminal by design; its childlessness is not a dead end. Dead ends
are gaps to report (NO_DATA below that record), never records to
invent. Everything stays UNVERIFIED.

## Measured (derived from the index, independently recounted in test)

| Level | Dead ends / total | Meaning |
|---|---|---|
| FAMILY | 8 / 28 | 8 families have no major activities under them |
| MAJOR_ACTIVITY | 0 / 60 | every backbone major drills down |
| TYPE | 88 / 334 | 88 types have no strategies |
| STRATEGY | 0 / 404 | every strategy has actions |
| ACTION | 542 / 1,014 | 542 actions have no Option B sub-actions (agrees with census audit) |
| SUB_ACTION | 0 / 944 | terminal by design |

Total dead ends: 638. Level totals sum to the 2,784 census;
`withChildren + deadEnds = total` at every non-leaf level.

## Reading

- The backbone is structurally sound where it matters most: no
  major and no strategy is a dead end.
- The gaps concentrate at the edges: family coverage (8/28 empty
  families) and sub-action coverage (542/1,014 actions). These are
  known-shape gaps for a future owner-gated import, not defects to
  paper over — a screen drilling into one must show NO_DATA, and
  STAR must not invent children for them.
- No frozen artifact was edited; no record was added, promoted, or
  re-parented. Filling any gap needs its own MAP → REVIEW →
  AUTHORIZE with provenance.
