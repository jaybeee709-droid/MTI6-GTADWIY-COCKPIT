# Wave12 — Universal Search phase gates (2–4 owner-gated)

Base f31e08d. Phases 2–4 remain owner-gated and NOT
implemented: Phase 2 Bot Web Research SHADOW_OWNER_GATED,
Phase 3 Browser/Computer Use GOVERNED_OWNER_GATED, Phase 4
Tor/Onion BLOCKED_NOT_BUILT. Phase 1 manual search + record
index only; web leg stays link-out, bot capability UNAVAILABLE.

`auditSearchPhaseGates()` / `auditSearchResult()` in
packages/knowledge-data global-search: a registry claiming
phases 2–4 open/executable, result totals disagreeing with
groups/indexed denominators, duplicate/provenance-less hits,
or a hit upgraded to VERIFIED are named violations. No fetch.
Test: `scripts/wave12-universal-search-gates-test.mjs`.
