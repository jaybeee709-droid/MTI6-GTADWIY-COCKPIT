# Wave22 — BotMemory / Knowledge prep (no runtime)

Base a237276. `auditMemoryPrepBatch()` in `src/bot-memory.ts`:
cross-record relations a single record cannot show —
duplicate ids, duplicate ACTIVE identity, self/cyclic/
asymmetric supersession, refused rows counted with first
reason. A supersession target outside the batch is a note
(UNKNOWN), not a violation. Pure: no store read/write.

`botKnowledgePrepAudit()` in `src/bot-knowledge.ts`: honesty
violations plus summary-vs-entries disagreement named, with
derived truth-state/scope census. Both envelopes:
runtime NOT_ACTIVATED, no live-memory claim, worker recall
OWNER_GATED_Q3_NOT_RULED, canExecute false. No worker/runtime
activation anywhere.
Test: `scripts/wave22-botmemory-knowledge-prep-test.mjs`.
