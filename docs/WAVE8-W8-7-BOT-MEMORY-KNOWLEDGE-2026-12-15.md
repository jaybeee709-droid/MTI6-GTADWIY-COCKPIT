# Wave 8 W8-7 — Bot Memory / Knowledge record prep (no runtime)

Base `e2056f6` (integration/wave5). Lane branch `wave8/bot-memory-knowledge`,
worktree `~/workspace/mti6/w8-botmemory`. Record/prep only: **no runtime or
worker activation, no writes claiming live memory, no push/main/PR #1/
production/money/secrets/accounts.**

## MAP (what existed at base)

- `src/bot-memory.ts` — local record store (`mti6_bot_memory_v1`), 7 kinds,
  provenance + truth state, VERIFIED refused at write, owner correct/forget
  (tombstone), secret-shaped **keys** refused recursively. Gaps: secret-shaped
  **values** in free text passed; `loadMemories()` trusted stored rows after
  an id/kind/status check, so a planted row could claim VERIFIED, lack
  provenance (crashing provenance readers), carry a credential, or keep
  content inside a DELETED tombstone; invalid `reviewAfter` never read STALE.
- `src/bot-knowledge.ts` — read index over memory/lessons/project
  knowledge/research/candidates/task evidence/job cards + encyclopedia
  reference (counts through the Knowledge Layer gate). Gaps: entries from
  other stores were not secret-screened; retrieval was not itself
  gate-governed; provenance completeness was unmeasured; honesty guard
  covered VERIFIED/APY/missing source only.
- `src/knowledge-layer.ts` + `packages/knowledge-data` gate — 7-step
  `checkAccess`, search/recall domain, Q1 own-records recall scope
  (`src/recall-scope.ts`), Q3 worker recall unruled. Unchanged by this lane.
- `src/workforce/knowledge-memory.ts` — governed-read module boundary,
  registration/verification record shapes. Unchanged by this lane.

## BUILD (this slice)

`src/bot-memory.ts`
- `findSecretShapedValue()` / `memorySecretViolations()` — value-shaped
  patterns (private-key block, bearer token, credential assignment,
  provider-key shape); labels/paths only, matched value never echoed.
  Naming a credential kind or a public `tokenAddress` is not refused.
- `assessMemoryRecord()` — whole-record assessment: identity, kind,
  truth/status consistency (planted VERIFIED refused; no verification
  process exists), provenance completeness (source + recordedBy +
  parseable recordedAt), refs/reviewAfter/history shape, tombstone must
  carry no content/refs, secret-shaped keys/values anywhere.
  `loadMemories()` surfaces only assessed records.
- `memoryStoreCensus()` — MEASURED accepted/refused counts with first
  refusal reasons; malformed store reports `stored: null` (UNKNOWN, never
  0); empty store is a measured 0. States `runtimeActivation:
  NOT_ACTIVATED`, `liveMemoryClaim: false`.
- Write path: secret-shaped values in subject/summary/refs/source/actor
  refused; source/actor clean-label caps; `reviewAfter` must parse;
  `forget()` reason secret/length screened. Saves preserve refused stored
  rows — read-refusal is not deletion; only owner `forget()` tombstones.

`src/bot-knowledge.ts`
- Index excludes secret-shaped entries from **any** source store before
  scopes/summary derive; counted in `summary.refusedSecretShapedEntries`
  and named in `unknownGaps`, content never echoed. Refused memory rows
  counted via census (`summary.memoryRefused` + gap line; malformed store
  named UNKNOWN-not-0).
- `botKnowledgeProvenanceReport()` — measured source/recordedBy/recordedAt
  completeness; null `recordedAt` keys named (job cards, encyclopedia
  ref), never backfilled.
- `governedBotKnowledgeRead(actor, query)` — prep read envelope: Knowledge
  Layer gate (search/recall) **first**; denial builds/reveals nothing;
  secret-shaped query refused un-echoed; ALLOW retrieval is actor-scope +
  SHARED bound and carries the provenance report. Every return states
  `NOT_ACTIVATED` / `liveMemoryClaim: false`. Q3 worker-recall policy is
  not widened — the gate verdict governs.
- Honesty guard depth: duplicate keys, invalid scope, missing recordedBy,
  unparseable recordedAt, secret-shaped surfaced entry.

## VERIFY (targeted checker)

Extended `scripts/bot-knowledge-test.mjs` in place (no new suite file;
sweep count unchanged): 15 → **33/33**. Adjacent targeted suites:
recall-scope 21/21, knowledge-gate-parity 8/8, workforce-knowledge 35/35,
honesty-truth-state 36/36. Full sweep / build / preview not run in this
lane (integration's step); tsc result recorded in the lane report.

## Remainder / owner gates (unchanged)

- Worker runtime stays HOLD; nothing here starts a worker, captures
  automatically, or claims live/always-on memory. Records are local and
  UNVERIFIED; verification remains a future owner process.
- Q3 worker recall, lesson per-bot attribution, live fetch for Bot
  Research, and any server-side memory store remain Daniel's rulings.
- Refused stored rows are preserved and counted for owner review; this
  lane deletes nothing.

## Conflict risk

Touches `src/bot-memory.ts`, `src/bot-knowledge.ts`,
`scripts/bot-knowledge-test.mjs`, plus this doc. Medium overlap risk with
any parallel lane editing bot-knowledge/bot-memory or the knowledge gate
(W7 knowledge-gate); no shared-file edits to the gate itself, no count-doc
changes (summary interface gained two fields — index consumers read-only).
