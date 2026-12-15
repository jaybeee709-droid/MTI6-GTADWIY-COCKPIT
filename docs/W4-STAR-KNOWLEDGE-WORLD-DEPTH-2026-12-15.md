# Wave 4 — STAR + Knowledge + World Engine Depth (2026-12-15)

Lane STAR-KNOWLEDGE-WORLD, base integration-wave2 `37fc125`
(W3-6), branch `wave4/star`. Local commit only — no push, no
main/PR #1/production, no screens/routes, no financial
execution surface. W3 proved structure (census, orphans,
cycles, dead ends 638, graph shape 895/960); Wave 4 audits the
words inside the structure and the two ways STAR could mislead
with correct structure. Defects below were measured live
against the base before fixing.

## Defects found on base

- **Execution refusal was substring matching.** Mobile refused
  "define signal processing", "search signature schemes",
  "children of design", "define seller markets" and "define
  swap" (sign/sell/swap substrings), while "transfer my eth",
  "pay 10 dollars", "stake my eth", "claim my rewards", "mint
  an nft", "send 1 eth" and "approve this transaction" fell
  through to the generic no-answer instead of an explicit
  refusal. Web was narrower still ("transfer eth", "sign this"
  unrefused) and topic intents ran first, so "swap desk execute
  my swap" got the Swap Desk summary, not a refusal.
- **Ambiguous title lookup was silent.** "define staking"
  first-matched the family (105 titles contain "staking") and
  answered NO_DATA for its definition with no hint that 104
  other records matched. 33 duplicate-title groups exist across
  parents (sibling duplicates are 0), so even exact titles can
  be ambiguous.
- **Web define/children were null** (mobile-only since W3).
- **Content was uncensused**: duplicate definitions, placeholder
  text, id slug form, definition lengths.
- **Edge meaning was unproven**: K2/W3 proved endpoints and
  shape, not that PARENT/FAMILY edges equal the recorded
  encyclopedia parent, or RELATED_TO directionality.

## What landed

- `packages/knowledge-data/src/star-knowledge-integrity.ts`
  (shared single home, pure read-only):
  - `starExecutionAsk()` — word-boundary, intent-aware
    classifier. Informational leads (define / what is / search /
    children of / how does …) are topics, not execution, unless
    they carry an explicit imperative; "swap desk" stays a
    named topic; sell-side/buy-side stay topics. Financial verb
    + asset object, explicit execute/place-order/sign/approve,
    and bare imperatives are execution asks.
  - `resolveEncyclopediaTerm()` + `ambiguityNote()` — exact
    title wins, total match count and alternatives returned;
    STAR discloses ambiguity and asks for refinement instead of
    silently first-matching.
  - `encyclopediaContentAudit()` — 33 duplicate-title groups,
    24 duplicate-definition groups (recorded census, not
    corruption), 0 non-slug ids, 0 title-whitespace anomalies,
    0 placeholder definitions, 0 title-equals-definition,
    definition lengths 21 / median 171 / 255. Hard violations
    fold into `starKnowledgeIntegrityViolations()`; the spoken
    summary carries the content census.
- `mobile/src/star/localBrain.ts` — classifier refusal first
  (DEMO label unchanged, gate still precedes record answers);
  define/children use the shared resolver with ambiguity
  disclosure; misses stay NO_DATA.
- `src/star-local-core.ts` — refusal moved before every topic
  intent via the same classifier; define/children parity added,
  read through the Knowledge Layer gate first with provenance
  citation, same ambiguity disclosure.
- `src/world-engine-bridge.ts` — `worldEngineEdgeSemanticsAudit()`:
  738 PARENT + 60 FAMILY edges, every one the child's recorded
  encyclopedia parent, 0 missing parent edges; RELATED_TO 103
  directed with 0 reciprocal, SOURCE_TYPE 59 with 2 reciprocal,
  1 reverse edge pair; node labels match index titles, 0 raw-id
  collisions. Directionality is reported as recorded, never
  symmetrized.
- `scripts/w4-star-knowledge-world-depth-test.mjs` — checker,
  auto-discovered by the unified runner, headline figures
  recounted independently.

## Truth discipline

Every record stays UNVERIFIED; frozen counts (895/960, 826 +
1,958 = 2,784) are never merged with live counts; duplicate
titles/definitions are disclosed ambiguity, not silently
resolved or "fixed" in canonical data; dead ends remain
recorded gaps; financialExecution stays DENIED and execution
asks are refused before any record answer on both brains.
Nothing writes canonical data, promotes a record, or executes.

## Verification

- New checker: 21/21 passed.
- Regressions and `tsc --noEmit`: see commit message.
  Production build not run in this lane (no screen/route
  change); integration should run the full build + runner.
