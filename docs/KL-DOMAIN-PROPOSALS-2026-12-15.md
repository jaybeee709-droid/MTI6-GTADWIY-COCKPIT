# Knowledge Layer domain proposals — decision packets (2026-12-15)

Lane 39. Both candidate domains are **PROPOSED_NOT_WIRED**. The frozen
`KnowledgeDomain` union (encyclopedia, worldEngine, lendingIntelligence,
search, resourceEngine, financialExecution) is untouched, neither domain is
registered in `KNOWLEDGE_SOURCES`, no access table carries a row for either,
and the gate refuses both as `NOT_REGISTERED` today — pinned by
`scripts/kl-domain-proposals-test.mjs`. That refusal is correct current
behavior, not a bug. No gate bypass exists in this lane: the prep module
imports only the registration validator and types.

Code home: `packages/knowledge-data/src/kl-domain-proposals.ts`
(web shim `src/kl-domain-proposals.ts`, package export `./kl-domain-proposals`).

## Packet 1 — miningKnowledge

- Evidence: 32 entries / 8 categories, provenance-labelled, checked
  2026-12-14; proposal already recorded as `MINING_KNOWLEDGE_DOMAIN_PROPOSAL`.
- Overlap: none with encyclopedia (taxonomy) or lendingIntelligence (live
  figures). Curated concepts/strategy.
- Options: A admit governed domain · B keep surface-only (status quo, safe)
  · C fold into search (loses per-domain control).
- Recommendation: A when bot mining work starts in earnest; B until then.
- Draft registration passes `validateKnowledgeRegistration`, status
  NOT_CONNECTED, READ_ONLY. Proposed access READ for STAR / principals /
  worker ceiling / Angels.
- Truth never upgrades: UNVERIFIED, VENDOR_CLAIM labelled in-record.

## Packet 2 — entityUniverse

- Evidence: 50 canonical entities (chains 11, assets 18, protocols 21),
  generated 2026-12-04 from frozen batches, every entity UNVERIFIED,
  DO NOT HAND-EDIT.
- Overlap: adjacent to encyclopedia/worldEngine, carries neither's content;
  canonical identity resolution is the added value.
- Options: A admit governed domain · B keep direct-import registry ·
  C fold into encyclopedia (not recommended — provenance freezes differ:
  2026-12-04 vs 2026-11-24).
- Recommendation: A when a second bot consumer needs entity resolution.

## On a ruling to admit either domain

Change inventory and test plan live in each packet in code
(`MINING_DOMAIN_PACKET`, `ENTITY_DOMAIN_PACKET`): union + `KnowledgeAccess`
+ both default tables + registration in `knowledge-gate.ts`, query type +
adapter dispatch in `src/knowledge-layer.ts`, default-fill for stored
registry rows (undefined level must deny, never allow), gate tests extended
(READ OK with provenance, DENIED existence-neutral, onBehalfOf
stricter-wins, worker ceiling). Adapter record-mapping drafts
(`miningKnowledgeRecordDraft`, `entityRecordDraft`) already pin the
provenance shape a wired adapter must return.

## Ruling owed

Owner: admit miningKnowledge, entityUniverse, both, or keep both
surface-only. Nothing in this lane pre-decides it.
