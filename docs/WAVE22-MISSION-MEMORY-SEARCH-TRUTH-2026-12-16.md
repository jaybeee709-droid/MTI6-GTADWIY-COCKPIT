# Wave 22 — Mission record / BotMemory-Knowledge prep / Universal Search gates / workforce truth

Base a237276 (Waves 10–13 integration). New pure module
`src/mission-memory-search-gates.ts`; no screens, storage, network,
dispatch, or execution touched. Execution DISABLED.

- **Mission record:** `auditMissionHistories()` chains each
  mission's history through the `missions.ts` transition allowlist
  (pinned by harness against that source), names terminal-state
  exits, COMPLETE without completion evidence, PENDING/DENIED
  records sitting ACTIVE, self/unknown/cyclic dependencies, and
  history/state disagreement. No records handed in reads
  UNMEASURED, never INTACT. APPROVED is approval, not activity;
  ACTIVE is a record, not a live worker; dispatch HOLD (WF-1A-3).
- **BotMemory / Bot Knowledge prep:** `botMemoryKnowledgePrepGate()`
  is PREP ONLY. A measured census yields PREP_ONLY_NOT_ACTIVATED;
  no census is UNMEASURED (not zero, not ready); secret-shaped
  entries, VERIFIED claims, incomplete provenance, or an unchecked
  Knowledge Layer gate are named blockers. `liveMemoryClaim` is
  always false; runtime stays NOT_ACTIVATED.
- **Universal Search phase gates:** `universalSearchPhaseGate()` —
  Phase 1 OPEN_MANUAL link-out (bot capability UNAVAILABLE),
  Phase 2 SHADOW_OWNER_GATED, Phase 3 GOVERNED_OWNER_GATED,
  Phase 4 BLOCKED_NOT_BUILT, anything else INVALID. A claimed
  owner approval string is UNVERIFIED_CLAIM_NOT_A_RULING and never
  opens a phase; phases 2–4 are never executable from search.
- **Workforce/Angels/Tribes truth:** `approvalVsActivity()` —
  Angels APPROVED and Tribe roster seats are not activity; Angel
  activity derives from recorded alerts only, workers active from
  a heartbeat census only (UNMEASURED/null otherwise, never zero).
  Manasseh/Dan and Runtime labels are FLAG ONLY for Daniel's
  ruling; nothing canonicalized or flipped.

Test: `scripts/wave22-mission-memory-search-test.mjs`.
No push/main/PR #1/production/money/secrets/accounts.
