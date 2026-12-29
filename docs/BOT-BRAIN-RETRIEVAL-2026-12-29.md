# 03 — Retrieval + evaluation hooks

Staged code: `src/bot-brain-retrieval.ts`. Extends
`bot-knowledge.ts` lexical retrieval / governed read.

## Retrieval law

- **ACL first, then rank.** Records the actor cannot read do not
  influence hits, counts, bands, or the gap message. Owner-private
  existence is never leaked by a search result or its absence.
- REJECTED/SUPERSEDED surface only to the owner (audit) — rejected
  memory cannot launder back in through search.
- Every hit carries: qualitative band (STRONG/MODERATE/WEAK — no
  0–100 scores), named evidence (`"eigen" in subject`), truthState
  (never upgraded by retrieval), full provenance, stale flag.
  Stale records are demoted and labelled, not hidden.
- Hard result budget (default 8). Empty/no-match → `UNKNOWN` gap
  with routing advice (Bot Research / record evidence), never an
  invented answer. Secret-shaped queries refused un-echoed.
- Knowledge Layer gate still runs first for encyclopedia/world
  reads; this layer covers brain-memory records only.

## Embeddings: NOT_CONNECTED (honest)

No embedding provider is approved or probed; semantic recall is not
claimed. `EMBEDDING_SEAM.state = 'NOT_CONNECTED'`. Wiring one needs:
owner ruling → provider probe (cost class exact, never blanket
"free") → golden-set win over the lexical baseline (below) → only
then a ranker swap behind the same ACL-first filter.

## Evaluation hooks (golden set)

`runGoldenEval(cases, records)` over owner/STAR-curated cases
`{query, actor, expectIds, forbidIds, expectGap}` returns a MEASURED
report: passed/failed case ids, recall@budget (null = UNKNOWN when
no expect-cases, never 0-claimed), ACL violations, provenance
completeness. Metrics describe the golden set only — never presented
as live quality or credibility.

Seed cases must include: owner-private invisibility per actor kind,
rejected/superseded non-surfacing, stale demotion, UNKNOWN gaps,
secret-query refusal, principal-scope isolation (JUDAH vs LEVI).

## Ship gates for any retrieval/memory change

1. `aclViolations === 0` (hard fail)
2. recall@budget ≥ lexical baseline on the same golden set
3. provenanceComplete === totalHits
4. Gap cases still return UNKNOWN
5. `scripts/bot-brain-test.mjs` green in smoke (38/38 at staging)

A ranker that fails any gate does not ship, however good it demos.
