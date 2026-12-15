# Recall Q1/Q2/Q2a Enforcement — 2026-12-15 (Lane 38)

Ruled (recorded Dec 14, 2026, `docs/ROADMAP-DECISION-LOG-2026-12-14.md`,
`docs/HANDOFF-2026-12-14-usage-save.md`):

- **Q1** own records only.
- **Q2** own audit records only — actor or target.
- **Q2a** approval fields shown as recorded.
- A stored cross-holder ref grants no visibility; denials reveal
  no record identity.
- **Q3 (worker recall), Q4, Q5 remain unruled and untouched.**

## What was enforced

- `src/recall-scope.ts` (new, single home): holder visibility
  (Q1), own-audit actor-or-target matching (Q2, principal ids
  canonicalized DAN → MANASSEH, `tribe-` prefix normalized),
  own-audit rows carrying `approval` exactly as recorded (Q2a;
  null stays null). Financial-target records excluded for
  non-STAR actors, not redacted. Worker actors never match
  own-audit (Q3 unruled).
- `src/bot-recall.ts`: every `RecallItem` carries its recorded
  `holder` (memory `recordedBy`, task principal or `unowned`,
  `commons` for shared lessons/project knowledge). `recallFor`
  takes the gated actor and filters other holders' records
  before ranking, so counts and match reasons never leak them.
  STAR unrestricted; shared commons stay visible to gated actors.
- `src/knowledge-layer.ts`: `searchRecall` is actor-scoped from
  the `knowledgeRead`/`knowledgeReadSync` request (single gated
  path). New `readOwnAuditTrail(actor)` — own audit records
  only, approval as recorded, newest 20, worker DENIED with no
  record identity revealed. Angel audit rows now also carry
  `approval` as recorded (Q2a); the existing Angel own-records
  read and A-OQ-6 view are otherwise unchanged.
- `src/permission-engine.ts`: `checkAuditRead(actor, record?)`
  implements Q2 (principal/Angel own actor-or-target allowed;
  other-holder denied without identity; worker self-read stays
  denied under unruled Q3). The pre-ruling `self-read-deferred`
  blanket denial for principals is superseded.
- `src/worlds/BotIntelligencePanel.tsx`: recall demo now goes
  through `knowledgeReadSync` search/recall as STAR; no direct
  `recallFor` call remains in UI code.
- Stale deferral notes updated in `src/audit-trail.ts` and
  `src/permission-engine-audit.ts`. Dated MAP/Constitution docs
  left as historical record.

## Verification

`scripts/recall-scope-test.mjs` — 21/21 (Q1 holder/gated recall,
Q2 actor-or-target, Q2a approval verbatim + null, Q3 worker
denied identity-free, Permission Engine gate, panel gating).
Combined tsc/build/smoke + knowledge suites at integration.
